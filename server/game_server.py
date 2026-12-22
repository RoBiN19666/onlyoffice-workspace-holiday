#!/usr/bin/env python3
"""
Secret game backend for the ONLYOFFICE Workspace New Year decoration.

The game is played before login on Auth.aspx.  A run is created anonymously,
validated on the server from the player's input timeline, and only then may be
claimed by an authenticated portal user.  Scores are never accepted from the
client.

Endpoints (nginx proxies /holiday-game/ here):
  POST /api/start       -> anonymous run + deterministic item schedule
  POST /api/finish      -> validate input timeline, calculate score
  POST /api/claim       -> bind a finished run to the current portal user
  GET  /api/leaderboard -> top 10, plus current user's place and neighbours
  GET  /api/health      -> liveness check

Only the Python standard library is required.
"""

import json
import os
import random
import secrets
import sqlite3
import ssl
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


PORT = int(os.environ.get("XIN_GAME_PORT", "5102"))
DB_PATH = os.environ.get(
    "XIN_GAME_DB", "/var/lib/xin-holiday-game/game.db"
)

# 800 items is enough for a long perfect run (theoretical max is 1120 points).
SCHEDULE_LEN = 800
FIRST_ARRIVAL_MS = 2800.0
DIFFICULTY_RAMP_MS = 240000.0
GAP_START_MS = 1800.0
GAP_END_MS = 800.0
TRAVEL_START_MS = 2600.0
TRAVEL_END_MS = 1500.0
SPIRAL_CHANCE = 0.10

# Item types are random and independent of the lane/platform.  The golden
# spiral is a rare bonus and can come down any lane.
ITEM_TYPES = ("star", "ball", "note", "gem")
LANES = ("LT", "LB", "RT", "RB")
TYPE_POINTS = {"star": 1, "ball": 1, "note": 1, "gem": 1, "spiral": 5}

INITIAL_SIDE = "L"
INITIAL_LEVEL = "B"
RUN_TTL_MS = 6 * 60 * 60 * 1000
MAX_BODY = 1024 * 1024
MAX_EVENTS = 12000

DB_LOCK = threading.Lock()


def now_ms():
    return int(time.time() * 1000)


def build_schedule():
    """Return the complete, time-based item schedule for one run.

    The schedule does not depend on the player's performance.  Difficulty
    increases smoothly with the elapsed time: the gap between arrivals and
    the rolling time both decrease linearly over DIFFICULTY_RAMP_MS.
    """
    rng = random.Random(secrets.randbits(64))
    items = []
    arrival = FIRST_ARRIVAL_MS

    for _ in range(SCHEDULE_LEN):
        factor = min(1.0, max(0.0, arrival / DIFFICULTY_RAMP_MS))
        gap = GAP_START_MS - (GAP_START_MS - GAP_END_MS) * factor
        travel = TRAVEL_START_MS - (
            TRAVEL_START_MS - TRAVEL_END_MS
        ) * factor

        lane = rng.choice(LANES)
        if rng.random() < SPIRAL_CHANCE:
            item_type = "spiral"
        else:
            item_type = rng.choice(ITEM_TYPES)

        spawn = max(0, arrival - travel)
        items.append(
            {
                "a": int(round(arrival)),
                "s": int(round(spawn)),
                "lane": lane,
                "type": item_type,
                "pts": TYPE_POINTS[item_type],
            }
        )
        arrival += gap

    return items


def get_db():
    db = sqlite3.connect(DB_PATH, timeout=10)
    db.row_factory = sqlite3.Row
    return db


@contextmanager
def db_session():
    db = get_db()
    try:
        with db:
            yield db
    finally:
        db.close()


def init_db():
    directory = os.path.dirname(DB_PATH)
    if directory:
        os.makedirs(directory, exist_ok=True)
    with DB_LOCK, db_session() as db:
        db.executescript(
            """
            CREATE TABLE IF NOT EXISTS runs (
                run_id TEXT PRIMARY KEY,
                token TEXT NOT NULL,
                started_at INTEGER NOT NULL,
                expires_at INTEGER NOT NULL,
                items TEXT NOT NULL,
                initial_side TEXT NOT NULL,
                initial_level TEXT NOT NULL,
                finished INTEGER NOT NULL DEFAULT 0,
                score INTEGER,
                misses INTEGER,
                duration_ms INTEGER,
                finished_at INTEGER,
                user_id TEXT,
                claimed INTEGER NOT NULL DEFAULT 0,
                new_record INTEGER NOT NULL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS bests (
                user_id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                score INTEGER NOT NULL,
                achieved_at INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_bests_rating
                ON bests(score DESC, achieved_at ASC);
            """
        )


