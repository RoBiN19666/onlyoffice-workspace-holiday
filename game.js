(function () {
    'use strict';

    if (window.XinGame) return;

    var BUILD = 'v57';
    window.__xinGameBuild = BUILD;

    var API = '/holiday-game/api/';
    var PENDING_KEY = 'xinGamePending';
    var SVG_NS = 'http://www.w3.org/2000/svg';

    // The four trays: two floors, two sides.  Each lane belongs to one of the
    // Foundation's four directions; the golden spiral is a rare bonus.
    var LANES = {
        LT: { x0: 0, y0: 125, x1: 240, y1: 235 },
        RT: { x0: 650, y0: 125, x1: 410, y1: 235 },
        LB: { x0: 0, y0: 360, x1: 240, y1: 335 },
        RB: { x0: 650, y0: 360, x1: 410, y1: 335 }
    };

    var S = {
        open: false,
        opening: false,
        mode: 'idle',
        overlay: null,
        scale: null,
        device: null,
        screen: null,
        message: null,
        itemsLayer: null,
        mascotRoot: null,
        armLeft: null,
        armRight: null,
        feathers: null,
        ribbons: null,
        target: null,
        scoreEl: null,
        pips: [],
        startBtn: null,
        soundBtn: null,
        boardBtn: null,
        closeBtn: null,
        raf: 0,
        side: 'L',
        level: 'B',
        poseSide: -1,
        poseLevel: 0,
        soundOn: true,
        audio: null,
        runId: null,
        token: null,
        schedule: [],
        spawnOrder: [],
        spawnIdx: 0,
        arrivalIdx: 0,
        active: {},
        events: [],
        score: 0,
        misses: 0,
        gameStart: 0,
        endMs: 0,
        duration: 0,
        result: null,
        boardReturnMode: 'idle',
        ending: false,
        previousBodyOverflow: null,
        previousHtmlOverflow: null
    };

    var ITEM_MARKUP = {
        star: '' +
            '<path d="M0 -19 L5.6 -5.8 L19.9 -4.7 L8.9 4.5 L12.2 18.1 L0 10.3 L-12.2 18.1 L-8.9 4.5 L-19.9 -4.7 L-5.6 -5.8 Z" ' +
            'fill="#c69e4b" stroke="#1b1e19" stroke-width="3" stroke-linejoin="round"/>',
        ball:
            '<circle r="16" fill="#d9dfd2" stroke="#1b1e19" stroke-width="3"/>' +
            '<path d="M-12 -9 C-4 -3 5 -3 12 -9 M-12 9 C-4 3 5 3 12 9 M0 -15 C-3 -5 -3 5 0 15" ' +
            'fill="none" stroke="#1b1e19" stroke-width="2.2" stroke-linecap="round"/>' +
            '<circle r="4.3" fill="#c69e4b" stroke="#1b1e19" stroke-width="2"/>',
        note:
            '<path d="M-8 12 L-8 -11 L14 -17 L14 6" fill="none" stroke="#1b1e19" stroke-width="4" stroke-linejoin="round"/>' +
            '<ellipse cx="-13" cy="14" rx="7" ry="5" fill="#c69e4b" stroke="#1b1e19" stroke-width="2.5"/>' +
            '<ellipse cx="9" cy="8" rx="7" ry="5" fill="#c69e4b" stroke="#1b1e19" stroke-width="2.5"/>' +
            '<path d="M-8 -11 L-8 -20 L14 -26 L14 -17" fill="none" stroke="#1b1e19" stroke-width="4"/>',
        gem:
            '<path d="M-16 7 L0 -19 L16 7 L0 19 Z" fill="#c69e4b" stroke="#1b1e19" stroke-width="3" stroke-linejoin="round"/>' +
            '<path d="M-16 7 L0 2 L16 7 M0 -19 L0 2 M-8 -6 L0 2 L8 -6" ' +
            'fill="none" stroke="#1b1e19" stroke-width="2" stroke-linejoin="round"/>',
        spiral:
            '<path d="M2 0 C2 -9 -9 -10 -9 0 C-9 11 8 11 8 0 C8 -15 -17 -15 -17 0 C-17 19 14 19 14 0" ' +
            'fill="none" stroke="#1b1e19" stroke-width="8" stroke-linecap="round"/>' +
            '<path d="M2 0 C2 -9 -9 -10 -9 0 C-9 11 8 11 8 0 C8 -15 -17 -15 -17 0 C-17 19 14 19 14 0" ' +
            'fill="none" stroke="#c69e4b" stroke-width="4" stroke-linecap="round"/>'
    };

    var STATIC_SVG = '' +
        '<g class="xin-game-watermark" opacity=".12" fill="none" stroke="#35422f" stroke-width="2.2" stroke-linecap="round">' +
            '<path d="M345 217 C447 222 444 320 345 320 C198 320 208 160 345 160 C507 160 522 360 345 365 C122 370 111 95 345 95"/>' +
        '</g>' +
        '<g class="xin-game-lanes" fill="none" stroke="#232b20" stroke-width="4" stroke-linecap="round" opacity=".30">' +
            '<path d="M0 125 L240 235"/>' +
            '<path d="M650 125 L410 235"/>' +
            '<path d="M0 360 L240 335"/>' +
            '<path d="M650 360 L410 335"/>' +
        '</g>' +
        '<g class="xin-game-lanes-glow" fill="none" stroke="#eef2e6" stroke-width="1.5" stroke-dasharray="3 9" opacity=".38">' +
            '<path d="M0 125 L240 235"/>' +
            '<path d="M650 125 L410 235"/>' +
            '<path d="M0 360 L240 335"/>' +
            '<path d="M650 360 L410 335"/>' +
        '</g>' +
        '<g id="xin-game-target" opacity="0">' +
            '<circle r="25" fill="none" stroke="#c19a4c" stroke-width="3" stroke-dasharray="6 6"/>' +
            '<circle r="4" fill="#c19a4c"/>' +
        '</g>' +
        '<g id="xin-game-items"></g>' +
        '<g id="xin-game-mascot">' +
            '<g id="xin-game-mascot-root">' +
                '<g id="xin-game-ribbons">' +
                    '<path d="M318 383 C291 396 276 412 284 434" fill="none" stroke="#1b1e19" stroke-width="12" stroke-linecap="round"/>' +
                    '<path d="M318 383 C291 396 276 412 284 434" fill="none" stroke="#c39a4a" stroke-width="6" stroke-linecap="round"/>' +
                    '<path d="M324 386 C311 402 313 418 327 434" fill="none" stroke="#1b1e19" stroke-width="12" stroke-linecap="round"/>' +
                    '<path d="M324 386 C311 402 313 418 327 434" fill="none" stroke="#a13a31" stroke-width="6" stroke-linecap="round"/>' +
                    '<path d="M331 384 C346 401 352 416 342 434" fill="none" stroke="#1b1e19" stroke-width="12" stroke-linecap="round"/>' +
                    '<path d="M331 384 C346 401 352 416 342 434" fill="none" stroke="#4e9089" stroke-width="6" stroke-linecap="round"/>' +
                    '<path d="M336 381 C363 391 379 408 375 428" fill="none" stroke="#1b1e19" stroke-width="12" stroke-linecap="round"/>' +
                    '<path d="M336 381 C363 391 379 408 375 428" fill="none" stroke="#7187a8" stroke-width="6" stroke-linecap="round"/>' +
                '</g>' +
                '<g id="xin-game-arm-left" transform="translate(264 284) rotate(-20)">' +
                    '<path d="M0 0 C-18 4 -36 14 -50 28" fill="none" stroke="#1b1e19" stroke-width="14" stroke-linecap="round"/>' +
                    '<path d="M0 0 C-18 4 -36 14 -50 28" fill="none" stroke="#c39a4a" stroke-width="8" stroke-linecap="round"/>' +
                    '<circle cx="-54" cy="30" r="11" fill="#c39a4a" stroke="#1b1e19" stroke-width="4"/>' +
                '</g>' +
                '<g id="xin-game-arm-right" transform="translate(386 284) rotate(20)">' +
                    '<path d="M0 0 C18 4 36 14 50 28" fill="none" stroke="#1b1e19" stroke-width="14" stroke-linecap="round"/>' +
                    '<path d="M0 0 C18 4 36 14 50 28" fill="none" stroke="#c39a4a" stroke-width="8" stroke-linecap="round"/>' +
                    '<circle cx="54" cy="30" r="11" fill="#c39a4a" stroke="#1b1e19" stroke-width="4"/>' +
                '</g>' +
                '<g id="xin-game-body">' +
                    '<path d="M325 185 L400 284 L325 385 L250 284 Z" fill="#d5dbce" stroke="#1b1e19" stroke-width="5" stroke-linejoin="round"/>' +
                    '<path d="M325 189 L325 382" fill="none" stroke="#1b1e19" stroke-width="2" opacity=".30"/>' +
                    '<path d="M274 231 C281 215 296 210 307 221 C299 232 287 242 274 244 Z" fill="#b97630" stroke="#1b1e19" stroke-width="3.5" stroke-linejoin="round"/>' +
                    '<path d="M344 214 C359 207 377 218 382 234 C369 243 353 237 344 228 Z" fill="#9d3b33" stroke="#1b1e19" stroke-width="3.5" stroke-linejoin="round"/>' +
                    '<path d="M269 311 C283 300 296 305 301 316 C291 327 279 331 268 328 Z" fill="#4e9089" stroke="#1b1e19" stroke-width="3.5" stroke-linejoin="round"/>' +
                    '<circle cx="360" cy="321" r="14" fill="#7187a8" stroke="#1b1e19" stroke-width="3.5"/>' +
                    '<circle cx="360" cy="321" r="5" fill="#d5dbce" opacity=".85"/>' +
                    '<circle cx="289" cy="256" r="16" fill="#eef1e8" stroke="#1b1e19" stroke-width="5"/>' +
                    '<circle cx="361" cy="256" r="16" fill="#eef1e8" stroke="#1b1e19" stroke-width="5"/>' +
                    '<circle cx="292" cy="258" r="7" fill="#161a15"/>' +
                    '<circle cx="364" cy="258" r="7" fill="#161a15"/>' +
                    '<circle cx="295" cy="255" r="2.4" fill="#f2f3ec"/>' +
                    '<circle cx="367" cy="255" r="2.4" fill="#f2f3ec"/>' +
                    '<path d="M299 288 Q325 279 351 288 Q344 322 325 326 Q306 322 299 288 Z" fill="#8d2923" stroke="#1b1e19" stroke-width="4" stroke-linejoin="round"/>' +
                    '<path d="M303 290 Q325 283 347 290 Q335 299 325 297 Q315 299 303 290 Z" fill="#eef1e8"/>' +
                    '<path d="M313 318 Q325 312 337 318" fill="none" stroke="#5a1d1a" stroke-width="2.4" stroke-linecap="round"/>' +
                '</g>' +
                '<g id="xin-game-feathers">' +
                    '<path d="M323 186 C298 171 282 151 278 128 C299 135 316 155 327 181 Z" fill="#4e9089" stroke="#1b1e19" stroke-width="3.5" stroke-linejoin="round"/>' +
                    '<path d="M326 186 C314 153 311 126 318 105 C334 121 342 153 334 184 Z" fill="#c07a33" stroke="#1b1e19" stroke-width="3.5" stroke-linejoin="round"/>' +
                    '<path d="M330 186 C343 154 354 128 370 112 C376 138 360 168 339 186 Z" fill="#9d3b33" stroke="#1b1e19" stroke-width="3.5" stroke-linejoin="round"/>' +
                    '<path d="M335 183 C353 155 371 139 390 131 C388 154 367 176 342 187 Z" fill="#7187a8" stroke="#1b1e19" stroke-width="3.5" stroke-linejoin="round"/>' +
                '</g>' +
            '</g>' +
        '</g>';

    var DEVICE_HTML = '' +
        '<button class="xin-game-close" type="button" aria-label="Закрыть игру">×</button>' +
        '<div class="xin-game-scale">' +
            '<div class="xin-game-device">' +
                '<div class="xin-game-title">Змей ловит таланты</div>' +
                '<button class="xin-game-topbtn xin-game-topbtn-1" id="xin-game-btn-start" type="button">' +
                    '<span class="xin-game-pill"></span><span class="xin-game-toplabel">Игра</span>' +
                '</button>' +
                '<button class="xin-game-topbtn xin-game-topbtn-2" id="xin-game-btn-sound" type="button" aria-pressed="true">' +
                    '<span class="xin-game-pill"></span><span class="xin-game-toplabel">Звук</span>' +
                '</button>' +
                '<button class="xin-game-topbtn xin-game-topbtn-3" id="xin-game-btn-board" type="button">' +
                    '<span class="xin-game-pill"></span><span class="xin-game-toplabel">Рекорды</span>' +
                '</button>' +
                '<div class="xin-game-screen" id="xin-game-screen">' +
                    '<svg class="xin-game-svg" viewBox="0 0 650 444" aria-hidden="true" focusable="false">' +
                        STATIC_SVG +
                    '</svg>' +
                    '<div class="xin-game-hud">' +
                        '<div class="xin-game-brand">ФОНД ЗОЛОТОГО СЕЧЕНИЯ</div>' +
                        '<div class="xin-game-misses"><span>ПРОМАХИ</span><span class="xin-game-pips" id="xin-game-pips">' +
                            '<i class="xin-game-pip"></i><i class="xin-game-pip"></i><i class="xin-game-pip"></i>' +
                        '</span></div>' +
                        '<div class="xin-game-score" id="xin-game-score">0000</div>' +
                    '</div>' +
                    '<div class="xin-game-message" id="xin-game-message"></div>' +
                '</div>' +
                '<button class="xin-game-redbtn xin-game-redbtn-1" type="button" data-side="L" aria-label="Влево">←</button>' +
                '<button class="xin-game-redbtn xin-game-redbtn-2" type="button" data-side="R" aria-label="Вправо">→</button>' +
                '<button class="xin-game-redbtn xin-game-redbtn-3" type="button" data-level="T" aria-label="Верхний этаж">↑</button>' +
                '<button class="xin-game-redbtn xin-game-redbtn-4" type="button" data-level="B" aria-label="Нижний этаж">↓</button>' +
                '<div class="xin-game-side-label xin-game-side-label-left">СТОРОНА</div>' +
                '<div class="xin-game-side-label xin-game-side-label-right">ЭТАЖ</div>' +
                '<div class="xin-game-bottom-label">Игра на экране</div>' +
                '<div class="xin-game-hint">← → — СТОРОНА · ↑ ↓ — ЭТАЖ</div>' +
            '</div>' +
        '</div>';

    function qs(selector, root) {
        return (root || document).querySelector(selector);
    }

    function ensureCss(done) {
        if (document.getElementById('xin-game-css')) {
            done();
            return;
        }
        var link = document.createElement('link');
        link.id = 'xin-game-css';
        link.rel = 'stylesheet';
        link.href = '/holiday/game.css';
        link.onload = done;
        link.onerror = done;
        (document.head || document.documentElement).appendChild(link);
    }

    function fit() {
        if (!S.overlay || !S.scale) return;
        var scale = Math.min(
            1,
            (window.innerWidth - 24) / 1050,
            (window.innerHeight - 24) / 660
        );
        if (!isFinite(scale) || scale <= 0) scale = 1;
        S.scale.style.transform = 'scale(' + scale.toFixed(4) + ')';
    }

    function updateHud() {
        if (S.scoreEl) {
            var text = String(Math.max(0, S.score || 0));
            while (text.length < 4) text = '0' + text;
            S.scoreEl.textContent = text;
        }
        for (var i = 0; i < S.pips.length; i++) {
            if (i < S.misses) S.pips[i].classList.add('is-used');
            else S.pips[i].classList.remove('is-used');
        }
    }

    function setMessageHtml(html) {
        if (!S.message) return;
        S.message.innerHTML = html;
        S.message.classList.add('is-visible');
        if (S.screen) S.screen.classList.remove('is-playing');
        if (S.target) S.target.setAttribute('opacity', '0');
    }

    function hideMessage() {
        if (!S.message) return;
        S.message.classList.remove('is-visible');
        S.message.innerHTML = '';
    }

    function showStartScreen() {
        S.mode = 'idle';
        S.ending = false;
        S.targetWhite = false;
        setMessageHtml(
            '<div class="xin-game-msg-kicker">СЕКРЕТНЫЙ УРОВЕНЬ</div>' +
            '<div class="xin-game-msg-title">Поздравляем!</div>' +
            '<div class="xin-game-msg-text">Вы открыли секретный уровень!</div>' +
            '<div class="xin-game-msg-prize">Наберите <b>1000 очков</b> и вы увидите мультфильм!</div>' +
            '<div class="xin-game-msg-hint">Нажмите «Игра», чтобы начать</div>'
        );
    }

    function rememberPending(score) {
        if (!S.runId || !S.token || !(score > 0)) return;
        try {
            var current = JSON.parse(
                window.localStorage.getItem(PENDING_KEY) || 'null'
            );
            if (!current || !current.score || score > current.score) {
                window.localStorage.setItem(
                    PENDING_KEY,
                    JSON.stringify({
                        run_id: S.runId,
                        token: S.token,
                        score: score,
                        at: Date.now()
                    })
                );
            }
        } catch (error) {
            /* localStorage can be disabled */
        }
    }

    function post(path, payload) {
        return window.fetch(API + path, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload || {})
        }).then(function (response) {
            return response.text().then(function (text) {
                var data = null;
                try {
                    data = text ? JSON.parse(text) : null;
                } catch (error) {
                    data = null;
                }
                if (!response.ok) {
                    var problem = new Error(
                        (data && data.error) || ('HTTP ' + response.status)
                    );
                    problem.status = response.status;
                    problem.data = data;
                    throw problem;
                }
                if (!data) throw new Error('Пустой ответ сервера');
                return data;
            });
        });
    }

    function showStartError() {
        if (!S.open) return;
        S.mode = 'idle';
        setMessageHtml(
            '<div class="xin-game-msg-kicker">СЕКРЕТНЫЙ УРОВЕНЬ</div>' +
            '<div class="xin-game-msg-title">Тишина...</div>' +
            '<div class="xin-game-msg-text">Игровой сервер не отвечает.</div>' +
            '<div class="xin-game-msg-hint">Попробуйте нажать «Игра» ещё раз</div>'
        );
    }

    function clearItems() {
        if (S.itemsLayer) S.itemsLayer.innerHTML = '';
        S.active = {};
    }

    function startGame() {
        if (
            !S.open ||
            S.mode === 'playing' ||
            S.mode === 'finishing' ||
            S.mode === 'loading'
        ) {
            return;
        }
        clearItems();
        S.mode = 'loading';
        S.endMs = 0;
        S.result = null;
        S.events = [];
        S.score = 0;
        S.misses = 0;
        S.spawnIdx = 0;
        S.arrivalIdx = 0;
        S.side = 'L';
        S.level = 'B';
        S.poseSide = -1;
        S.poseLevel = 0;
        S.target.setAttribute('opacity', '0');
        setMessageHtml(
            '<div class="xin-game-msg-kicker">СЕКРЕТНЫЙ УРОВЕНЬ</div>' +
            '<div class="xin-game-msg-title">Готовим</div>' +
            '<div class="xin-game-msg-text">лотки с талантами...</div>'
        );
        updateHud();
        updateMascot(performance.now());

        // AudioContext must be unlocked synchronously by the user's click;
        // the start sound itself plays after the async /api/start response.
        getAudio();

        post('start', {}).then(function (data) {
            if (!S.open) return;
            if (!data.items || !data.initial) {
                throw new Error('Некорректное расписание');
            }
            S.runId = String(data.run_id || '');
            S.token = String(data.token || '');
            S.side = data.initial.side === 'R' ? 'R' : 'L';
            S.level = data.initial.level === 'T' ? 'T' : 'B';
            S.poseSide = S.side === 'L' ? -1 : 1;
            S.poseLevel = S.level === 'T' ? 1 : 0;
            S.schedule = data.items
                .map(function (item, index) {
                    return {
                        a: Number(item.a),
                        s: Number(item.s),
                        lane: String(item.lane),
                        type: String(item.type),
                        pts: Number(item.pts) || 1,
                        idx: index
                    };
                })
                .sort(function (a, b) {
                    return a.a - b.a;
                });
            S.spawnOrder = S.schedule.slice().sort(function (a, b) {
                return a.s - b.s;
            });
            S.spawnIdx = 0;
            S.arrivalIdx = 0;
            S.events = [];
            S.score = 0;
            S.misses = 0;
            S.gameStart = performance.now();
            S.duration = 0;
            S.ending = false;
            S.mode = 'playing';
            S.mascotRoot = qs('#xin-game-mascot-root', S.overlay);
            hideMessage();
            if (S.screen) S.screen.classList.add('is-playing');
            if (S.target) S.target.setAttribute('opacity', '1');
            updateHud();
            updateMascot(performance.now());
            playStart();
        }).catch(function () {
            showStartError();
        });
    }

    function addEvent() {
        if (!S.gameStart) return;
        S.events.push({
            t: Math.max(0, Math.round(performance.now() - S.gameStart)),
            side: S.side,
            level: S.level
        });
    }

    function setSide(side) {
        if (S.mode !== 'playing' || (side !== 'L' && side !== 'R')) return;
        if (S.side === side) return;
        S.side = side;
        addEvent();
        playClick();
    }

    function setLevel(level) {
        if (S.mode !== 'playing' || (level !== 'T' && level !== 'B')) return;
        if (S.level === level) return;
        S.level = level;
        addEvent();
        playClick();
    }

    function spawnItem(item, elapsed) {
        var group = document.createElementNS(SVG_NS, 'g');
        group.setAttribute('class', 'xin-game-item xin-game-item-' + item.type);
        group.innerHTML = ITEM_MARKUP[item.type] || ITEM_MARKUP.star;
        S.itemsLayer.appendChild(group);
        S.active[item.idx] = {
            el: group,
            a: item.a,
            s: item.s,
            lane: item.lane,
            type: item.type,
            pts: item.pts,
            spin: (item.idx * 37) % 360
        };
        positionItem(S.active[item.idx], elapsed);
    }

    function positionItem(record, elapsed) {
        var lane = LANES[record.lane] || LANES.LT;
        var span = Math.max(1, record.a - record.s);
        var progress = (elapsed - record.s) / span;
        if (progress < 0) progress = 0;
        if (progress > 1) progress = 1;
        var x = lane.x0 + (lane.x1 - lane.x0) * progress;
        var y = lane.y0 + (lane.y1 - lane.y0) * progress;
        var spin = record.spin + (record.lane.charAt(0) === 'L' ? 1 : -1) * elapsed * 0.16;
        record.el.setAttribute(
            'transform',
            'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' +
                spin.toFixed(1) + ')'
        );
    }

    function removeItem(record) {
        if (record && record.el && record.el.parentNode) {
            record.el.parentNode.removeChild(record.el);
        }
    }

    function shake() {
        if (!S.device) return;
        S.device.classList.remove('is-miss');
        // restart the CSS animation
        void S.device.offsetWidth;
        S.device.classList.add('is-miss');
    }

    function finishGame(endMs) {
        if (S.mode !== 'playing') return;
        S.ending = true;
        S.endMs = Math.round(endMs);
        S.mode = 'finishing';
        if (S.screen) S.screen.classList.remove('is-playing');
        if (S.target) S.target.setAttribute('opacity', '0');
        clearItems();
        setMessageHtml(
            '<div class="xin-game-msg-kicker">ИГРА ОКОНЧЕНА</div>' +
            '<div class="xin-game-msg-title">Проверяем</div>' +
            '<div class="xin-game-msg-text">результат...</div>'
        );

        post('finish', {
            run_id: S.runId,
            token: S.token,
            events: S.events,
            end_ms: S.endMs
        }).then(function (data) {
            if (!S.open) return;
            S.score = Number(data.score) || 0;
            S.misses = Number(data.misses) || 0;
            S.result = data;
            S.ending = false;
            S.mode = 'over';
            if (data.pending && S.score > 0) {
                rememberPending(S.score);
            }
            updateHud();
            showGameOver(data);
            playOver();
        }).catch(function (problem) {
            if (!S.open) return;
            S.ending = false;
            S.mode = 'over';
            showFinishError(problem);
        });
    }

    function showGameOver(data) {
        var authRequired = Boolean(data.auth_required);
        var pending = Boolean(data.pending);
        var saved = Boolean(data.saved);
        var newRecord = Boolean(data.new_record);
        var score = Number(data.score) || 0;
        var authHint = '';

        if (authRequired) {
            authHint =
                '<div class="xin-game-msg-auth">Войдите в портал под своей учётной записью — и рекорд попадёт в «Золотой фонд».</div>';
        } else if (saved) {
            authHint =
                '<div class="xin-game-msg-small xin-game-msg-good">' +
                (newRecord
                    ? 'Новый рекорд сохранён в «Золотом фонде».'
                    : 'Результат сохранён, но рекорд не улучшен.') +
                '</div>';
        } else if (score === 0) {
            authHint =
                '<div class="xin-game-msg-small">Ноль очков в таблицу не попадает — попробуйте ещё раз.</div>';
        }

        var promise = '';
        if (score >= 1000) {
            promise =
                '<div class="xin-game-msg-small">1000 очков! Мультфильм... В следующий раз.</div>';
        } else if (pending) {
            promise =
                '<div class="xin-game-msg-small">Рекорд пока не сохранён.</div>';
        }

        setMessageHtml(
            '<div class="xin-game-msg-kicker">ИГРА ОКОНЧЕНА</div>' +
            '<div class="xin-game-msg-title">' +
                (newRecord ? 'Новый рекорд!' : 'Результат') +
            '</div>' +
            '<div class="xin-game-msg-score">' + score + '</div>' +
            promise +
            authHint +
            '<div class="xin-game-msg-hint">«Игра» — ещё раз · «Рекорды» — таблица</div>'
        );
    }

    function showFinishError(problem) {
        setMessageHtml(
            '<div class="xin-game-msg-kicker">ИГРА ОКОНЧЕНА</div>' +
            '<div class="xin-game-msg-title">Ошибка</div>' +
            '<div class="xin-game-msg-text">Не удалось проверить результат.</div>' +
            '<div class="xin-game-msg-small">Попробуйте сыграть ещё раз.</div>' +
            '<div class="xin-game-msg-hint">«Игра» — ещё раз</div>'
        );
    }

    function formatDate(value) {
        var date = new Date(
            typeof value === 'number' ? value : String(value || '')
        );
        if (isNaN(date.getTime())) return '';
        function pad(number) {
            return number < 10 ? '0' + number : String(number);
        }
        return pad(date.getDate()) + '.' + pad(date.getMonth() + 1) + '.' + date.getFullYear();
    }

    function renderBoard(items) {
        if (!S.message || S.mode !== 'board') return;
        S.message.innerHTML = '';

        var title = document.createElement('div');
        title.className = 'xin-game-table-title';
        title.textContent = 'Золотой фонд';
        S.message.appendChild(title);

        var subtitle = document.createElement('div');
        subtitle.className = 'xin-game-table-sub';
        subtitle.textContent = '10 лучших результатов · дата установки рекорда';
        S.message.appendChild(subtitle);

        if (!items || !items.length) {
            var empty = document.createElement('div');
            empty.className = 'xin-game-empty';
            empty.textContent = 'Пока никто не установил рекорд.';
            S.message.appendChild(empty);
        } else {
            var wrap = document.createElement('div');
            wrap.className = 'xin-game-table-wrap';
            var table = document.createElement('table');
            table.className = 'xin-game-table';
            var head = document.createElement('thead');
            var headRow = document.createElement('tr');
            [
                ['№', 'xin-game-col-place'],
                ['Имя', ''],
                ['Очки', 'xin-game-col-score'],
                ['Дата', 'xin-game-col-date']
            ].forEach(function (cell) {
                var th = document.createElement('th');
                th.textContent = cell[0];
                if (cell[1]) th.className = cell[1];
                headRow.appendChild(th);
            });
            head.appendChild(headRow);
            table.appendChild(head);
            var body = document.createElement('tbody');
            items.slice(0, 10).forEach(function (item, index) {
                var row = document.createElement('tr');
                var cells = [
                    [String(item.place || index + 1), 'xin-game-col-place'],
                    [String(item.name || '—'), ''],
                    [String(item.score || 0), 'xin-game-col-score'],
                    [formatDate(item.achieved_at), 'xin-game-col-date']
                ];
                cells.forEach(function (cell) {
                    var td = document.createElement('td');
                    td.textContent = cell[0];
                    if (cell[1]) td.className = cell[1];
                    row.appendChild(td);
                });
                body.appendChild(row);
            });
            table.appendChild(body);
            wrap.appendChild(table);
            S.message.appendChild(wrap);
        }

        var back = document.createElement('div');
        back.className = 'xin-game-board-back';
        back.textContent = 'Нажмите «Рекорды», чтобы вернуться';
        S.message.appendChild(back);
        S.message.classList.add('is-visible');
        if (S.screen) S.screen.classList.remove('is-playing');
        if (S.target) S.target.setAttribute('opacity', '0');
    }

    function showBoardLoading() {
        if (S.mode !== 'board') return;
        S.message.innerHTML =
            '<div class="xin-game-msg-kicker">ЗОЛОТОЙ ФОНД</div>' +
            '<div class="xin-game-msg-title">Загрузка</div>' +
            '<div class="xin-game-msg-small">Смотрим рекорды...</div>';
        S.message.classList.add('is-visible');
        if (S.screen) S.screen.classList.remove('is-playing');
        if (S.target) S.target.setAttribute('opacity', '0');
    }

    function openBoard() {
        if (S.mode === 'playing' || S.mode === 'finishing' || S.mode === 'loading') {
            return;
        }
        if (S.mode === 'board') {
            if (S.boardReturnMode === 'over' && S.result) {
                S.mode = 'over';
                if (S.screen) S.screen.classList.remove('is-playing');
                if (S.target) S.target.setAttribute('opacity', '0');
                showGameOver(S.result);
            } else {
                showStartScreen();
            }
            return;
        }
        S.boardReturnMode = S.mode;
        S.mode = 'board';
        showBoardLoading();
        window.fetch(API + 'leaderboard', {
            credentials: 'same-origin',
            headers: { 'Accept': 'application/json' }
        }).then(function (response) {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.json();
        }).then(function (data) {
            if (S.mode !== 'board') return;
            renderBoard((data && data.items) || []);
        }).catch(function () {
            if (S.mode !== 'board') return;
            S.message.innerHTML =
                '<div class="xin-game-msg-kicker">ЗОЛОТОЙ ФОНД</div>' +
                '<div class="xin-game-msg-title">Недоступно</div>' +
                '<div class="xin-game-msg-small">Таблица рекордов сейчас недоступна.</div>';
            S.message.classList.add('is-visible');
        });
    }

    function updateMascot(now) {
        if (!S.mascotRoot) return;
        var targetSide = S.side === 'L' ? -1 : 1;
        var targetLevel = S.level === 'T' ? 1 : 0;
        S.poseSide += (targetSide - S.poseSide) * 0.23;
        S.poseLevel += (targetLevel - S.poseLevel) * 0.23;

        var bob = S.mode === 'playing'
            ? Math.sin(now / 340) * 1.6
            : 0;
        var root =
            'translate(' + (S.poseSide * 8).toFixed(2) + ' ' + bob.toFixed(2) + ') ' +
            'rotate(' + (S.poseSide * 7).toFixed(2) + ' 325 285)';
        S.mascotRoot.setAttribute('transform', root);

        if (S.armLeft) {
            S.armLeft.setAttribute(
                'transform',
                'translate(264 284) rotate(' +
                    (-20 + 100 * S.poseLevel).toFixed(2) + ')'
            );
        }
        if (S.armRight) {
            S.armRight.setAttribute(
                'transform',
                'translate(386 284) rotate(' +
                    (20 - 100 * S.poseLevel).toFixed(2) + ')'
            );
        }
        if (S.feathers) {
            S.feathers.setAttribute(
                'transform',
                'rotate(' + (Math.sin(now / 620) * 2.2).toFixed(2) + ' 325 185)'
            );
        }
        if (S.ribbons) {
            S.ribbons.setAttribute(
                'transform',
                'rotate(' + (Math.sin(now / 760 + 0.7) * -2.6).toFixed(2) + ' 325 382)'
            );
        }
        if (S.target) {
            var x = 325 + S.poseSide * 85;
            var y = 335 - S.poseLevel * 100;
            S.target.setAttribute(
                'transform',
                'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')'
            );
        }
    }

    function updateGame(now) {
        if (S.mode !== 'playing') return;
        var elapsed = now - S.gameStart;
        S.duration = elapsed;

        while (
            S.spawnIdx < S.spawnOrder.length &&
            S.spawnOrder[S.spawnIdx].s <= elapsed
        ) {
            spawnItem(S.spawnOrder[S.spawnIdx], elapsed);
            S.spawnIdx++;
        }

        for (var key in S.active) {
            if (Object.prototype.hasOwnProperty.call(S.active, key)) {
                positionItem(S.active[key], elapsed);
            }
        }

        while (
            S.arrivalIdx < S.schedule.length &&
            S.schedule[S.arrivalIdx].a <= elapsed
        ) {
            var item = S.schedule[S.arrivalIdx++];
            var record = S.active[item.idx];
            if (record) {
                removeItem(record);
                delete S.active[item.idx];
            }

            var caught =
                S.side === item.lane.charAt(0) &&
                S.level === item.lane.charAt(1);
            if (caught) {
                S.score += item.pts;
                playCatch(item.type);
            } else {
                S.misses += 1;
                shake();
                playMiss();
            }
            updateHud();
            if (S.misses >= 3) {
                finishGame(item.a);
                return;
            }
        }

        if (S.arrivalIdx >= S.schedule.length) {
            var last = S.schedule[S.schedule.length - 1];
            finishGame(last ? last.a : elapsed);
        }
    }

    function frame(now) {
        if (!S.open) return;
        if (S.mode === 'playing') updateGame(now);
        updateMascot(now);
        S.raf = window.requestAnimationFrame(frame);
    }

    function getAudio() {
        if (!S.soundOn) return null;
        if (!S.audio) {
            var Ctor = window.AudioContext || window.webkitAudioContext;
            if (!Ctor) return null;
            try {
                S.audio = new Ctor();
            } catch (error) {
                S.audio = null;
                return null;
            }
        }
        if (S.audio.state === 'suspended') {
            try {
                S.audio.resume();
            } catch (error) {
                /* ignore */
            }
        }
        return S.audio;
    }

    function tone(freq, duration, volume, type, delay) {
        var ctx = getAudio();
        if (!ctx) return;
        var start = ctx.currentTime + (delay || 0);
        var oscillator = ctx.createOscillator();
        var gain = ctx.createGain();
        oscillator.type = type || 'square';
        oscillator.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(volume || 0.03, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        oscillator.connect(gain);
        gain.connect(ctx.destination);
        oscillator.start(start);
        oscillator.stop(start + duration + 0.03);
    }

    function playClick() {
        tone(420, 0.035, 0.018, 'square');
    }

    function playCatch(type) {
        var frequencies = {
            star: 620,
            ball: 500,
            note: 740,
            gem: 560,
            spiral: 980
        };
        var freq = frequencies[type] || 620;
        tone(freq, 0.09, 0.035, 'square');
        tone(freq * 1.25, 0.06, 0.02, 'square', 0.055);
    }

    function playMiss() {
        tone(155, 0.16, 0.045, 'sawtooth');
        tone(110, 0.2, 0.03, 'sawtooth', 0.08);
    }

    function playStart() {
        tone(392, 0.09, 0.04, 'square', 0);
        tone(523, 0.09, 0.04, 'square', 0.1);
        tone(659, 0.14, 0.04, 'square', 0.2);
    }

    function playOver() {
        tone(440, 0.12, 0.04, 'square', 0);
        tone(330, 0.12, 0.04, 'square', 0.12);
        tone(220, 0.25, 0.045, 'square', 0.24);
    }

    function updateSoundButton() {
        if (!S.soundBtn) return;
        S.soundBtn.classList.toggle('is-off', !S.soundOn);
        S.soundBtn.setAttribute('aria-pressed', S.soundOn ? 'true' : 'false');
    }

    function toggleSound() {
        S.soundOn = !S.soundOn;
        try {
            window.localStorage.setItem('xinGameSound', S.soundOn ? '1' : '0');
        } catch (error) {
            /* ignore */
        }
        updateSoundButton();
        if (S.soundOn) playClick();
    }

    function onKeyDown(event) {
        if (!S.open) return;
        var key = event.key;
        if (key === 'Escape') {
            event.preventDefault();
            closeGame();
            return;
        }
        if (key === 'ArrowLeft' || key === 'ArrowRight' ||
            key === 'ArrowUp' || key === 'ArrowDown') {
            event.preventDefault();
            if (S.mode !== 'playing') return;
            if (key === 'ArrowLeft') setSide('L');
            else if (key === 'ArrowRight') setSide('R');
            else if (key === 'ArrowUp') setLevel('T');
            else setLevel('B');
            return;
        }
        if (key === 'Enter' || key === ' ') {
            if (S.mode === 'idle' || S.mode === 'over' || S.mode === 'board') {
                event.preventDefault();
                startGame();
            }
        }
    }

    function closeGame() {
        if (!S.open) return;
        S.open = false;
        S.opening = false;
        if (S.raf) {
            window.cancelAnimationFrame(S.raf);
            S.raf = 0;
        }
        document.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('resize', fit);
        if (S.overlay && S.overlay.parentNode) {
            S.overlay.parentNode.removeChild(S.overlay);
        }
        S.overlay = null;
        S.scale = null;
        S.device = null;
        S.screen = null;
        S.message = null;
        S.itemsLayer = null;
        S.mascotRoot = null;
        S.armLeft = null;
        S.armRight = null;
        S.feathers = null;
        S.ribbons = null;
        S.target = null;
        S.scoreEl = null;
        S.pips = [];
        S.mode = 'idle';
        S.ending = false;
        S.runId = null;
        S.token = null;
        S.schedule = [];
        S.spawnOrder = [];
        S.active = {};
        S.events = [];
        if (S.previousBodyOverflow !== null) {
            document.body.style.overflow = S.previousBodyOverflow;
            S.previousBodyOverflow = null;
        }
        if (S.previousHtmlOverflow !== null) {
            document.documentElement.style.overflow = S.previousHtmlOverflow;
            S.previousHtmlOverflow = null;
        }
        if (S.audio) {
            try {
                S.audio.suspend();
            } catch (error) {
                /* ignore */
            }
        }
    }

    function bind() {
        S.closeBtn = qs('.xin-game-close', S.overlay);
        S.startBtn = qs('#xin-game-btn-start', S.overlay);
        S.soundBtn = qs('#xin-game-btn-sound', S.overlay);
        S.boardBtn = qs('#xin-game-btn-board', S.overlay);
        S.scoreEl = qs('#xin-game-score', S.overlay);
        S.pips = Array.prototype.slice.call(
            S.overlay.querySelectorAll('.xin-game-pip')
        );
        S.mascotRoot = qs('#xin-game-mascot-root', S.overlay);
        S.armLeft = qs('#xin-game-arm-left', S.overlay);
        S.armRight = qs('#xin-game-arm-right', S.overlay);
        S.feathers = qs('#xin-game-feathers', S.overlay);
        S.ribbons = qs('#xin-game-ribbons', S.overlay);
        S.target = qs('#xin-game-target', S.overlay);
        S.itemsLayer = qs('#xin-game-items', S.overlay);

        S.closeBtn.addEventListener('click', closeGame);
        S.startBtn.addEventListener('click', startGame);
        S.soundBtn.addEventListener('click', toggleSound);
        S.boardBtn.addEventListener('click', openBoard);
        S.overlay.querySelectorAll('[data-side]').forEach(function (button) {
            button.addEventListener('click', function () {
                setSide(button.getAttribute('data-side'));
            });
        });
        S.overlay.querySelectorAll('[data-level]').forEach(function (button) {
            button.addEventListener('click', function () {
                setLevel(button.getAttribute('data-level'));
            });
        });
    }

    function open() {
        if (S.open || S.opening) return;
        S.opening = true;
        ensureCss(function () {
            S.opening = false;
            if (S.open) return;

            try {
                S.soundOn =
                    window.localStorage.getItem('xinGameSound') !== '0';
            } catch (error) {
                S.soundOn = true;
            }

            var overlay = document.createElement('div');
            overlay.className = 'xin-game-overlay';
            overlay.setAttribute('role', 'dialog');
            overlay.setAttribute('aria-modal', 'true');
            overlay.setAttribute('aria-label', 'Секретный уровень: Змей ловит таланты');
            overlay.innerHTML = DEVICE_HTML;
            document.body.appendChild(overlay);

            S.overlay = overlay;
            S.scale = qs('.xin-game-scale', overlay);
            S.device = qs('.xin-game-device', overlay);
            S.screen = qs('#xin-game-screen', overlay);
            S.message = qs('#xin-game-message', overlay);
            S.startBtn = qs('#xin-game-btn-start', overlay);
            S.lastFocus = document.activeElement;
            S.previousBodyOverflow = document.body.style.overflow;
            S.previousHtmlOverflow = document.documentElement.style.overflow;
            document.body.style.overflow = 'hidden';
            document.documentElement.style.overflow = 'hidden';

            bind();
            updateSoundButton();
            fit();
            window.addEventListener('resize', fit);
            document.addEventListener('keydown', onKeyDown);

            S.open = true;
            S.mode = 'idle';
            S.ending = false;
            S.score = 0;
            S.misses = 0;
            S.side = 'L';
            S.level = 'B';
            S.poseSide = -1;
            S.poseLevel = 0;
            updateHud();
            updateMascot(performance.now());
            showStartScreen();
            S.raf = window.requestAnimationFrame(frame);
        });
    }

    window.XinGame = {
        open: open,
        close: closeGame,
        build: BUILD
    };
})();
