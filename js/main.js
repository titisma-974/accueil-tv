// ES5 uniquement : le navigateur des écrans Tizen est ancien.
(function () {
    'use strict';

    var KEY = { LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, ENTER: 13 };
    var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet',
                'août', 'septembre', 'octobre', 'novembre', 'décembre'];

    var hasTizen = typeof tizen !== 'undefined';
    // TizenBrew sert les modules sur 127.0.0.1 sans l'objet tizen :
    // on demande alors au service (service.js) de lancer l'appli.
    var onTv = location.hostname === '127.0.0.1';
    var SERVICE = 'http://127.0.0.1:8085/launch?id=';
    var ICONS = 'http://127.0.0.1:8085/icon?id=';
    var grid = [];
    var pos = { row: 0, col: 0 };
    var toastTimer = null;

    // ---------- Scènes (ciel, soleil/lune, montagnes à l'encre) ----------
    // sky: dégradé haut -> bas, sun: couleur de l'astre, mts: couleurs des 4 couches (loin -> près),
    // fx: particules ('petals', 'embers', 'snow', 'stars')
    var SCENES = [
        { nom: 'aube',      sky: ['#f6c9a8', '#e9a3a8', '#9f8fb8'], sun: '#fff3e0', sunY: 470, mts: ['#b9a3c4', '#8e7fa8', '#5f5680', '#2e2a45'], fx: 'petals' },
        { nom: 'jour',      sky: ['#6f93ad', '#b7c4c6', '#d9cdb4'], sun: '#fffaf0', sunY: 260, mts: ['#8aa0ad', '#62798a', '#3c5263', '#17242e'], fx: 'petals' },
        { nom: 'crepuscule',sky: ['#2b1a3d', '#a3324a', '#f08a4b'], sun: '#ff5a3c', sunY: 560, mts: ['#7a3550', '#4f2140', '#2a1230', '#0e0712'], fx: 'embers' },
        { nom: 'nuit',      sky: ['#05070f', '#111a33', '#26355e'], sun: '#e8ecf5', sunY: 230, mts: ['#2a3558', '#1c2542', '#111830', '#05070f'], fx: 'stars' },
        { nom: 'brume',     sky: ['#26313a', '#5d6f76', '#a7b4b2'], sun: '#dfe6e4', sunY: 330, mts: ['#7f8f91', '#5b6b6f', '#37454b', '#151c20'], fx: 'snow' }
    ];
    var sceneEls = [];
    var sceneIndex = -1;

    function rand(seed) {
        var x = Math.sin(seed) * 10000;
        return x - Math.floor(x);
    }

    // Crête de montagne façon lavis : bruit lissé à plusieurs fréquences
    function ridge(seed, base, amp, w) {
        var pts = [], step = 40;
        for (var x = 0; x <= w; x += step) {
            var y = base
                - Math.sin(x / 380 + seed) * amp * 0.6
                - Math.sin(x / 150 + seed * 2) * amp * 0.25
                - (rand(seed + x) - 0.5) * amp * 0.18;
            pts.push(x + ',' + Math.round(y));
        }
        return 'M0,1080 L' + pts.join(' L') + ' L' + w + ',1080 Z';
    }

    function sceneSvg(s, k) {
        var w = 2200, i;
        var svg = '<svg width="' + w + '" height="1080" xmlns="http://www.w3.org/2000/svg">';
        svg += '<defs><linearGradient id="sky' + k + '" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0" stop-color="' + s.sky[0] + '"/><stop offset="0.6" stop-color="' + s.sky[1] + '"/>' +
            '<stop offset="1" stop-color="' + s.sky[2] + '"/></linearGradient>' +
            '<radialGradient id="halo' + k + '"><stop offset="0" stop-color="' + s.sun + '" stop-opacity="0.55"/>' +
            '<stop offset="1" stop-color="' + s.sun + '" stop-opacity="0"/></radialGradient>';
        for (i = 0; i < 4; i++) {
            svg += '<linearGradient id="m' + k + i + '" x1="0" y1="0" x2="0" y2="1">' +
                '<stop offset="0" stop-color="' + s.mts[i] + '"/><stop offset="1" stop-color="' + s.mts[i] + '" stop-opacity="' + (0.55 + i * 0.15) + '"/></linearGradient>';
        }
        svg += '</defs><rect width="' + w + '" height="1080" fill="url(#sky' + k + ')"/>';
        svg += '<circle cx="1780" cy="' + s.sunY + '" r="420" fill="url(#halo' + k + ')"/>';
        svg += '<circle cx="1780" cy="' + s.sunY + '" r="120" fill="' + s.sun + '" opacity="0.92"/>';
        var bases = [640, 740, 840, 950], amps = [260, 220, 170, 120];
        for (i = 0; i < 4; i++) {
            svg += '<g class="layer l' + (i + 1) + '"><path d="' + ridge(k * 7 + i * 3 + 1, bases[i], amps[i], w) +
                '" fill="url(#m' + k + i + ')"/></g>';
        }
        svg += '</svg>';
        return svg;
    }

    function buildScenes() {
        var box = document.getElementById('scenes');
        for (var k = 0; k < SCENES.length; k++) {
            var el = document.createElement('div');
            el.className = 'scene';
            el.innerHTML = sceneSvg(SCENES[k], k) +
                '<div class="mist" style="top:' + (600 + k * 20) + 'px;-webkit-animation-delay:-' + (k * 11) + 's;animation-delay:-' + (k * 11) + 's"></div>' +
                '<div class="mist" style="top:' + (780 - k * 15) + 'px;-webkit-animation-duration:85s;animation-duration:85s;-webkit-animation-delay:-' + (k * 23 + 30) + 's;animation-delay:-' + (k * 23 + 30) + 's"></div>';
            box.appendChild(el);
            sceneEls.push(el);
        }
    }

    // Scène selon l'heure, puis une autre toutes les 4 minutes
    function sceneForHour(h) {
        if (h >= 6 && h < 9) { return 0; }
        if (h >= 9 && h < 17) { return Math.random() < 0.5 ? 1 : 4; }
        if (h >= 17 && h < 21) { return 2; }
        return 3;
    }

    function showScene(i) {
        if (i === sceneIndex) { return; }
        if (sceneIndex >= 0) { sceneEls[sceneIndex].className = 'scene'; }
        sceneIndex = i;
        sceneEls[i].className = 'scene on';
        resetParticles(SCENES[i].fx);
    }

    function nextScene() {
        var i = sceneIndex;
        while (i === sceneIndex) { i = Math.floor(Math.random() * SCENES.length); }
        showScene(i);
    }

    // ---------- Particules (pétales, braises, neige, étoiles, fumée) ----------
    var cv = document.getElementById('fx');
    var ctx = cv.getContext('2d');
    var parts = [], smoke = [], fxType = 'petals';

    function newPart(anywhere) {
        var p = { x: Math.random() * 960, y: anywhere ? Math.random() * 540 : -10,
                  s: 1 + Math.random() * 2.5, vx: 0, vy: 0, r: Math.random() * 6.28, a: 0.4 + Math.random() * 0.5 };
        if (fxType === 'petals') { p.vx = 0.25 + Math.random() * 0.5; p.vy = 0.3 + Math.random() * 0.4; }
        if (fxType === 'snow')   { p.vx = (Math.random() - 0.5) * 0.3; p.vy = 0.2 + Math.random() * 0.4; }
        if (fxType === 'embers') { p.y = anywhere ? p.y : 550; p.vx = (Math.random() - 0.5) * 0.4; p.vy = -(0.3 + Math.random() * 0.5); }
        if (fxType === 'stars')  { p.y = Math.random() * 300; p.vx = 0; p.vy = 0; p.s = 0.6 + Math.random() * 1.2; }
        return p;
    }

    function resetParticles(type) {
        fxType = type;
        parts = [];
        var n = type === 'stars' ? 90 : 45;
        for (var i = 0; i < n; i++) { parts.push(newPart(true)); }
    }

    // Volute de fumée qui s'échappe d'un chiffre qui change
    function puff(xPx) {
        for (var i = 0; i < 14; i++) {
            smoke.push({ x: xPx / 2 + (Math.random() - 0.5) * 60, y: 200 + Math.random() * 90,
                         r: 10 + Math.random() * 20, vx: (Math.random() - 0.3) * 0.6, vy: -(0.4 + Math.random() * 0.6), a: 0.25 });
        }
    }

    var t = 0;
    function tick() {
        t++;
        ctx.clearRect(0, 0, 960, 540);
        var i, p;
        for (i = 0; i < parts.length; i++) {
            p = parts[i];
            if (fxType === 'stars') {
                ctx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(t / 40 + p.r * 10));
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(p.x, p.y, p.s, p.s);
                continue;
            }
            p.x += p.vx + Math.sin(t / 60 + p.r) * 0.2;
            p.y += p.vy;
            p.r += 0.01;
            if (p.y > 550 || p.y < -20 || p.x > 980) { parts[i] = newPart(false); continue; }
            ctx.globalAlpha = p.a;
            if (fxType === 'petals') {
                ctx.fillStyle = '#f7c6d0';
                ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
                ctx.beginPath(); ctx.ellipse ? ctx.ellipse(0, 0, p.s * 1.6, p.s * 0.8, 0, 0, 6.28) : ctx.arc(0, 0, p.s, 0, 6.28);
                ctx.fill(); ctx.restore();
            } else {
                ctx.fillStyle = fxType === 'embers' ? '#ffb070' : '#ffffff';
                ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (fxType === 'embers' ? 0.7 : 1), 0, 6.28); ctx.fill();
            }
        }
        for (i = smoke.length - 1; i >= 0; i--) {
            p = smoke[i];
            p.x += p.vx; p.y += p.vy; p.r += 0.35; p.a -= 0.0022;
            if (p.a <= 0) { smoke.splice(i, 1); continue; }
            var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
            g.addColorStop(0, 'rgba(255,255,255,' + p.a + ')');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.globalAlpha = 1;
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill();
        }
        ctx.globalAlpha = 1;
        (window.requestAnimationFrame || window.webkitRequestAnimationFrame || function (f) { setTimeout(f, 33); })(tick);
    }

    // ---------- Horloge : les chiffres partent en fumée ----------
    var shown = {};
    function setDigit(id, val) {
        var el = document.getElementById(id);
        if (shown[id] === val) { return; }
        var first = shown[id] === undefined;
        shown[id] = val;
        var old = el.firstChild;
        if (old && !first) {
            old.className = 'smoke-out';
            var rect = el.getBoundingClientRect();
            puff(rect.left + rect.width / 2);
            setTimeout(function () { if (old.parentNode) { old.parentNode.removeChild(old); } }, 2300);
        } else if (old) {
            el.removeChild(old);
        }
        var span = document.createElement('span');
        span.innerHTML = val;
        if (!first) { span.className = 'smoke-in'; }
        el.appendChild(span);
    }

    function pad(n) { return n < 10 ? '0' + n : '' + n; }

    function updateClock() {
        var d = new Date();
        var hh = pad(d.getHours()), mm = pad(d.getMinutes());
        setDigit('h1', hh.charAt(0)); setDigit('h2', hh.charAt(1));
        setDigit('m1', mm.charAt(0)); setDigit('m2', mm.charAt(1));
        document.getElementById('date').innerHTML =
            JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()];
    }

    // ---------- Météo ----------
    function meteoTexte(code) {
        if (code === 0) { return 'Ciel dégagé'; }
        if (code <= 2) { return 'Peu nuageux'; }
        if (code === 3) { return 'Couvert'; }
        if (code <= 48) { return 'Brouillard'; }
        if (code <= 57) { return 'Bruine'; }
        if (code <= 67) { return 'Pluie'; }
        if (code <= 77) { return 'Neige'; }
        if (code <= 82) { return 'Averses'; }
        if (code <= 86) { return 'Averses de neige'; }
        return 'Orage';
    }

    function updateWeather() {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', 'https://api.open-meteo.com/v1/forecast?latitude=' + VILLE.lat +
            '&longitude=' + VILLE.lon + '&current=temperature_2m,weather_code&timezone=auto', true);
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4 || xhr.status !== 200) { return; }
            try {
                var c = JSON.parse(xhr.responseText).current;
                document.getElementById('w-temp').innerHTML = Math.round(c.temperature_2m) + '°';
                document.getElementById('w-text').innerHTML = meteoTexte(c.weather_code) + ' · ' + VILLE.nom;
            } catch (e) { /* météo indisponible */ }
        };
        xhr.send();
    }

    // ---------- Applis ----------
    function showToast(text) {
        var el = document.getElementById('toast');
        el.innerHTML = text;
        el.className = 'show';
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.className = ''; }, 2500);
    }

    function addIcon(tile, id) {
        var img = document.createElement('img');
        img.style.display = 'none';
        img.onload = function () { img.style.display = 'block'; tile.className = tile.className + ' has-icon'; };
        img.src = ICONS + encodeURIComponent(id);
        tile.insertBefore(img, tile.firstChild);
    }

    function build() {
        var container = document.getElementById('rows');
        for (var r = 0; r < RANGEES.length; r++) {
            var line = document.createElement('div');
            line.className = 'tiles';
            var rowTiles = [];
            for (var c = 0; c < RANGEES[r].tuiles.length; c++) {
                var t = RANGEES[r].tuiles[c];
                var tile = document.createElement('div');
                tile.className = 'tile';
                tile.style.backgroundColor = t.couleur || '#33373f';
                if (t.url) { tile.setAttribute('data-url', t.url); }
                else { tile.setAttribute('data-app', t.id); }
                tile.setAttribute('data-name', t.nom);
                var name = document.createElement('div');
                name.className = 'tile-name';
                name.innerHTML = t.nom;
                tile.appendChild(name);
                if (t.id && onTv) { addIcon(tile, t.id); }
                line.appendChild(tile);
                rowTiles.push(tile);
            }
            container.appendChild(line);
            grid.push(rowTiles);
        }
    }

    function focus(row, col) {
        if (!grid.length) { return; }
        row = Math.max(0, Math.min(grid.length - 1, row));
        col = Math.max(0, Math.min(grid[row].length - 1, col));
        var old = grid[pos.row][pos.col];
        old.className = old.className.replace(' focused', '');
        pos.row = row;
        pos.col = col;
        grid[row][col].className = grid[row][col].className + ' focused';
        document.getElementById('app-name').innerHTML = grid[row][col].getAttribute('data-name');
    }

    function launch(tile) {
        var name = tile.getAttribute('data-name');
        var url = tile.getAttribute('data-url');
        var appId = tile.getAttribute('data-app');
        if (url) {
            if (onTv) { location.href = url; } else { showToast('(aperçu PC) ouvrirait ' + url); }
            return;
        }
        if (hasTizen) {
            try {
                tizen.application.launch(appId, null, function () { showToast(name + ' n\'est pas installé'); });
            } catch (e) { showToast('Impossible de lancer ' + name); }
        } else if (onTv) {
            showToast('Ouverture de ' + name + '...');
            var xhr = new XMLHttpRequest();
            xhr.open('GET', SERVICE + encodeURIComponent(appId), true);
            xhr.onreadystatechange = function () {
                if (xhr.readyState !== 4 || xhr.status === 200) { return; }
                var msg = 'service injoignable';
                try { msg = JSON.parse(xhr.responseText).error || msg; } catch (e) {}
                showToast(name + ' : ' + msg);
            };
            xhr.send();
        } else {
            showToast('(aperçu PC) lancerait ' + name);
        }
    }

    function onKey(e) {
        switch (e.keyCode) {
            case KEY.LEFT:  focus(pos.row, pos.col - 1); break;
            case KEY.RIGHT: focus(pos.row, pos.col + 1); break;
            case KEY.UP:    focus(pos.row - 1, pos.col); break;
            case KEY.DOWN:  focus(pos.row + 1, pos.col); break;
            case KEY.ENTER: launch(grid[pos.row][pos.col]); break;
            default: return;
        }
        e.preventDefault();
    }

    function init() {
        buildScenes();
        showScene(sceneForHour(new Date().getHours()));
        setInterval(nextScene, 4 * 60 * 1000);
        tick();
        build();
        focus(0, 0);
        updateClock();
        updateWeather();
        setInterval(updateClock, 1000);
        setInterval(updateWeather, 30 * 60 * 1000);
        document.addEventListener('keydown', onKey);
        for (var r = 0; r < grid.length; r++) {
            for (var c = 0; c < grid[r].length; c++) {
                (function (row, col) {
                    var tile = grid[row][col];
                    tile.addEventListener('mouseover', function () { focus(row, col); });
                    tile.addEventListener('click', function () { launch(tile); });
                })(r, c);
            }
        }
    }

    window.onload = init;
})();
