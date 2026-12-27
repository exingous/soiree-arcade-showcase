/* Personnages : un squelette articulé + une tête décrite par des traits.
   -> n'importe quel personnage peut jouer à n'importe quel jeu.
   Personnages fictifs : noms et apparences inventés. */
(function () {
  const D = Math.PI / 180;
  // hair: short|messy|bob|long|bun|pony|curly|bald|buzz|side    extra: beard, stache, glasses
  /* hc cheveux, eyes yeux, h grandeur, w largeur, age 50 ou 80 = petites rides, beard 'mini' | 'moy' | 'gros', style : vest (sans manches), sport, kilt */
  const cast = {
    nils:{name:'Nils',skin:'#f1c7a4',hair:'messy',hc:'#b08850',eyes:'#4f9a5f',beard:'mini',top:'#18a39b',pants:'#2b3350'},
    emile:{name:'Émile',skin:'#f3c9a8',hair:'buzz',hc:'#c9a063',eyes:'#4aa39c',beard:'moy',style:'sport',top:'#6aa83c',pants:'#3a3f4c'},
    basile:{name:'Basile',skin:'#f6cfb0',hair:'bald',hc:'#cf6a2c',eyes:'#4f9a5f',beard:'gros',glasses:1,age:50,top:'#3f6fd0',pants:'#3a2f2a'},
    sacha:{name:'Sacha',skin:'#f8d6bd',hair:'side',hc:'#e2702f',eyes:'#4f9a5f',h:.96,top:'#8d5fd0',pants:'#2b2f3f'},
    ines:{name:'Inès',skin:'#f2c8a6',hair:'wavy',hc:'#4a2c1c',top:'#f2b632',pants:'#4c5a86'},
    victor:{name:'Victor',skin:'#efc19a',hair:'buzz',hc:'#2a1f1c',eyes:'#3f8fd6',stache:1,h:1.05,top:'#e5467e',pants:'#2c2a38'},
    oscar:{name:'Oscar',skin:'#f0c39c',hair:'long',hc:'#d9b266',eyes:'#3f8fd6',beard:'moy',top:'#2fa56b',pants:'#3f4a5e'},
    flora:{name:'Flora',skin:'#f8d3ba',hair:'curly',hc:'#a8452a',eyes:'#4f9a5f',style:'vest',tattoo:1,top:'#ef7f34',pants:'#39424f'},
    freya:{name:'Freya',skin:'#fbdcc4',hair:'pony',hc:'#f0dfae',eyes:'#4aa39c',h:1.06,top:'#2f7fd0',pants:'#33406b'},
    ziggy:{name:'Ziggy',skin:'#f7d3b8',hair:'messy',hc:'#7b3fc4',eyes:'#3f8fd6',top:'#3a3f55',pants:'#b8336a'},
    bruno:{name:'Bruno',skin:'#eebb92',hair:'bald',hc:'#8d8f96',stache:1,age:50,w:1.28,top:'#d9dce6',pants:'#2f5f8f'},
    maya:{name:'Maya',skin:'#f3c9a7',hair:'bun',hc:'#7a4526',eyes:'#4f9a5f',top:'#46b7c4',pants:'#6b4a8c'},
    hugo:{name:'Hugo',skin:'#f6cfb2',hair:'curly',hc:'#c79a5a',style:'kilt',top:'#5d6472',pants:'#2f3140'},
    anatole:{name:'Anatole',skin:'#f0c6a8',hair:'curly',hc:'#e9e7ea',stache:1,glasses:1,age:80,top:'#2f7d5b',pants:'#6b5a48'},
    odette:{name:'Odette',skin:'#f3cbb0',hair:'bun',hc:'#c3c7d2',eyes:'#6f8f5a',glasses:1,age:80,h:.92,top:'#c0453f',pants:'#5e6f9c'},
    perle:{name:'Perle',skin:'#f9dac4',hair:'bob',hc:'#2b2024',eyes:'#3f8fd6',h:.98,top:'#7fcfc0',pants:'#f0e2e6'},
    simone:{name:'Simone',skin:'#f3c8a8',hair:'court',hc:'#8a2f3a',glasses:1,rings:1,age:50,top:'#f2c230',pants:'#46507a'},
  };
  const order = Object.keys(cast);

  /* POSE : angles en degrés. 0 = vers le bas, 90 = vers l'avant (droite), 180 = vers le haut, -90 = derrière.
     { lean: inclinaison du torse vers l'avant, aF:[bras,avant-bras], aB:[...], lF:[cuisse,tibia], lB:[...] }  F = devant (près), B = derrière */
  const S = Math.sin;
  const poses = {
    stand: t => ({ lean: 0, aF: [8 + S(t * 2) * 3, 14], aB: [-10 - S(t * 2) * 3, -4], lF: [6, 0], lB: [-6, -2] }),
    run: (t, sp = 11) => { const a = S(t * sp), b = -a; return { lean: 14, bob: Math.abs(S(t * sp)) * 2, aF: [b * 52, b * 52 + 75], aB: [a * 52, a * 52 + 75], lF: [a * 48 + 12, a * 48 + 12 - (a < 0 ? 62 : 18)], lB: [b * 48 + 12, b * 48 + 12 - (b < 0 ? 62 : 18)] }; },
    walk: t => { const a = S(t * 6), b = -a; return { lean: 3, bob: Math.abs(a), aF: [b * 26, b * 26 + 18], aB: [a * 26, a * 26 + 18], lF: [a * 24, a * 24 - 8], lB: [b * 24, b * 24 - 8] }; },
    cheer: t => ({ lean: 0, bob: Math.abs(S(t * 7)) * 4, aF: [155 + S(t * 14) * 12, 175], aB: [-155 - S(t * 14) * 12, -175], lF: [14, 2], lB: [-14, -2] }),
    sad: () => ({ lean: 18, headDrop: 3, aF: [14, 6], aB: [4, 2], lF: [5, 0], lB: [-5, -2] }),
    sit: t => ({ lean: 4, aF: [35, 80], aB: [25, 75], lF: [88, 4], lB: [80, -2] }),
    bike: (t, sp = 9) => { const l = p => { const a = t * sp + p, x = Math.cos(a), y = S(a); return [48 + x * 24 - y * 6, 4 + x * 14 - y * 20]; }; return { lean: 42, aF: [62, 72], aB: [66, 76], lF: l(0), lB: l(Math.PI) }; },
    swim: (t, sp = 7) => { const a = (t * sp / D) % 360, k = S(t * 14) * 10; return { lean: 84, aF: [90 - a, 90 - a], aB: [270 - a, 270 - a], lF: [-86 + k, -90 + k], lB: [-86 - k, -90 - k] }; },
    tuck: t => ({ lean: 58, bob: S(t * 9), aF: [60, 95], aB: [50, 90], lF: [62, -22], lB: [54, -26] }),
    ride: t => ({ lean: 24, bob: S(t * 16) * .8, aF: [62, 82], aB: [66, 84], lF: [82, 8], lB: [76, 6] }),
    climb: t => { const a = S(t * 4); return { lean: 0, aF: [128 + a * 34, 172], aB: [-128 + a * 34, -172], lF: [38 - a * 22, 6], lB: [-38 - a * 22, -6] }; },   // à utiliser avec view:'back'
    tree: t => ({ lean: S(t * 2) * 3, aF: [168, 192], aB: [-168, -192], lF: [58, -62], lB: [0, 0] }),
    warrior: t => ({ lean: 0, aF: [90, 90], aB: [-90, -90], lF: [72, 0], lB: [-48, -44] }),
    hold: t => ({ lean: 0, aF: [30, 95], aB: [20, 90], lF: [6, 0], lB: [-6, -2] }),   // tient un objet devant
    typing: t => ({ lean: 6, aF: [30, 88 + S(t * 22) * 8], aB: [22, 84 - S(t * 22) * 8], lF: [6, 0], lB: [-6, 0] }),
  };

  const L = { torso: 11, ua: 6.5, fa: 6.5, th: 7, sh: 7.5, neck: 9 };
  /** Positions des articulations (pour attacher piolets, bâtons, guidon...). anchor 'feet' : y = sol ; 'hip' : (x,y) = bassin */
  function joints(x, y, p, o = {}) {
    const s = o.s || 1, f = o.flip ? -1 : 1, v = (a, l) => [S(a * D) * l * s * f, Math.cos(a * D) * l * s], add = (a, b) => [a[0] + b[0], a[1] + b[1]];
    let hip = [0, 0]; const front = o.view === 'front' || o.view === 'back', hw = front ? 2.4 * s : 0, sw = front ? 4.6 * s : 1.2 * s;
    const leg = (q, d) => { const h = [hip[0] + d * hw * f, hip[1]], k = add(h, v(q[0], L.th)); return [h, k, add(k, v(q[1], L.sh))]; };
    const F1 = leg(p.lF, 1), B1 = leg(p.lB, -1);
    const oy = o.anchor === 'hip' ? 0 : -Math.max(F1[2][1], B1[2][1]) - 2 * s; const off = [x, y + oy - (p.bob || 0) * s], mv = q => add(q, off);
    const up = [S((p.lean || 0) * D) * f, -Math.cos((p.lean || 0) * D)], neck = [up[0] * L.torso * s, up[1] * L.torso * s];
    const sh = [up[0] * (L.torso - 1.5) * s, up[1] * (L.torso - 1.5) * s];
    const arm = (q, d) => { const a = front ? [sh[0] + d * sw * f, sh[1]] : [sh[0], sh[1]], e = add(a, v(q[0], L.ua)); return [a, e, add(e, v(q[1], L.fa))]; };
    const A = arm(p.aF, 1), Bb = arm(p.aB, -1), hu = Math.max(.35, -up[1]);
    const head = [neck[0] + up[0] * 6 * s, neck[1] - (L.neck - 2.5) * s * (.45 + hu * .55) + (p.headDrop || 0) * s];
    return { hip: mv([0, 0]), neck: mv(neck), head: mv(head), shF: mv(A[0]), elF: mv(A[1]), handF: mv(A[2]), shB: mv(Bb[0]), elB: mv(Bb[1]), handB: mv(Bb[2]), hipF: mv(F1[0]), kneeF: mv(F1[1]), footF: mv(F1[2]), hipB: mv(B1[0]), kneeB: mv(B1[1]), footB: mv(B1[2]) };
  }

  function head(g, ch, x, y, o = {}) {
    if (g.sm) return SmoothChar.head(g, ch, x, y, o);
    const s = o.s || 1, f = o.flip ? -1 : 1, view = o.view || 'side', R = Math.round, sk = ch.skin, hc = ch.hc, hs = ch.hair, skd = g.mix(sk, '#8a3b2a', .28), hcd = g.mix(hc, '#1c1020', .35);
    if (!g.sm) { x = R(x); y = R(y); } const e = (dx, dy, rx, ry, c) => g.ell(x + dx * s * f, y + dy * s, rx * s, ry * s, c), b = (dx, dy, w, h, c) => { if (g.sm) { const X = f > 0 ? x + dx * s : x - (dx + w) * s + 1; g.round(X, y + dy * s, w * s, h * s, c, Math.min(w, h) * s * .28); return; } const W = Math.max(1, R(w * s)), H = Math.max(1, R(h * s)); g.rect(f > 0 ? x + R(dx * s) : x - R(dx * s) - W + 1, y + R(dy * s), W, H, c); };
    const gear = o.gear, back = view === 'back', side = view === 'side', q = side ? 1.6 : 0;
    // cheveux derrière
    if (hs === 'long') { if (side) { e(-3.4, 0, 5, 7, hcd); b(-8, 0, 5.4, 9.5, hcd); } else if (back) { e(0, 2, 8, 8, hcd); b(-8, 1, 17, 8, hcd); } else { e(0, -1, 8, 6, hcd); b(-8, -1, 3.4, 11, hcd); b(5.4, -1, 3.4, 11, hcd); } }
    if (hs === 'bob') { if (side || back) e(side ? -1.5 : 0, 1.5, 8, 6.5, hcd); else { e(0, -.6, 8, 6, hcd); b(-8, -1, 3, 7, hcd); b(5.8, -1, 3, 7, hcd); } }
    if (hs === 'pony' && !(gear === 'helmet')) { e(side ? -8.5 : (back ? 0 : 6), side ? -1 : -2, 3, 5, hc); if (side) e(-9.5, 3, 2, 3.5, hcd); }
    if (hs === 'bun' && (!gear || gear === 'visor')) e(side ? -4 : 0, -8, 3.6, 3.2, hc);
    if (hs === 'curly') e(0, -2, 8.6, 7, hc);
    // visage
    e(0, 0, 6.6, 6.4, back && hs !== 'bald' ? hc : sk);
    if (!back) { if (side) { e(-3.2, 1, 1.4, 1.8, skd); } else { e(-6.8, .8, 1.3, 1.7, sk); e(6.8, .8, 1.3, 1.7, sk); } e(q * .6, 4.2, 4.6, 1.6, g.mix(sk, skd, .35)); }
    if (back && hs === 'bald') { e(0, 3, 6.6, 3, hc); }
    if (!back) {
      const by = ch.beard;
      if (by) { e(q, 4.2, 5.4, 3, hc); b(-5.6 + q, .8, 1.6, 3.6, hc); if (!side) b(4.2, .8, 1.6, 3.6, hc); }
      // yeux
      const ex = side ? [1.2, 4.8] : [-3, 2], blink = o.t !== undefined && (o.t % 3.3) < .12;
      if (ch.glasses && !['swim','goggles','moto'].includes(gear)) for (const xx of ex) b(xx - 1.2, -2, 4, 4, g.mix(sk, '#ffffff', .62));
      for (const xx of ex) blink || o.eyes === 'closed' ? b(xx - .5, 0, 2.2, .8, '#2a1a22') : b(xx, -1, 1.6, 2.7, '#2a1a22');
      if (s >= 1.6 && !blink && o.eyes !== 'closed') for (const xx of ex) b(xx, -1, .7, .8, '#ffffff');
      if (ch.glasses) { const gc = '#4a4258'; b(ex[0] - 1.2, -2.4, ex[1] - ex[0] + 4, .8, gc); if (s >= 1.5) for (const xx of ex) { b(xx - 1.2, 1.9, 4, .6, gc); b(xx - 1.5, -2.2, .6, 4.4, gc); b(xx + 2.4, -2.2, .6, 4.4, gc); } }
      e(side ? .2 : -4.6, 2.4, 1.1, .7, g.mix(sk, '#ee6a6a', .45)); if (!side) e(4.6, 2.4, 1.1, .7, g.mix(sk, '#ee6a6a', .45));
      const m = o.mood || 'smile', mx = side ? 3 : -.4;
      if (m === 'open') e(mx + .3, 3.9, 1.7, 1.6, '#7a2531'); else if (m === 'sad') { b(mx - 1, 3.6, 3, .8, '#7a2531'); b(mx - 1.6, 4.3, 1, .8, '#7a2531'); b(mx + 1.8, 4.3, 1, .8, '#7a2531'); } else if (m === 'effort') { b(mx - 1.4, 3.3, 4, 1.7, '#ffffff'); b(mx - 1.4, 3.9, 4, .6, '#7a2531'); } else { b(mx - 1, 3.9, 3, .8, '#7a2531'); b(mx - 1.7, 3.2, .9, .8, '#7a2531'); b(mx + 1.9, 3.2, .9, .8, '#7a2531'); }
      if (ch.stache) { e(mx + .4, 2.8, 2.8, 1, hc === '#e4e2e6' ? hc : hcd); }
    }
    // cheveux devant
    const cap = (dx, dy, rx, ry, c, cut) => { const w = rx * s, h = ry * s; g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(x - 14 * s, y - 14 * s, 28 * s, R((14 + cut) * s)); g.ctx.clip(); g.ell(x + dx * s * f, y + dy * s, w, h, c); g.ctx.restore(); };
    if (!back && !(gear === 'helmet' || gear === 'moto')) {
      if (hs === 'bald') { b(side ? -6.6 : -7, -1, 2.2, 3.4, hc); if (!side) b(5, -1, 2.2, 3.4, hc); }
      else if (hs === 'buzz') cap(-.3, -.6, 6.9, 6.6, hc, -2.6);
      else {
        cap(-.4, -.9, 7.3, 7, hc, -2);
        if (side) b(-7.2, -3, 3.4, hs === 'long' || hs === 'bob' ? 9 : 5, hc);
        else { b(-7.2, -3, 1.8, hs === 'long' || hs === 'bob' ? 8 : 3.6, hc); b(5.8, -3, 1.8, hs === 'long' || hs === 'bob' ? 8 : 3.6, hc); }
        if (hs === 'messy') { for (const [a, c] of [[-5, -7], [-1.5, -8.6], [2, -8], [5, -6]]) b(a, c, 2, 2.6, hc); }
        if (hs === 'side') { e(2.6, -5.4, 4.6, 2.2, hc); b(4.8, -5.2, 2.2, 3, hc); }
        if (hs === 'curly') { for (const [a, c] of [[-6, -4], [-3, -7.2], [1, -8], [5, -6], [6.6, -3]]) e(a, c, 2.3, 2.2, hc); }
        cap(-1, -4.6, 3.6, 1.2, g.mix(hc, '#ffffff', .22), -4.6);
      }
    }
    // coiffures d'activité
    const gc = o.gearC || ch.top, gd = g.mix(gc, 'ink', .35);
    if (gear === 'toque') { cap(0, -2, 7.8, 7.4, gc, -3.4); b(-7.4, -4.6, 15, 2.6, g.mix(gc, '#ffffff', .55)); e(0, -9.6, 2.2, 2, '#ffffff'); }
    if (gear === 'helmet') { cap(0, -1, 8.2, 8, gc, -1.4); b(-8, -2.6, 16, 1.3, gd); b(-3, -8.4, 6, 1.4, g.mix(gc, '#ffffff', .5)); }
    if (gear === 'moto') { e(0, -.6, 8.4, 8, gc); if (!back) { e(side ? 3 : 0, -.4, side ? 5.4 : 6, 3.4, '#2a3550'); e(side ? 4.4 : 2, -1.4, 2, 1, '#9fd4f5'); b(side ? 1 : -4, 5, side ? 7 : 8, 1.4, gd); } else b(-1.2, -8, 2.4, 14, g.mix(gc, '#ffffff', .5)); }
    if (gear === 'cap' || gear === 'visor') { if (gear === 'cap') cap(0, -2, 7.4, 7, gc, -3); b(-7, -4, 14, 1.6, gd); if (!back) side ? b(5, -4, 6.5, 1.6, gd) : b(-5, -3, 10, 1.6, gd); }
    if (gear === 'chef') { b(-6, -9, 12.6, 5, '#ffffff'); e(-4, -10.4, 4, 3.6, '#ffffff'); e(4, -10.4, 4, 3.6, '#ffffff'); e(0, -11.8, 4.6, 3.8, '#ffffff'); b(-6, -5, 12.6, 1, '#cfd3e2'); }
    if (gear === 'swim') { cap(0, -.8, 7.4, 7.2, gc, -2.4); if (!back) { b(side ? 0 : -4.6, -1.6, 9, 2.8, '#22304e'); b(side ? 4 : 1.6, -1.2, 2.4, 1.6, '#8fdcff'); } }
    if (gear === 'goggles') { cap(0, -1.4, 8, 7.8, gc, -2.6); if (!back) { b(side ? -1 : -5.6, -2.6, side ? 9 : 12, 4.6, '#20263c'); b(side ? 0 : -4.6, -1.8, side ? 7 : 10, 2.8, '#ff9d4a'); b(side ? 4 : 1, -1.8, 2, 1, '#ffe3a8'); } }
    if (gear === 'phones') { g.ring(x, y - 1 * s, 8.4 * s, '#2b2b38', Math.max(1, R(1.4 * s)), Math.PI, Math.PI * 2); e(side ? -1.6 : -7.6, .4, 2.2, 3, gc); if (!side) e(7.6, .4, 2.2, 3, gc); }
    if (gear === 'band') b(-7, -4.2, 14.4, 2, gc);
  }

  let buf;
  /** Dessine un personnage. o: {s:1, flip, view:'side|front|back', anchor:'feet|hip', gear, gearC, top, pants, shoes, bare (manches courtes), shorts, mood, t, noOutline, behind(j), front(j)} */
  Px.prototype.char = function (id, x, y, pose, o = {}) {
    const g = this, ch = cast[id] || cast.nils, s = o.s || 1, j = joints(x, y, pose, o), view = o.view || 'side', R = Math.round;
    if (g.sm) { SmoothChar.body(g, ch, j, o); return j; }
    const top = o.top || ch.top, pants = o.pants || ch.pants, topD = g.mix(top, '#1c1030', .28), panD = g.mix(pants, '#1c1030', .28), shoe = o.shoes || '#3a3040', sk = ch.skin, skd = g.mix(sk, '#8a3b2a', .28);
    const body = () => {
      const lw = 4.4 * s, aw = 3.7 * s, limb = (a, b, c, col1, col2, w) => { g.line(a[0], a[1], b[0], b[1], col1, w); g.line(b[0], b[1], c[0], c[1], col2, w * .92); };
      const hand = p => g.circ(p[0], p[1], 1.9 * s, o.gloves || sk), foot = (p, k, q, col) => { const a = pose === undefined ? 0 : Math.atan2(p[1] - k[1], p[0] - k[0]), f = o.flip ? -1 : 1, front = view !== 'side'; if (front) g.ell(p[0], p[1] + .4 * s, 2.4 * s, 1.8 * s, col); else { const nx = -Math.sin(a) * -1 * f, ny = Math.cos(a) * -1 * f; g.line(p[0], p[1], p[0] + nx * 3 * s, p[1] + ny * 3 * s, col, Math.max(4, 3.4 * s)); } };
      const arm = (a, e, h, c, far) => { limb(a, e, h, c, o.bare ? (far ? skd : sk) : c, aw); hand(h); };
      const headFn = () => head(g, ch, j.head[0], j.head[1], { s, flip: o.flip, view, gear: o.gear, gearC: o.gearC, mood: o.mood, t: o.t, eyes: o.eyes });
      if (o.behind) o.behind(j);
      const armsBehind = view === 'back';
      if (view === 'side') arm(j.shB, j.elB, j.handB, topD, true); else if (armsBehind) { arm(j.shB, j.elB, j.handB, top); arm(j.shF, j.elF, j.handF, top); }
      limb(j.hipB, j.kneeB, j.footB, view === 'side' ? panD : pants, o.shorts ? (view === 'side' ? skd : sk) : view === 'side' ? panD : pants, lw); foot(j.footB, j.kneeB, 0, g.mix(shoe, '#1c1030', .2));
      limb(j.hipF, j.kneeF, j.footF, pants, o.shorts ? sk : pants, lw); foot(j.footF, j.kneeF, 0, shoe);
      // torse
      const [hx, hy] = j.hip, [nx, ny] = j.neck, tw = (view === 'side' ? 7.2 : 9) * s; g.line(hx, hy, hx + (nx - hx) * .3, hy + (ny - hy) * .3, pants, tw * .92);
      g.line(hx + (nx - hx) * .32, hy + (ny - hy) * .32, hx + (nx - hx) * .82, hy + (ny - hy) * .82, top, tw);
      if (o.torso) o.torso(j);
      if (view === 'back') { headFn(); } else { headFn(); if (view === 'front') { arm(j.shB, j.elB, j.handB, top); } arm(j.shF, j.elF, j.handF, view === 'side' ? g.mix(top, '#ffffff', .1) : top); }
      if (o.front) o.front(j);
    };
    if (!Themes.cur.outline || o.noOutline) { body(); return j; }
    // contour : on dessine dans un tampon puis on étale la silhouette
    const w = R(110 * Math.max(1, s)), h = w; if (!buf || buf.width < w) { buf = Px.raw(w, h); buf.sil = Px.raw(w, h); }
    const bx = buf.getContext('2d'), sx = buf.sil.getContext('2d'); for (const q of [bx, sx]) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, buf.width, buf.height); }
    const ox = R(j.hip[0] - w / 2), oy = R(j.hip[1] - h * .55), old = g.ctx; g.ctx = bx; bx.save(); bx.translate(-ox, -oy); body(); bx.restore(); g.ctx = old;
    sx.drawImage(buf, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = g.c(o.rim || 'ink'); sx.fillRect(0, 0, w, h);
    for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.ctx.drawImage(buf.sil, 0, 0, w, h, ox + a, oy + b, w, h); g.ctx.drawImage(buf, 0, 0, w, h, ox, oy, w, h); return j;
  };
  /** Tête seule (avatars, spectateurs). r = échelle */
  Px.prototype.face = function (id, x, y, o = {}) { const ch = cast[id] || cast.nils; if (Themes.cur.outline && !o.noOutline) this.ell(x, y - .5 * (o.s || 1), 7.7 * (o.s || 1), 7.7 * (o.s || 1), o.rim || 'ink'); head(this, ch, x, y, { view: 'front', ...o }); };
  window.Cast = { all: cast, order, poses, joints };
})();
