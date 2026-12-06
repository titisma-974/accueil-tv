// Fichier à modifier pour changer l'accueil.
// "id" = identifiant de l'appli Samsung, "url" = site à ouvrir.
// Pour vérifier qu'un id existe (PowerShell, PC sur le même réseau) :
//   Invoke-RestMethod http://IP_ECRAN:8001/api/v2/applications/ID
var VILLE = { nom: 'Toulouse', lat: 43.6045, lon: 1.4442 };

// Réglage fin de l'horloge derrière le Fuji (en pixels, base 1920x1080).
// Augmente HORLOGE_Y pour la cacher davantage derrière la montagne.
var HORLOGE_X = 0;
var HORLOGE_Y = 0;

var RANGEES = [
    {
        titre: 'Applications',
        tuiles: [
            { nom: 'YouTube',     id: '9Ur5IzDKqV.TizenYouTube',            couleur: '#d4472a' },
            { nom: 'Netflix',     id: '3201907018807',                      couleur: '#2b3570' },
            { nom: 'Prime Video', id: 'evKhCgZelL.AmazonIgnitionLauncher2', couleur: '#3a917a' },
            { nom: 'Disney+',     id: '3201901017640',                      couleur: '#4b5fa8' },
            { nom: 'Twitch',      id: '3202203026841',                      couleur: '#cf8fa3' },
            { nom: 'Spotify',     id: 'rJeHak5zRg.Spotify',                 couleur: '#c39a2f' },
            { nom: 'Navigateur',  id: 'org.tizen.browser',                  couleur: '#1e1f26' }
        ]
    }
];
