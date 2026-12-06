// Fichier à modifier pour changer l'accueil.
// "id" = identifiant de l'appli Samsung, "url" = site à ouvrir.
// "texte" = petite phrase affichée dans la bannière quand la tuile est sélectionnée.
// Pour vérifier qu'un id existe (PowerShell, PC sur le même réseau) :
//   Invoke-RestMethod http://IP_ECRAN:8001/api/v2/applications/ID
var VILLE = { nom: 'Toulouse', lat: 43.6045, lon: 1.4442 };

var RANGEES = [
    {
        titre: 'Mes applis',
        tuiles: [
            { nom: 'YouTube',     id: '9Ur5IzDKqV.TizenYouTube',            couleur: '#a8261f', texte: 'Vidéos, chaînes et abonnements' },
            { nom: 'Netflix',     id: '3201907018807',                      couleur: '#8a0d12', texte: 'Séries et films' },
            { nom: 'Prime Video', id: 'evKhCgZelL.AmazonIgnitionLauncher2', couleur: '#1466b8', texte: 'Films, séries et sport' },
            { nom: 'Disney+',     id: '3201901017640',                      couleur: '#1b3a9e', texte: 'Disney, Pixar, Marvel, Star Wars' },
            { nom: 'Spotify',     id: 'rJeHak5zRg.Spotify',                 couleur: '#14803d', texte: 'Musique et podcasts' },
            { nom: 'Twitch',      id: '3202203026841',                      couleur: '#5b2fb0', texte: 'Streams en direct' }
        ]
    }
];
