# LeSacA Musique

<img src="icones/icone-192.png" width="96" align="right" alt="Logo : un sac en cuir d’où sort une clé de sol">

Application en français pour apprendre le solfège sur téléphone, tablette et ordinateur, avec le piano, la guitare ou un autre instrument en ligne de mire. Elle fonctionne hors ligne une fois ouverte et s’installe depuis le navigateur.

## Ce qu’elle contient

- **Leçons** : 32 leçons en 7 chapitres (écoute, hauteurs, rythme, partition, intervalles et gammes, accords, premiers pas au piano et à la guitare) et un lexique.
- **Entraînement** : 14 types d’exercices générés à l’infini, sur trois niveaux qui s’adaptent aux résultats, avec révisions espacées. S’y ajoutent des rythmes à frapper, jugés note par note, et des notes à chanter devant le micro.
- **Jouer** : 13 mélodies à déchiffrer note à note, sur un clavier ou un manche à l’écran, ou sur un vrai instrument écouté par le micro.
- **Outils** : métronome, accordeur, clavier et manche libres.
- **Progrès** : enregistrés sur l’appareil, avec copie et import.

## Mettre en ligne

Il n’y a rien à compiler. Une fois ces fichiers sur `main` : dépôt GitHub → **Settings** → **Pages** → *Deploy from a branch* → `main`, dossier `/ (root)`. L’adresse affichée s’ouvre sur tous les appareils ; « Ajouter à l’écran d’accueil » (ou « Installer ») en fait une application. Le micro exige une adresse en https, ce que GitHub Pages fournit.

## Développer

```bash
npm start              # serveur local sur http://localhost:8080
npm test               # vérifie théorie, leçons, exercices, mélodies, jugement du rythme et écoute
npm run hors-ligne     # à lancer après toute modification : met à jour sw.js
node outils/logo.mjs   # redessine le logo et les icônes (avec Playwright)
```

| Fichier | Rôle |
| --- | --- |
| `js/noyau.js` | notes, intervalles, armures, accords, durées |
| `js/portee.js` | gravure des portées en SVG |
| `js/son.js`, `js/ecoute.js` | synthèse sonore, détection de hauteur au micro |
| `js/frappe.js` | jugement d’un rythme frappé |
| `js/exercices.js` | exercices reproductibles à partir d’une graine |
| `js/donnees/` | leçons, lexique, mélodies |
| `js/vues/` | écrans |

Une mélodie s’écrit ainsi : `C4:n D4:c E4:c | G4:b ||` (note, puis `r` ronde, `b` blanche, `n` noire, `c` croche, `d` double).

## Limites connues

- Le micro reconnaît une note à la fois, sans vérifier l’octave. Il n’entend pas les accords. La détection a été testée avec des sons de synthèse, pas avec de vrais instruments.
- Les sons de piano et de guitare sont synthétisés.
- L’ordre des leçons, les seuils de niveau et la tolérance rythmique sont des choix de l’application. Les sources de la méthode sont citées dans **Mes progrès**.
- L’application ne voit ni la posture ni le geste : elle ne remplace pas un professeur.

## Licences tierces

Polices Alegreya et Alegreya Sans (`vendor/polices`) et signes musicaux extraits de Bravura (`vendor/gravure`), licence OFL 1.1. Le détail est dans l’application : **Mes progrès → Licences**.
