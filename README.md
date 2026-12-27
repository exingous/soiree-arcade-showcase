# Soirée Arcade

![Écran d’accueil : les 17 personnages devant une île](docs/titre.jpg)

**17 mini-jeux en 3D pour une soirée en famille.** On branche l’ordinateur à la télé, on choisit deux personnes, et on se bat pour le record.

## Comment je l’ai fait

![L’idée : « Un jeu vidéo avec un mini-jeu par personne! » « Peut-être demain, si on a du temps… » 17 jeux pour la soirée? Personne n’y croit.](docs/histoire-1.jpg)

![Mon harness, l’architecture du système : 1. spécification, 2. contrat, 3. 19 agents en parallèle pour les scènes 3D, 4. vérification, 5. porte humaine, 6. livraison. Échec à l’étape 4 : l’agent corrige et repasse les contrôles.](docs/histoire-2.jpg)

![Contexte et isolation : 19 agents, chacun ses fichiers. Ce que chaque agent peut lire, écrire, ce qui lui est interdit et ce qu’il doit prouver. Rapport de 8 lignes maximum.](docs/histoire-3.jpg)

![Le contrat : du code fait pour être vérifié. Une scène est une fonction pure du temps, les règles tournent sans affichage et le hasard a une graine fixe.](docs/histoire-4.jpg)

![Boucle visuelle : capturer, regarder, critiquer, corriger. Plus de 300 captures examinées par l’IA, budget de moins de 14 ms par image.](docs/histoire-5.jpg)

![Des robots testent l’équité : 239 parties simulées en 2 secondes, à pas fixe de 120 Hz. Le meilleur robot doit gagner au moins 5 fois sur 6.](docs/histoire-6.jpg)

![La porte humaine : l’IA propose, je tranche.](docs/histoire-7.jpg)

![Le résultat : on a réussi ensemble, l’IA et moi. 17 jeux, 5 à 6 heures de travail, environ 4 heures de jeu non-stop. Tout le monde a joué!](docs/histoire-8.jpg)

<details>
<summary><b>Le harness en détail, avec le code</b></summary>

**J’ai conçu le harness et pris les décisions. L’IA a écrit le code à l’intérieur de ce cadre.**

Un harness, c’est tout ce qui entoure le modèle : le contexte qu’il reçoit, les outils qu’il peut utiliser, les contrôles qui jugent son travail et les boucles qui le font recommencer.

| Problème avec une IA seule | Réponse du harness | Où le voir |
|---|---|---|
| Le contexte déborde sur un gros projet | Un agent par jeu pour les scènes 3D, un contexte ciblé et un rapport de 8 lignes maximum | [`GUIDE.md`](src/games3/GUIDE.md) |
| Les agents se marchent sur les pieds | Un seul auteur par fichier. Le moteur et git leur sont interdits | [`src/games3/`](src/games3) |
| Elle dit « c’est beau » sans regarder | Captures sans fenêtre, relues puis corrigées, avec 4 tours minimum pour les scènes importantes | [`tools/shot3.mjs`](tools/shot3.mjs) |
| Un défaut ne se reproduit pas | Scènes en fonction pure du temps, parties à graine fixe | [`src/play/logic.js`](src/play/logic.js) |
| Un jeu récompense la chance | Robots bons, moyens et lents. Le test échoue si le meilleur gagne moins de 5 fois sur 6 | [`tools/bots.mjs`](tools/bots.mjs) |
| Une partie reste bloquée | Un joueur simulé ne touche à rien, et chaque partie doit finir quand même | [`tools/bots.mjs`](tools/bots.mjs) |
| Ça marche en test, pas en vrai | Les 17 jeux joués jusqu’aux résultats dans la vraie page, en solo et en duo | [`tools/parties.mjs`](tools/parties.mjs) |

**Le choix qui rend tout le reste possible :** les règles ne connaissent pas l’affichage. [`logic.js`](src/play/logic.js) tourne aussi bien dans Node que dans le navigateur, donc 239 parties se simulent en 2 secondes. Le décor 3D lit l’état de la partie sans jamais le changer. Une IA peut refaire tout le visuel sans briser l’équilibre d’un jeu.

