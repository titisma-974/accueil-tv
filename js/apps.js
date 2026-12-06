// Fichier à modifier pour changer l'accueil.
// "id" = identifiant de l'appli Samsung, "url" = site à ouvrir.
// "logo" = image affichée sur la tuile (blanche). Tu peux mettre ton propre fichier,
//   ex. logo: 'img/logos/primevideo.png' après l'avoir ajouté dans le dépôt GitHub.
// Pour vérifier qu'un id existe (PowerShell, PC sur le même réseau) :
//   Invoke-RestMethod http://IP_ECRAN:8001/api/v2/applications/ID
var VILLE = { nom: 'Toulouse', lat: 43.6045, lon: 1.4442 };

// Réglage fin de l'horloge derrière le Fuji (en pixels, base 1920x1080).
// Augmente HORLOGE_Y pour la cacher davantage derrière la montagne.
var HORLOGE_X = 0;
var HORLOGE_Y = 0;

// Logos officiels de la bibliothèque libre Simple Icons (Prime Video et Disney+ n'y sont pas)
var SI = 'https://cdn.jsdelivr.net/npm/simple-icons@16.40.0/icons/';

var RANGEES = [
    {
        titre: 'Applications',
        tuiles: [
            { nom: 'YouTube', logo: SI + 'youtube.svg',     id: '9Ur5IzDKqV.TizenYouTube',            couleur: '#d4472a' },
            { nom: 'Netflix', logo: SI + 'netflix.svg',     id: '3201907018807',                      couleur: '#2b3570' },
            { nom: 'Prime Video', id: 'evKhCgZelL.AmazonIgnitionLauncher2', couleur: '#3a917a' },
            { nom: 'Disney+',     id: '3201901017640',                      couleur: '#4b5fa8' },
            { nom: 'Twitch', logo: SI + 'twitch.svg',      id: '3202203026841',                      couleur: '#cf8fa3' },
            { nom: 'Spotify', logo: SI + 'spotify.svg',     id: 'rJeHak5zRg.Spotify',                 couleur: '#c39a2f' },
            { nom: 'Navigateur', logo: 'img/globe.svg', id: 'org.tizen.browser',                  couleur: '#1e1f26' }
        ]
    }
];
