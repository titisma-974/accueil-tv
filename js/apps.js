// Fichier à modifier pour changer l'accueil.
// "id" = identifiant de l'appli Samsung, "url" = site à ouvrir.
// Pour vérifier qu'un id existe (PowerShell, PC sur le même réseau) :
//   Invoke-RestMethod http://IP_ECRAN:8001/api/v2/applications/ID
var VILLE = { nom: 'Toulouse', lat: 43.6045, lon: 1.4442 };

var RANGEES = [
    {
        titre: 'Regarder',
        tuiles: [
            { nom: 'YouTube',     id: '9Ur5IzDKqV.TizenYouTube',            couleur: '#c4302b' },
            { nom: 'Netflix',     id: '3201907018807',                      couleur: '#b20710' },
            { nom: 'Prime Video', id: 'evKhCgZelL.AmazonIgnitionLauncher2', couleur: '#1a98ff' },
            { nom: 'Disney+',     id: '3201901017640',                      couleur: '#113ccf' }
        ]
    },
    {
        titre: 'Écouter et direct',
        tuiles: [
            { nom: 'Spotify',     id: 'rJeHak5zRg.Spotify',                 couleur: '#1aa34a' },
            { nom: 'Twitch',      id: '3202203026841',                      couleur: '#7d3fe0' }
        ]
    }
];