**Qui a fait quoi :** 19 agents ont travaillé en parallèle sur les scènes 3D, soit 17 pour les jeux et 2 pour les menus. Les règles jouables ont été codées ensuite, dans une seule session, pour garder les 17 jeux cohérents.

**Les étapes :** des démos en pixels d’abord, puis le style, puis les vrais jeux, avec mon accord entre chaque. Le premier style n’était pas assez beau, alors le moteur a été refait en 3D sans toucher aux idées de jeu.

**Comment on a réussi ensemble :** j’apportais les idées, le cadre et le jugement. L’IA apportait la vitesse. En 5 à 6 heures, les 17 jeux étaient prêts. Le soir, on a joué presque 4 heures sans arrêt, et tout le monde a adoré le côté personnalisé.

</details>

## Le jeu

Chaque personnage a **son** jeu : le triathlon de Nils, les galettes au gruau de Simone, la course en Gaspésie d’Odette, les patates pilées d’Anatole. N’importe qui peut jouer à tous les jeux, avec n’importe quel personnage.

> **Version publique.** Les 17 personnages montrés ici sont fictifs : les noms, les apparences, les images et les scores de la version familiale ont été remplacés. Les jeux et leurs règles sont les mêmes.

- **Court** : moins de 2 minutes par partie, pour que tout le monde y passe.
- **Juste** : le bon moment et la régularité comptent plus que la vitesse des doigts. C’est pensé pour jouer ensemble de 18 à 80 ans.
- **Simple** : jamais plus de 4 directions, et un tutoriel animé avant chaque jeu.
- **Un seul grand classement** pour toute la soirée.

## Démarrer

1. Sur cette page, clique sur **Code**, puis **Download ZIP**, et décompresse le fichier.
2. Ouvre `index.html` dans **Chrome**. Rien à installer, et ça marche sans Internet.
3. Appuie sur **F** pour le plein écran.
4. Choisis les personnes, puis un jeu. Regarde le tutoriel et clique sur **Jouer**.

| Qui joue | Quel jeu |
|---|---|
| ![Choix des personnages](docs/personnages.jpg) | ![Menu des 17 jeux](docs/menu.jpg) |

### Matériel

Un ordinateur, une télé, une souris pour les menus et, idéalement, deux claviers. Un seul clavier fonctionne aussi : une personne à gauche, l’autre à droite.

### Touches

| | Haut | Gauche | Bas | Droite |
|---|:---:|:---:|:---:|:---:|
| **Joueur 1** (rouge) | <kbd>W</kbd> | <kbd>A</kbd> | <kbd>S</kbd> | <kbd>D</kbd> |
| **Joueur 2** (bleu) | <kbd>↑</kbd> | <kbd>←</kbd> | <kbd>↓</kbd> | <kbd>→</kbd> |

En solo, les deux jeux de touches fonctionnent. <kbd>Échap</kbd> met en pause, <kbd>F</kbd> met en plein écran (dans les menus).

### La télé coupe les bords de l’image?

Ouvre **Réglages**, active **Adapter à la télé**, puis change la taille jusqu’à voir les 4 coins orange au complet. C’est gardé pour chaque écran.

## Les 17 jeux

