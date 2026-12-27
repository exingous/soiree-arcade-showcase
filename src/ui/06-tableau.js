/* Écran 6 : résultat d'une partie. À gauche, la personne gagnante fête et l'autre a droit à son petit nuage ; à droite, le classement du jeu. */
(function () {
  const { S, C, clamp, lerp, smooth: sq, rnd } = W3, PI = Math.PI, ids = Cast.order, nm = id => Cast.all[id].name, LOOP = 7;
  const demo = {}; ids.forEach((id, i) => { demo[id] = 71.3 + (S(i * 12.9) * .5 + .5) * 46; });
  const board = Score.board(ids.map(player => ({ game: 'nils', type: 'time', player, value: demo[player] })), 'nils'), hi = board[3].player, lo = board[8].player, OX = 142;
  const draw = W3.scene(w => {
    const { Pose, mat, mesh, group, organic, once, keep, particles } = W3;
    w.mood('day'); w.shadowBox([.2, .6, -.4], 4.6); w.ground('grass', { w: 80, d: 24, z: 8.6, stripes: 1.1 }); UI3.shore(w); w.add(W3.tufts({ area: [-3.4, 3.6, .9, 4.4], n: 6000, h: .085, skip: (x, z) => Math.hypot(x - .72, (z - .35) * 1.4) < .75 }));
    w.add(UI3.island(.9), [-14, -.7, -112]); w.add(W3.palm({ h: 6.2, v: 0 }), [-3.1, 0, -2.6], 2.9); w.add(W3.palm({ h: 4.6, v: 1 }), [-4.4, 0, -4.2], .5); w.add(W3.palm({ h: 5.4, v: 2 }), [3.4, 0, -3], 1); w.add(W3.sailboat({ s: 1.7 }), [2.4, -.75, -34], .5); w.add(W3.balloon({ s: 1.7 }), [5.5, 12.4, -50]);
    [[-2.2, -2.8, '#ff5a78'], [-.7, -2.95, '#ffffff'], [.9, -2.85, '#ffc53a'], [2.4, -2.9, '#ff5a78']].forEach(([x, z, c], i) => w.add(W3.bush({ s: .85, v: i, flowers: c }), [x, 0, z])); w.add(W3.fence(34), [-5.4, 0, -3.15]);
    w.add(UI3.plinth(.62, .3, '#ffb61c', { top: '#ffcf3f' }), [-.72, 0, 0]); w.add(UI3.bulbs([...Array(24)].map((_, i) => [-.72 + S(i / 24 * PI * 2) * .772, .04, C(i / 24 * PI * 2) * .772]), .026, ['#ff4a4a', '#ffc21a', '#2f9bf0']));
    const A = w.mii(hi, { shorts: 1, shoes: '#ffd23f' }), B = w.mii(lo, { shorts: 1 }); A.hold('spine', UI3.medal('gold'));
    // petit nuage personnel : pluie, flaque, éclair
    const cloudM = mat('#ffffff', { vc: 1, rough: 1, env: 1.1 }), cg = mesh(organic([{ a: [-.3, 0, 0], ra: .17, c: '#8fa3ba' }, { a: [-.12, .1, .02], ra: .22, c: '#c5d2df' }, { a: [.13, .13, -.02], ra: .2, c: '#d3dde8' }, { a: [.31, .01, .02], ra: .165, c: '#93a7bd' }, { a: [0, -.03, .1], ra: .17, c: '#8397ae' }, { a: [.16, .0, .12], ra: .14, c: '#9cb0c4' }, { a: [-.17, 0, .13], ra: .14, c: '#9aaec3' }], { res: 64, k: .06, blend: .05 }), cloudM), cloud = w.add(group(cg), [.72, 2.14, .35]);
    const zs = new THREE.Shape(); [[.03, 0], [-.09, -.2], [-.01, -.2], [-.06, -.4], [.12, -.15], [.03, -.15], [.1, 0]].forEach((p, i) => i ? zs.lineTo(...p) : zs.moveTo(...p)); const bolt = mesh(new THREE.ExtrudeGeometry(zs, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 3 }), mat('#ffd91f', { emi: '#ffcf00', emiK: 1.2, rough: .3 }), { p: [.02, -.1, .16] }); cloud.add(bolt); w.scene.updateMatrixWorld(); cloud.traverse(q => { q.castShadow = false; });
    const N = 54, rain = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.006, .085, 3, 8), mat('#bfe6ff', { rough: .1, emi: '#5fb8f5', emiK: .55 }), N), M = new THREE.Matrix4(); rain.frustumCulled = false; w.scene.add(rain);
    const ps = new THREE.Shape(); for (let i = 0; i <= 60; i++) { const a = i / 60 * PI * 2, r = .5 + .045 * S(a * 3 + 1) + .03 * S(a * 5); i ? ps.lineTo(C(a) * r * 1.1, S(a) * r * .72) : ps.moveTo(C(a) * r * 1.1, S(a) * r * .72); } const pud = mesh(new THREE.ShapeGeometry(ps, 4).rotateX(-PI / 2), mat('#4fb2e4', { rough: .03, metal: .15, coat: 1, env: 2, opacity: .86 }), { p: [.72, .016, .35], cast: false }); w.scene.add(pud);
    const rings = [...Array(5)].map((_, i) => { const r = mesh(once('rgp', () => keep(new THREE.RingGeometry(.86, 1, 40).rotateX(-PI / 2))), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false }), { cast: false, recv: false }); r.position.set(.72 + (rnd(i, 3) - .5) * .7, .022 + i * .0004, .35 + (rnd(i, 4) - .5) * .42); w.scene.add(r); return r; });
    w.add(particles(24, (i, t) => { const k = (t * 1.9 + rnd(i, 1)) % 1, n = Math.floor(t * 1.9 + rnd(i, 1)), a = rnd(i + n * 7, 2) * 6.3; return { p: [.72 + (rnd(i + n, 3) - .5) * .7 + C(a) * k * .1, .02 + .26 * k * (1 - k) * 2, .4 + (rnd(i + n, 4) - .5) * .4], s: .026, o: .85 * (1 - k), c: '#e6f7ff' }; }, { kind: 'dot' }));
    w.add(particles(10, (i, t) => { const k = ((t * .5 + i / 10) % 1), a = i * 2.4; return { p: [-.72 + S(a) * .72, .7 + rnd(i, 2) * 1.35, .42 + C(a) * .15], s: .17 * S(k * PI), o: 1, r: k * 1.5, c: '#fff3b0' }; }, { kind: 'spark', glow: 1.3 }));
    w.add(W3.confetti({ n: 90, box: [2.3, 3, 1.2], at: [-.9, 0, -.2], loop: 1 }));
    w.cam.setViewOffset(480, 270, OX, 0, 480, 270); w.look([.05, 1.5, 6.9], [.05, 1.2, 0], 32);
    return {
      update(t) {
        const q = t % LOOP, sw = S(t * .4) * .1; w.look([.05 + sw, 1.5, 6.9], [.05, 1.2, 0], 32);
        // gagnant : sauts, poings en l'air, puis montre sa médaille
        const beat = Math.abs(S(t * 5.2)), jump = { armL: [10, 156 + S(t * 10) * 8, 10], armR: [10, 156 - S(t * 10) * 8, 10], legL: [beat * 22, 9, beat * 40], legR: [beat * 6, 9, beat * 30], head: [-9, 0, S(t * 5.2) * 6] }, show = { armL: [40, 20, 108, 30], armR: [8, 150 + S(t * 9) * 12, 24], legL: [0, 8, 0], legR: [0, 8, 0], twist: S(t * 4) * 9, side: S(t * 4) * 5, head: [-6, 14, S(t * 4) * 7], bob: Math.abs(S(t * 4)) * .015 }, m = sq(2.9, 3.2, q) - sq(5.0, 5.3, q);
        A.at(-.72, .3 + beat * .2 * (1 - m), 0, .1 + .12 * S(t * 2.6)).pose(Pose.mix(jump, show, m)).mood(m > .5 ? 'open' : 'joy', t);
        // perdant : boude, vérifie la pluie de la main, l'éclair le fait sursauter
        const hit = q > 4.25 && q < 4.72, sad = { ...Pose.sad(t), lean: 13, head: [15 + S(t * .9) * 3, S(t * 1.1) * 7, 4], armL: [9, 7, 8], armR: [9, 7, 8] }, chk = { lean: 0, armL: [44, 26, 58, -70], armR: [4, 10, 12], head: [-13, 12, -5], legL: [0, 6, 0], legR: [0, 6, 0] }, zap = { lean: -4, armL: [0, 108 + S(t * 60) * 7, 14], armR: [0, 108 - S(t * 60) * 7, 14], legL: [22, 26, 26], legR: [22, 26, 26], head: [-8, S(t * 70) * 5, 0] }, cross = { lean: 4, armL: [44, -8, 104, 10], armR: [38, -8, 100, 10], legL: [0, 7, 0], legR: [Math.max(0, S(t * 11)) * 16, 7, 6], head: [4, -24, -4] };
        let p = Pose.mix(sad, chk, sq(1.9, 2.3, q) - sq(3.7, 4.0, q)); if (hit) p = zap; else if (q > 4.6) p = Pose.mix(p, cross, sq(4.72, 5.1, q) - sq(6.5, 6.95, q)); const hop = q > 4.25 ? Math.max(0, S(clamp((q - 4.25) / .47) * PI)) * .22 : 0; B.at(.72, hop, .35, lerp(-.12, -.3, sq(4.7, 5.1, q) - sq(6.5, 6.9, q))).pose(p).mood(hit ? 'open' : q > 4.72 && q < 6.6 ? 'effort' : 'sad', t);
        cloud.position.set(.72 + S(t * 1.3) * .04, 2.14 + S(t * 1.9) * .02 + (hit ? .05 : 0), .35); cloud.scale.setScalar(1 + S(t * 2.6) * .018 + (hit ? .08 : 0)); bolt.visible = hit && (q * 14 | 0) % 3 !== 1; cloudM.color.set(hit ? '#ffffff' : '#eef3f8');
        for (let i = 0; i < N; i++) { const k = (t * 1.75 + rnd(i, 1)) % 1; rain.setMatrixAt(i, M.makeTranslation(.72 + (rnd(i, 2) - .5) * .72, 2.0 - k * 1.95, .35 + (rnd(i, 3) - .35) * .55)); } rain.instanceMatrix.needsUpdate = true;
        rings.forEach((r, i) => { const k = (t * .9 + i * .21) % 1; r.scale.setScalar(.02 + k * .17); r.material.opacity = .75 * (1 - k); });
      },
      hud(g, t) {
        const T = UI3.txt, q = t % LOOP, eA = board[3], eB = board[8], hdr = (x, y, ww, h, c1, c2, r) => g.ui(() => { const k = g.ctx, G = k.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, c1); G.addColorStop(1, c2); k.fillStyle = G; k.beginPath(); k.roundRect(x, y, ww, h, r); k.fill(); });
        UI3.logo(g, 'TRIATHLON', 99, 21, 25, { t: t + .3, max: 172 }); T(g, 'Partie terminée', 99, 41.5, 11, { align: 'center', w: 900, c: '#1463c4', outline: '#fff', lw: 4 });
        // cartes des deux joueurs
        const card = (x, e, c, win) => { const k2 = COL[c]; g.glass(x, 213, 90, 50, { edge: c, r: 9, lw: 1.8 }); hdr(x + 3, 216, 84, 14.5, k2[0], k2[1], 6); T(g, nm(e.player), x + 45, 223.4, 10, { align: 'center', c: '#fff', max: 78, w: 900 }); T(g, g.time(e.value), x + 45, 239, 14.5, { align: 'center', c: '#22384e', w: 900 }); T(g, pts(e.pts) + ' points', x + 45, 254, 9.5, { align: 'center', c: k2[1], w: 900 }); }; card(8, eA, 'p1', 1); card(102, eB, 'p2', 0);
        // tableau
        const X = 200, W = 273, Y = 8, RH = 19.6, top = Y + 32; g.glass(X, Y, W, 232, { r: 11, lw: 1.8 }); hdr(X + 4, Y + 4, W - 8, 24, '#45c4f4', '#1f86e2', 8); T(g, 'MEILLEURS TEMPS', X + 13, Y + 16, 13, { c: '#fff', w: 900 }); T(g, '% du record', X + W - 12, Y + 16, 9.5, { c: '#fff', align: 'right', w: 800 });
        board.slice(0, 10).forEach((e, i) => { const y = top + i * RH, m = y + RH / 2, me = e.player === hi ? 'p1' : e.player === lo ? 'p2' : 0, c = me ? '#fff' : '#2d455c'; if (me) hdr(X + 5, y + .8, W - 10, RH - 1.6, COL[me][0], COL[me][1], 8); else if (i % 2) hdr(X + 5, y + .4, W - 10, RH - .8, '#e6f3fb', '#dfeef8', 6);
          UI3.rank(g, i + 1, X + 17, m, 7.2, me ? '#fff' : 0); g.avatar(e.player, X + 37, m, 8.6, { c: me || 'p2', lw: 1.2, mood: me === 'p2' ? 'sad' : undefined }); T(g, nm(e.player), X + 51, m, 12, { c, max: 92, w: me ? 900 : 800 }); T(g, g.time(e.value), X + 178, m, 12, { c, align: 'right', w: 900 }); g.bar(X + 188, m - 3, 42, 6, e.pts / 100, { c: i ? 'good' : 'accent' }); T(g, Math.round(e.pts), X + W - 13, m, 12, { c, align: 'right', w: 900 }); });
        g.glass(X, 245, W, 18, { r: 9, sh: 3 }); T(g, 'Record = 100 points. Les autres = leur % du record.', X + W / 2, 254.2, 10, { align: 'center', max: W - 20 });
      },
    };
  });
  const COL = { p1: ['#ff7b70', '#e2323b'], p2: ['#5fb4fb', '#1f78dc'] }, pts = v => v.toFixed(1).replace('.', ',').replace(',0', '');
  Screens.push({ no: 6, id: 'tableau', label: 'Résultat', note: 'Après chaque partie : qui gagne, et où ça te place parmi tout le monde. Seul ton meilleur essai compte. Les résultats affichés sont inventés.', draw });
})();
