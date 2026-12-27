# Guide des scènes 3D

But : que ça ressemble à un beau jeu Wii de sport de vacances de 2009, en version HD. Clair, propre, ensoleillé, lisse, joyeux. Le jeu se joue sur un plan 2D (gauche/droite/haut/bas), mais tout est de la vraie 3D avec de la profondeur.
Ce sont des démos animées, PAS des jeux jouables. Œuvres originales : aucun logo, nom ou personnage de Nintendo.

Aucune forme grossière n'est acceptable : pas d'empilement de boules et de boîtes nues, pas de facettes visibles, pas de grand aplat vide.

## Un jeu = `src/games3/NN-id.js`
Script classique (IIFE, pas de module), globales `W3`, `THREE`, `Cast`, `Games`. Garde TOUTES les métadonnées (id, no, name, title, how, duo, fair, ask, concepts, tuto, audio...), les mêmes ids de scènes, la même mécanique et le même minutage. Remplace seulement `draw` et `tile` :
```js
{ id: 'plage', label: '...', draw: W3.scene(w => {
    const { Pose, mat, box } = W3;                       // construction : une seule fois
    w.mood('day'); w.ground('grass', { stripes: 1.3 }); w.look([0, 1.7, 8], [0, 1.2, 0], 34); w.shadowBox([0, 0, 0], 8);
    const a = w.mii('nils', { shorts: 1, gear: 'cap' });
    return { update(t) { a.at(-1, 0, 0, Math.PI / 2).pose(Pose.run(t)).mood('smile', t); },   // fonction PURE de t
             hud(g, t) { g.tag(1, 'nils', '120 m'); g.clock(12.4); } }; }) }
tile: W3.scene(w => {...}, { tile: 1 })                  // case de menu 120x68 : 1 personnage cadré serré + 1 accessoire iconique, sans texte
```
Dans `tile`, l'hôte du jeu est le personnage. `update` est appelée avant le rendu. Aucun état, aucun Math.random (utilise `W3.rnd(i, graine)`), aucune création d'objet dans `update` (déplace, tourne, `visible`).

## Monde `w`
Unités = mètres. Y vers le haut. Personnage = 1,7 m, face vers +Z ; `ry` = Math.PI/2 regarde vers +X (droite). Caméra habituelle devant (z positif) regardant vers -Z.
- `w.mood('day|winter|sunset|autumn|night|indoor|stage', {surcharges de MOODS})` : ciel, nuages, soleil, brouillard, reflets. À appeler en premier. `w.exposure`, `w.bloom` (.18).
- `w.look([pos],[cible],fov)` (aussi dans update, pour suivre l'action), `w.shadowBox([centre], demiLargeur)` (serré = ombres nettes ; peut suivre l'action).
- `w.add(objet|mii, [x,y,z], ry|[rx,ry,rz])`, `w.tick(t=>{})`, `w.scene`, `w.cam`, `w.sun`.
- `w.mii(id, options)`, `w.crowd([[x,y,z,ry],...], {seed, cheer:0..1, outfit, gear})` (2 appels de dessin par personne : à utiliser pour tout public).
- `w.ground('grass|snow|sand|dirt|road|wood|tile|rock|grey', {w,d,x,y,z,size,stripes,axis,tint})`, `w.water({w,d,x,z,y, deep, shallow, depth:(x,z)=>0..1 (0 = rive avec écume), seg, reflect:true, scale, chop, foam, glint, flow})`. `reflect:true` refait le rendu : une seule surface par scène.
- `w.split(camA, camB)` : écran partagé gauche/droite, deux caméras `new THREE.PerspectiveCamera(fov, 8/9, .1, 1500)` dans la même scène (éloigne les deux couloirs). `w.project([x,y,z], cam?, view?)` -> [x,y] en 480x270 pour coller du texte sur l'action.

## Personnages `W3.Mii`
Options : `outfit:'tee|long|coat|tank|suit'`, `top`, `pants`, `shorts:1`, `print:'stripe|hawaii|plaid|star|num:7|half|yoke|snow'` + `top2`, `shoes`, `barefoot`, `boots`, `gloves:'#'`, `apron:'#'`, `scarf:'#'`, `gear:'cap|visor|toque|helmet|hard|moto|swim|goggles|chef|phones|band'` + `gearC`, `s`. Garde les traits de Cast (cheveux, peau) ; habille selon l'activité.
Méthodes (chaînables) : `.at(x,y,z,ry)`, `.pose(p)`, `.mood('smile|open|joy|sad|effort|calm', t)`, `.ik('handL|handR|footL|footR', [x,y,z] monde, {local, pole:[x,y,z], toe})` APRÈS pose, `.hold('L|R|head|spine|hips', objet, [x,y,z], [rx,ry,rz])` à la construction, `.where('haL|haR|ftL|ftR|head|hips|spine')`.
Pose = degrés : `{ lean, side, twist, hipTwist, lie (86 = à plat ventre), roll, bob, hipY (sinon les pieds se posent à y=0), armL/armR:[élan avant, écart, coude, torsion], legL/legR:[élan avant, écart, genou, torsion], footL/footR, flat, head:[bas+, tourne, penche], headFree }`. 
`Pose` : stand, walk, run(t, vitesse), jump, cheer, clap, sad, sit, swim, tuck, tree, warrior, plank, lotus, et `Pose.mix(a, b, k)` pour enchaîner en douceur. Utilise TOUJOURS l'IK pour que les mains tiennent vraiment les objets (guidon, barre, bâtons, micro) et que les pieds touchent les pédales, la planche, le sol. Anticipation, contact, suivi : des gestes vivants, pas des mannequins.