| | Jeu | Comment jouer |
|---|---|---|
| <img src="docs/nils.jpg" width="300" alt="Triathlon, en duo"> | **Triathlon**<br>le jeu de Nils | Alterne gauche et droite pour nager, pédaler et courir. Tape les suites de flèches aux transitions, évite les trous à vélo, saute les haies.<br><br>**Touches :** toutes<br>**On gagne avec :** le plus petit temps |
| <img src="docs/emile.jpg" width="300" alt="Escalade de glace, en duo"> | **Escalade de glace**<br>le jeu d’Émile | Haut pour grimper les 60 mètres. Un triangle annonce une roche : tasse-toi. Tiens bas pour poser une vis, elle arrête ta chute.<br><br>**Touches :** toutes<br>**On gagne avec :** le plus petit temps |
| <img src="docs/basile.jpg" width="300" alt="Micro ouvert, en duo"> | **Micro ouvert**<br>le jeu de Basile | Tape les gags sans faute, ni trop vite, ni trop lent. Trois fautes de suite : pluie de tomates. Chacun son tour.<br><br>**Touches :** clavier complet<br>**On gagne avec :** le plus de points |
| <img src="docs/sacha.jpg" width="300" alt="Skidoo Surfer, en duo"> | **Skidoo Surfer**<br>le jeu de Sacha | Change de voie, saute les arbres tombés, contourne les orignaux et ramasse les pièces.<br><br>**Touches :** toutes<br>**On gagne avec :** le plus de points |
| <img src="docs/ines.jpg" width="300" alt="Café, en duo"> | **Café**<br>le jeu d’Inès | Prends jusqu’à 2 boissons au comptoir et livre-les à la bonne table. Plus tu es rapide, plus le pourboire est gros.<br><br>**Touches :** toutes<br>**On gagne avec :** le plus d’argent |
| <img src="docs/victor.jpg" width="300" alt="Le drop, en duo"> | **Le drop**<br>le jeu de Victor | Le compte part de 8 et se cache à 4. Appuie le plus près possible de zéro, mais jamais après.<br><br>**Touches :** bas<br>**On gagne avec :** le plus de points |
| <img src="docs/oscar.jpg" width="300" alt="Snowboard cross, en duo"> | **Snowboard cross**<br>le jeu d’Oscar | Pars au feu vert. Tiens bas dans la montée des bosses et lâche au sommet. Tiens droite dans les virages.<br><br>**Touches :** bas, haut, droite<br>**On gagne avec :** le plus petit temps |
| <img src="docs/flora.jpg" width="300" alt="Course en sentier, en duo"> | **Course en sentier**<br>le jeu de Flora | Évite les roches et suis les trois bouviers bernois : eux connaissent le chemin.<br><br>**Touches :** gauche, droite, haut<br>**On gagne avec :** le plus petit temps |
| <img src="docs/freya.jpg" width="300" alt="Ski de fond, en duo"> | **Ski de fond**<br>le jeu de Freya | Pousse quand la dernière flèche s’éteint sur la neige. Trop tôt, tu perds le souffle.<br><br>**Touches :** bas<br>**On gagne avec :** le plus petit temps |
| <img src="docs/ziggy.jpg" width="300" alt="Rock band, en duo"> | **Rock band**<br>le jeu de Ziggy | Joue les notes quand elles touchent la cible. Les longues séries multiplient les points.<br><br>**Touches :** toutes<br>**On gagne avec :** le plus de points |
| <img src="docs/bruno.jpg" width="300" alt="Bench press, en duo"> | **Bench press**<br>le jeu de Bruno | Tiens bas pour descendre la barre, pousse avec haut au flash, et redresse-la si elle penche.<br><br>**Touches :** toutes<br>**On gagne avec :** le plus de livres levées |
| <img src="docs/maya.jpg" width="300" alt="Yoga sur paddleboard, en duo"> | **Yoga sur paddleboard**<br>le jeu de Maya | Trois épreuves de 30 secondes : l’équilibre, les poses et le souffle. À l’eau? Alterne gauche et droite pour remonter.<br><br>**Touches :** toutes<br>**On gagne avec :** le plus de points |
| <img src="docs/hugo.jpg" width="300" alt="Caméra cinéma, en duo"> | **Caméra cinéma**<br>le jeu de Hugo | Garde la vedette au centre de ton cadre. Au clap, la vedette change.<br><br>**Touches :** toutes<br>**On gagne avec :** le plus de points |
| <img src="docs/anatole.jpg" width="300" alt="Patates pilées, en duo"> | **Patates pilées**<br>le jeu d’Anatole | 30 secondes pour alterner gauche et droite le plus vite possible. Haut dans le vert pour le beurre et le lait.<br><br>**Touches :** gauche, droite, haut<br>**On gagne avec :** la purée la plus lisse |
| <img src="docs/odette.jpg" width="300" alt="Course en Gaspésie, en duo"> | **Course en Gaspésie**<br>le jeu d’Odette | Gère ta chaleur entre marche, jogging et sprint. Choisis ton sable, attrape l’eau, évite les vagues.<br><br>**Touches :** toutes<br>**On gagne avec :** le plus petit temps |
| <img src="docs/perle.jpg" width="300" alt="Taille de diamant, en duo"> | **Taille de diamant**<br>le jeu de Perle | Coupe quand le curseur est dans le vert. Il rétrécit à chaque pierre.<br><br>**Touches :** bas<br>**On gagne avec :** le plus d’argent |
| <img src="docs/simone.jpg" width="300" alt="Galettes au gruau, en duo"> | **Galettes au gruau**<br>le jeu de Simone | Prends la boule qui brille, aplatis avec bas, dépose du côté opposé à la pente.<br><br>**Touches :** toutes<br>**On gagne avec :** la plus haute pile |