def apply_best(db, user, score, achieved_at):
    """Store a personal best.  Returns True when a new record was set."""
    if score <= 0:
        return False
    row = db.execute(
        "SELECT score FROM bests WHERE user_id = ?", (user["id"],)
    ).fetchone()
    if row is None or score > row["score"]:
        db.execute(
            """
            INSERT INTO bests (user_id, name, score, achieved_at)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(user_id) DO UPDATE SET
                name = excluded.name,
                score = excluded.score,
                achieved_at = excluded.achieved_at
            """,
            (user["id"], user["name"], score, achieved_at),
        )
        return True
    # Keep the displayed name in sync with the portal even when the record
    # itself did not change.
    db.execute(
        "UPDATE bests SET name = ? WHERE user_id = ?",
        (user["name"], user["id"]),
    )
    return False


def best_row(db, user_id):
    return db.execute(
        """
        SELECT user_id, name, score, achieved_at
        FROM bests WHERE user_id = ?
        """,
        (user_id,),
    ).fetchone()


def rank_of(db, row):
    """Return 1-based place for a bests row using the leaderboard ordering."""
    result = db.execute(
        """
        SELECT COUNT(*) + 1 FROM bests
        WHERE score > ?
           OR (score = ? AND (achieved_at < ? OR (achieved_at = ? AND user_id < ?)))
        """,
        (
            row["score"],
            row["score"],
            row["achieved_at"],
            row["achieved_at"],
            row["user_id"],
        ),
    ).fetchone()
    return int(result[0])


def leaderboard_rows(db, offset, limit):
    rows = db.execute(
        """
        SELECT user_id, name, score, achieved_at
        FROM bests
        ORDER BY score DESC, achieved_at ASC, user_id ASC
        LIMIT ? OFFSET ?
        """,
        (limit, offset),
    ).fetchall()
    items = []
    for index, row in enumerate(rows):
        items.append(
            {
                "place": offset + index + 1,
                "name": row["name"],
                "score": row["score"],
                "achieved_at": row["achieved_at"],
            }
        )
    return items


def parse_events(raw_events):
    """Validate the input timeline.  Returns a sorted list or None."""
    if not isinstance(raw_events, list):
        return None
    if len(raw_events) > MAX_EVENTS:
        return None
    events = []
    previous = -1
    for event in raw_events:
        if not isinstance(event, dict):
            return None
        try:
            when = int(event.get("t"))
            side = str(event.get("side", ""))
            level = str(event.get("level", ""))
        except (TypeError, ValueError):
            return None
        if when < 0 or when < previous:
            return None
        if side not in ("L", "R") or level not in ("T", "B"):
            return None
        events.append((when, side, level))
        previous = when
    return events


def replay_run(schedule, initial_side, initial_level, events):
    """Server-side replay.  Returns (score, misses, end_at, hit_limit)."""
    side = initial_side
    level = initial_level
    event_index = 0
    score = 0
    misses = 0
    end_at = 0
    event_count = len(events)

    for item in schedule:
        arrival = int(item["a"])
        while event_index < event_count and events[event_index][0] <= arrival:
            _, side, level = events[event_index]
            event_index += 1

        if side == item["lane"][0] and level == item["lane"][1]:
            score += int(item["pts"])
        else:
            misses += 1

        end_at = arrival
        if misses >= 3:
            return score, misses, end_at, True

    return score, misses, end_at, False


def _ci_get(data, *names):
    if not isinstance(data, dict):
        return None
    lowered = {str(key).lower(): value for key, value in data.items()}
    for name in names:
        value = lowered.get(name.lower())
        if value not in (None, ""):
            return value
    return None


