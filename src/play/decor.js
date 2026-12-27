/* Outils partagés par les décors quand une vraie partie les anime (w.C = état de la partie, null pendant une démo) */
(function () {
  const D = window.Decor = {
    id: (w, i, d) => w.C ? w.C.ids[i] || w.C.ids[0] : d,
    /** en solo, enlève la deuxième personne : A = [{ m: Mii, ... }] */
    seul(w, A) { if (w.C && w.C.solo && A[1]) { const m = A[1].m; if (m) (m.root || m).visible = false; A.length = 1; } return A; },
    /** place les coureurs autour d'un centre : l'écart réel est comprimé pour que tout le monde reste à l'écran */
    groupe(C, k = 1, amp = 1.5, div = 5) { const m = C.P.reduce((a, p) => a + p.d, 0) / C.n, cx = m * k; return { cx, x: C.P.map(p => cx + (C.solo ? 0 : amp * Math.tanh((p.d - m) * k / div * 1.4) + (p.i ? -.35 : .35))) }; },
    /** touches qui s'enfoncent, sous les étiquettes */
    pads(g, C, only) { const on = p => Play.DIRS.filter(k => p.on[k]); g.pad('wasd', 10, 37, on(C.P[0]), { only }); if (C.P[1]) g.pad('arrows', 432, 37, on(C.P[1]), { only }); },
    /** consigne : visible au début, puis elle laisse la place au jeu */
    aide(g, C, parts, dur = 7) { const t = C.leg === undefined ? C.t : C.legT || 0; if (t < dur) g.alpha(Math.min(1, dur - t), () => g.hint(parts.map(p => p.k ? { ...p, on: C.P.some(q => q.on[p.k]) } : p))); },
    /** jeu en plusieurs décors : construit chaque décor au besoin, sur la même partie */
    suite: (quel, L) => ({ multi(C) { const S = L.map(d => W3.scene(w => { w.C = C; return d.build(w); })), f = (g, t) => S[quel(C)](g, t); f.free = () => S.forEach(q => q.free()); return f; } }),
    /** course en écran scindé haut / bas : chaque personne a son monde à elle et avance à sa vraie vitesse, sans élastique.
        Le décor dépose C.vue = { w, tete() } ; o.bande(g, C, p, i, y, P) dessine l'interface d'une bande, P(v) = point du monde -> écran */
    scinde: (d, o) => ({ multi(C, opt = {}) {
      const monde = c => W3.scene(w => { w.C = c; const api = d.build(w); if (c.bande) w.sun.shadow.mapSize.set(1024, 1024); return api; }, opt); if (C.n < 2) return monde(C);
      const V = C.P.map(p => Object.create(C, { P: { value: [p] }, n: { value: 1 }, solo: { value: true }, ids: { value: [p.id] }, bande: { value: true } })), S = V.map(monde), B = W3.bandes(S), f = (g, t) => B(g, t); f.prepare = () => B.rendu(0); f.free = () => S.forEach(q => q.free());
      f.entete = g => { const D = Play.defs[C.id]; g.split('h'); Decor.progres(g, C, 14);
        C.P.forEach((p, i) => { const y = i * 135, v = V[i].vue; g.tag(i + 1, p.id, D.val(C, p), { x: 7, y: y + 6 }); if (!v) return; const P = q => v.w.project(q, v.w.cam, { x: 0, y: i / 2, w: 1, h: .5 }), h = P(v.tete()); p.at = [Math.min(400, h[0] + 68), Math.max(y + 64, h[1] + 14)]; if (p.fin) return g.shout('Arrivée! ' + Play.chrono(p.time), 345, y + 58, { size: 'M', c: i ? 'p2' : 'p1' }); o.bande(g, C, p, i, y, P); g.pad(i ? 'arrows' : 'wasd', 432, y + 98, Play.DIRS.filter(k => p.on[k]), { only: o.only }); if (C.t < 9) g.alpha(Math.min(1, 9 - C.t), () => g.hint(o.aide.map(a => a.k ? { ...a, k: Decor.touche(i, a.k), on: p.on[a.k] } : a), { x: 240, y: y + 113 })); });
        Decor.chrono(g, C, D, { x: 420, y: 6 }); };
      return f; } }),
    /** nom de la touche selon la personne */
    touche: (i, k) => i ? k : { left: 'A', right: 'D', up: 'W', down: 'S' }[k],
    /** qui est en avant : la vraie distance de chaque personne */
    progres(g, C, y = 40) { const v = C.P.map(p => Math.max(0, Math.min(1, p.d / C.L))); g.bar(165, y - 2, 150, 4, Math.max(...v), { c: 'accent' }); C.P.slice().reverse().forEach(p => g.avatar(p.id, 165 + 150 * v[p.i], y, 6.5, { c: p.i ? 'p2' : 'p1', lw: 1.2 })); },
    /** décor unique : ajoute l'état au monde puis construit */
    un: d => (w, C) => { w.C = C; return d.build(w); },
    /** horloge : les courses montrent la limite de 1:30 ; rouge dans les 15 dernières secondes */
    chrono(g, C, D, o = {}) { const h = D.horloge ? D.horloge(C) : D.type === 'time' ? C.t : Math.max(0, C.dur - C.t); if (typeof h !== 'number') return g.clock(h); const L = Play.LIM; if (D.type !== 'time') return g.clock(Play.chrono(h)); const r = L - h, fini = C.P.every(p => p.fin); g.clock(Play.chrono(Math.min(h, L)) + ' / 1:30', { ...o, c: r < 15 && !fini ? '#e0202c' : undefined }); if (!fini && r < 15 && r > 13.2) g.shout('Plus que 15 secondes!', 240, 100, { size: 'L', c: 'bad' }); else if (!fini && r < 5 && r > 0) g.shout(String(Math.ceil(r)), 240, 96, { size: 'XL', c: 'bad' }); },
    /** petits mots (Parfait!, Oups!) au-dessus de chaque personne, sans se chevaucher */
    pops(g, C) { const vus = []; for (const q of C.pops) { const u = (C.a - q.a) / 1.15; if (u > 1) continue; const p = C.P[q.i], at = p.at || [C.solo ? 240 : q.i ? 350 : 130, 92], w = g.textW(q.s, 'M') / 2 + 14, x = Math.max(w, Math.min(480 - w, at[0])); let y = Math.max(62, at[1]); for (const v of vus) if (Math.abs(v[0] - x) < v[2] + w && Math.abs(v[1] - y) < 20) y = v[1] + (y < v[1] && v[1] > 84 ? -22 : 22); vus.push([x, y, w]); g.pop(q.s, x, y, u, q.c, 'L'); } },
    /** vraie partie jouée par des robots : sert aux tutoriels, à la galerie et aux cases du menu. ids = une ou deux personnes */
    demo(id, ids, o = {}) {
      let M, f, bot, der = null, acc = 0, vu = [{}, {}], lettre = ''; const jeu = () => Games.list.find(m => m.id === id), neuf = () => { if (f) f.free(); M = Play.create(id, ids || (id === 'anatole' ? ['anatole', 'odette'] : [id, id === 'nils' ? 'freya' : 'nils']).slice(0, o.solo ? 1 : 2), o.seed || 5); const p = jeu().play; f = p.multi ? p.multi(M.C, { tile: o.tile, nu: o.tile || o.nu }) : W3.scene(w => { w.C = M.C; return p(w, M.C); }, { tile: o.tile, nu: o.tile || o.nu }); vu = [{}, {}]; const pr = M.press, ta = M.tape; M.press = (i, k) => { vu[i][k] = M.C.t; pr(i, k); }; M.tape = c => { lettre = c; ta(c); }; bot = Robots.brancher(M, [.95, .7], 3); d.C = M.C; }, pas = n => { while (n-- > 0 && !M.over) { bot(); M.step(1 / 120); } M.C.snd.length = 0; };
      const d = (g, t) => { if (!M || M.over) neuf(); let dt = der === null ? 0 : t - der; der = t; if (dt < 0 || dt > .3) dt = 1 / 30; acc += dt; const n = Math.floor(acc * 120); acc -= n / 120; M.C.a += dt; pas(n); if (o.nu) return f(g, M.C.a); if (o.tile) return f({ w: g.w, h: g.h, wc: g.wc, ctx: g.ctx }, M.C.a); f(g, M.C.a); const D = M.d, C = M.C; if (f.entete) { f.entete(g); return Decor.pops(g, C); } C.P.forEach(p => g.tag(p.i + 1, p.id, D.val(C, p))); Decor.chrono(g, C, D); Decor.pops(g, C); };
      /** saute au moment t de la partie (recommence si on est déjà plus loin) */
      d.va = (t, fait) => { const f = typeof t === 'function' ? t : C => C.t >= t; if (!M || M.over || f(M.C)) neuf(); let n = 0; while (!f(M.C) && !M.over && n++ < 14400) { M.C.a += 1 / 120; pas(1); } if (M.over) neuf(); M.C.pops.length = 0; acc = 0; if (fait) fait(M); };
      d.touches = i => !M || !M.C.P[i] ? [] : M.d.clavier ? (M.C.turn === i ? [lettre.toUpperCase()] : []) : Play.DIRS.filter(k => M.C.P[i].on[k] || M.C.t - (vu[i][k] ?? -9) < .16); d.free = () => { if (f) f.free(); f = M = null; }; return d;
    },
    camera(fov, p, to) { const c = new THREE.PerspectiveCamera(fov, 8 / 9, .1, 1500); c.position.set(...p); c.lookAt(...to); return c; },
  };
})();
