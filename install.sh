#!/usr/bin/env bash
#
# New Year decoration and the secret game for ONLYOFFICE Workspace.
# Copies static files, installs a small leaderboard service and adds nginx
# routes/injection; nothing in the portal itself is modified.
#
set -euo pipefail

WEB_DIR="/var/www/onlyoffice/holiday"
NGINX_INCLUDE="/etc/nginx/includes/onlyoffice-communityserver-98-holiday.conf"
PORTAL_DIR="/var/www/onlyoffice/WebStudio"
GAME_OPT="/opt/xin-holiday-game"
GAME_STATE="/var/lib/xin-holiday-game"
GAME_UNIT="/etc/systemd/system/xin-holiday-game.service"
GAME_PORT="5102"
SERVICE_USER="www-data"

die() { echo "error: $*" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "run as root (sudo ./install.sh)"
[ -d "$PORTAL_DIR" ] || die "ONLYOFFICE portal not found at $PORTAL_DIR"
command -v nginx >/dev/null || die "nginx is required"
command -v python3 >/dev/null || die "python3 is required"
python3 -c "import sys; sys.exit(0 if sys.version_info >= (3, 7) else 1)" || die "python3 >= 3.7 is required"
command -v systemctl >/dev/null || die "systemd is required"
command -v curl >/dev/null || die "curl is required"
nginx -V 2>&1 | grep -q -- "--with-http_sub_module" || die "nginx is built without http_sub_module"

echo "==> installing static files"
install -d -m 755 "$WEB_DIR"
install -m 644 "$(dirname "$0")/holiday.css" "$WEB_DIR/holiday.css"
install -m 644 "$(dirname "$0")/holiday.js" "$WEB_DIR/holiday.js"
install -m 644 "$(dirname "$0")/mascot.svg" "$WEB_DIR/mascot.svg"
install -m 644 "$(dirname "$0")/game.css" "$WEB_DIR/game.css"
install -m 644 "$(dirname "$0")/game.js" "$WEB_DIR/game.js"
install -m 644 "$(dirname "$0")/game-mascot.svg" "$WEB_DIR/game-mascot.svg"
install -m 644 "$(dirname "$0")/game-lcd.otf" "$WEB_DIR/game-lcd.otf"
install -m 644 "$(dirname "$0")/game-lcd-LICENSE.txt" "$WEB_DIR/game-lcd-LICENSE.txt"
install -m 644 "$(dirname "$0")/game-lcd-digits.woff2" "$WEB_DIR/game-lcd-digits.woff2"
install -m 644 "$(dirname "$0")/game-lcd-digits-LICENSE.txt" "$WEB_DIR/game-lcd-digits-LICENSE.txt"
install -m 644 "$(dirname "$0")/game-lcd-latin.woff2" "$WEB_DIR/game-lcd-latin.woff2"
install -m 644 "$(dirname "$0")/game-lcd-latin-LICENSE.txt" "$WEB_DIR/game-lcd-latin-LICENSE.txt"
sed -i '1s/^\xEF\xBB\xBF//' "$WEB_DIR/holiday.css" "$WEB_DIR/holiday.js" "$WEB_DIR/game.css" "$WEB_DIR/game.js" "$WEB_DIR/game-mascot.svg"

echo "==> installing game service"
install -d -m 755 "$GAME_OPT"
install -d -m 750 -o "$SERVICE_USER" -g "$SERVICE_USER" "$GAME_STATE"
chown -R "$SERVICE_USER:$SERVICE_USER" "$GAME_STATE"
install -m 644 "$(dirname "$0")/server/game_server.py" "$GAME_OPT/game_server.py"
install -m 644 "$(dirname "$0")/systemd/xin-holiday-game.service" "$GAME_UNIT"
sed -i '1s/^\xEF\xBB\xBF//' "$GAME_OPT/game_server.py" "$GAME_UNIT"
sed -i "s/__PORT__/$GAME_PORT/" "$GAME_UNIT"
systemctl daemon-reload
systemctl enable xin-holiday-game >/dev/null 2>&1 || true
systemctl restart xin-holiday-game

echo "==> configuring nginx"
install -m 644 "$(dirname "$0")/nginx/onlyoffice-communityserver-98-holiday.conf" "$NGINX_INCLUDE"
sed -i '1s/^\xEF\xBB\xBF//' "$NGINX_INCLUDE"
nginx -t
systemctl reload nginx

health=""
for _ in 1 2 3 4 5 6 7 8 9 10; do
  health="$(curl -sS -m 2 "http://127.0.0.1:$GAME_PORT/api/health" || true)"
  [ "$health" = '{"ok":true}' ] && break
  sleep 0.5
done
[ "$health" = '{"ok":true}' ] || die "game service did not come up (health='$health')"

cat <<'EOF'

Installed.

Reload the portal with Ctrl+F5. You should see:
  - snow, a garland strip on top, a Christmas tree in the bottom-left corner;
  - a snowflake button in the bottom-right corner to turn it off for yourself;
  - a one-time greeting "С Наступающим Новым Годом!" with a salute on the first visit.

Secret game:
  7 rapid clicks on the kite on the login page open the retro handheld.
  The "Таблица рекордов" table stores each portal user's best score and the date
  it was set.  A game played before login is saved automatically after the
  successful login in the same browser.

Per-user state: localStorage xinNYOff = "1" (off), xinNYGreet = "1" (greeting seen).
To see the greeting again in a browser: localStorage.removeItem('xinNYGreet') and reload.

Full removal: sudo ./uninstall.sh
EOF