## Décor et objets (tous dans `W3`)
`palm({h,v})`, `pine({h,v,snow})`, `pines([[x,y,z,h],...],{snow})` (forêt en un appel), `tree({h,v,pal:'green|autumn|red|gold|snow|dark'})`, `bush({s,v,pal,flowers:'#'})`, `rock({s,sc:[x,y,z],c:'tan|grey|red|dark',v,top:'grass|snow'})`, `terrain({w,d,x,z,seg,h:(x,z)=>y,c:(x,z,y,pente)=>'#',tex,detail})`, `range({r,h,c1,c2,snow,seed})` (montagnes au loin), `tufts({area:[x0,x1,z0,z1],n,h,y,skip})` (brins d'herbe à l'avant-plan).
`box(l,h,p,mat,{r: arrondi,p,rot})`, `cyl`, `ball`, `rod(a,b,r,mat)`, `fence(n)`, `arch({w,h,text,check})`, `flag`, `sign(texte,{w,h})`, `parasol({c})`, `buoy(r,c)`, `sailboat`, `balloon` (montgolfière), `house({c,roof})`, `cloth3(l,h,texture)`, `label(texte,{w,h,bg,fg})`, `bake(mii)`.
Formes : `organic([{a,b,ra,rb,c,sc,k,sub}],{res,k,blend})` = union LISSE en un seul maillage coloré, parfaite pour les animaux, la nourriture, les sièges, les carrosseries (utilise `mat('#fff',{vc:1})` ; res 60 à 110 pour les vedettes ; pattes et tête en morceaux séparés pour l'animation, avec un bon recouvrement) ; `tube(points, rayons, {seg,rad})`, `lathe([[r,y],...])`, `new THREE.ExtrudeGeometry` avec biseau. `mesh(geo, mat, {p,r,s,cast})`, `group(...)`.
Matériaux : `mat('#couleur', {rough, metal, coat:0..1 (vernis brillant), map, emi, emiK, opacity, side2, vc, env})`, `tex(w,h,ctx=>{},{repeat})` pour dessiner une texture, `TEX.wood()` etc., `triplanar(mat, TEX.rock(), échelle)`, `groundMat(...)`.
Effets : `particles(n, (i,t)=>null|{p,s,o,c,r}, {kind:'soft|dot|spark|star|puff|ring|note', add, glow})`, `snowfall({box,at,n})`, `confetti({at,box,t0,loop})`, `trail(t=>[x,y,z],{dur,w,c,o})`. Divers : `clamp, lerp, smooth, rnd, noise, fbm, once(clé, fabrique)`, `keep(res)` = partagé entre scènes.

## Interface (calque `g`, 480x270)
`g.tag(1|2,id,valeur)`, `g.clock(s|texte)`, `g.hint(['Texte',{k:'left',on:1}])`, `g.glass(x,y,l,h,{edge,r,c})` (panneau blanc brillant), `g.bar(x,y,l,h,v,{c:'good|accent|bad|p1|p2'})`, `g.key`, `g.pad('wasd|arrows',x,y,[on],{only})`, `g.avatar(id,cx,cy,r)` (portrait 3D), `g.shout(texte,x,y,{c,size,max})` et `g.pop(texte,x,y,âge0-1,c)` (gros mots brillants), `g.text(s,x,y,{size:'S|L|M|XL|XXL',c,align,outline,max})`. Coins haut : étiquettes ; haut centre : chrono ; bas centre : consigne. Interface minimale et bien rangée, aucun chevauchement, rien sur les visages. Lisible à 3 mètres.

## Qualité exigée
1. La cible : couleurs saturées, soleil, ombres nettes, matières détaillées, arrière-plan riche, cadrage de cinéma.
2. Composition : avant-plan / action / plan moyen / lointain. Les personnages occupent 35 à 60 % de la hauteur quand la mécanique le permet. Caméra légèrement en plongée ou de trois quarts, jamais une vue de côté toute plate. Fov 28 à 42.
3. Les personnages de profil tournent un peu vers la caméra (ry ~ 1.1 à 1.35 au lieu de 1.57) pour qu'on voie leur visage.
4. Les objets vedettes (skidoo, vélo, guitare, chien, orignal, four...) sont de vrais modèles soignés : bords arrondis, plusieurs matériaux, détails (vis, coutures, reflets, autocollants), proportions justes. Passe la majorité de ton temps là-dessus.
5. Ombre au sol partout, contact réel des pieds et des mains, rien qui flotte ni qui se traverse.
6. Performance : moins de 14 ms par image et 1500 ms de construction (`--fps`). Partage géométries et matériaux, instancie les répétitions, `w.crowd` pour le public (30 personnes au maximum).

## Vérification
`node tools/shot3.mjs <id> --t 0.5,2,4 --k 2` puis Read `.shots/<id>.png`. Ensuite chaque scène en gros : `--shot <scène> --k 4 --suffix -z`, puis `--tile --k 3`, puis `--fps`. Ajoute toujours un suffixe unique si tu fais plusieurs captures. Compare honnêtement avec les références et recommence : au moins 4 tours de correction visuelle par scène importante. Aucune ERREUR ne doit s'afficher. Ne modifie que ton fichier ; ne touche jamais à `src/w3`, `src/core`, `build`, git. Si le moteur te bloque, contourne dans ton fichier et signale-le.
