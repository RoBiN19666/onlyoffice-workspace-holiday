/*
 * New Year decoration for ONLYOFFICE Workspace.
 *
 * Injected by nginx into the portal pages; touches nothing on the server.
 * - falling snow on a canvas, a garland strip and a small toggle button;
 * - on the first open in a browser: one greeting card with a salute, signed
 *   "Ваня В.". Shown once (localStorage), with a button to replay the salute.
 *
 * Per-user switch: the snowflake button (localStorage xinNYOff = "1").
 * Global switch: remove the holiday line from nginx or delete this folder.
 */
(function () {
    'use strict';
    if (window.__xinNYInit) return;
    window.__xinNYInit = true;
    window.__xinNYBuild = 'v84';

    var OFF_KEY = 'xinNYOff';
    var GREET_KEY = 'xinNYGreet';
    var GAME_PENDING_KEY = 'xinGamePending';
    // One greeting is picked at random from the pool for the current phase.
    var BODY_EVE = [
        'С наступающим! Пусть доход растёт быстрее инфляции, а цены — медленнее, чем вы успеваете к ним привыкнуть.',
        'С наступающим! Пусть любимые сайты открываются без VPN, а интернет работает быстрее, чем приходят новости.',
        'С наступающим! Пусть новые законы будут только на пользу, а штрафы — только в кино.',
        'С наступающим! Пусть коммунальные платежи не пугают, а налоги считают вас самым счастливым человеком.',
        'С наступающим! Пусть оливье хватит до утра, мандаринов — до весны, а близких — на всю жизнь.',
        'С наступающим! Пусть новогодние каникулы тянутся дольше, чем рабочие будни, а отпуск начинается вовремя.',
        'С наступающим! Пусть зима будет снежной, дороги — свободными, а чай — всегда горячим.',
        'С наступающим! Пусть будет больше выходных, меньше будильников, а сны — только добрыми и спокойными.',
        'С наступающим! Пусть за столом соберутся те, кто дорог, а телефон звонит только от добрых новостей.',
        'С наступающим! Мирного неба над головой, мира в стране и спокойствия в каждом доме.',
        'С наступающим! Пусть дедлайны останутся в уходящем году, а премии догонят вас в новом.',
        'С наступающим! Пусть здоровье не подводит, а врачи остаются только в календаре диспансеризации.',
        'С наступающим! Пусть новый год подарит время для важного и силы для задуманного.',
        'С наступающим! Пусть дороги будут открытыми, билеты — доступными, а встречи — тёплыми.',
        'С наступающим! Пусть желания, загаданные под бой курантов, обязательно сбудутся.',
        'С наступающим! Пусть за окном будет снежно, в доме — тепло, а на столе — мандарины и оливье. Счастья и здоровья в новом году!',
        'Пусть последние дни года пройдут под запах ёлки и мандаринов, а новый год принесёт здоровье и удачу. С наступающим!',
        'С наступающим! Не забудьте загадать желание под бой курантов — пусть оно обязательно сбудется.',
        'С наступающим! Пусть новогодние каникулы будут долгими, спокойными и тёплыми, а новый год — добрым.',
        'С наступающим! Пусть этот год запомнится снежными прогулками, тёплыми встречами и исполнением желаний.',
        'Пусть Дед Мороз принесёт здоровье, Снегурочка — удачу, а новый год — всё, о чём вы мечтали. С наступающим!',
        'С наступающим! Пусть в новом году будет больше семейных вечеров, тёплых разговоров и поводов для радости.',
        'С наступающим! Пусть в новом году сбудутся желания, которые вы загадывали ещё в детстве.'
    ];
    var BODY_NY = [
        'С Новым Годом! Пусть он начнётся спокойно, а продолжится так, как вы сами захотите.',
        'С Новым Годом! Пусть удача окажется рядом в нужный момент.',
        'С Новым Годом! Пусть сбудутся планы, которые вы давно откладывали.',
        'С Новым Годом! Пусть в доме будет уют, а в душе — тишина и радость.',
        'С Новым Годом! Пусть новый год принесёт крепкое здоровье вам и вашим близким.',
        'С Новым Годом! Пусть встречи будут тёплыми, а расставаний будет меньше.',
        'С Новым Годом! Пусть каждый день приносит что-то хорошее, даже если это просто вкусный чай.',
        'С Новым Годом! Пусть в новостях будут хорошие поводы, а в жизни — добрые люди.',
        'С Новым Годом! Пусть поездки и прогулки дарят впечатления, а возвращение домой — радость.',
        'С Новым Годом! Пусть работа занимает меньше времени, а жизнь — больше.',
        'С Новым Годом! Пусть желания сбываются без лишних ожиданий и очередей.',
        'С Новым Годом! Пусть близкие будут здоровы, а телефон разряжается от тёплых разговоров.',
        'С Новым Годом! Пусть этот год будет мирным, добрым и щедрым на улыбки.',
        'С Новым Годом! Пусть старый Новый год принесёт то, что не успело сбыться в праздники.',
        'С Новым Годом! Пусть над головой будет мирное небо, а рядом — те, кто дорог.',
        'С Новым Годом! Пусть каникулы пройдут спокойно и весело, а год начнётся с хороших новостей.',
        'С Новым Годом! Пусть этот год подарит здоровье, уверенность и побольше тёплых семейных вечеров.',
        'С Новым Годом! Пусть снег за окном радует, а в доме будет тепло и уютно.',
        'С Новым Годом! Пусть после праздников останется лёгкость, а год принесёт только приятные заботы.',
        'С Новым Годом! Пусть желание, загаданное под бой курантов, обязательно сбудется.',
        'С Новым Годом! Пусть этот год будет щедр на хорошие новости, тёплые встречи и сбывшиеся мечты.',
        'С Новым Годом! Пусть в вашем доме всегда будет место для праздника, а в сердце — для радости.'
    ];
    var MASCOT_REACTIONS = [
        'Ха-ха!',
        'Хи-хи!',
        'Щёкотно!',
        'Хе-хе!',
        'Ой, щекотно!',
        'Хи-хи-хи!',
        'Ещё раз!',
        'Не щекочи!'
    ];
    var SIGN = 'Ваня В.';
    var MASCOT_SONGS = [
        {
            title: 'В лесу родилась ёлочка',
            lines: [
                'В лесу родилась ёлочка,',
                'В лесу она росла,',
                'Зимой и летом стройная,',
                'Зелёная была.'
            ]
        },
        {
            title: 'Маленькой ёлочке холодно зимой',
            lines: [
                'Маленькой ёлочке',
                'Холодно зимой,',
                'Из лесу ёлочку',
                'Взяли мы домой,',
                'Из лесу ёлочку',
                'Взяли мы домой.'
            ]
        },
        {
            title: 'Белые снежинки',
            lines: [
                'Белые снежинки кружатся с утра,',
                'Выросли сугробы посреди двора.',
                'Стала от снежинок улица светлей,',
                'Только одеваться нужно потеплей.'
            ]
        },
        {
            title: 'Кабы не было зимы',
            lines: [
                'Кабы не было зимы',
                'В городах и сёлах,',
                'Никогда б не знали мы',
                'Этих дней весёлых.'
            ]
        },
        {
            title: 'Что такое Новый год?',
            lines: [
                'Что такое Новый год?',
                'Что такое Новый год?',
                'Что такое Новый год?',
                'Это дружный хоровод,',
                'Это дудочки и скрипки,',
                'Шутки, песни и улыбки –',
                'Вот что значит, вот что значит –',
                'Новый год!'
            ]
        }
    ];
    var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    function read(key) {
        try { return window.localStorage.getItem(key); } catch (e) { return null; }
    }
    function write(key, value) {
        try { window.localStorage.setItem(key, value); } catch (e) { /* private mode */ }
    }
    function remove(key) {
        try { window.localStorage.removeItem(key); } catch (e) { /* private mode */ }
    }

    // The decoration lives from 18 December (local time) to the end of 14 January.
    // Override for a preview: ?xinny=eve, ?xinny=ny or ?xinny=off.
    function nextSeasonYear() {
        var now = new Date();
        var y = now.getFullYear();
        if (now.getMonth() === 0 && now.getDate() <= 14) return y;
        return y + 1;
    }
    function titleForSeason(s) {
        return s.phase === 'ny'
            ? 'С Новым ' + s.year + ' годом!'
            : 'С Наступающим ' + s.year + ' годом!';
    }
    function seasonInfo() {
        // Look in the whole URL: the portal keeps an anchor (#1250) in the
        // address and a test parameter may end up in the query or after the hash.
        var forced = /[?&#]xinny=([a-z0-9]+)/i.exec(window.location.href || '');
        if (forced) {
            var v = forced[1].toLowerCase();
            if (v === '0' || v === 'off') return null;
            return { id: 'preview', phase: v === 'ny' ? 'ny' : 'eve', year: nextSeasonYear() };
        }
        var now = new Date();
        var year = now.getFullYear();
        var seasonYear;
        if (now.getMonth() === 11 && now.getDate() >= 17) {
            seasonYear = year + 1;
        } else if (now.getMonth() === 0 && now.getDate() <= 14) {
            seasonYear = year;
        } else {
            return null;
        }
        var start = new Date(seasonYear - 1, 11, 17, 0, 0, 0, 0);
        var newYear = new Date(seasonYear, 0, 1, 0, 0, 0, 0);
        var end = new Date(seasonYear, 0, 15, 0, 0, 0, 0);
        if (now < start || now >= end) return null;
        return { id: (seasonYear - 1) + '-' + seasonYear, phase: now >= newYear ? 'ny' : 'eve', year: seasonYear };
    }

    var season = seasonInfo();
    if (!season) {
        // Outside the season: do nothing at all and leave no flags behind.
        remove(OFF_KEY);
        remove(GREET_KEY);
        return;
    }

    var TITLE = titleForSeason(season);

    // The stylesheet is attached here, so nginx only has to inject this one
    // script (the main fix already uses the </head> injection point).
    function ensureCss() {
        try {
            if (!document.getElementById('xin-css')) {
                var css = document.createElement('link');
                css.id = 'xin-css';
                css.rel = 'stylesheet';
                css.href = '/holiday/holiday.css';
                (document.head || document.documentElement).appendChild(css);
            }
        } catch (e) { /* styling is best-effort */ }
    }
    ensureCss();

    // "Off" is remembered per season: next year the decoration is on again.
    function isOff() { return read(OFF_KEY) === season.id; }
    var enabled = !isOff();
    function applyState() {
        if (document.documentElement) {
            document.documentElement.classList.toggle('xin-off', !enabled);
        }
    }
    applyState();

    function ready(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn);
        } else {
            fn();
        }
    }

    ready(function () {
        applyState();
        var garland = null;
        var tree = null;
        var authWish = null;
        var bulbEls = [];
        var lightEls = [];
        var starEl = null;
        var sparkEls = [];
        var fxRaf = 0;
        var fxLast = 0;
        var prints = [];
        var mascotWrap = null;
        var mascotString = null;
        var mascotBody = null;
        var mascotTop = null;
        var mascotBottom = null;
        var mascotLids = null;
        var mascotMouth = null;
        var mascotJaw = null;
        var mascotClickTimes = [];
        var gameScriptLoading = false;
        var mascotSongEl = null;
        var mascotStart = 0;
        var mascotResizeBound = false;
        var mascotSinging = false;
        var mascotSingStart = 0;
        var mascotSingDur = 0;
        var mascotNextSing = 0;
        var mascotSongIdx = -1;
        var mascotLineDurs = [];
        var mascotLineIndex = -1;
        var mascotMeasureCtx = null;
        var mascotStringBase = null;
        var mascotReacting = false;
        var mascotReactStart = 0;
        var mascotReactDur = 0;
        var mascotReactIdx = -1;
        var isEditor = /(?:^|\/)(?:ds-vpath|web-apps)\/|doceditor|spreadsheeteditor|presentationeditor/i.test(window.location.pathname || '');
        // DocSpace is a separate SPA. Its nginx config includes the same
        // onlyoffice-*.conf files, so holiday.js also lands there. Detect it by
        // its SPA root (the portal has no #root) and by its own routes, and
        // keep the tree, the toggle and the greeting out of that UI.
        // Workspace pages (/Products/Files/..., including the Documents module
        // and the "Настройки совместного доступа" window) are NOT DocSpace and
        // must keep the tree and the top-bar snowflake button.
        var isDocSpace = /^\/(?:rooms|files|doceditor|management|login|confirm|wizard|sdk|docspace)(?:\/|$)/i.test(window.location.pathname || '') ||
            /docspace/i.test(window.location.hostname || '') ||
            (!!document.getElementById('root') && !document.querySelector('.studio-top-panel, .studio-container, #studioPageContent'));
        // The Workspace "Access" window is a separate page (/Products/Files/Share.aspx),
        // not an overlay of the editor. Keep the tree and the toggle out of it.
        var isShareWindow = /^\/Products\/Files\/Share\.aspx(?:\/|$)/i.test(window.location.pathname || '');
        var isAuth = /Auth\.aspx/i.test(window.location.pathname || '');
        if (isAuth && document.documentElement) {
            document.documentElement.classList.add('xin-auth');
        }
        // Compact mode: phones (narrow) and short browser windows, especially
        // landscape.  The auth scene, the big tree and the garland are not
        // built at all in this mode, so their animation loops never run.
        var compactMedia = window.matchMedia
            ? window.matchMedia('(max-width: 1023px), (max-height: 540px)')
            : null;
        var compact = compactMedia
            ? compactMedia.matches
            : (window.innerWidth <= 1023 || window.innerHeight <= 540);
        function applyCompactClass() {
            if (document.documentElement) {
                document.documentElement.classList.toggle('xin-compact', compact);
            }
        }
        applyCompactClass();

        // Light/dark theme: sample the page background. Snow and the tree need
        // different accents on a white background.
        function detectLightTheme() {
            function luminance(color) {
                var m = /rgba?\(([^)]+)\)/.exec(color || '');
                if (!m) return null;
                var p = m[1].split(',').map(function (v) { return parseFloat(v); });
                if (p.length > 3 && p[3] < 0.1) return null;
                return (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255;
            }
            try {
                var candidates = [document.body, document.documentElement,
                    document.querySelector('#studioPageContent'),
                    document.querySelector('.studio-container')];
                for (var i = 0; i < candidates.length; i++) {
                    if (!candidates[i]) continue;
                    var l = luminance(getComputedStyle(candidates[i]).backgroundColor);
                    if (l !== null) return l > 0.5;
                }
                var sample = document.elementFromPoint(
                    Math.floor(window.innerWidth / 2),
                    Math.max(40, Math.min(window.innerHeight - 20, 200)));
                while (sample) {
                    var v = luminance(getComputedStyle(sample).backgroundColor);
                    if (v !== null) return v > 0.5;
                    sample = sample.parentElement;
                }
            } catch (e) { /* fall through */ }
            return false;
        }
        var light = detectLightTheme();
        if (light && document.documentElement) {
            document.documentElement.classList.add('xin-light');
        }
        // the portal can switch themes without a full reload; follow the change
        window.setInterval(function () {
            var nowLight = detectLightTheme();
            if (nowLight !== light) {
                light = nowLight;
                if (document.documentElement) {
                    document.documentElement.classList.toggle('xin-light', light);
                }
            }
        }, 4000);

        // Editor pages can be reached by a route our path checks do not know
        // (for example an editor iframe embedded into the Workspace Documents
        // module). The decorations are one global overlay injected into the
        // page, so to keep them out of an editor/access window we remove the
        // tree and the toggle from the DOM while that window is open and
        // rebuild them when it closes (not just display:none).
        var editorContext = false;
        var editorFrames = [];
        var decorationPoints = [];
        function hasVisibleShareDialog(doc) {
            try {
                if (!doc || !doc.body) return false;
                var xp = ".//text()[contains(., 'Настройки совместного доступа')]";
                var found = doc.evaluate(xp, doc.body, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
                for (var i = 0; i < found.snapshotLength; i++) {
                    var node = found.snapshotItem(i);
                    var el = node.parentElement || node.parentNode;
                    if (el && el.getClientRects && el.getClientRects().length) return true;
                }
                var dialogs = doc.querySelectorAll('[role="dialog"], [class*="modal"], [class*="dialog"]');
                for (var j = 0; j < dialogs.length; j++) {
                    if (dialogs[j].getClientRects().length &&
                        (dialogs[j].textContent || '').indexOf('Настройки совместного доступа') !== -1) return true;
                }
                // Fallback for split markup: innerText only returns rendered text.
                var visibleText = (doc.body.innerText || '').replace(/\s+/g, ' ');
                if (visibleText.indexOf('Настройки совместного доступа') !== -1) return true;
            } catch (e) { /* ignore */ }
            return false;
        }
        function isEditorDocument(doc) {
            try {
                if (!doc || !doc.body) return false;
                if (/ONLYOFFICE\s+(?:Document|Spreadsheet|Presentation)\s+Editor/i.test(doc.title || '')) return true;
                if (doc.body.getAttribute('role') === 'application' && doc.getElementById('viewport')) return true;
                if (doc.getElementById('viewport') &&
                    doc.querySelector('#sktoolbar, .skformula, #loading-mask')) return true;
                return hasVisibleShareDialog(doc);
            } catch (e) { return false; }
        }
        function currentDecorationPoints() {
            var pts = [];
            var treeEl = tree || document.getElementById('xin-tree');
            if (treeEl) {
                var tr = treeEl.getBoundingClientRect();
                if (tr.width > 0 && tr.height > 0) pts.push([tr.left + tr.width / 2, tr.top + tr.height / 2]);
            }
            var toggles = document.querySelectorAll('#xin-toggle, #xin-top-toggle');
            for (var i = 0; i < toggles.length; i++) {
                var gr = toggles[i].getBoundingClientRect();
                if (gr.width > 0 && gr.height > 0) pts.push([gr.left + gr.width / 2, gr.top + gr.height / 2]);
            }
            if (pts.length) decorationPoints = pts;
            return pts.length ? pts : decorationPoints;
        }
        function detectEditorContext() {
            try {
                if (isEditorDocument(document)) return true;
                var frames = document.querySelectorAll('iframe');
                var pts = currentDecorationPoints();
                for (var i = 0; i < frames.length; i++) {
                    var fr = frames[i];
                    var r = fr.getBoundingClientRect();
                    if (!fr.getClientRects().length || r.width < 300 || r.height < 200) continue;
                    if (r.bottom <= 0 || r.right <= 0 || r.top >= window.innerHeight || r.left >= window.innerWidth) continue;
                    var src = fr.getAttribute('src') || '';
                    if (/(?:ds-vpath|web-apps)\/|doceditor|spreadsheeteditor|documenteditor|presentationeditor/i.test(src)) {
                        if (editorFrames.indexOf(fr) === -1) editorFrames.push(fr);
                        return true;
                    }
                    try {
                        var d = fr.contentDocument || (fr.contentWindow && fr.contentWindow.document);
                        if (isEditorDocument(d)) {
                            if (editorFrames.indexOf(fr) === -1) editorFrames.push(fr);
                            return true;
                        }
                    } catch (e) { /* cross-origin iframe */ }
                    if (pts.length && r.width * r.height > window.innerWidth * window.innerHeight * 0.25) {
                        for (var p = 0; p < pts.length; p++) {
                            var pt = pts[p];
                            if (pt[0] >= r.left && pt[0] <= r.right && pt[1] >= r.top && pt[1] <= r.bottom) {
                                if (editorFrames.indexOf(fr) === -1) editorFrames.push(fr);
                                return true;
                            }
                        }
                    }
                }
                for (var fi = 0; fi < editorFrames.length; fi++) {
                    var ef = editorFrames[fi];
                    if (ef && ef.isConnected && ef.getClientRects().length && ef.getBoundingClientRect().width >= 300) return true;
                }
            } catch (e) { /* ignore */ }
            return false;
        }
        function removeTreeAndToggles() {
            if (tree && tree.parentNode) tree.parentNode.removeChild(tree);
            tree = null;
            var t = document.getElementById('xin-tree');
            if (t && t.parentNode) t.parentNode.removeChild(t);
            var ids = ['xin-toggle', 'xin-top-toggle'];
            for (var i = 0; i < ids.length; i++) {
                var el = document.getElementById(ids[i]);
                if (el && el.parentNode) el.parentNode.removeChild(el);
            }
        }
        function syncEditorMode() {
            var active = detectEditorContext();
            if (active) {
                editorContext = true;
                stopSnow();
                removeTreeAndToggles();
                return;
            }
            if (editorContext) {
                editorContext = false;
                editorFrames = [];
                decorationPoints = [];
                if (enabled && !isEditor && !isDocSpace && !isShareWindow && seasonInfo()) {
                    buildTree();
                    buildToggle();
                    if (!reduced && !(isAuth && compact)) startSnow();
                }
            }
        }
        syncEditorMode();
        window.setInterval(syncEditorMode, 800);
        var snowCanvas = null;
        var snowCtx = null;
        var flakes = [];
        var snowSprites = [];
        var snowSpritesLight = null;
        var snowRaf = 0;
        var snowLast = 0;
        var snowViewW = 0;
        var snowViewH = 0;
        var snowDpr = 0;
        var snowViewportListenersBound = false;

        // ------------------------------------------------------------- snow
        function snowViewportSize() {
            // A background tab can temporarily report a zero-sized viewport.
            // Never resize the canvas to that state: when the tab comes back
            // the canvas would be stretched and the flakes would look squashed.
            if (document.hidden) return null;
            var w = window.innerWidth ||
                (document.documentElement && document.documentElement.clientWidth) || 0;
            var h = window.innerHeight ||
                (document.documentElement && document.documentElement.clientHeight) || 0;
            if (w < 1 || h < 1) return null;
            return { w: w, h: h };
        }
        function snowDprFor(width, height) {
            // Match the physical screen resolution so small snowflakes stay
            // crisp (browser zoom raises devicePixelRatio too). Cap the backing
            // store at ~6 MP to keep the 24 fps loop cheap on huge screens.
            var dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
            var area = Math.max(1, width * height);
            if (area * dpr * dpr > 6000000) dpr = Math.max(1, Math.sqrt(6000000 / area));
            return dpr;
        }
        function sizeSnow(viewport) {
            if (!snowCanvas) return false;
            var vp = viewport || snowViewportSize();
            if (!vp) return false;
            var dpr = snowDprFor(vp.w, vp.h);
            snowCanvas.width = Math.max(1, Math.round(vp.w * dpr));
            snowCanvas.height = Math.max(1, Math.round(vp.h * dpr));
            // Keep the CSS box in sync with the backing store.  100vw/100vh in
            // the stylesheet can differ from window.innerWidth/innerHeight on
            // mobile (dynamic browser bars), which stretches the bitmap.
            snowCanvas.style.width = vp.w + 'px';
            snowCanvas.style.height = vp.h + 'px';
            if (snowCtx) snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
            snowViewW = vp.w;
            snowViewH = vp.h;
            snowDpr = dpr;
            return true;
        }
        function syncSnowViewport(force) {
            if (!snowCanvas || !snowCtx) return false;
            var vp = snowViewportSize();
            if (!vp) return false;
            var dpr = snowDprFor(vp.w, vp.h);
            var backingW = Math.max(1, Math.round(vp.w * dpr));
            var backingH = Math.max(1, Math.round(vp.h * dpr));
            var unchanged = !force &&
                vp.w === snowViewW && vp.h === snowViewH && dpr === snowDpr &&
                snowCanvas.width === backingW && snowCanvas.height === backingH &&
                snowCanvas.style.width === vp.w + 'px' &&
                snowCanvas.style.height === vp.h + 'px';
            if (unchanged) return false;
            if (!sizeSnow(vp)) return false;
            makeFlakes();
            return true;
        }
        function bindSnowViewportListeners() {
            if (snowViewportListenersBound) return;
            snowViewportListenersBound = true;
            var onViewportChange = function () {
                syncSnowViewport(false);
            };
            window.addEventListener('resize', onViewportChange);
            window.addEventListener('orientationchange', onViewportChange);
            window.addEventListener('pageshow', onViewportChange);
            window.addEventListener('focus', onViewportChange);
            document.addEventListener('visibilitychange', onViewportChange);
            if (window.visualViewport) {
                window.visualViewport.addEventListener('resize', onViewportChange);
                window.visualViewport.addEventListener('scroll', onViewportChange);
            }
        }
        function buildSnowSprites() {
            var color = light ? '#547eb6' : '#ffffff';
            var S = 64;
            var R = 30;
            var rays = function (c, count, draw) {
                for (var a = 0; a < count; a++) {
                    c.save();
                    c.rotate(a * Math.PI * 2 / count);
                    draw(c);
                    c.restore();
                }
            };
            var defs = [
                // classic six-arm snowflake with two pairs of twigs
                function (c) {
                    c.lineWidth = 3.4;
                    rays(c, 6, function (x) {
                        x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -R); x.stroke();
                        x.beginPath();
                        x.moveTo(0, -R * 0.52); x.lineTo(R * 0.30, -R * 0.78);
                        x.moveTo(0, -R * 0.52); x.lineTo(-R * 0.30, -R * 0.78);
                        x.stroke();
                        x.beginPath();
                        x.moveTo(0, -R * 0.78); x.lineTo(R * 0.17, -R * 0.96);
                        x.moveTo(0, -R * 0.78); x.lineTo(-R * 0.17, -R * 0.96);
                        x.stroke();
                    });
                },
                // slender six rays with diamond tips
                function (c) {
                    c.lineWidth = 2.8;
                    rays(c, 6, function (x) {
                        x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -R); x.stroke();
                        x.beginPath();
                        x.moveTo(0, -R * 0.92);
                        x.lineTo(R * 0.13, -R * 0.78);
                        x.lineTo(0, -R * 0.64);
                        x.lineTo(-R * 0.13, -R * 0.78);
                        x.closePath(); x.fill();
                    });
                    c.beginPath(); c.arc(0, 0, R * 0.13, 0, Math.PI * 2); c.fill();
                },
                // hexagonal plate with a small twig on each arm
                function (c) {
                    c.lineWidth = 3.0;
                    c.beginPath();
                    for (var k = 0; k < 6; k++) {
                        var a = k * Math.PI / 3 - Math.PI / 2;
                        var px = Math.cos(a) * R * 0.34;
                        var py = Math.sin(a) * R * 0.34;
                        if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
                    }
                    c.closePath(); c.stroke();
                    rays(c, 6, function (x) {
                        x.beginPath(); x.moveTo(0, -R * 0.34); x.lineTo(0, -R); x.stroke();
                        x.beginPath();
                        x.moveTo(0, -R * 0.68); x.lineTo(R * 0.20, -R * 0.84);
                        x.moveTo(0, -R * 0.68); x.lineTo(-R * 0.20, -R * 0.84);
                        x.stroke();
                    });
                    c.beginPath(); c.arc(0, 0, R * 0.10, 0, Math.PI * 2); c.fill();
                },
                // six rays with three little round tips
                function (c) {
                    c.lineWidth = 2.6;
                    rays(c, 6, function (x) {
                        x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -R * 0.9); x.stroke();
                        x.beginPath();
                        x.moveTo(0, -R * 0.5); x.lineTo(R * 0.26, -R * 0.72);
                        x.moveTo(0, -R * 0.5); x.lineTo(-R * 0.26, -R * 0.72);
                        x.stroke();
                        x.beginPath(); x.arc(0, -R * 0.92, R * 0.075, 0, Math.PI * 2); x.fill();
                        x.beginPath(); x.arc(R * 0.26, -R * 0.72, R * 0.06, 0, Math.PI * 2); x.fill();
                        x.beginPath(); x.arc(-R * 0.26, -R * 0.72, R * 0.06, 0, Math.PI * 2); x.fill();
                    });
                    c.beginPath(); c.arc(0, 0, R * 0.12, 0, Math.PI * 2); c.fill();
                },
                // eight-point star, for a little variety in the snowfall
                function (c) {
                    c.lineWidth = 2.8;
                    rays(c, 8, function (x) {
                        x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -R * 0.86); x.stroke();
                        x.beginPath();
                        x.moveTo(0, -R * 0.45); x.lineTo(R * 0.18, -R * 0.62);
                        x.moveTo(0, -R * 0.45); x.lineTo(-R * 0.18, -R * 0.62);
                        x.stroke();
                    });
                    c.beginPath(); c.arc(0, 0, R * 0.12, 0, Math.PI * 2); c.fill();
                }
            ];
            var built = [];
            for (var d = 0; d < defs.length; d++) {
                var cv = document.createElement('canvas');
                cv.width = S;
                cv.height = S;
                var cx = cv.getContext('2d');
                cx.clearRect(0, 0, S, S);
                cx.save();
                cx.translate(S / 2, S / 2);
                cx.strokeStyle = color;
                cx.fillStyle = color;
                cx.lineCap = 'round';
                cx.lineJoin = 'round';
                defs[d](cx);
                cx.restore();
                built.push(cv);
            }
            snowSprites = built;
            snowSpritesLight = light;
        }
        function makeFlakes() {
            if (snowSpritesLight !== light || !snowSprites.length) buildSnowSprites();
            var cw = snowViewW || (snowCanvas && snowCanvas.clientWidth) || 0;
            var ch = snowViewH || (snowCanvas && snowCanvas.clientHeight) || 0;
            if (!cw || !ch) return;
            var count = Math.max(18, Math.min(32, Math.floor(cw / 60)));
            var narrow = cw <= 1023;
            if (narrow) {
                // Phones have less space and the fixed 18-flake desktop
                // minimum can look like isolated spots.  Consider height too
                // so the snowfall covers the whole narrow viewport.
                count = Math.max(28, Math.min(40, Math.round(cw * ch / 10000)));
            }
            flakes = [];
            for (var i = 0; i < count; i++) {
                var size = (light ? 3.0 : 2.9) + Math.random() * 3.4;
                var shape = Math.floor(Math.random() * snowSprites.length);
                // keep the smallest flakes as classic six-arm shapes so they
                // do not collapse into featureless specks
                if (size < 4.0) shape = Math.floor(Math.random() * 3);
                var x = Math.random() * cw;
                if (narrow) {
                    // Stratify across the width instead of relying on 18-40
                    // independent random X values, which can leave large gaps.
                    x = ((i + 0.5 + (Math.random() - 0.5) * 0.7) / count) * cw;
                }
                flakes.push({
                    x: x,
                    y: Math.random() * ch,
                    size: size,
                    s: 0.35 + Math.random() * 1.05,
                    drift: (Math.random() - 0.5) * 0.25,
                    alpha: light ? 0.55 + Math.random() * 0.35 : 0.45 + Math.random() * 0.45,
                    phase: Math.random() * Math.PI * 2,
                    shape: shape,
                    rot: Math.random() * Math.PI * 2,
                    rotSpeed: (0.002 + Math.random() * 0.006) * (Math.random() < 0.5 ? -1 : 1)
                });
            }
        }
        function drawSnow(time) {
            if (!snowCtx || !snowCanvas) return;
            if (snowSpritesLight !== light || !snowSprites.length) buildSnowSprites();
            var w = snowViewW || snowCanvas.clientWidth || 1;
            var h = snowViewH || snowCanvas.clientHeight || 1;
            // Clear the whole backing store in physical pixels.  Clearing a
            // CSS-sized rectangle under the DPR transform can leave a thin
            // unpainted strip at the right edge when devicePixelRatio is
            // fractional (1.25/1.5/etc.), where passing flakes accumulate.
            snowCtx.save();
            snowCtx.setTransform(1, 0, 0, 1, 0, 0);
            snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
            snowCtx.restore();
            for (var i = 0; i < flakes.length; i++) {
                var f = flakes[i];
                f.y += f.s;
                f.x += Math.sin(time * 0.0006 + f.phase) * 0.5 + f.drift;
                f.rot += f.rotSpeed;
                if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
                if (f.x < -8) f.x = w + 4;
                if (f.x > w + 8) f.x = -4;
                snowCtx.globalAlpha = f.alpha;
                var sprite = snowSprites[f.shape % snowSprites.length];
                var d = f.size * (64 / 30);
                snowCtx.save();
                snowCtx.translate(f.x, f.y);
                snowCtx.rotate(f.rot);
                snowCtx.drawImage(sprite, -d / 2, -d / 2, d, d);
                snowCtx.restore();
            }
            snowCtx.globalAlpha = 1;
        }
        var SNOW_INTERVAL = 41; // ~24 fps: smooth enough for falling snow
        function snowTick(time) {
            snowRaf = 0;
            if (!enabled || reduced || !snowCtx) return;
            // Catch resizes that happened while a background tab was paused
            // (or while the browser was changing its viewport without a resize
            // event we could observe).
            syncSnowViewport(false);
            if (snowLast && (time - snowLast) < SNOW_INTERVAL) {
                snowRaf = window.requestAnimationFrame(snowTick);
                return;
            }
            snowLast = time;
            drawSnow(time);
            if (mascotBody) tickMascot(time);
            snowRaf = window.requestAnimationFrame(snowTick);
        }
        function startSnow() {
            if (reduced) return;
            if (!snowCanvas) {
                snowCanvas = document.createElement('canvas');
                snowCanvas.id = 'xin-snow';
                document.body.appendChild(snowCanvas);
                snowCtx = snowCanvas.getContext('2d');
                bindSnowViewportListeners();
            }
            sizeSnow();
            makeFlakes();
            if (!snowRaf) {
                snowLast = 0;
                snowRaf = window.requestAnimationFrame(snowTick);
            }
        }
        function stopSnow() {
            if (snowRaf) {
                window.cancelAnimationFrame(snowRaf);
                snowRaf = 0;
            }
            if (snowCtx && snowCanvas) {
                snowCtx.save();
                snowCtx.setTransform(1, 0, 0, 1, 0, 0);
                snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
                snowCtx.restore();
            }
        }

        // ------------------------------------------------- decorative FX
        // Twinkling of lights is slow, so ~15 fps is plenty and keeps the
        // compositor quiet; snow has its own smoother ~24 fps loop.
        var FX_INTERVAL = 66;
        function tickFx(time) {
            fxRaf = 0;
            if (!enabled || reduced) return;
            if (fxLast && (time - fxLast) < FX_INTERVAL) {
                fxRaf = window.requestAnimationFrame(tickFx);
                return;
            }
            fxLast = time;
            var t = time / 1000;
            var i, b;
            for (i = 0; i < bulbEls.length; i++) {
                b = bulbEls[i];
                if (b.__ph === undefined) {
                    b.__ph = (i * 2.1) % 6.283;
                    b.__sp = 1.5 + (i % 5) * 0.38;
                }
                b.style.opacity = (0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * b.__sp + b.__ph))).toFixed(2);
            }
            for (i = 0; i < lightEls.length; i++) {
                b = lightEls[i];
                if (b.__ph === undefined) {
                    b.__ph = (i * 1.3) % 6.283;
                    b.__sp = 1.4 + (i % 4) * 0.4;
                }
                b.style.opacity = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * b.__sp + b.__ph))).toFixed(2);
            }
            if (starEl) {
                starEl.style.opacity = (0.85 + 0.15 * (0.5 + 0.5 * Math.sin(t * 1.9))).toFixed(2);
            }
            for (i = 0; i < sparkEls.length; i++) {
                b = sparkEls[i];
                if (b.__ph === undefined) {
                    b.__ph = (i * 1.9) % 6.283;
                    b.__sp = 1.6 + (i % 3) * 0.5;
                }
                b.style.opacity = (0.2 + 0.75 * (0.5 + 0.5 * Math.sin(t * b.__sp + b.__ph))).toFixed(2);
            }
            for (i = prints.length - 1; i >= 0; i--) {
                var pr = prints[i];
                var age = t - pr.born;
                if (!pr.el.parentNode || age >= 5.5) {
                    if (pr.el.parentNode) pr.el.parentNode.removeChild(pr.el);
                    prints.splice(i, 1);
                } else {
                    pr.el.style.opacity = (0.85 * (1 - age / 5.5)).toFixed(2);
                }
            }
            fxRaf = window.requestAnimationFrame(tickFx);
        }
        function startFx() {
            if (fxRaf || reduced || !enabled) return;
            fxLast = 0;
            fxRaf = window.requestAnimationFrame(tickFx);
        }
        function stopFx() {
            if (fxRaf) {
                window.cancelAnimationFrame(fxRaf);
                fxRaf = 0;
            }
        }

        function renderGarland() {
            if (!garland) return;
            var w = Math.max(320, window.innerWidth || 1200);
            var h = 26;
            var base = 1;
            var sag = 3;
            var period = 240;
            var d = 'M0 ' + base;
            for (var x0 = 0; x0 < w + period; x0 += period) {
                d += ' Q' + (x0 + period / 2) + ' ' + (base + 2 * sag) + ' ' + (x0 + period) + ' ' + base;
            }
            var colors = ['#ffd84a', '#ff5a5f', '#7fe0a8', '#7fb8ff', '#ffb347', '#ff8fd0'];
            var bulbs = '';
            var step = 38;
            var idx = 0;
            for (var bx = 12; bx < w; bx += step, idx++) {
                var u = (bx % period) / period;
                var y = base + 4 * u * (1 - u) * sag;
                var c = colors[idx % colors.length];
                bulbs += '<span class="xin-bulb" style="left:' + bx + 'px;top:' + y.toFixed(1) +
                    'px;--c:' + c + '"></span>';
            }
            garland.innerHTML = '<svg class="xin-wire" viewBox="0 0 ' + w + ' ' + h +
                '" width="' + w + '" height="' + h + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
                '<path d="' + d + '" fill="none" stroke-width="1.1" stroke-linecap="round"/></svg>' + bulbs;
            bulbEls = garland.querySelectorAll('.xin-bulb');
        }
        function buildGarland() {
            if (garland) return;
            garland = document.createElement('div');
            garland.id = 'xin-garland';
            document.body.appendChild(garland);
            renderGarland();
            window.addEventListener('resize', function () {
                if (garland && garland.isConnected) renderGarland();
            });
        }
        function buildTree() {
            if (compact) return;
            if (tree) return;
            tree = document.createElement('div');
            tree.id = 'xin-tree';
            tree.className = 'xin-tree';
            tree.setAttribute('aria-hidden', 'true');
            tree.innerHTML =
                '<svg viewBox="0 0 200 280" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
                '<defs><radialGradient id="xin-star-glow" cx="50%" cy="50%" r="50%">' +
                '<stop offset="0%" stop-color="#ffd84a" stop-opacity=".85"/>' +
                '<stop offset="100%" stop-color="#ffd84a" stop-opacity="0"/>' +
                '</radialGradient></defs>' +
                '<ellipse cx="100" cy="268" rx="84" ry="7" fill="#e9f2fb"/>' +
                '<rect x="92" y="212" width="16" height="36" rx="3" fill="#6b4a2b"/>' +
                '<path d="M96 214 v30 M100 214 v30 M104 214 v30" stroke="#5a3d23" stroke-width="1" opacity=".55"/>' +
                '<polygon points="100,36 62,104 76,97 84,109 100,102 116,109 124,97 138,104" fill="#0f7a45"/>' +
                '<polygon points="100,72 46,166 64,157 74,172 88,162 100,174 112,162 126,172 136,157 154,166" fill="#0c6438"/>' +
                '<polygon points="100,120 26,230 46,220 58,238 76,223 92,240 108,223 124,238 142,220 162,230" fill="#094f2c"/>' +
                '<polygon points="100,36 62,104 84,109 100,102" fill="#1b8f55" opacity=".45"/>' +
                '<polygon points="100,72 46,166 74,172 100,174" fill="#1b8f55" opacity=".4"/>' +
                '<polygon points="100,120 26,230 58,238 92,240" fill="#1b8f55" opacity=".35"/>' +
                '<path class="xin-snowcap" d="M100 36 L88 54 L100 58 L112 54 Z" fill="#e8f3ff" opacity=".9"/>' +
                '<path class="xin-snowcap" d="M100 72 L84 92 L100 98 L116 92 Z" fill="#e8f3ff" opacity=".8"/>' +
                '<path class="xin-snowcap" d="M100 120 L80 144 L100 152 L120 144 Z" fill="#e8f3ff" opacity=".75"/>' +
                '<g fill="none" stroke="rgba(255,216,74,.6)" stroke-width="1.4">' +
                '<path d="M74 96 Q100 112 126 96"/>' +
                '<path d="M58 158 Q100 180 142 158"/>' +
                '<path d="M40 224 Q100 248 160 224"/>' +
                '</g>' +
                '<g class="xin-lights">' +
                '<circle class="xin-lit" cx="80" cy="98" r="3.2" fill="#ffd84a"/>' +
                '<circle class="xin-lit" cx="90" cy="103" r="3.2" fill="#ff5a5f"/>' +
                '<circle class="xin-lit" cx="100" cy="105" r="3.2" fill="#7fe0a8"/>' +
                '<circle class="xin-lit" cx="110" cy="103" r="3.2" fill="#7fb8ff"/>' +
                '<circle class="xin-lit" cx="120" cy="98" r="3.2" fill="#ffd84a"/>' +
                '<circle class="xin-lit" cx="64" cy="164" r="3.4" fill="#7fb8ff"/>' +
                '<circle class="xin-lit" cx="76" cy="170" r="3.4" fill="#ffd84a"/>' +
                '<circle class="xin-lit" cx="88" cy="174" r="3.4" fill="#ff5a5f"/>' +
                '<circle class="xin-lit" cx="100" cy="176" r="3.4" fill="#7fe0a8"/>' +
                '<circle class="xin-lit" cx="112" cy="174" r="3.4" fill="#ffd84a"/>' +
                '<circle class="xin-lit" cx="124" cy="170" r="3.4" fill="#ff5a5f"/>' +
                '<circle class="xin-lit" cx="136" cy="164" r="3.4" fill="#ffd84a"/>' +
                '<circle class="xin-lit" cx="48" cy="230" r="3.6" fill="#ffd84a"/>' +
                '<circle class="xin-lit" cx="62" cy="236" r="3.6" fill="#7fe0a8"/>' +
                '<circle class="xin-lit" cx="78" cy="240" r="3.6" fill="#ff5a5f"/>' +
                '<circle class="xin-lit" cx="94" cy="242" r="3.6" fill="#ffd84a"/>' +
                '<circle class="xin-lit" cx="106" cy="242" r="3.6" fill="#7fb8ff"/>' +
                '<circle class="xin-lit" cx="122" cy="240" r="3.6" fill="#ffd84a"/>' +
                '<circle class="xin-lit" cx="138" cy="236" r="3.6" fill="#7fe0a8"/>' +
                '<circle class="xin-lit" cx="152" cy="230" r="3.6" fill="#ff5a5f"/>' +
                '</g>' +
                '<g>' +
                '<circle cx="84" cy="124" r="6" fill="#d94336"/><circle cx="82.2" cy="122.2" r="1.8" fill="#fff" opacity=".55"/>' +
                '<circle cx="118" cy="130" r="6" fill="#ffd84a"/><circle cx="116.2" cy="128.2" r="1.8" fill="#fff" opacity=".55"/>' +
                '<circle cx="64" cy="196" r="6" fill="#7fb8ff"/><circle cx="62.2" cy="194.2" r="1.8" fill="#fff" opacity=".55"/>' +
                '<circle cx="136" cy="200" r="6" fill="#d94336"/><circle cx="134.2" cy="198.2" r="1.8" fill="#fff" opacity=".55"/>' +
                '<circle cx="100" cy="210" r="5.5" fill="#ffd84a"/><circle cx="98.4" cy="208.4" r="1.6" fill="#fff" opacity=".55"/>' +
                '</g>' +
                '<circle cx="100" cy="22" r="20" fill="url(#xin-star-glow)"/>' +
                '<polygon class="xin-star" points="100,5 104.1,16.34 116.2,16.75 106.7,24.16 110,35.75 100,29 90,35.75 93.3,24.16 83.8,16.75 95.9,16.34" fill="#ffd84a"/>' +
                '<ellipse cx="100" cy="266" rx="86" ry="7" fill="rgba(20,40,70,.22)"/>' +
                '<rect x="32" y="228" width="52" height="36" rx="4" fill="#b83227"/>' +
                '<rect x="30" y="223" width="56" height="10" rx="2" fill="#d94336"/>' +
                '<rect x="52" y="223" width="9" height="41" fill="#f2cf6b"/>' +
                '<ellipse cx="53" cy="221" rx="7" ry="5" fill="#f2cf6b"/>' +
                '<ellipse cx="64" cy="221" rx="7" ry="5" fill="#f2cf6b"/>' +
                '<circle cx="58.5" cy="222" r="3.4" fill="#e0b54b"/>' +
                '<circle cx="40" cy="242" r="2" fill="#fff" opacity=".3"/>' +
                '<circle cx="46" cy="254" r="2" fill="#fff" opacity=".3"/>' +
                '<circle cx="72" cy="240" r="2" fill="#fff" opacity=".3"/>' +
                '<circle cx="76" cy="254" r="2" fill="#fff" opacity=".3"/>' +
                '<rect x="102" y="238" width="48" height="28" rx="4" fill="#1e7a4a"/>' +
                '<rect x="100" y="234" width="52" height="8" rx="2" fill="#25945a"/>' +
                '<rect x="122" y="234" width="7" height="32" fill="#f2cf6b"/>' +
                '<ellipse cx="123" cy="232" rx="5.5" ry="4" fill="#f2cf6b"/>' +
                '<ellipse cx="132" cy="232" rx="5.5" ry="4" fill="#f2cf6b"/>' +
                '<circle cx="127.5" cy="233" r="2.8" fill="#e0b54b"/>' +
                '<path d="M104 250 h44" stroke="#fff" stroke-width="2" opacity=".18"/>' +
                '<path d="M104 258 h44" stroke="#fff" stroke-width="2" opacity=".18"/>' +
                '<rect x="84" y="250" width="28" height="20" rx="3" fill="#c99a2e"/>' +
                '<rect x="96" y="250" width="5" height="20" fill="#fff3c4"/>' +
                '<circle cx="98.5" cy="248" r="4" fill="#fff3c4"/>' +
                '<circle cx="105.5" cy="248" r="4" fill="#fff3c4"/>' +
                '</svg>';
            lightEls = tree.querySelectorAll('.xin-lit');
            starEl = tree.querySelector('.xin-star');
            document.body.appendChild(tree);
        }
        var FIELD_SVG =
            '<svg viewBox="0 0 1440 160" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
            '<path d="M0 78 C 170 40 350 94 600 60 C 820 30 1030 86 1250 60 C 1345 49 1405 56 1440 62 L1440 160 L0 160 Z" fill="#e6f0fd"/>' +
            '<path d="M0 100 C 220 66 430 116 700 90 C 900 70 1150 106 1440 86 L1440 160 L0 160 Z" fill="#f3f9ff"/>' +
            '<path d="M0 124 C 250 102 500 138 800 114 C 1000 97 1250 126 1440 112 L1440 160 L0 160 Z" fill="#ffffff"/>' +
            '<path d="M0 78 C 170 40 350 94 600 60 C 820 30 1030 86 1250 60 C 1345 49 1405 56 1440 62" fill="none" stroke="rgba(145,180,222,.45)" stroke-width="2"/>' +
            '<path d="M0 100 C 220 66 430 116 700 90 C 900 70 1150 106 1440 86" fill="none" stroke="rgba(145,180,222,.30)" stroke-width="2"/>' +
            '<g>' +
            '<circle class="xin-spark" cx="120" cy="128" r="2.2" fill="#cfe2fb"/>' +
            '<circle class="xin-spark" cx="260" cy="118" r="1.6" fill="#cfe2fb"/>' +
            '<circle class="xin-spark" cx="430" cy="132" r="2" fill="#cfe2fb"/>' +
            '<circle class="xin-spark" cx="610" cy="122" r="1.7" fill="#cfe2fb"/>' +
            '<circle class="xin-spark" cx="780" cy="136" r="2.3" fill="#cfe2fb"/>' +
            '<circle class="xin-spark" cx="950" cy="124" r="1.6" fill="#cfe2fb"/>' +
            '<circle class="xin-spark" cx="1120" cy="134" r="2" fill="#cfe2fb"/>' +
            '<circle class="xin-spark" cx="1290" cy="126" r="1.8" fill="#cfe2fb"/>' +
            '<circle class="xin-spark" cx="1390" cy="138" r="2.2" fill="#cfe2fb"/>' +
            '</g>' +
            '</svg>';
        function buildAuthField() {
            if (compact) return;
            if (document.getElementById('xin-auth-field')) return;
            var field = document.createElement('div');
            field.id = 'xin-auth-field';
            field.setAttribute('aria-hidden', 'true');
            field.innerHTML = FIELD_SVG;
            sparkEls = field.querySelectorAll('.xin-spark');
            document.body.appendChild(field);
        }
        var RABBIT_SVG =
            '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
            '<circle class="xin-tail" cx="84" cy="62" r="8" fill="#ffffff" stroke="#c9d3e0" stroke-width="1.5"/>' +
            '<g transform="rotate(-8 26 16)"><g class="xin-ear xin-ear-l">' +
            '<ellipse cx="26" cy="16" rx="6" ry="17" fill="#fbfdff" stroke="#c9d3e0" stroke-width="1.5"/>' +
            '<ellipse cx="26" cy="17" rx="2.8" ry="11" fill="#ffd6e2"/>' +
            '</g></g>' +
            '<g transform="rotate(8 42 14)"><g class="xin-ear xin-ear-r">' +
            '<ellipse cx="42" cy="14" rx="6" ry="17" fill="#fbfdff" stroke="#c9d3e0" stroke-width="1.5"/>' +
            '<ellipse cx="42" cy="15" rx="2.8" ry="11" fill="#ffd6e2"/>' +
            '</g></g>' +
            '<ellipse cx="58" cy="60" rx="24" ry="19" fill="#fbfdff" stroke="#c9d3e0" stroke-width="1.5"/>' +
            '<ellipse cx="56" cy="65" rx="13" ry="11" fill="#ffffff" opacity=".9"/>' +
            '<g class="xin-leg xin-leg-back">' +
            '<ellipse cx="61" cy="70" rx="12" ry="11" fill="#f6f9fe" stroke="#c9d3e0" stroke-width="1.3"/>' +
            '<ellipse cx="64" cy="83" rx="15" ry="5.2" fill="#fbfdff" stroke="#c9d3e0" stroke-width="1.4"/>' +
            '<path d="M53 82 l3 1 M53 84.6 l3 .4" fill="none" stroke="#c9d3e0" stroke-width="1" stroke-linecap="round"/>' +
            '</g>' +
            '<g class="xin-leg xin-leg-front">' +
            '<ellipse cx="41" cy="72" rx="5.5" ry="7" fill="#f6f9fe" stroke="#c9d3e0" stroke-width="1.3"/>' +
            '<ellipse cx="40" cy="80" rx="8.5" ry="4.2" fill="#fbfdff" stroke="#c9d3e0" stroke-width="1.4"/>' +
            '<path d="M34 79.4 l2.6 .8 M34 81.4 l2.6 .4" fill="none" stroke="#c9d3e0" stroke-width="1" stroke-linecap="round"/>' +
            '</g>' +
            '<g class="xin-head">' +
            '<circle cx="30" cy="44" r="17" fill="#fbfdff" stroke="#c9d3e0" stroke-width="1.5"/>' +
            '<circle class="xin-eye" cx="22" cy="41" r="2.3" fill="#2b2b2b"/>' +
            '<circle cx="21.4" cy="40.2" r="0.7" fill="#ffffff"/>' +
            '<ellipse cx="15" cy="47" rx="2.4" ry="2" fill="#ff8fa3"/>' +
            '<path d="M15 49 q-3 4 -6 2 M15 49 q2 4 5 2" fill="none" stroke="#b98a99" stroke-width="1" stroke-linecap="round"/>' +
            '<circle cx="23" cy="51" r="3" fill="#ffd6e2" opacity=".8"/>' +
            '</g>' +
            '</svg>';
        var rabbitRaf = 0;
        var printLayer = null;
        var printFlip = 1;
        var PRINT_HIND_SVG =
            '<svg viewBox="0 0 40 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
            '<ellipse cx="12" cy="10" rx="10" ry="6"/>' +
            '<ellipse cx="24" cy="4.6" rx="2.6" ry="2.9"/>' +
            '<ellipse cx="29.6" cy="7.2" rx="2.8" ry="3"/>' +
            '<ellipse cx="29.6" cy="12.8" rx="2.8" ry="3"/>' +
            '<ellipse cx="24" cy="15.4" rx="2.6" ry="2.9"/>' +
            '</svg>';
        var PRINT_FRONT_SVG =
            '<svg viewBox="0 0 26 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
            '<ellipse cx="8.5" cy="8" rx="6" ry="4.4"/>' +
            '<ellipse cx="16.4" cy="3.8" rx="2" ry="2.3"/>' +
            '<ellipse cx="20" cy="8" rx="2.2" ry="2.4"/>' +
            '<ellipse cx="16.4" cy="12.2" rx="2" ry="2.3"/>' +
            '</svg>';
        function ensurePrintLayer() {
            if (printLayer && printLayer.isConnected) return printLayer;
            printLayer = document.createElement('div');
            printLayer.id = 'xin-auth-prints';
            printLayer.setAttribute('aria-hidden', 'true');
            document.body.appendChild(printLayer);
            return printLayer;
        }
        function dropPrint(cx, size, baseY, dir, alt, kind) {
            if (!enabled || !isAuth || reduced) return;
            var layer = ensurePrintLayer();
            var front = kind === 'front';
            var w = Math.max(12, Math.round(size * (front ? 0.27 : 0.46)));
            var h = Math.round(w * (front ? 16 / 26 : 0.5));
            var p = document.createElement('div');
            p.className = 'xin-print';
            p.style.width = w + 'px';
            p.style.height = h + 'px';
            p.style.left = Math.round(cx - w / 2) + 'px';
            // bottom of the runner is at field*0.38; feet sit above that by
            // (1 - baseY) of the rabbit's height (baseY is measured from the top)
            p.style.bottom = 'calc(var(--xin-field-h) * .38 + ' + Math.round((1 - baseY) * size) + 'px)';
            p.style.transform = 'rotate(' + (alt ? -2.5 : 2.5) + 'deg)';
            p.innerHTML = front ? PRINT_FRONT_SVG : PRINT_HIND_SVG;
            var svg = p.firstElementChild;
            if (svg && dir < 0) svg.style.transform = 'scaleX(-1)';
            layer.appendChild(p);
            prints.push({ el: p, born: window.performance.now() / 1000 });
        }
        function startRabbit(runner, hop) {
            if (reduced || rabbitRaf) return;
            var svg = hop.querySelector('svg');
            var earL = hop.querySelector('.xin-ear-l');
            var earR = hop.querySelector('.xin-ear-r');
            var headEl = hop.querySelector('.xin-head');
            var legF = hop.querySelector('.xin-leg-front');
            var legB = hop.querySelector('.xin-leg-back');
            var tailEl = hop.querySelector('.xin-tail');
            var eyeEl = hop.querySelector('.xin-eye');
            var x = -90;
            var dir = 1;
            var hopDur = 0.58;
            var pauseDur = 0.14;
            var period = hopDur + pauseDur;
            var t = 0;
            var last = 0;
            function frame(now) {
                if (!runner.isConnected) { rabbitRaf = 0; return; }
                // the rabbit runs at ~30 fps: plenty for a hop, half the work
                if (last && now - last < 30) {
                    rabbitRaf = window.requestAnimationFrame(frame);
                    return;
                }
                if (!last) last = now;
                var dt = Math.min(0.06, (now - last) / 1000);
                last = now;
                var size = runner.offsetHeight || 60;
                var hopAmp = size * 0.34;
                var hopDist = size * 0.85;
                var phase = Math.min(1, t / hopDur);
                if (phase < 1) x += dir * hopDist * (dt / hopDur);
                var nt = t + dt;
                var landed = nt >= period;
                t = landed ? nt - period : nt;
                if (landed) {
                    // bounding rabbit: a pair of long hind tracks and a pair of
                    // small front tracks, toes pointing in the direction of travel
                    var flip = dir > 0;
                    var frontX = x + (flip ? 100 - 44 : 44) / 100 * size;
                    var hindX = x + (flip ? 100 - 66 : 66) / 100 * size;
                    dropPrint(hindX + dir * size * 0.02, size, 0.882, dir, 0, 'hind');
                    dropPrint(hindX - dir * size * 0.08, size, 0.827, dir, 1, 'hind');
                    dropPrint(frontX + dir * size * 0.05, size, 0.842, dir, 0, 'front');
                    dropPrint(frontX - dir * size * 0.02, size, 0.797, dir, 1, 'front');
                }
                var w = window.innerWidth || 1200;
                if (dir > 0 && x > w - hopDist) dir = -1;
                else if (dir < 0 && x < hopDist) dir = 1;
                var air = Math.sin(Math.PI * phase);
                runner.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(-air * hopAmp) + 'px)';
                hop.style.transform = 'scale(' + (1 - 0.05 * air).toFixed(3) + ',' + (1 + 0.08 * air).toFixed(3) + ')';
                if (svg) svg.style.transform = 'scaleX(' + (dir > 0 ? -1 : 1) + ')';
                // ears/head/paws/tail twitch and the eye blinks: driven
                // here at the same ~30 fps instead of separate CSS animations
                var pt = now / 1000;
                var o;
                if (earL) {
                    o = 0.5 + 0.5 * Math.sin(pt * 3.3);
                    earL.style.transform = 'rotate(' + (-5 + 12 * o).toFixed(2) + 'deg)';
                }
                if (earR) {
                    o = 0.5 + 0.5 * Math.sin(pt * 2.86 - 0.43);
                    earR.style.transform = 'rotate(' + (-5 + 12 * o).toFixed(2) + 'deg)';
                }
                if (headEl) {
                    o = 0.5 + 0.5 * Math.sin(pt * 4.36);
                    headEl.style.transform = 'translateY(' + (-1.5 * o).toFixed(2) + 'px) rotate(' + (-1.5 + 3.5 * o).toFixed(2) + 'deg)';
                }
                if (legF) {
                    o = 0.5 + 0.5 * Math.sin(pt * 8.3);
                    legF.style.transform = 'translateY(' + (-3 * o).toFixed(2) + 'px) rotate(' + (-8 * o).toFixed(2) + 'deg)';
                }
                if (legB) {
                    o = 0.5 + 0.5 * Math.sin(pt * 8.3 + 1.6);
                    legB.style.transform = 'translateY(' + (-2 * o).toFixed(2) + 'px) rotate(' + (6 * o).toFixed(2) + 'deg)';
                }
                if (tailEl) {
                    o = 0.5 + 0.5 * Math.sin(pt * 6.28);
                    tailEl.style.transform = 'rotate(' + (-6 + 14 * o).toFixed(2) + 'deg)';
                }
                if (eyeEl) {
                    var blinkPhase = pt % 3.6;
                    eyeEl.style.transform = (blinkPhase > 3.32 && blinkPhase < 3.5) ? 'scaleY(.12)' : 'scaleY(1)';
                }
                rabbitRaf = window.requestAnimationFrame(frame);
            }
            rabbitRaf = window.requestAnimationFrame(frame);
        }
        function stopRabbit() {
            if (rabbitRaf) {
                window.cancelAnimationFrame(rabbitRaf);
                rabbitRaf = 0;
            }
        }
        function buildAuthRabbit() {
            if (compact) return;
            if (document.getElementById('xin-auth-rabbit')) return;
            var runner = document.createElement('div');
            runner.id = 'xin-auth-rabbit';
            runner.setAttribute('aria-hidden', 'true');
            var hop = document.createElement('div');
            hop.className = 'xin-rabbit-hop';
            hop.innerHTML = RABBIT_SVG;
            runner.appendChild(hop);
            document.body.appendChild(runner);
            startRabbit(runner, hop);
        }
        function updateMascotString(t) {
            if (!mascotString || !mascotStringBase) return;
            var a = mascotStringBase;
            var dx = a.x2 - a.x1;
            var dy = a.y2 - a.y1;
            var len = Math.sqrt(dx * dx + dy * dy) || 1;
            var nx = -dy / len;
            var ny = dx / len;
            var phase = t || 0;
            var sway1 = Math.sin(phase * 1.7) * 5.5 + Math.sin(phase * 2.8 + 0.7) * 2.4;
            var sway2 = Math.sin(phase * 1.9 + 0.9) * 5.5 + Math.sin(phase * 3.1 + 0.3) * 2.4;
            var sag = 9 + Math.sin(phase * 1.25 + 0.2) * 3;
            if (mascotReacting) {
                var shake = Math.sin(phase * 19) * 9;
                sway1 += shake * 0.6;
                sway2 += shake * 0.9;
                sag += Math.sin(phase * 15) * 4;
            }
            var c1x = a.x1 + dx * 0.33 + nx * sway1;
            var c1y = a.y1 + dy * 0.33 + ny * sway1 + sag * 0.45;
            var c2x = a.x1 + dx * 0.66 + nx * sway2;
            var c2y = a.y1 + dy * 0.66 + ny * sway2 + sag;
            mascotString.setAttribute('d',
                'M' + a.x1.toFixed(1) + ' ' + a.y1.toFixed(1) +
                ' C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) +
                ' ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) +
                ' ' + a.x2.toFixed(1) + ' ' + a.y2.toFixed(1));
        }
        function positionMascot() {
            if (!mascotWrap || !mascotWrap.isConnected) return;
            var W = window.innerWidth || 1200;
            var H = window.innerHeight || 800;
            var mw = Math.max(84, Math.min(140, Math.round(W * 0.082)));
            var mh = mw * 2433 / 1660;
            var treeEl = document.getElementById('xin-tree');
            var tr = treeEl ? treeEl.getBoundingClientRect() : null;
            var left, anchorY, bx, by;
            if (tr && tr.width > 0 && tr.height > 0) {
                // the string is tied to the bottom tip of the kite: the kite
                // floats above the branch and swings from that point
                left = tr.right + 14;
                anchorY = tr.top - Math.max(12, tr.height * 0.04);
                // a point inside the upper right branch of our tree SVG
                // (viewBox 200x280: point 120,100)
                bx = tr.left + tr.width * (120 / 200);
                by = tr.top + tr.height * (100 / 280);
            } else {
                left = W * 0.18;
                anchorY = H * 0.28;
                bx = left - 70;
                by = anchorY - 40;
            }
            if (left + mw > W - 8) left = Math.max(8, W - mw - 8);
            if (left < 8) left = 8;
            // local y of the bottom tip of the kite (the string attachment)
            var top = anchorY - mw * (1662 / 1660);
            mascotWrap.style.width = mw + 'px';
            mascotWrap.style.left = Math.round(left) + 'px';
            mascotWrap.style.top = Math.round(top) + 'px';
            if (mascotString) {
                var px = left + mw * (850 / 1660);
                var py = anchorY;
                mascotStringBase = { x1: bx, y1: by, x2: px, y2: py };
                updateMascotString(0);
            }
        }
        function buildAuthMascot() {
            if (compact) return;
            if (!isAuth || document.getElementById('xin-mascot-wrap') || !window.fetch) return;
            var wrap = document.createElement('div');
            wrap.id = 'xin-mascot-wrap';
            wrap.setAttribute('aria-hidden', 'true');
            wrap.setAttribute('title', 'Нажми на змея');
            wrap.addEventListener('click', function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                mascotReact();
                registerMascotClick();
            });
            var stringSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            stringSvg.id = 'xin-mascot-string';
            stringSvg.setAttribute('aria-hidden', 'true');
            var stringPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            stringSvg.appendChild(stringPath);
            document.body.appendChild(wrap);
            document.body.appendChild(stringSvg);
            mascotWrap = wrap;
            mascotString = stringPath;
            mascotBody = mascotTop = mascotBottom = mascotLids = null;
            mascotStart = 0;
            if (!mascotResizeBound) {
                window.addEventListener('resize', positionMascot);
                mascotResizeBound = true;
            }
            positionMascot();
            window.fetch('/holiday/mascot.svg', { credentials: 'same-origin' })
                .then(function (r) {
                    if (!r.ok) throw new Error('mascot');
                    return r.text();
                })
                .then(function (text) {
                    if (!wrap.isConnected) return;
                    wrap.innerHTML = text;
                    mascotBody = document.getElementById('xin-mascot-body');
                    mascotTop = document.getElementById('xin-mascot-top');
                    mascotBottom = document.getElementById('xin-mascot-bottom');
                    mascotLids = document.getElementById('xin-mascot-lids');
                    mascotMouth = document.getElementById('xin-mascot-mouth');
                    mascotJaw = document.getElementById('xin-mascot-jaw');
                    mascotSinging = false;
                    mascotSingStart = 0;
                    mascotSingDur = 0;
                    mascotNextSing = 0;
                    mascotSongIdx = -1;
                    mascotLineDurs = [];
                    mascotLineIndex = -1;
                    mascotStringBase = null;
                    mascotReacting = false;
                    mascotReactStart = 0;
                    mascotReactDur = 0;
                    mascotReactIdx = -1;
                    var songEl = document.createElement('div');
                    songEl.id = 'xin-mascot-song';
                    songEl.setAttribute('aria-hidden', 'true');
                    wrap.appendChild(songEl);
                    mascotSongEl = songEl;
                    var glyphs = ['♪', '♫', '♪', '♫'];
                    var noteDx = ['-18px', '16px', '-8px', '22px'];
                    for (var ni = 0; ni < glyphs.length; ni++) {
                        var note = document.createElement('span');
                        note.className = 'xin-note';
                        note.setAttribute('aria-hidden', 'true');
                        note.textContent = glyphs[ni];
                        note.style.left = (40 + ni * 4) + '%';
                        note.style.top = (43 - ni * 3) + '%';
                        note.style.setProperty('--dx', noteDx[ni]);
                        note.style.animationDelay = (ni * 0.33) + 's';
                        wrap.appendChild(note);
                    }
                    mascotStart = 0;
                    positionMascot();
                })
                .catch(function () {
                    if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
                    if (stringSvg.parentNode) stringSvg.parentNode.removeChild(stringSvg);
                    if (mascotWrap === wrap) mascotWrap = null;
                    if (mascotString === stringPath) mascotString = null;
                });
        }
        function measureMascotText(text) {
            if (!mascotSongEl) return 0;
            if (!mascotMeasureCtx) {
                var canvas = document.createElement('canvas');
                mascotMeasureCtx = canvas.getContext('2d');
            }
            if (!mascotMeasureCtx) return 0;
            var cs = window.getComputedStyle(mascotSongEl);
            mascotMeasureCtx.font = (cs.fontWeight || '600') + ' ' + (cs.fontSize || '12px') + ' ' + (cs.fontFamily || 'sans-serif');
            return mascotMeasureCtx.measureText(text).width;
        }
        function renderMascotLine(text, step) {
            if (!mascotSongEl) return;
            while (mascotSongEl.firstChild) mascotSongEl.removeChild(mascotSongEl.firstChild);
            var stagger = step || 0.045;
            for (var i = 0; i < text.length; i++) {
                var letter = document.createElement('span');
                letter.className = 'xin-letter';
                letter.textContent = text.charAt(i) === ' ' ? '\u00A0' : text.charAt(i);
                letter.style.animationDelay = (i * stagger).toFixed(3) + 's';
                mascotSongEl.appendChild(letter);
            }
        }
        function mascotReact() {
            if (!mascotWrap || !mascotMouth || !mascotSongEl) return;
            if (mascotSinging) {
                mascotSinging = false;
                mascotLineDurs = [];
                mascotLineIndex = -1;
                mascotWrap.classList.remove('xin-singing');
            }
            mascotNextSing = 0;
            mascotReacting = true;
            mascotReactStart = 0;
            mascotReactDur = 1500;
            var idx = Math.floor(Math.random() * MASCOT_REACTIONS.length);
            if (idx === mascotReactIdx && MASCOT_REACTIONS.length > 1) {
                idx = (idx + 1) % MASCOT_REACTIONS.length;
            }
            mascotReactIdx = idx;
            var text = MASCOT_REACTIONS[idx] || 'Хи-хи!';
            var w = measureMascotText(text);
            mascotSongEl.style.minWidth = w > 0 ? (Math.ceil(w + 26) + 'px') : '';
            mascotSongEl.removeAttribute('data-song');
            renderMascotLine(text, 0.032);
            mascotWrap.classList.add('xin-reacting');
            mascotMouth.setAttribute('opacity', '1');
            if (mascotLids) mascotLids.setAttribute('opacity', '1');
        }
        function tickMascot(time) {
            if (!mascotBody || !mascotTop || !mascotBottom || !mascotLids || reduced) return;
            if (mascotReacting && !mascotReactStart) mascotReactStart = time;
            if (!mascotStart) mascotStart = time;
            var t = (time - mascotStart) / 1000;
            var w = 2 * Math.PI / 3.0;
            var aBody = 4.6 * Math.sin(w * t) + 1.1 * Math.sin(2 * w * t + 0.6);
            var aTop = 7.5 * Math.sin(w * t + 0.5) + 2.0 * Math.sin(2 * w * t + 1.2);
            var aBottom = 9.5 * Math.sin(w * t - 0.5) + 2.6 * Math.sin(2 * w * t + 0.2);
            if (mascotReacting) {
                var rw = (time - mascotReactStart) / 1000;
                aBody += (6.5 + 1.5 * Math.sin(rw * 2.3)) * Math.sin(rw * Math.PI * 2 * 2.6);
                aTop += 4.5 * Math.sin(rw * Math.PI * 2 * 3.2 + 0.5);
                aBottom += 5.0 * Math.sin(rw * Math.PI * 2 * 3.0 - 0.4);
            }
            mascotBody.setAttribute('transform', 'rotate(' + aBody.toFixed(2) + ' 850 1662)');
            mascotTop.setAttribute('transform', 'rotate(' + aTop.toFixed(2) + ' 827 392)');
            mascotBottom.setAttribute('transform', 'rotate(' + aBottom.toFixed(2) + ' 850 1662)');
            updateMascotString(t);
            var ph = ((t % 3.0) + 3.0) % 3.0;
            mascotLids.setAttribute('opacity', (ph > 1.35 && ph < 1.55) ? '1' : '0');

            if (!mascotNextSing && !mascotReacting) {
                mascotNextSing = time + 7000 + Math.random() * 5000;
            }
            if (!mascotSinging && !mascotReacting && time >= mascotNextSing) {
                mascotSinging = true;
                mascotSingStart = time;
                mascotSingDur = 0;
                mascotLineDurs = [];
                mascotLineIndex = 0;
                if (MASCOT_SONGS.length) {
                    var idx = Math.floor(Math.random() * MASCOT_SONGS.length);
                    if (idx === mascotSongIdx && MASCOT_SONGS.length > 1) {
                        idx = (idx + 1) % MASCOT_SONGS.length;
                    }
                    mascotSongIdx = idx;
                    var song = MASCOT_SONGS[idx];
                    var maxW = 0;
                    for (var li = 0; li < song.lines.length; li++) {
                        var ld = 2200 + song.lines[li].length * 55;
                        mascotLineDurs.push(ld);
                        mascotSingDur += ld;
                        var lw = measureMascotText(song.lines[li]);
                        if (lw > maxW) maxW = lw;
                    }
                    if (mascotSongEl) {
                        mascotSongEl.style.minWidth = maxW > 0 ? (Math.ceil(maxW + 26) + 'px') : '';
                        mascotSongEl.setAttribute('data-song', song.title);
                    }
                    renderMascotLine(song.lines[0] || '');
                }
                if (mascotWrap) mascotWrap.classList.add('xin-singing');
                if (mascotMouth) mascotMouth.setAttribute('opacity', '1');
            }
            if (mascotSinging) {
                if (mascotJaw) {
                    var st = (time - mascotSingStart) / 1000;
                    var pulse = 0.5 + 0.5 * Math.sin(st * Math.PI * 2 * 4.0);
                    var amp = 0.78 + 0.22 * Math.sin(st * 2.1 + 0.4);
                    var sy = 0.24 + 0.76 * Math.pow(pulse, 1.35) * amp;
                    mascotJaw.setAttribute('transform',
                        'matrix(1 0 0 ' + sy.toFixed(3) + ' 0 ' + (1098 * (1 - sy)).toFixed(1) + ')');
                }
                var elapsed = time - mascotSingStart;
                var lineIdx = 0;
                var acc = 0;
                while (lineIdx < mascotLineDurs.length - 1 && elapsed >= acc + mascotLineDurs[lineIdx]) {
                    acc += mascotLineDurs[lineIdx];
                    lineIdx++;
                }
                if (lineIdx !== mascotLineIndex) {
                    mascotLineIndex = lineIdx;
                    var current = MASCOT_SONGS[mascotSongIdx];
                    if (current && mascotSongEl) {
                        renderMascotLine(current.lines[lineIdx] || '');
                    }
                }
                if (elapsed >= mascotSingDur || !mascotLineDurs.length) {
                    mascotSinging = false;
                    mascotNextSing = time + 28000 + Math.random() * 18000;
                    if (mascotWrap) mascotWrap.classList.remove('xin-singing');
                    if (mascotMouth) mascotMouth.setAttribute('opacity', '0');
                    if (mascotJaw) mascotJaw.setAttribute('transform', '');
                    if (mascotSongEl) mascotSongEl.style.minWidth = '';
                    mascotLineDurs = [];
                    mascotLineIndex = -1;
                }
            }
            if (mascotReacting) {
                var rt = (time - mascotReactStart) / 1000;
                if (mascotJaw) {
                    var rp = 0.5 + 0.5 * Math.sin(rt * Math.PI * 2 * 5.2);
                    var rs = 0.32 + 0.68 * Math.pow(rp, 1.2);
                    mascotJaw.setAttribute('transform',
                        'matrix(1 0 0 ' + rs.toFixed(3) + ' 0 ' + (1098 * (1 - rs)).toFixed(1) + ')');
                }
                mascotLids.setAttribute('opacity', '1');
                if (time - mascotReactStart >= mascotReactDur) {
                    mascotReacting = false;
                    mascotReactStart = 0;
                    mascotNextSing = time + 15000 + Math.random() * 14000;
                    if (mascotWrap) mascotWrap.classList.remove('xin-reacting');
                    if (mascotMouth) mascotMouth.setAttribute('opacity', '0');
                    if (mascotJaw) mascotJaw.setAttribute('transform', '');
                    if (mascotLids) mascotLids.setAttribute('opacity', '0');
                    if (mascotSongEl) mascotSongEl.style.minWidth = '';
                }
            }
        }
        function buildAuthWish() {
            if (compact) return;
            if (authWish) return;
            authWish = document.createElement('div');
            authWish.id = 'xin-auth-wish';
            authWish.setAttribute('aria-hidden', 'true');
            var title = document.createElement('div');
            title.className = 'xin-wish-title';
            title.textContent = TITLE;
            var sign = document.createElement('div');
            sign.className = 'xin-wish-sign';
            sign.textContent = '— ' + SIGN;
            authWish.appendChild(title);
            authWish.appendChild(sign);
            document.body.appendChild(authWish);
        }
        function ensureDecoration() {
            if (!enabled) return;
            buildGarland();
            if (!compact) {
                if (!isEditor && !isDocSpace && !isShareWindow && !editorContext) buildTree();
                if (isAuth) {
                    buildAuthWish();
                    buildAuthField();
                    buildAuthRabbit();
                    buildAuthMascot();
                }
            }
            if (!reduced && !isEditor && !isShareWindow && !editorContext &&
                !(isAuth && compact)) {
                startSnow();
            }
            startFx();
        }
        function removeDecoration() {
            stopSnow();
            stopRabbit();
            stopFx();
            prints = [];
            bulbEls = [];
            lightEls = [];
            sparkEls = [];
            starEl = null;
            if (garland && garland.parentNode) garland.parentNode.removeChild(garland);
            garland = null;
            if (tree && tree.parentNode) tree.parentNode.removeChild(tree);
            tree = null;
            if (authWish && authWish.parentNode) authWish.parentNode.removeChild(authWish);
            authWish = null;
            mascotWrap = null;
            mascotString = null;
            mascotBody = null;
            mascotTop = null;
            mascotBottom = null;
            mascotLids = null;
            mascotMouth = null;
            mascotJaw = null;
            mascotSongEl = null;
            mascotStart = 0;
            mascotSinging = false;
            mascotSingStart = 0;
            mascotSingDur = 0;
            mascotNextSing = 0;
            mascotSongIdx = -1;
            mascotLineDurs = [];
            mascotLineIndex = -1;
            mascotStringBase = null;
            mascotReacting = false;
            mascotReactStart = 0;
            mascotReactDur = 0;
            mascotReactIdx = -1;
            var extra = ['xin-auth-field', 'xin-auth-rabbit', 'xin-auth-prints', 'xin-mascot-wrap', 'xin-mascot-string'];
            for (var i = 0; i < extra.length; i++) {
                var el = document.getElementById(extra[i]);
                if (el && el.parentNode) el.parentNode.removeChild(el);
            }
        }

        function syncCompactMode() {
            var next = compactMedia
                ? compactMedia.matches
                : (window.innerWidth <= 1023 || window.innerHeight <= 540);
            if (next === compact) return;
            compact = next;
            applyCompactClass();
            if (!enabled || !seasonInfo()) return;
            removeDecoration();
            ensureDecoration();
        }
        if (compactMedia) {
            if (compactMedia.addEventListener) {
                compactMedia.addEventListener('change', syncCompactMode);
            } else if (compactMedia.addListener) {
                compactMedia.addListener(syncCompactMode);
            }
        } else {
            window.addEventListener('resize', syncCompactMode);
        }

        // -------------------------------------------------------- fireworks
        function startFireworks(canvas) {
            if (!canvas || canvas.__xinRunning) return;
            var ctx = canvas.getContext('2d');
            if (!ctx) return;
            canvas.__xinRunning = true;

            var cw = 0;
            var ch = 0;
            function fit() {
                var dpr = window.devicePixelRatio || 1;
                cw = window.innerWidth;
                ch = window.innerHeight;
                canvas.width = Math.max(1, Math.floor(cw * dpr));
                canvas.height = Math.max(1, Math.floor(ch * dpr));
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }
            fit();
            window.addEventListener('resize', fit);

            var parts = [];
            var lastLaunch = 0;
            var started = performance.now();
            var stopAt = started + 6500;

            function burst(x, y) {
                var hue = Math.floor(Math.random() * 360);
                var n = 70 + Math.floor(Math.random() * 40);
                for (var i = 0; i < n; i++) {
                    var a = Math.random() * Math.PI * 2;
                    var sp = 0.8 + Math.random() * 3.4;
                    parts.push({
                        x: x,
                        y: y,
                        vx: Math.cos(a) * sp,
                        vy: Math.sin(a) * sp,
                        life: 1,
                        decay: 0.009 + Math.random() * 0.012,
                        hue: hue + (Math.random() * 50 - 25)
                    });
                }
            }

            function frame(t) {
                if (!canvas.isConnected) {
                    canvas.__xinRunning = false;
                    return;
                }
                if (t >= stopAt && parts.length === 0) {
                    ctx.clearRect(0, 0, cw, ch);
                    canvas.__xinRunning = false;
                    return;
                }
                // fade the previous frame so the sparks leave a short trail
                ctx.globalCompositeOperation = 'destination-out';
                ctx.fillStyle = 'rgba(0,0,0,0.16)';
                ctx.fillRect(0, 0, cw, ch);
                ctx.globalCompositeOperation = 'lighter';

                if (t < stopAt && t - lastLaunch > 420) {
                    lastLaunch = t;
                    burst(cw * (0.15 + Math.random() * 0.7), ch * (0.12 + Math.random() * 0.4));
                }
                for (var i = parts.length - 1; i >= 0; i--) {
                    var p = parts[i];
                    p.x += p.vx;
                    p.y += p.vy;
                    p.vy += 0.02;
                    p.vx *= 0.992;
                    p.vy *= 0.992;
                    p.life -= p.decay;
                    if (p.life <= 0 || p.y > ch + 30) {
                        parts.splice(i, 1);
                        continue;
                    }
                    ctx.fillStyle = 'hsla(' + Math.round(p.hue) + ',100%,' +
                        Math.round(55 + p.life * 30) + '%,' + p.life.toFixed(2) + ')';
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 1.4 + p.life * 1.8, 0, Math.PI * 2);
                    ctx.fill();
                }
                window.requestAnimationFrame(frame);
            }
            window.requestAnimationFrame(frame);
        }

        // ---------------------------------------------------------- greeting
        function showGreeting() {
            if (document.getElementById('xin-ny')) return;
            var wrap = document.createElement('div');
            wrap.id = 'xin-ny';

            var canvas = document.createElement('canvas');
            canvas.id = 'xin-fireworks';
            wrap.appendChild(canvas);

            var envWrap = document.createElement('div');
            envWrap.className = 'xin-env-wrap';
            envWrap.setAttribute('aria-hidden', 'true');
            var envelope = document.createElement('div');
            envelope.className = 'xin-envelope';
            var flap = document.createElement('div');
            flap.className = 'xin-flap';
            envelope.appendChild(flap);
            envWrap.appendChild(envelope);
            wrap.appendChild(envWrap);

            var card = document.createElement('div');
            card.className = 'xin-card';
            card.setAttribute('role', 'dialog');
            card.setAttribute('aria-modal', 'true');
            card.setAttribute('aria-label', TITLE);

            var heading = document.createElement('h2');
            heading.textContent = TITLE;
            var body = document.createElement('p');
            var pool = season.phase === 'ny' ? BODY_NY : BODY_EVE;
            body.textContent = pool[Math.floor(Math.random() * pool.length)];
            var sign = document.createElement('p');
            sign.className = 'xin-sign';
            sign.textContent = '— ' + SIGN;
            var actions = document.createElement('div');
            actions.className = 'xin-actions';

            var again = null;
            if (enabled) {
                again = document.createElement('button');
                again.type = 'button';
                again.className = 'xin-btn';
                again.textContent = 'Ещё салют';
                again.addEventListener('click', function () {
                    startFireworks(canvas);
                });
                actions.appendChild(again);
            }

            var close = document.createElement('button');
            close.type = 'button';
            close.className = 'xin-btn xin-ghost';
            close.textContent = 'Спасибо!';
            actions.appendChild(close);

            card.appendChild(heading);
            card.appendChild(body);
            card.appendChild(sign);
            card.appendChild(actions);
            wrap.appendChild(card);

            function closeGreeting() {
                document.removeEventListener('keydown', onKey, true);
                if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
            }
            function onKey(event) {
                if (event.key === 'Escape' || event.keyCode === 27) closeGreeting();
            }
            close.addEventListener('click', closeGreeting);
            wrap.addEventListener('click', function (event) {
                if (event.target === wrap) closeGreeting();
            });
            document.addEventListener('keydown', onKey, true);

            document.body.appendChild(wrap);
            if (enabled && !reduced) {
                // let the envelope open and the card come out before the salute
                window.setTimeout(function () {
                    if (canvas.isConnected) startFireworks(canvas);
                }, 1500);
            }
            if (close.focus) {
                try { close.focus(); } catch (e) { /* ignore */ }
            }
        }

        // ------------------------------------------------------------ toggle
        function toggleDecor(btn) {
            enabled = !enabled;
            if (enabled) {
                remove(OFF_KEY);
            } else {
                write(OFF_KEY, season.id);
            }
            applyState();
            if (btn) btn.classList.toggle('xin-muted', !enabled);
            if (enabled) {
                ensureDecoration();
            } else {
                removeDecoration();
            }
        }

        function buildToggle() {
            if (document.getElementById('xin-top-toggle') || document.getElementById('xin-toggle')) return;
            // In the document editor pages there is no portal top bar and the
            // floating button would sit on top of the editor UI: skip it there.
            if (isEditor || isDocSpace || isShareWindow || editorContext) return;
            // Prefer the portal's own top bar. Pages may contain several
            // .studio-top-panel nodes (stubs for other layouts), so pick the one
            // that is actually rendered and insert next to its native items.
            var items = document.querySelectorAll('.studio-top-panel .top-item-box, .studio-top-panel .staff-profile-box');
            var anchor = null;
            for (var i = 0; i < items.length; i++) {
                if (items[i].getClientRects().length) anchor = items[i];
            }
            var host = anchor;
            if (!host) {
                var lists = document.querySelectorAll('.studio-top-panel > ul');
                for (var j = 0; j < lists.length; j++) {
                    if (lists[j].getClientRects().length) { host = lists[j]; break; }
                }
            }
            if (host && host.parentNode) {
                var isLi = anchor ? anchor.tagName.toLowerCase() === 'li' : true;
                var li = document.createElement(isLi ? 'li' : 'div');
                li.id = 'xin-top-toggle';
                li.className = 'top-item-box xin-top-item' + (enabled ? '' : ' xin-muted');
                var link = document.createElement('a');
                link.className = 'inner-text';
                link.href = 'javascript:void(0)';
                link.title = 'Новогоднее оформление';
                link.setAttribute('aria-label', 'Новогоднее оформление: включить или выключить');
                var glyph = document.createElement('span');
                glyph.className = 'xin-glyph';
                glyph.textContent = '❄';
                link.appendChild(glyph);
                link.addEventListener('click', function (event) {
                    event.preventDefault();
                    event.stopPropagation();
                    toggleDecor(li);
                });
                li.appendChild(link);
                if (anchor) {
                    // Right after the last native item, and before a trailing
                    // <li class="clear"> — otherwise the float wraps to a new line.
                    host.parentNode.insertBefore(li, host.nextSibling);
                } else {
                    var clearTag = host.lastElementChild;
                    if (clearTag && clearTag.className && /(^|\s)clear(\s|$)/.test(clearTag.className)) {
                        host.insertBefore(li, clearTag);
                    } else {
                        host.appendChild(li);
                    }
                }
                return;
            }
            // Fallback for pages without the top bar.
            var btn = document.createElement('button');
            btn.id = 'xin-toggle';
            btn.type = 'button';
            btn.title = 'Новогоднее оформление';
            btn.setAttribute('aria-label', 'Новогоднее оформление: включить или выключить');
            btn.textContent = '❄';
            btn.classList.toggle('xin-muted', !enabled);
            btn.addEventListener('click', function () {
                toggleDecor(btn);
            });
            document.body.appendChild(btn);
        }

        // --------------------------------------------------------- secret game
        // Seven rapid clicks on the kite open the retro handheld "Змей ловит
        // таланты".  The game itself is loaded lazily, so the login page does
        // not pay for it until the secret is actually found.
        function registerMascotClick() {
            var now = Date.now();
            var recent = [];
            for (var i = 0; i < mascotClickTimes.length; i++) {
                if (now - mascotClickTimes[i] < 5000) recent.push(mascotClickTimes[i]);
            }
            recent.push(now);
            mascotClickTimes = recent;
            if (recent.length >= 7) {
                mascotClickTimes = [];
                openSecretGame();
            }
        }

        function openSecretGame() {
            if (window.XinGame) {
                window.XinGame.open();
                return;
            }
            if (gameScriptLoading) return;
            gameScriptLoading = true;
            var script = document.createElement('script');
            script.src = '/holiday/game.js';
            script.onload = function () {
                gameScriptLoading = false;
                if (window.XinGame) window.XinGame.open();
            };
            script.onerror = function () {
                gameScriptLoading = false;
            };
            (document.head || document.documentElement).appendChild(script);
        }

        function openPortalLeaderboard() {
            if (window.XinGame && window.XinGame.openLeaderboard) {
                window.XinGame.openLeaderboard();
                return;
            }
            if (gameScriptLoading) {
                window.setTimeout(openPortalLeaderboard, 80);
                return;
            }
            gameScriptLoading = true;
            var script = document.createElement('script');
            script.src = '/holiday/game.js';
            script.onload = function () {
                gameScriptLoading = false;
                if (window.XinGame && window.XinGame.openLeaderboard) {
                    window.XinGame.openLeaderboard();
                }
            };
            script.onerror = function () {
                gameScriptLoading = false;
            };
            (document.head || document.documentElement).appendChild(script);
        }

        function buildRecordsLink() {
            if (document.getElementById('xin-top-records')) return;
            if (isEditor || isDocSpace || isShareWindow || editorContext) return;
            var toggle = document.getElementById('xin-top-toggle');
            if (!toggle || !toggle.parentNode) return;
            var li = document.createElement(toggle.tagName.toLowerCase());
            li.id = 'xin-top-records';
            li.className = 'top-item-box xin-top-item';
            var link = document.createElement('a');
            link.className = 'inner-text';
            link.href = 'javascript:void(0)';
            link.title = 'Таблица рекордов';
            link.setAttribute('aria-label', 'Таблица рекордов');
            var glyph = document.createElement('span');
            glyph.className = 'xin-glyph';
            glyph.textContent = '★';
            link.appendChild(glyph);
            link.addEventListener('click', function (event) {
                event.preventDefault();
                event.stopPropagation();
                openPortalLeaderboard();
            });
            li.appendChild(link);
            toggle.parentNode.insertBefore(li, toggle.nextSibling);
        }

        function showGameToast(text) {
            var old = document.getElementById('xin-game-toast');
            if (old && old.parentNode) old.parentNode.removeChild(old);
            var toast = document.createElement('div');
            toast.id = 'xin-game-toast';
            toast.setAttribute('role', 'status');
            toast.textContent = text;
            document.body.appendChild(toast);
            window.setTimeout(function () {
                if (toast.parentNode) toast.parentNode.removeChild(toast);
            }, 5200);
        }

        // A run is played before login.  After a successful login the portal
        // page calls this endpoint with the same browser profile; the backend
        // resolves the current user from the portal session cookie.
        function claimPendingGameRun() {
            if (!window.fetch) return;
            var raw = read(GAME_PENDING_KEY);
            if (!raw) return;
            var pending = null;
            try { pending = JSON.parse(raw); } catch (e) { pending = null; }
            if (!pending || !pending.run_id || !pending.token) {
                remove(GAME_PENDING_KEY);
                return;
            }
            window.fetch('/holiday-game/api/claim', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    run_id: pending.run_id,
                    token: pending.token
                })
            }).then(function (response) {
                return response.json().catch(function () { return null; }).then(function (data) {
                    if (response.ok && data && data.saved) {
                        remove(GAME_PENDING_KEY);
                        var placeSuffix = data.place
                            ? ' — ' + data.place + '-е место в таблице рекордов!'
                            : ' — в таблице рекордов!';
                        showGameToast(
                            data.new_record
                                ? 'Новый рекорд: ' + data.score + ' ' +
                                  pointsWord(data.score) + placeSuffix
                                : 'Результат сохранён.' +
                                  (data.place ? ' Ваше место: ' + data.place + '-е.' : '')
                        );
                    } else if (response.ok && data) {
                        remove(GAME_PENDING_KEY);
                    } else if (
                        (response.status === 404 && data && data.error === 'run_not_found') ||
                        response.status === 410
                    ) {
                        remove(GAME_PENDING_KEY);
                    }
                });
            }).catch(function () { /* keep the pending run for the next page */ });
        }

        function pointsWord(number) {
            var n = Math.abs(Number(number) || 0);
            var mod10 = n % 10;
            var mod100 = n % 100;
            if (mod10 === 1 && mod100 !== 11) return 'очко';
            if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'очка';
            return 'очков';
        }

        // -------------------------------------------------------------- init
        function startSeason() {
            var s = seasonInfo();
            if (!s) return false;
            season = s;
            TITLE = titleForSeason(season);
            enabled = !isOff();
            if (isAuth && document.documentElement) {
                document.documentElement.classList.add('xin-auth');
            }
            applyState();
            ensureCss();
            buildToggle();
            buildRecordsLink();
            ensureDecoration();
            claimPendingGameRun();
            // One greeting per phase per browser: "eve" before New Year, "ny" after.
            var gid = season.id + ':' + season.phase;
            if (!isEditor && !isDocSpace && !isShareWindow && !editorContext && read(GREET_KEY) !== gid) {
                write(GREET_KEY, gid);
                showGreeting();
            }
            return true;
        }
        function stopSeason() {
            remove(OFF_KEY);
            remove(GREET_KEY);
            removeDecoration();
            if (snowCanvas && snowCanvas.parentNode) snowCanvas.parentNode.removeChild(snowCanvas);
            snowCanvas = null;
            snowCtx = null;
            var ids = ['xin-toggle', 'xin-top-toggle', 'xin-top-records', 'xin-ny', 'xin-css'];
            for (var i = 0; i < ids.length; i++) {
                var el = document.getElementById(ids[i]);
                if (el && el.parentNode) el.parentNode.removeChild(el);
            }
            if (document.documentElement) {
                document.documentElement.classList.remove('xin-off');
                document.documentElement.classList.remove('xin-auth');
            }
        }
        var seasonOn = true;
        startSeason();

        // The season can start or end while a tab stays open (or the system
        // clock is changed): rebuild everything in place, no page reload needed.
        window.setInterval(function () {
            var active = !!seasonInfo();
            if (active === seasonOn) return;
            seasonOn = active;
            if (active) startSeason();
            else stopSeason();
        }, 10000);
    });
})();
