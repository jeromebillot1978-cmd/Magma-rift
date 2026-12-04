# MAGMA RIFT — idle clicker volcanique (Playgama / CrazyGames)

Jeu incrémental « dark fantasy » : touche le Cœur de Magma, construis tes outils, collectionne les créatures du magma, explore 8 zones, bats 10 boss et renais en âmes de magma.

## 6 couches de progression
1. **Magma** : touches avec combo (jusqu'à x2), critiques et méga-critiques, particules, vibration.
2. **Outils** : Pioche Basalte, Pioche Obsidienne, Foreuse Magmatique, Foreuse Inferno, Extracteur Volcanique, Raffinerie Titan (paliers x2).
3. **Créatures** : 7 créatures (commune → légendaire), œufs, doublons, niveaux, bonus passifs / critiques / exploration.
4. **Exploration** : carte de 8 zones (ressource, évènement et monstre uniques).
5. **Renaissance volcanique** : âmes de magma, 5 rangs, 5 talents éternels.
6. **Endgame** : 13 artefacts légendaires, 2 boss mondiaux, quêtes quotidiennes et hebdomadaires, succès cachés.

Rétention : calendrier de 30 jours, coffre toutes les 3 h, gains hors ligne, bonus « Le volcan vous attendait… » après 24 h, bulles de magma toutes les 10–20 s.
Danger : barre d'instabilité (zone de fusion x1,5 au-delà de 70 %, catastrophe à 100 %).
Évènements : éruption (x5), tempête de cendres (critiques x3), météore, dragon céleste + 3 évènements mondiaux.
Contenu : 100 succès, 50 quêtes, 20 objets de collection, 10 boss, 8 zones, 6 ressources, 5 rangs, 3 évènements mondiaux.

## Structure
- `index.html` : page + icônes SVG
- `css/style.css` : interface obsidienne (verre, lave animée, mobile)
- `js/data.js` : toutes les données et l'équilibrage
- `js/i18n.js` : textes EN (défaut) / FR
- `js/pg.js` : Playgama Bridge (sauvegarde, pubs, pause, son) — compatible CrazyGames via le Bridge
- `js/audio.js` : sons mp3 CC0, volumes, grondements
- `js/state.js` : état, sauvegarde, export/import
- `js/game.js` : systèmes (économie, combo, instabilité, évènements, boss, créatures, zones, prestige, quêtes, succès, quotidien, coffre, hors ligne, pubs)
- `js/fx.js` : rendu canvas (décor par zone en cache, pools de particules, créatures procédurales)
- `js/ui.js` / `js/main.js` : interface et boucle

Pubs récompensées (jamais obligatoires) : `speed_x2`, `free_egg`, `chest_x2`, `offline_x2`, `event_x2`, `loot_x2`, `revive`. Interstitielles : `rebirth`, `boss`.

Pour Playgama : zipper le contenu du dossier (index.html à la racine).
Crédits : musique Beatscribe (CC0), sons Kenney (CC0), polices Cinzel / Orbitron / Rajdhani (OFL).
