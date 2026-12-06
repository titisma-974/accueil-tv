// ES5 uniquement : le navigateur des écrans Tizen est ancien.
(function () {
    'use strict';

    var KEY = { LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, ENTER: 13 };
    var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet',
                'août', 'septembre', 'octobre', 'novembre', 'décembre'];

    var JOURS_JP = ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'];
    var hasTizen = typeof tizen !== 'undefined';
    // TizenBrew sert les modules sur 127.0.0.1 sans l'objet tizen :
    // on demande alors au service (service.js) de lancer l'appli.
    var onTv = location.hostname === '127.0.0.1';
    var SERVICE = 'http://127.0.0.1:8085/launch?id=';
    var ICONS = 'http://127.0.0.1:8085/icon?id=';
    var grid = [];
    var pos = { row: 0, col: 0 };
    var toastTimer = null;

    // ---------- Particules (pétales, braises, neige, étoiles, fumée) ----------
    var cv = document.getElementById('fx');
    var ctx = cv.getContext('2d');
    var smoke = [];

    // Volute de fumée qui s'échappe d'un chiffre qui change
    function puff(xPx) {
        for (var i = 0; i < 14; i++) {
            smoke.push({ x: xPx / 2 + (Math.random() - 0.5) * 60, y: 120 + Math.random() * 60,
                         r: 10 + Math.random() * 20, vx: (Math.random() - 0.3) * 0.6, vy: -(0.4 + Math.random() * 0.6), a: 0.25 });
        }
    }

    var t = 0;
    function tick() {
        t++;
        ctx.clearRect(0, 0, 960, 540);
        var i, p;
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
            JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] +
            '<span class="jp">· ' + JOURS_JP[d.getDay()] + '</span>';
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

    // Icônes météo simples (dessinées, couleur crème)
    var ICON = {
        soleil: '<svg viewBox="0 0 52 52" width="52" height="52"><circle cx="26" cy="26" r="10" fill="#fffaf4"/><g stroke="#fffaf4" stroke-width="3" stroke-linecap="round"><line x1="26" y1="3" x2="26" y2="9"/><line x1="26" y1="43" x2="26" y2="49"/><line x1="3" y1="26" x2="9" y2="26"/><line x1="43" y1="26" x2="49" y2="26"/><line x1="10" y1="10" x2="14" y2="14"/><line x1="38" y1="38" x2="42" y2="42"/><line x1="10" y1="42" x2="14" y2="38"/><line x1="38" y1="14" x2="42" y2="10"/></g></svg>',
        lune: '<svg viewBox="0 0 52 52" width="52" height="52"><path d="M34 6 A20 20 0 1 0 46 34 A16 16 0 1 1 34 6 Z" fill="#fffaf4"/></svg>',
        nuage: '<svg viewBox="0 0 52 52" width="52" height="52"><path d="M14 40 A9 9 0 0 1 15 22 A12 12 0 0 1 38 20 A10 10 0 0 1 40 40 Z" fill="#fffaf4"/></svg>',
        pluie: '<svg viewBox="0 0 52 52" width="52" height="52"><path d="M14 32 A9 9 0 0 1 15 14 A12 12 0 0 1 38 12 A10 10 0 0 1 40 32 Z" fill="#fffaf4"/><g stroke="#fffaf4" stroke-width="3" stroke-linecap="round"><line x1="18" y1="38" x2="15" y2="46"/><line x1="27" y1="38" x2="24" y2="46"/><line x1="36" y1="38" x2="33" y2="46"/></g></svg>'
    };

    function iconFor(code, isDay) {
        if (code <= 1) { return isDay ? ICON.soleil : ICON.lune; }
        if (code <= 48) { return ICON.nuage; }
        return ICON.pluie;
    }

    function updateWeather() {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', 'https://api.open-meteo.com/v1/forecast?latitude=' + VILLE.lat +
            '&longitude=' + VILLE.lon + '&current=temperature_2m,weather_code,is_day&timezone=auto', true);
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4 || xhr.status !== 200) { return; }
            try {
                var c = JSON.parse(xhr.responseText).current;
                document.getElementById('w-city').innerHTML = VILLE.nom;
                document.getElementById('w-temp').innerHTML = Math.round(c.temperature_2m) + '°';
                document.getElementById('w-icon').innerHTML = iconFor(c.weather_code, c.is_day === 1);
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
            var title = document.createElement('div');
            title.className = 'row-title';
            title.innerHTML = RANGEES[r].titre;
            container.appendChild(title);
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

    // Met la scène 1920x1080 à la taille réelle de l'écran (ex. 3840x2160 sur un écran 4K)
    function fit() {
        var k = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
        var st = document.getElementById('stage');
        var tr = 'scale(' + k + ')';
        st.style.webkitTransform = tr;
        st.style.transform = tr;
        st.style.left = Math.round((window.innerWidth - 1920 * k) / 2) + 'px';
        st.style.top = Math.round((window.innerHeight - 1080 * k) / 2) + 'px';
    }

    function init() {
        fit();
        window.addEventListener('resize', fit);
        var cw = document.getElementById('clockwrap');
        cw.style.left = (603 + HORLOGE_X) + 'px';
        cw.style.top = (232 + HORLOGE_Y) + 'px';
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
