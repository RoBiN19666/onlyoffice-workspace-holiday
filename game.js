(function () {
    'use strict';

    if (window.XinGame) return;

    var BUILD = 'v80';
    window.__xinGameBuild = BUILD;

    var API = '/holiday-game/api/';
    var PENDING_KEY = 'xinGamePending';
    var SVG_NS = 'http://www.w3.org/2000/svg';
    var MASCOT_SVG_TEXT = null;
    var SIDE_SHIFT = 681.82;
    var ITEM_FRAME_COUNT = 6;

    // The four conveyors: two floors, two sides.  Each lane belongs to one of the
    // Foundation's four directions; the golden spiral is a rare bonus.
    var LANES = {
        LT: { x0: 75, y0: 174, x1: 190, y1: 282 },
        RT: { x0: 575, y0: 174, x1: 460, y1: 282 },
        LB: { x0: 75, y0: 330, x1: 190, y1: 324 },
        RB: { x0: 575, y0: 330, x1: 460, y1: 324 }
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
        ghostLeft: null,
        ghostRight: null,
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
        boardData: null,
        boardView: 'top',
        ending: false,
        previousBodyOverflow: null,
        previousHtmlOverflow: null
    };

    var ITEM_MARKUP = {
        star: '<path d="M0 -21 L6.2 -6.5 L21.9 -5.1 L9.8 5 L13.4 20 L0 11.4 L-13.4 20 L-9.8 5 L-21.9 -5.1 L-6.2 -6.5 Z" fill="#1c201a"/>' +
            '<path d="M0 -12.5 L3.5 -4.2 L12.5 -3.2 L5.8 2.5 L7.8 11.3 L0 6.5 L-7.8 11.3 L-5.8 2.5 L-12.5 -3.2 L-3.5 -4.2 Z" fill="#b7beb1"/>',
        ball:
            '<circle r="18" fill="#eef1e8" stroke="#1c201a" stroke-width="3"/>' +
            '<path d="M0 -8 L7.6 -2.5 L4.7 6.5 L-4.7 6.5 L-7.6 -2.5 Z" fill="#1c201a"/>' +
            '<path d="M0 -8 L0 -18 M7.6 -2.5 L16.4 -5.8 M4.7 6.5 L11.6 14 M-4.7 6.5 L-11.6 14 M-7.6 -2.5 L-16.4 -5.8" ' +
            'fill="none" stroke="#1c201a" stroke-width="2.2" stroke-linecap="round"/>',
        note:
            '<ellipse cx="-11" cy="13" rx="9" ry="6.7" transform="rotate(-18 -11 13)" fill="#1c201a"/>' +
            '<path d="M-3 13 L-3 -18" fill="none" stroke="#1c201a" stroke-width="5.5" stroke-linecap="round"/>' +
            '<path d="M-3 -18 C4 -14 10 -10 17 -6 L17 3 C10 -1 4 -4 -3 -6 Z" fill="#1c201a"/>',
        gem:
            '<path d="M-18 8 L0 -21 L18 8 L0 20 Z" fill="#1c201a" stroke="#1c201a" stroke-width="2" stroke-linejoin="round"/>' +
            '<path d="M-18 8 L0 3 L18 8 M0 -21 L0 3 M-9 -7 L0 3 L9 -7" ' +
            'fill="none" stroke="#b7beb1" stroke-width="2.2" stroke-linejoin="round"/>',
        spiral:
            '<path d="M2 0 C2 -10 -10 -11 -10 0 C-10 12 9 12 9 0 C9 -17 -19 -17 -19 0 C-19 21 15 21 15 0" ' +
            'fill="none" stroke="#1c201a" stroke-width="5.5" stroke-linecap="round"/>'
    };

    var STATIC_SVG = `
        <g class="xin-game-watermark" opacity=".13" fill="none" stroke="#252c21" stroke-width="2.2" stroke-linecap="round">
            <path d="M345 217 C447 222 444 320 345 320 C198 320 208 160 345 160 C507 160 522 360 345 365 C122 370 111 95 345 95"/>
        </g>
        <g class="xin-game-stars" fill="#9a8550" opacity=".42">
            <use href="#xin-game-star-shape" transform="translate(110 112) scale(.55)"/>
            <use href="#xin-game-star-shape" transform="translate(150 140) scale(.38)"/>
            <use href="#xin-game-star-shape" transform="translate(205 96) scale(.5)"/>
            <use href="#xin-game-star-shape" transform="translate(255 58) scale(.6)"/>
            <use href="#xin-game-star-shape" transform="translate(310 122) scale(.45)"/>
            <use href="#xin-game-star-shape" transform="translate(360 86) scale(.5)"/>
            <use href="#xin-game-star-shape" transform="translate(410 48) scale(.6)"/>
            <use href="#xin-game-star-shape" transform="translate(455 108) scale(.42)"/>
            <use href="#xin-game-star-shape" transform="translate(505 74) scale(.55)"/>
            <use href="#xin-game-star-shape" transform="translate(555 130) scale(.5)"/>
            <use href="#xin-game-star-shape" transform="translate(600 94) scale(.4)"/>
            <use href="#xin-game-star-shape" transform="translate(90 156) scale(.35)"/>
            <use href="#xin-game-star-shape" transform="translate(575 156) scale(.35)"/>
            <use href="#xin-game-star-shape" transform="translate(330 40) scale(.32)"/>
            <use href="#xin-game-star-shape" transform="translate(480 150) scale(.35)"/>
            <circle cx="138" cy="64" r="1.3"/>
            <circle cx="235" cy="118" r=".9"/>
            <circle cx="385" cy="120" r="1.1"/>
            <circle cx="455" cy="160" r=".9"/>
            <circle cx="280" cy="160" r=".8"/>
            <circle cx="48" cy="96" r="1.2"/>
        </g>
        <g class="xin-game-floor">
            <path d="M12 392 H638" fill="none" stroke="#5c7860" stroke-width="2.2" opacity=".5"/>
            <rect x="12" y="392" width="626" height="14" fill="url(#xin-game-floor-hatch)"/>
            <path d="M12 434 H638" fill="none" stroke="#5c7860" stroke-width="1" stroke-dasharray="2 10" opacity=".36"/>
        </g>
        <g class="xin-game-floor-stars" fill="#5c7860" opacity=".42">
            <use href="#xin-game-star-shape" transform="translate(82 424) scale(.5)"/>
            <use href="#xin-game-star-shape" transform="translate(190 432) scale(.4)"/>
            <use href="#xin-game-star-shape" transform="translate(300 416) scale(.55)"/>
            <use href="#xin-game-star-shape" transform="translate(410 434) scale(.45)"/>
            <use href="#xin-game-star-shape" transform="translate(520 424) scale(.5)"/>
            <use href="#xin-game-star-shape" transform="translate(600 438) scale(.4)"/>
            <circle cx="240" cy="428" r="1.2"/>
            <circle cx="450" cy="414" r="1.1"/>
        </g>
        <g class="xin-game-supports">
            <rect x="72" y="174" width="6" height="218" rx="2" fill="#e7ebdf" stroke="#20261d" stroke-width="2"/>
            <rect x="127" y="226" width="6" height="166" rx="2" fill="#e7ebdf" stroke="#20261d" stroke-width="2"/>
            <rect x="60" y="386" width="80" height="6" rx="2" fill="#1c201a"/>
            <path d="M66 386 L75 378 L84 386 M121 386 L130 378 L139 386" fill="none" stroke="#1c201a" stroke-width="2" stroke-linejoin="round"/>
            <rect x="572" y="174" width="6" height="218" rx="2" fill="#e7ebdf" stroke="#20261d" stroke-width="2"/>
            <rect x="517" y="226" width="6" height="166" rx="2" fill="#e7ebdf" stroke="#20261d" stroke-width="2"/>
            <rect x="510" y="386" width="80" height="6" rx="2" fill="#1c201a"/>
            <path d="M516 386 L525 378 L534 386 M571 386 L580 378 L589 386" fill="none" stroke="#1c201a" stroke-width="2" stroke-linejoin="round"/>
        </g>
        <g class="xin-game-mascot-ghosts" aria-hidden="true" transform="translate(325 285) scale(0.11) translate(-830 -1050)">
            <g id="xin-game-ghost-left" class="xin-game-ghost" transform="translate(-681.82 0) rotate(-7 830 1050)">
                <image href="/holiday/game-mascot.svg" x="0" y="0" width="1660" height="2433" filter="url(#xin-game-ghost-filter)"/>
            </g>
            <g id="xin-game-ghost-right" class="xin-game-ghost" transform="translate(681.82 0) rotate(7 830 1050) translate(830 0) scale(-1 1) translate(-830 0)">
                <image href="/holiday/game-mascot.svg" x="0" y="0" width="1660" height="2433" filter="url(#xin-game-ghost-filter)"/>
            </g>
        </g>
        <g id="xin-game-conveyors"></g>
        <defs>
            <filter id="xin-game-ghost-filter" color-interpolation-filters="sRGB">
                <feColorMatrix type="luminanceToAlpha" in="SourceGraphic" result="luma"/>
                <feComponentTransfer in="luma" result="dark">
                    <feFuncA type="table" tableValues="1 1 0.35 0 0 0"/>
                </feComponentTransfer>
                <feFlood flood-color="#7b8176" result="color"/>
                <feComposite in="color" in2="dark" operator="in" result="ghost"/>
                <feComposite in="ghost" in2="SourceGraphic" operator="in"/>
            </filter>
            <filter id="xin-game-mascot-ink" color-interpolation-filters="sRGB">
                <feColorMatrix type="luminanceToAlpha" in="SourceGraphic" result="luma"/>
                <feComponentTransfer in="luma" result="dark">
                    <feFuncA type="table" tableValues="1 1 0.35 0 0 0"/>
                </feComponentTransfer>
                <feFlood flood-color="#0f130e" result="inkColor"/>
                <feComposite in="inkColor" in2="dark" operator="in" result="ink"/>
                <feComposite in="ink" in2="SourceGraphic" operator="in"/>
            </filter>
            <filter id="xin-game-chest-contour" color-interpolation-filters="sRGB">
                <feMorphology in="SourceAlpha" operator="dilate" radius="2.5" result="expanded"/>
                <feFlood flood-color="#0f130e" result="outlineColor"/>
                <feComposite in="outlineColor" in2="expanded" operator="in" result="outline"/>
                <feMerge>
                    <feMergeNode in="outline"/>
                    <feMergeNode in="SourceGraphic"/>
                </feMerge>
            </filter>
            <g id="xin-game-star-shape">
                <path d="M0 -7 L1.8 -1.8 L7 0 L1.8 1.8 L0 7 L-1.8 1.8 L-7 0 L-1.8 -1.8 Z"/>
            </g>
            <pattern id="xin-game-floor-hatch" width="26" height="14" patternUnits="userSpaceOnUse">
                <path d="M4 12 L10 2" fill="none" stroke="#5c7860" stroke-width="1.3" opacity=".42"/>
            </pattern>
            <g id="xin-game-source">
                <g transform="rotate(-13 0 1)">
                    <path d="M-33 -10 L-33 -41 Q-33 -54 0 -54 Q33 -54 33 -41 L33 -10 Z" fill="#a7a58c" stroke="#1c201a" stroke-width="3" stroke-linejoin="round"/>
                    <path d="M-25 -16 L-25 -38 Q-25 -46 0 -46 Q25 -46 25 -38 L25 -16 Z" fill="#d0cdb7" stroke="#1c201a" stroke-width="1.8" stroke-linejoin="round"/>
                    <path d="M-30 -24 H30" fill="none" stroke="#1c201a" stroke-width="2.2"/>
                </g>
                <ellipse cx="0" cy="0" rx="35" ry="13" fill="#1c201a"/>
                <path d="M-36 4 L-36 34 Q-36 43 -27 43 L27 43 Q36 43 36 34 L36 4 Q0 -6 -36 4 Z" fill="#bbb89f" stroke="#1c201a" stroke-width="3" stroke-linejoin="round"/>
                <path d="M-22 5 V42 M22 5 V42" fill="none" stroke="#20251e" stroke-width="6"/>
                <rect x="-10" y="6" width="20" height="15" rx="3" fill="#1c201a"/>
                <circle cx="0" cy="12" r="2.6" fill="#e9e5d2"/>
                <path d="M0 13 V18" stroke="#e9e5d2" stroke-width="2" stroke-linecap="round"/>
                <path d="M-32 -2 Q0 -11 32 -2" fill="none" stroke="#e9e5d2" stroke-width="1.4" opacity=".55"/>
            </g>
        </defs>
        <g class="xin-game-source-layer">
            <use href="#xin-game-source" transform="translate(39 174)"/>
            <use href="#xin-game-source" transform="translate(611 174) scale(-1 1)"/>
            <use href="#xin-game-source" transform="translate(39 330)"/>
            <use href="#xin-game-source" transform="translate(611 330) scale(-1 1)"/>
        </g>
        <g id="xin-game-items"></g>
        <g id="xin-game-mascot-host" transform="translate(325 285) scale(0.11) translate(-830 -1050)"></g>
    `;

    var DEVICE_HTML = '' +
        '<button class="xin-game-close" type="button" aria-label="Закрыть игру">×</button>' +
        '<div class="xin-game-scale">' +
            '<div class="xin-game-device">' +
                '<div class="xin-game-case-line" aria-hidden="true"></div>' +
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
                        '<div class="xin-game-brand">ФОНД «ЗОЛОТОЕ СЕЧЕНИЕ»</div>' +
                        '<div class="xin-game-misses"><span>ПРОМАХИ</span><span class="xin-game-pips" id="xin-game-pips">' +
                            '<i class="xin-game-pip"></i><i class="xin-game-pip"></i><i class="xin-game-pip"></i>' +
                        '</span></div>' +
                        '<div class="xin-game-score" id="xin-game-score">0000</div>' +
                    '</div>' +
                    '<div class="xin-game-message" id="xin-game-message"></div>' +
                '</div>' +
                '<span class="xin-game-redwell xin-game-redwell-1" aria-hidden="true"></span>' +
                '<span class="xin-game-redwell xin-game-redwell-2" aria-hidden="true"></span>' +
                '<span class="xin-game-redwell xin-game-redwell-3" aria-hidden="true"></span>' +
                '<span class="xin-game-redwell xin-game-redwell-4" aria-hidden="true"></span>' +
                '<button class="xin-game-redbtn xin-game-redbtn-1" type="button" data-side="L" aria-label="Влево"></button>' +
                '<button class="xin-game-redbtn xin-game-redbtn-2" type="button" data-side="R" aria-label="Вправо"></button>' +
                '<button class="xin-game-redbtn xin-game-redbtn-3" type="button" data-level="T" aria-label="Верхний этаж"></button>' +
                '<button class="xin-game-redbtn xin-game-redbtn-4" type="button" data-level="B" aria-label="Нижний этаж"></button>' +
                '<span class="xin-game-redarrow xin-game-redarrow-1" aria-hidden="true"></span>' +
                '<span class="xin-game-redarrow xin-game-redarrow-2" aria-hidden="true"></span>' +
                '<span class="xin-game-redarrow xin-game-redarrow-3" aria-hidden="true"></span>' +
                '<span class="xin-game-redarrow xin-game-redarrow-4" aria-hidden="true"></span>' +
                '<div class="xin-game-bottom-label">Игра на экране</div>' +
                '<div class="xin-game-hint">Управление на стрелочки</div>' +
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
        if (S.target) S.target.setAttribute('opacity', '0');
        setMessageHtml(
            '<div class="xin-game-msg-kicker">СЕКРЕТНЫЙ УРОВЕНЬ</div>' +
            '<div class="xin-game-msg-title">Готовим</div>' +
            '<div class="xin-game-msg-text">конвейеры с талантами...</div>'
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
        updateMascot(performance.now());
    }

    function setLevel(level) {
        if (S.mode !== 'playing' || (level !== 'T' && level !== 'B')) return;
        if (S.level === level) return;
        S.level = level;
        addEvent();
        playClick();
        updateMascot(performance.now());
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
            lastFrame: null
        };
        positionItem(S.active[item.idx], elapsed);
    }

    function positionItem(record, elapsed) {
        var lane = LANES[record.lane] || LANES.LT;
        var span = Math.max(1, record.a - record.s);
        var progress = (elapsed - record.s) / span;
        if (progress < 0) progress = 0;
        if (progress > 1) progress = 1;
        var frame = Math.min(
            ITEM_FRAME_COUNT - 1,
            Math.floor(progress * ITEM_FRAME_COUNT)
        );
        if (record.lastFrame === frame) return;
        record.lastFrame = frame;
        var slot = frame / (ITEM_FRAME_COUNT - 1);
        var x = lane.x0 + (lane.x1 - lane.x0) * slot;
        var y = lane.y0 + (lane.y1 - lane.y0) * slot;
        record.el.setAttribute(
            'transform',
            'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'
        );
    }

    function removeItem(record) {
        if (record && record.el && record.el.parentNode) {
            record.el.parentNode.removeChild(record.el);
        }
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
                '<div class="xin-game-msg-auth">Войдите в портал под своей учётной записью — рекорд сохранится в таблице рейтинга.</div>';
        } else if (saved) {
            authHint =
                '<div class="xin-game-msg-small xin-game-msg-good">' +
                (newRecord
                    ? 'Новый рекорд сохранён в таблице рекордов.'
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

    function switchBoardView(view) {
        S.boardView = view === 'around' ? 'around' : 'top';
        renderBoard();
    }

    function addBoardButton(parent, label, view) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'xin-game-board-btn';
        button.textContent = label;
        button.addEventListener('click', function () {
            switchBoardView(view);
        });
        parent.appendChild(button);
    }

    function renderBoard() {
        if (!S.message || S.mode !== 'board' || !S.boardData) return;
        var data = S.boardData;
        var me = data.me || null;
        var around = data.around || [];
        var showAround = S.boardView === 'around' && around.length > 0;
        var rows = showAround ? around.slice(0, 5) : (data.items || []).slice(0, 10);
        var total = data.total || 0;
        S.message.innerHTML = '';

        var title = document.createElement('div');
        title.className = 'xin-game-table-title';
        title.textContent = 'Таблица рекордов';
        S.message.appendChild(title);

        var subtitle = document.createElement('div');
        subtitle.className = 'xin-game-table-sub';
        subtitle.textContent = showAround
            ? 'Ваше место и соседи'
            : '10 лучших результатов';
        S.message.appendChild(subtitle);

        var bar = document.createElement('div');
        bar.className = 'xin-game-board-bar';
        var summary = document.createElement('span');
        summary.className = 'xin-game-board-summary';
        if (me) {
            summary.textContent =
                'Ваше место: ' + me.place +
                (total ? ' из ' + total : '');
        } else if (data.authenticated) {
            summary.textContent = 'У вас пока нет рекорда.';
        } else {
            summary.textContent =
                'Войдите под своей учётной записью, чтобы увидеть своё место.';
        }
        bar.appendChild(summary);
        if (me) {
            if (showAround) {
                addBoardButton(bar, 'Топ-10', 'top');
            } else if (me.place > 10) {
                addBoardButton(bar, 'К моему месту', 'around');
            }
        }
        S.message.appendChild(bar);

        if (!rows.length) {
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
            rows.forEach(function (item, index) {
                var row = document.createElement('tr');
                if (me && Number(item.place) === Number(me.place)) {
                    row.className = 'xin-game-me-row';
                }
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

        S.message.classList.add('is-visible');
        if (S.screen) S.screen.classList.remove('is-playing');
        if (S.target) S.target.setAttribute('opacity', '0');
    }

    function showBoardLoading() {
        if (S.mode !== 'board') return;
        S.message.innerHTML =
            '<div class="xin-game-msg-kicker">ТАБЛИЦА РЕКОРДОВ</div>' +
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
        S.boardData = null;
        S.boardView = 'top';
        showBoardLoading();
        window.fetch(API + 'leaderboard', {
            credentials: 'same-origin',
            headers: { 'Accept': 'application/json' }
        }).then(function (response) {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.json();
        }).then(function (data) {
            if (S.mode !== 'board') return;
            S.boardData = data || {};
            S.boardView =
                S.boardData.me && S.boardData.me.place > 10
                    ? 'around'
                    : 'top';
            renderBoard();
        }).catch(function () {
            if (S.mode !== 'board') return;
            S.message.innerHTML =
                '<div class="xin-game-msg-kicker">ТАБЛИЦА РЕКОРДОВ</div>' +
                '<div class="xin-game-msg-title">Недоступно</div>' +
                '<div class="xin-game-msg-small">Таблица рекордов сейчас недоступна.</div>';
            S.message.classList.add('is-visible');
        });
    }

    function updateMascot(now) {
        if (!S.mascotRoot) return;
        var targetSide = S.side === 'L' ? -1 : 1;
        var targetLevel = S.level === 'T' ? 1 : 0;
        S.poseSide = targetSide;
        S.poseLevel = targetLevel;
        var flip = -S.poseSide;
        var root =
            'translate(' + (S.poseSide * SIDE_SHIFT).toFixed(2) + ' ' +
            '0) ' +
            'rotate(' + (S.poseSide * 7).toFixed(2) + ' 830 1050) ' +
            'translate(830 0) scale(' + flip.toFixed(3) + ' 1) translate(-830 0)';
        S.mascotRoot.setAttribute('transform', root);

        if (S.ghostLeft) {
            S.ghostLeft.style.opacity = S.side === 'L' ? '0' : '';
        }
        if (S.ghostRight) {
            S.ghostRight.style.opacity = S.side === 'R' ? '0' : '';
        }

        if (S.armLeft) {
            S.armLeft.setAttribute(
                'transform',
                'rotate(' +
                    (-60 + 120 * S.poseLevel).toFixed(2) + ' 480 1280)'
            );
        }
        if (S.armRight) {
            S.armRight.setAttribute(
                'transform',
                'rotate(' +
                    (60 - 120 * S.poseLevel).toFixed(2) + ' 1180 1280)'
            );
        }
        if (S.target) {
            var x = 325 + S.poseSide * 85;
            var y = 350 - S.poseLevel * 100;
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
        S.boardData = null;
        S.boardView = 'top';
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
        S.ghostLeft = qs('#xin-game-ghost-left', S.overlay);
        S.ghostRight = qs('#xin-game-ghost-right', S.overlay);
        S.armLeft = qs('#xin-game-arm-left', S.overlay);
        S.armRight = qs('#xin-game-arm-right', S.overlay);
        S.feathers = qs('#xin-game-art-top', S.overlay);
        S.ribbons = qs('#xin-game-art-bottom', S.overlay);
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

    function loadMascotAsset(done) {
        if (MASCOT_SVG_TEXT) {
            done(true);
            return;
        }
        window.fetch('/holiday/game-mascot.svg', {
            credentials: 'same-origin'
        }).then(function (response) {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.text();
        }).then(function (text) {
            MASCOT_SVG_TEXT = text;
            done(true);
        }).catch(function () {
            done(false);
        });
    }

    function mountMascot(overlay) {
        if (!MASCOT_SVG_TEXT) return false;
        var host = qs('#xin-game-mascot-host', overlay);
        if (!host) return false;
        try {
            var parsed = new DOMParser().parseFromString(
                MASCOT_SVG_TEXT, 'image/svg+xml'
            );
            var root = parsed.querySelector('#xin-game-mascot-root');
            if (!root) return false;
            var mounted = document.importNode(root, true);
            host.appendChild(mounted);
            var contourPoints = mounted.querySelector('#xin-game-body-clip polygon');
            if (contourPoints) {
                var contour = document.createElementNS(
                    'http://www.w3.org/2000/svg', 'polygon'
                );
                contour.setAttribute('class', 'xin-game-mascot-contour');
                contour.setAttribute('points', contourPoints.getAttribute('points'));
                contour.setAttribute('fill', 'none');
                contour.setAttribute('stroke', '#0f130e');
                contour.setAttribute('stroke-width', '40');
                contour.setAttribute('stroke-linejoin', 'round');
                contour.setAttribute('pointer-events', 'none');
                mounted.appendChild(contour);
            }
            return true;
        } catch (error) {
            return false;
        }
    }

    function buildConveyors(overlay) {
        var layer = qs('#xin-game-conveyors', overlay);
        if (!layer) return;
        var out = '';
        Object.keys(LANES).forEach(function (name) {
            var lane = LANES[name];
            var dx = lane.x1 - lane.x0;
            var dy = lane.y1 - lane.y0;
            var length = Math.sqrt(dx * dx + dy * dy) || 1;
            var ux = dx / length;
            var uy = dy / length;
            var px = -uy;
            var py = ux;
            out += '<g class="xin-game-conveyor xin-game-conveyor-' + name + '">';
            out += '<path d="M' + lane.x0 + ' ' + lane.y0 + ' L' + lane.x1 + ' ' + lane.y1 +
                '" fill="none" stroke="#20261d" stroke-width="16" stroke-linecap="round"/>';
            out += '<path d="M' + lane.x0 + ' ' + lane.y0 + ' L' + lane.x1 + ' ' + lane.y1 +
                '" fill="none" stroke="#aab1a5" stroke-width="10" stroke-linecap="round"/>';
            out += '<path d="M' + lane.x0 + ' ' + lane.y0 + ' L' + lane.x1 + ' ' + lane.y1 +
                '" fill="none" stroke="#e5eadc" stroke-width="1.2" stroke-dasharray="2 9" opacity=".45"/>';
            for (var d = 10; d < length - 10; d += 14) {
                var cx = lane.x0 + ux * d;
                var cy = lane.y0 + uy * d;
                var half = 5.2;
                out += '<path d="M' + (cx - px * half).toFixed(1) + ' ' +
                    (cy - py * half).toFixed(1) + ' L' + (cx + px * half).toFixed(1) + ' ' +
                    (cy + py * half).toFixed(1) +
                    '" fill="none" stroke="#20261d" stroke-width="1.4" opacity=".5"/>';
            }
            [[lane.x0, lane.y0], [lane.x1, lane.y1]].forEach(function (point) {
                var cx = point[0];
                var cy = point[1];
                out += '<circle cx="' + cx + '" cy="' + cy +
                    '" r="8.6" fill="#e7ebdf" stroke="#20261d" stroke-width="2.4"/>';
                out += '<circle cx="' + cx + '" cy="' + cy +
                    '" r="3.2" fill="#20261d"/>';
                out += '<path d="M' + (cx - 5.5) + ' ' + cy + ' H' + (cx + 5.5) +
                    ' M' + cx + ' ' + (cy - 5.5) + ' V' + (cy + 5.5) +
                    '" fill="none" stroke="#20261d" stroke-width="1.2" opacity=".55"/>';
            });
            out += '</g>';
        });
        layer.innerHTML = out;
    }

    function open(options) {
        if (S.open || S.opening) return;
        var startInBoard = Boolean(options && options.board);
        S.opening = true;
        ensureCss(function () {
            loadMascotAsset(function (assetOk) {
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
                buildConveyors(overlay);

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

                mountMascot(overlay);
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
                if (startInBoard) {
                    openBoard();
                } else {
                    showStartScreen();
                }
                if (!assetOk && !startInBoard) {
                    setMessageHtml(
                        '<div class="xin-game-msg-kicker">СЕКРЕТНЫЙ УРОВЕНЬ</div>' +
                        '<div class="xin-game-msg-title">Ошибка</div>' +
                        '<div class="xin-game-msg-text">Не удалось загрузить змея.</div>' +
                        '<div class="xin-game-msg-hint">Обновите страницу и попробуйте снова</div>'
                    );
                }
                S.raf = window.requestAnimationFrame(frame);
            });
        });
    }

    function openLeaderboard() {
        if (S.open) {
            if (
                S.mode === 'playing' ||
                S.mode === 'finishing' ||
                S.mode === 'loading' ||
                S.mode === 'board'
            ) {
                return;
            }
            S.mode = 'idle';
            openBoard();
            return;
        }
        open({ board: true });
    }

    window.XinGame = {
        open: open,
        close: closeGame,
        openLeaderboard: openLeaderboard,
        build: BUILD
    };
})();