Dans les courses en duo, l’écran est séparé en deux et chaque personne fait son parcours au complet. Une course pas finie après 1 min 30 donne 0 point.

![Tutoriel des galettes au gruau](docs/tutoriel.jpg)

## Les points

Dans chaque jeu, **le record vaut 100 points**. Les autres reçoivent leur pourcentage du record : la moitié du record, ou deux fois plus de temps dans une course, donne 50 points. Seul ton meilleur essai compte. Le classement de la soirée additionne tes points dans les 17 jeux, donc plus tu essaies de jeux, plus tu montes.

![Résultats d’une course de ski de fond](docs/resultats.jpg)

Le jeu s’ouvre avec une **soirée de démonstration** (136 scores fictifs, joués par les robots du projet, dans `sauvegardes/`) : il y a déjà des records à battre. **Effacer** remet tout à zéro.

Les nouveaux scores restent dans le navigateur, même si on ferme tout. Dans **Classement**, **Sauvegarder** en fait un fichier de secours et **Restaurer** le relit, même sur un autre ordinateur.

## Pour le code

Du JavaScript sans framework, avec three.js pour la 3D. Les décors, les personnages, la musique et les bruitages sont tous faits par le code : aucune image ni chanson existante. `galerie.html` montre chaque jeu avec ses règles.

### Où trouver quoi
- `src/play/logic.js` : les règles des 17 jeux, sans dessin. C'est ici qu'on ajuste la difficulté.
- `src/games3/` : un décor 3D par jeu. Il lit l'état de la partie et ne change jamais les règles.
- `src/play/aide.js` : textes des règles et étapes des tutoriels.
- `src/play/app.js` : accueil, personnages, menu, partie, résultats, classement.
- `src/play/robots.js` : robots qui jouent, pour les tutoriels et les tests.
- `src/play/sentier.js` : piste sans fin vue de derrière (skidoo, course en sentier).
- `src/play/decor.js` : outils des décors, dont `Decor.scinde` (course en écran scindé haut / bas, un monde par personne).
- `src/core/characters.js` : les personnages.
- `src/core/synth.js` : les instruments, calculés par le code (aucun fichier audio). `src/core/musique.js` : les morceaux, ambiances et bruitages.
- `src/w3/` : moteur 3D (three.js), assemblé dans `build/w3.js`.
- `sauvegardes/` : soirées livrées avec le jeu. Pour en ajouter une, dépose le fichier de **Sauvegarder** ici et lance `npm run build`.
- `src/score.js` : pointage. Record = 100 points, les autres = leur pourcentage du record.

### Outils (`npm install` d'abord)
- `npm run build` : à refaire si `src/w3/` change ou si un fichier s'ajoute.
- `node tools/bots.mjs` : équilibre des règles avec des robots bons, moyens et lents.
- `node tools/parties.mjs duo` (ou `solo`) : joue les 17 jeux jusqu'aux résultats dans la vraie page.
- `node tools/check.mjs` : test de la galerie.
- `node tools/memoire.mjs` : test des scores sauvegardés et du plein écran.
- `node tools/reglages.mjs` : test des réglages d'écran.
- `node tools/son.mjs ziggy,victor` : capte le vrai son du jeu (volume, calage, pause, muet). `node tools/ecoute.mjs` : musiques et bruitages en `.wav` dans `.shots/sons/`.
- `node tools/play.mjs <id> --t 5,20` : captures d'une partie. `node tools/vues.mjs tuto` ou `ecrans` : captures des écrans.
- `node tools/cases.mjs` : refait les images du menu.
- `node tools/histoire.mjs` : refait les images de « Comment je l’ai fait » (textes dans `tools/histoire.html`).
- `node tools/captures.mjs` : refait les images de ce README (`docs/`).
