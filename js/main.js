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
    var grid = [];
    var pos = { row: 0, col: 0 };
    var toastTimer = null;

    function pad(n) { return n < 10 ? '0' + n : '' + n; }

    function updateClock() {
        var d = new Date();
        document.getElementById('clock').innerHTML = pad(d.getHours()) + ':' + pad(d.getMinutes());
        var j = JOURS[d.getDay()];
        document.getElementById('date').innerHTML =
            j.charAt(0).toUpperCase() + j.slice(1) + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()];
    }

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
                document.getElementById('w-text').innerHTML = meteoTexte(c.weather_code);
                document.getElementById('w-city').innerHTML = VILLE.nom;
            } catch (e) { /* météo indisponible, on n'affiche rien */ }
        };
        xhr.send();
    }

    function showToast(text) {
        var el = document.getElementById('toast');
        el.innerHTML = text;
        el.className = 'show';
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.className = ''; }, 2500);
    }

    function build() {
        var container = document.getElementById('rows');
        for (var r = 0; r < RANGEES.length; r++) {
            var rowEl = document.createElement('div');
            rowEl.className = 'row';
            var title = document.createElement('div');
            title.className = 'row-title';
            title.innerHTML = RANGEES[r].titre;
            rowEl.appendChild(title);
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
                line.appendChild(tile);
                rowTiles.push(tile);
            }
            rowEl.appendChild(line);
            container.appendChild(rowEl);
            grid.push(rowTiles);
        }
    }

    function focus(row, col) {
        if (!grid.length) { return; }
        row = Math.max(0, Math.min(grid.length - 1, row));
        col = Math.max(0, Math.min(grid[row].length - 1, col));
        grid[pos.row][pos.col].className = 'tile';
        pos.row = row;
        pos.col = col;
        grid[row][col].className = 'tile focused';
    }

    function launch(tile) {
        var name = tile.getAttribute('data-name');
        var url = tile.getAttribute('data-url');
        var appId = tile.getAttribute('data-app');
        if (url) {
            if (hasTizen) {
                try {
                    tizen.application.launchAppControl(
                        new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/view', url),
                        null, null, function () { showToast('Impossible d\'ouvrir ' + name); });
                } catch (e) { showToast('Impossible d\'ouvrir ' + name); }
            } else if (onTv) {
                location.href = url;
            } else {
                showToast('(aperçu PC) ouvrirait ' + url);
            }
            return;
        }
        if (hasTizen) {
            try {
                tizen.application.launch(appId, null, function () {
                    showToast(name + ' n\'est pas installé');
                });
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
        build();
        focus(0, 0);
        updateClock();
        updateWeather();
        setInterval(updateClock, 10000);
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
