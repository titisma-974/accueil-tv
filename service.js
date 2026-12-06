// Service Node lancé par TizenBrew avec le module.
// /launch?id=  lance une appli (API tizen de TizenBrew, droit application.launch)
// /icon?id=    renvoie l'icône installée de l'appli sur l'écran
var http = require('http');
var url = require('url');
var fs = require('fs');

function iconPath(id) {
    var p = tizen.application.getAppInfo(id).iconPath || '';
    return p.replace(/^file:\/\//, '');
}

http.createServer(function (req, res) {
    var q = url.parse(req.url, true);
    var id = q.query.id;
    res.setHeader('Access-Control-Allow-Origin', '*');

    if (q.pathname === '/icon' && id) {
        try {
            var p = iconPath(id);
            var data = fs.readFileSync(p);
            res.setHeader('Content-Type', /\.jpe?g$/i.test(p) ? 'image/jpeg' : 'image/png');
            res.setHeader('Cache-Control', 'max-age=86400');
            res.end(data);
        } catch (e) {
            res.statusCode = 404;
            res.end();
        }
        return;
    }

    res.setHeader('Content-Type', 'application/json');
    if (q.pathname !== '/launch' || !id) {
        res.statusCode = 404;
        res.end('{"ok":false}');
        return;
    }
    try {
        tizen.application.launch(id, function () {
            res.end('{"ok":true}');
        }, function (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ ok: false, error: err.name + ': ' + err.message }));
        });
    } catch (e) {
        res.statusCode = 500;
        res.end(JSON.stringify({ ok: false, error: String(e) }));
    }
}).listen(8085, '127.0.0.1');
