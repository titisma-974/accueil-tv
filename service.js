// Service Node lancé par TizenBrew avec le module.
// La page ne peut pas lancer d'applis elle-même : elle demande à ce service,
// qui a accès à l'API tizen de TizenBrew (droit application.launch).
var http = require('http');
var url = require('url');

http.createServer(function (req, res) {
    var q = url.parse(req.url, true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', 'application/json');
    if (q.pathname !== '/launch' || !q.query.id) {
        res.statusCode = 404;
        res.end('{"ok":false}');
        return;
    }
    try {
        tizen.application.launch(q.query.id, function () {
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