def portal_user_from_self(data):
    if not isinstance(data, dict):
        return None
    # ONLYOFFICE API responses are normally wrapped as
    # {"status": 0, "statusCode": 200, "response": {...}}.  Some builds
    # return the profile object directly.  Handle both forms.
    nested = _ci_get(data, "response")
    if isinstance(nested, dict) and _ci_get(nested, "id", "userId", "user_id"):
        data = nested
    user_id = _ci_get(data, "id", "userId", "user_id")
    if not user_id:
        return None

    name = _ci_get(
        data,
        "displayName",
        "display_name",
        "fullName",
        "full_name",
        "name",
    )
    if not name:
        first = _ci_get(data, "firstName", "first_name") or ""
        last = _ci_get(data, "lastName", "last_name") or ""
        name = (str(first) + " " + str(last)).strip()
    login = _ci_get(data, "userName", "username", "login", "email")
    if not name:
        name = login or str(user_id)

    return {
        "id": str(user_id),
        "name": str(name).strip() or str(user_id),
        "login": str(login or ""),
    }


class Handler(BaseHTTPRequestHandler):
    server_version = "XinHolidayGame/1.0"

    # ------------------------------------------------------------------ HTTP
    def log_message(self, fmt, *args):
        sys.stderr.write(
            "%s - %s\n" % (self.address_string(), fmt % args)
        )

    def send_json(self, status, payload):
        body = json.dumps(
            payload, ensure_ascii=False, separators=(",", ":")
        ).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        try:
            self.wfile.write(body)
        except BrokenPipeError:
            pass

    def read_json(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return None
        if length < 0 or length > MAX_BODY:
            return None
        raw = self.rfile.read(length)
        try:
            return json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            return None

    def do_GET(self):
        path = urllib.parse.urlsplit(self.path).path
        if path == "/api/health":
            self.send_json(200, {"ok": True})
        elif path == "/api/leaderboard":
            self.handle_leaderboard()
        else:
            self.send_json(404, {"ok": False, "error": "not_found"})

    def do_POST(self):
        path = urllib.parse.urlsplit(self.path).path
        if path == "/api/start":
            self.handle_start()
        elif path == "/api/finish":
            self.handle_finish()
        elif path == "/api/claim":
            self.handle_claim()
        else:
            self.send_json(404, {"ok": False, "error": "not_found"})

    # ------------------------------------------------------------------ auth
    def resolve_user(self):
        """Resolve the current portal user through the normal session cookie.

        Community Server accepts the browser's asc_auth_key/session cookies on
        /api/2.0/people/@self.json.  We forward the cookie to the portal API
        over the same public host so no LDAP credentials ever reach this app.
        """
        cookie = self.headers.get("Cookie") or ""
        if not cookie:
            return None

        host = self.headers.get("X-Forwarded-Host") or self.headers.get(
            "Host"
        )
        if not host:
            return None

        proto = (
            self.headers.get("X-Forwarded-Proto") or "https"
        ).split(",")[0].strip()
        schemes = []
        for scheme in (proto, "https", "http"):
            if scheme in ("http", "https") and scheme not in schemes:
                schemes.append(scheme)

        context = ssl._create_unverified_context()
        opener = urllib.request.build_opener(
            urllib.request.ProxyHandler({}),
            urllib.request.HTTPSHandler(context=context),
        )
        for scheme in schemes:
            url = "%s://%s/api/2.0/people/@self.json" % (scheme, host)
            request = urllib.request.Request(
                url,
                headers={
                    "Cookie": cookie,
                    "Accept": "application/json",
                    "User-Agent": "xin-holiday-game/1.0",
                },
            )
            try:
                with opener.open(request, timeout=5) as response:
                    if response.status != 200:
                        continue
                    data = json.loads(response.read().decode("utf-8"))
                    user = portal_user_from_self(data)
                    if user:
                        return user
            except urllib.error.HTTPError as error:
                if error.code in (401, 403):
                    # Try the other scheme as well: TLS may terminate on a
                    # front proxy while the public host is still reachable
                    # over HTTPS, or the reverse.
                    continue
            except Exception:
                continue
        return None

    # --------------------------------------------------------------- handlers
    def handle_start(self):
        try:
            schedule = build_schedule()
            started = now_ms()
            run_id = secrets.token_urlsafe(9)
            token = secrets.token_urlsafe(18)
            items_json = json.dumps(
                schedule, ensure_ascii=False, separators=(",", ":")
            )
            with DB_LOCK, db_session() as db:
                db.execute(
                    "DELETE FROM runs WHERE expires_at < ?", (started,)
                )
                db.execute(
                    """
                    INSERT INTO runs
                        (run_id, token, started_at, expires_at, items,
                         initial_side, initial_level)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        run_id,
                        token,
                        started,
                        started + RUN_TTL_MS,
                        items_json,
                        INITIAL_SIDE,
                        INITIAL_LEVEL,
                    ),
                )
            self.send_json(
                200,
                {
                    "ok": True,
                    "run_id": run_id,
                    "token": token,
                    "initial": {
                        "side": INITIAL_SIDE,
                        "level": INITIAL_LEVEL,
                    },
                    "items": schedule,
                },
            )
        except Exception:
            self.send_json(500, {"ok": False, "error": "start_failed"})

    def load_run(self, run_id):
        with db_session() as db:
            return db.execute(
                "SELECT * FROM runs WHERE run_id = ?", (str(run_id),)
            ).fetchone()

    def handle_finish(self):
        payload = self.read_json()
        if not isinstance(payload, dict):
            self.send_json(400, {"ok": False, "error": "bad_json"})
            return

        run_id = str(payload.get("run_id", ""))
        token = str(payload.get("token", ""))
        events = parse_events(payload.get("events", []))
        end_ms = payload.get("end_ms")
        if events is None:
            self.send_json(400, {"ok": False, "error": "bad_events"})
            return
        try:
            client_end = int(end_ms)
        except (TypeError, ValueError):
            self.send_json(400, {"ok": False, "error": "bad_end"})
            return

        with DB_LOCK, db_session() as db:
            run = db.execute(
                "SELECT * FROM runs WHERE run_id = ?", (run_id,)
            ).fetchone()
            if run is None:
                self.send_json(404, {"ok": False, "error": "run_not_found"})
                return
            if not secrets.compare_digest(str(run["token"]), token):
                self.send_json(403, {"ok": False, "error": "bad_token"})
                return

            if run["finished"]:
                score = int(run["score"] or 0)
                self.send_json(
                    200,
                    {
                        "ok": True,
                        "score": score,
                        "misses": int(run["misses"] or 0),
                        "duration_ms": int(run["duration_ms"] or 0),
                        "saved": bool(score > 0 and run["claimed"]),
                        "new_record": bool(run["new_record"]),
                        "pending": bool(
                            score > 0 and not run["claimed"]
                        ),
                        "auth_required": not bool(run["claimed"]),
                    },
                )
                return

            started = now_ms()
            if run["expires_at"] < started:
                self.send_json(410, {"ok": False, "error": "run_expired"})
                return

            schedule = json.loads(run["items"])
            score, misses, end_at, hit_limit = replay_run(
                schedule,
                run["initial_side"],
                run["initial_level"],
                events,
            )

            # The client must actually have spent the game time in real life.
            # This blocks instant "perfect" results from a crafted request.
            real_elapsed = started - run["started_at"]
            if real_elapsed + 2000 < end_at:
                self.send_json(400, {"ok": False, "error": "too_fast"})
                return
            if abs(client_end - end_at) > 1500:
                self.send_json(400, {"ok": False, "error": "end_mismatch"})
                return

            user = self.resolve_user()
            finished_at = now_ms()
            new_record = False
            if user and score > 0:
                new_record = apply_best(db, user, score, finished_at)
                db.execute(
                    """
                    UPDATE runs SET
                        finished = 1, score = ?, misses = ?,
                        duration_ms = ?, finished_at = ?, user_id = ?,
                        claimed = 1, new_record = ?
                    WHERE run_id = ?
                    """,
                    (
                        score,
                        misses,
                        end_at,
                        finished_at,
                        user["id"],
                        1 if new_record else 0,
                        run_id,
                    ),
                )
            else:
                # Anonymous (usual case on Auth.aspx) or ZERO result.  Keep
                # the run pending so the portal page can claim it after login.
                db.execute(
                    """
                    UPDATE runs SET
                        finished = 1, score = ?, misses = ?,
                        duration_ms = ?, finished_at = ?, user_id = ?,
                        claimed = ?, new_record = 0
                    WHERE run_id = ?
                    """,
                    (
                        score,
                        misses,
                        end_at,
                        finished_at,
                        user["id"] if user else None,
                        1 if user else 0,
                        run_id,
                    ),
                )

        self.send_json(
            200,
            {
                "ok": True,
                "score": score,
                "misses": misses,
                "duration_ms": end_at,
                "saved": bool(user and score > 0),
                "new_record": bool(new_record),
                "pending": bool(not user and score > 0),
                "auth_required": not bool(user),
            },
        )

    def handle_claim(self):
        payload = self.read_json()
        if not isinstance(payload, dict):
            self.send_json(400, {"ok": False, "error": "bad_json"})
            return

        run_id = str(payload.get("run_id", ""))
        token = str(payload.get("token", ""))
        user = self.resolve_user()
        if not user:
            self.send_json(
                401,
                {
                    "ok": False,
                    "error": "not_authenticated",
                    "need_login": True,
                },
            )
            return

        with DB_LOCK, db_session() as db:
            run = db.execute(
                "SELECT * FROM runs WHERE run_id = ?", (run_id,)
            ).fetchone()
            if run is None:
                self.send_json(404, {"ok": False, "error": "run_not_found"})
                return
            if not secrets.compare_digest(str(run["token"]), token):
                self.send_json(403, {"ok": False, "error": "bad_token"})
                return
            if not run["finished"]:
                self.send_json(409, {"ok": False, "error": "not_finished"})
                return
            if run["expires_at"] < now_ms():
                self.send_json(410, {"ok": False, "error": "run_expired"})
                return

            score = int(run["score"] or 0)
            if run["user_id"] and run["claimed"]:
                if run["user_id"] != user["id"]:
                    self.send_json(
                        409, {"ok": False, "error": "claimed_by_another"}
                    )
                    return
                current = best_row(db, user["id"])
                self.send_json(
                    200,
                    {
                        "ok": True,
                        "saved": True,
                        "new_record": bool(run["new_record"]),
                        "score": score,
                        "place": rank_of(db, current) if current else None,
                    },
                )
                return

            if score <= 0:
                db.execute(
                    """
                    UPDATE runs SET user_id = ?, claimed = 1
                    WHERE run_id = ?
                    """,
                    (user["id"], run_id),
                )
                current = best_row(db, user["id"])
                self.send_json(
                    200,
                    {
                        "ok": True,
                        "saved": False,
                        "new_record": False,
                        "score": 0,
                        "reason": "zero",
                        "place": rank_of(db, current) if current else None,
                    },
                )
                return

            new_record = apply_best(
                db, user, score, int(run["finished_at"] or now_ms())
            )
            db.execute(
                """
                UPDATE runs SET user_id = ?, claimed = 1, new_record = ?
                WHERE run_id = ?
                """,
                (user["id"], 1 if new_record else 0, run_id),
            )
            current = best_row(db, user["id"])
            place = rank_of(db, current) if current else None

        self.send_json(
            200,
            {
                "ok": True,
                "saved": True,
                "new_record": bool(new_record),
                "score": score,
                "place": place,
            },
        )

    def handle_leaderboard(self):
        user = self.resolve_user()
        with db_session() as db:
            items = leaderboard_rows(db, 0, 10)
            total = int(
                db.execute("SELECT COUNT(*) FROM bests").fetchone()[0]
            )
            me = None
            around = []
            if user:
                row = best_row(db, user["id"])
                if row:
                    place = rank_of(db, row)
                    me = {
                        "place": place,
                        "name": row["name"],
                        "score": row["score"],
                        "achieved_at": row["achieved_at"],
                    }
                    start = max(1, place - 2)
                    end = min(total, place + 2)
                    around = leaderboard_rows(
                        db, start - 1, max(0, end - start + 1)
                    )
        self.send_json(
            200,
            {
                "ok": True,
                "items": items,
                "me": me,
                "around": around,
                "total": total,
                "authenticated": bool(user),
            },
        )


def main():
    init_db()
    server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    server.daemon_threads = True
    print(
        "xin-holiday-game listening on 127.0.0.1:%d, db=%s"
        % (PORT, DB_PATH),
        flush=True,
    )
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
