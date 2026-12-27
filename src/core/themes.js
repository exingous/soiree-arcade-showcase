/* Styles visuels. Chaque scène n'utilise QUE des noms de couleurs (ex. 'snow'),
   donc changer de style = changer une seule valeur : Themes.set('chalet'). */
(function () {
  // nom : [chalet 16-bit, moderne, neon]   (cartouche 8-bit est dérivé de chalet)
  const T = {
    ink:['#2a1f33','#3d4663','#0b0620'], black:['#1c1622','#2f3650','#080416'], white:['#fff8ec','#ffffff','#f6f0ff'],
    cream:['#f7e6c4','#fff3dc','#ffe3f4'], grey:['#a39aa6','#b8c0d0','#8f86c9'], grey2:['#6d6475','#8791a8','#574e96'],
    sky0:['#4f8fc9','#8ccbea','#1a0b45'], sky1:['#86bfe0','#b9e2f2','#4a1673'], sky2:['#cfe6e4','#eaf6f4','#c23a94'],
    dusk0:['#46386f','#7c83c4','#12083a'], dusk1:['#b0567d','#e6a2b8','#6a1c86'], dusk2:['#f4a266','#ffd7a8','#ff5d8f'],
    night0:['#171a3a','#39457a','#070320'], night1:['#2a3163','#56659f','#1d0f4d'], sun:['#ffdf7e','#ffe9a3','#ffcf4a'],
    cloud:['#f6f1ea','#ffffff','#8a55c7'], cloud2:['#cfd6e2','#dcebf5','#5c36a0'],
    snow:['#f5f6fb','#ffffff','#cfd2ff'], snow2:['#cddcf0','#e3eef8','#8f8ff0'], snow3:['#94aed4','#c0d5ea','#5650b8'],
    ice:['#d6f3f8','#e2f8fb','#a8f4ff'], ice2:['#94d3e6','#b5e6f0','#3fb9ea'], ice3:['#5397bd','#84c6da','#2563b8'],
    water:['#3b8fc0','#6cc5de','#1b4fc4'], water2:['#2a6b9f','#49a8cb','#14318c'], water3:['#1f4b7a','#2f86b0','#0c1d5c'], foam:['#dff4f2','#f4fdff','#7df0ff'],
    grass:['#7fb04a','#a5d68a','#1f8f86'], grass2:['#5a8f3c','#82c074','#156a70'], grass3:['#3c6a35','#5fa262','#0f4654'],
    leaf:['#4f8a4a','#7cc08a','#1da88a'], leaf2:['#35693f','#57a077','#12756f'], leaf3:['#214a37','#3f8067','#0b4552'],
    trunk:['#7a4f35','#a97f66','#6b2f7c'], trunk2:['#543426','#82604f','#451c5c'],
    sand:['#f0d093','#fbe6bd','#e889b9'], sand2:['#d9ae6c','#f0d09a','#b65a9e'], sand3:['#b3834f','#d8ae78','#7c3a80'],
    rock:['#a08d8a','#bcbdca','#7a6cc4'], rock2:['#766670','#989cb0','#51469a'], rock3:['#4d424f','#70768f','#2e2668'],
    cliff:['#cf8a5d','#ecb48e','#d9559a'], cliff2:['#a5623f','#d08f6b','#96357f'], cliff3:['#74412f','#a96c52','#5d2061'],
    road:['#5c5766','#8a93a8','#2a2060'], road2:['#46414f','#747d94','#1c1448'], line:['#f3dc8c','#ffffff','#ffe14d'],
    wood:['#b87845','#dca878','#a8488c'], wood2:['#8d5633','#bd8558','#752f70'], wood3:['#5f3825','#8f6040','#4a1b50'],
    metal:['#c9d0da','#dfe6ef','#b9c4ff'], metal2:['#8d96a8','#aab5c8','#6f78d0'], metal3:['#535a6e','#74809a','#3c3f8c'],
    red:['#d8433f','#f2706b','#ff3b6b'], red2:['#96283a','#c94c55','#a81550'], orange:['#ee8a3a','#ffad69','#ff8a2b'], orange2:['#b85a28','#e0854a','#c24a1e'],
    yellow:['#f8c843','#ffd970','#ffe14d'], yellow2:['#c98f2b','#e8b84a','#d69a1a'], green:['#5fb04e','#74cf94','#2df0a0'], green2:['#36783e','#4aa673','#129a74'],
    blue:['#3f7fd0','#6aa6f0','#34b6ff'], blue2:['#28528f','#4a7fc7','#1f62c9'], purple:['#8a5bb5','#aa8ce0','#b44dff'], purple2:['#583a80','#7e63b5','#6a22b0'],
    pink:['#ec8aa6','#ffb0c4','#ff6fd0'], pink2:['#b85478','#e07f9b','#c92f96'], brown:['#86553a','#b08468','#7d3a78'], brown2:['#57352a','#855f4c','#4d1f56'],
    // joueurs : lisibles dans tous les styles
    p1:['#e8483f','#ff6f61','#ff3f7f'], p1d:['#9c2737','#d14a48','#a8185a'], p2:['#2f86d6','#3fa3f0','#2fd8ff'], p2d:['#1d5291','#2877c0','#1580c4'],
    good:['#56b34c','#4cc98a','#2df0a0'], ok:['#f5c23c','#ffcf5c','#ffe14d'], bad:['#d8433f','#f2706b','#ff3b6b'],
    // interface
    ui:['#2b2036','#ffffff','#120833'], ui2:['#463552','#e8eef7','#2a1466'], uiFg:['#fff3da','#38425f','#f3ecff'], uiDim:['#bfa9b4','#8390ab','#9a86d8'],
    uiEdge:['#f1c77a','#cfd9e8','#ff5fc4'], accent:['#f8c843','#ff8f5e','#ffe14d'],
  };
  const pick = i => Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v[i]]));
  // palette stricte style cartouche
  const NES = ['#000000','#fcfcfc','#f8f8f8','#bcbcbc','#7c7c7c','#3c3c44','#a4e4fc','#3cbcfc','#0078f8','#0040b0','#101850','#6844fc','#9878f8','#b8b8f8',
    '#d800cc','#f878f8','#f8a4c0','#e40058','#f83800','#a81000','#fca044','#e45c10','#ac7c00','#503000','#f8b800','#f8d878','#fce0a8','#f0b088','#c07850','#884828',
    '#00b800','#58d854','#b8f818','#007800','#005800','#004058','#008888','#00e8d8','#d8f8fc'];
  const hex2 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const near = (r, g, b, P) => { let bi = 0, bd = 1e9; for (let i = 0; i < P.length; i++) { const p = P[i], dr = r - p[0], dg = g - p[1], db = b - p[2], d = dr * dr * .3 + dg * dg * .59 + db * db * .2; if (d < bd) { bd = d; bi = i; } } return bi; };
  const lut = list => { const P = list.map(hex2), out = new Uint32Array(32768); for (let i = 0; i < 32768; i++) { const r = (i >> 10 & 31) * 8.226, g = (i >> 5 & 31) * 8.226, b = (i & 31) * 8.226, p = P[near(r, g, b, P)]; out[i] = (255 << 24) | (p[2] << 16) | (p[1] << 8) | p[0]; } return out; };
  const nesP = NES.map(hex2);
  const punch = h => { let [r, g, b] = hex2(h); const l = (r + g + b) / 3, s = 1.35; [r, g, b] = [r, g, b].map(v => Math.max(0, Math.min(255, l + (v - l) * s))); return NES[near(r, g, b, nesP)]; };
  const nes = Object.fromEntries(Object.entries(pick(0)).map(([k, v]) => [k, punch(v)]));
  Object.assign(nes, { ink:'#000000', black:'#000000', sky0:'#3cbcfc', sky1:'#3cbcfc', sky2:'#a4e4fc', night0:'#101850', night1:'#101850', snow:'#fcfcfc', snow2:'#a4e4fc', snow3:'#3cbcfc',
    ice:'#d8f8fc', ice2:'#a4e4fc', ice3:'#3cbcfc', grass:'#58d854', grass2:'#00b800', grass3:'#007800', leaf:'#00b800', leaf2:'#007800', leaf3:'#005800', p1:'#f83800', p1d:'#a81000', p2:'#0078f8', p2d:'#0040b0',
    good:'#58d854', ok:'#f8b800', bad:'#f83800', ui:'#000000', ui2:'#3c3c44', uiFg:'#fcfcfc', uiDim:'#bcbcbc', uiEdge:'#fcfcfc', accent:'#f8b800', cloud:'#fcfcfc', cloud2:'#a4e4fc',
    water:'#3cbcfc', water2:'#0078f8', water3:'#0040b0', sand:'#fce0a8', sand2:'#f8d878', sand3:'#ac7c00', cliff:'#f0b088', cliff2:'#c07850', cliff3:'#884828',
    rock:'#bcbcbc', rock2:'#7c7c7c', rock3:'#3c3c44', road:'#7c7c7c', road2:'#3c3c44', metal:'#fcfcfc', metal2:'#bcbcbc', metal3:'#7c7c7c', wood:'#c07850', wood2:'#884828', wood3:'#503000' });

  // Resort : île ensoleillée, interface blanche et bleu ciel, couleurs franches et douces
  const resort = Object.assign(pick(1), { ink:'#3a5873', black:'#2b4056', white:'#ffffff', cream:'#fff4dc', grey:'#b9c6d2', grey2:'#8597a8',
    sky0:'#3aa5ea', sky1:'#82cdf6', sky2:'#dcf4fd', dusk0:'#6f86d6', dusk1:'#f3a3b4', dusk2:'#ffdb9d', night0:'#28468c', night1:'#4b74c0', sun:'#ffe48a', cloud:'#ffffff', cloud2:'#d9eefa',
    snow:'#ffffff', snow2:'#e2f1fb', snow3:'#b3d5ee', ice:'#e6f9fd', ice2:'#b2e6f5', ice3:'#6fc3e2', water:'#46cbdc', water2:'#22a3cf', water3:'#1779b4', foam:'#f2fdff',
    grass:'#9bd957', grass2:'#76c043', grass3:'#4f9c3a', leaf:'#6cc24a', leaf2:'#48a344', leaf3:'#2f8245', trunk:'#b58458', trunk2:'#8d623f',
    sand:'#fdebbd', sand2:'#f3d48e', sand3:'#d9ab62', rock:'#c3c8cf', rock2:'#9aa3b0', rock3:'#6e7a8b', cliff:'#efb486', cliff2:'#d68f61', cliff3:'#ad6b48',
    road:'#98a4b2', road2:'#7f8c9c', line:'#ffffff', wood:'#e6b578', wood2:'#cb9457', wood3:'#9a6a3e', metal:'#eaf0f5', metal2:'#b9c5d1', metal3:'#7d8c9c',
    red:'#f2564d', red2:'#c93a3f', orange:'#ff9a3d', orange2:'#e0762a', yellow:'#ffd23f', yellow2:'#eeb02a', green:'#62c654', green2:'#3d9c46', blue:'#3f9df0', blue2:'#2673c8', purple:'#a582e6', purple2:'#7a58bd', pink:'#ff9dbb', pink2:'#e56f97', brown:'#b07b53', brown2:'#845638',
    p1:'#f4504b', p1d:'#c9343a', p2:'#2f97ea', p2d:'#1f6fbd', good:'#4fc255', ok:'#ffc62e', bad:'#f4504b',
    ui:'#ffffff', ui2:'#e6f3fb', uiFg:'#3f5870', uiDim:'#7590a8', uiEdge:'#5cc0ee', accent:'#ffb52e' });
  const list = {
    resort: { id:'resort', name:'Resort', blurb:'Vacances au soleil : formes rondes et lisses, volumes doux, grand soleil, interface blanche et bleue.', c:resort, smooth:true, resort:true, outline:false, dither:false, shadow:.2, font:'Nunito' },
    resortpx: { id:'resortpx', name:'Resort pixel', blurb:'Les mêmes couleurs de vacances, mais en pixels, pour garder un côté rétro.', c:resort, resort:true, outline:false, dither:false, shadow:.16, font:'Silk' },
    chalet: { id:'chalet', name:'Chalet 16-bit', blurb:'Super Nintendo un soir d’hiver : couleurs chaudes, dégradés tramés, contours foncés.', c:pick(0), outline:true, dither:true, shadow:.25, font:'Silk' },
    cartouche: { id:'cartouche', name:'Cartouche 8-bit', blurb:'Vraie console des années 80 : 39 couleurs strictes, contours noirs, aplats francs.', c:nes, outline:true, dither:false, flat:true, lut:lut(NES), shadow:.5, font:'PressStart' },
    moderne: { id:'moderne', name:'Pixel moderne', blurb:'Pastel, sans contours, très épuré. Le plus lisible pour les yeux fatigués.', c:pick(1), outline:false, dither:false, shadow:.14, font:'Silk' },
    neon: { id:'neon', name:'Néon arcade', blurb:'Borne d’arcade la nuit : violet, rose, lueurs et lignes de balayage.', c:pick(2), outline:true, dither:true, glow:.35, scan:.13, shadow:.4, font:'PressStart' },
  };
  window.Themes = { list, cur: list.resort, set(id) { this.cur = list[id] || list.resort; return this.cur; } };
})();
