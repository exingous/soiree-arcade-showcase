/* Sentier sans fin vu de derrière : la personne reste sur place, le monde défile. Un couloir par personne, écran partagé en duo.
   Sentier(w, C, { h, sol, bande, larg, dist }) -> { X, pos(i, s, x, y), maj(D, L), semis(proto, n) }. s = mètres devant la personne. */
(function () {
  const { S, C: K, clamp, lerp, smooth, rnd, fbm } = W3, PI = Math.PI, mod = (v, n) => ((v % n) + n) % n;
  /** copies instanciées d'un modèle : put(i, [x,y,z], ry, échelle, rx) puis fin() */
  function semis(w, proto, n) {
    const L = [], M = new THREE.Matrix4(), T = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(); (proto.root || proto).updateMatrixWorld(true);
    (proto.root || proto).traverse(o => { if (!o.isMesh || o.isInstancedMesh) return; const I = new THREE.InstancedMesh(o.geometry, o.material, n); I.castShadow = o.castShadow; I.receiveShadow = o.receiveShadow; I.frustumCulled = false; I.renderOrder = o.renderOrder; w.scene.add(I); L.push([I, o.matrixWorld.clone()]); });
    let k = 0; return { debut() { k = 0; }, put(P, ry = 0, sc = 1, rx = 0, rz = 0) { if (k >= n) return; M.compose(p.set(...P), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), s.setScalar(sc)); for (const [I, m] of L) I.setMatrixAt(k, T.multiplyMatrices(M, m)); k++; }, fin() { for (const [I] of L) { I.count = k; I.instanceMatrix.needsUpdate = true; } } };
  }
  function Sentier(w, C, o = {}) {
    const n = C.n, X = [0, 38].slice(0, n), larg = o.larg || 6.4, DS = 1.6, R0 = -6, R1 = Math.ceil((o.dist || 104) / DS), rows = R1 - R0 + 1, vx = o.virage ?? 1, vy = o.cote ?? 1;
    const cx = d => vx * (6 * S(d / 49) + 3.4 * S(d / 27 + 1)), cx1 = d => vx * (6 / 49 * K(d / 49) + 3.4 / 27 * K(d / 27 + 1)), cy = d => vy * (1.2 * S(d / 33) + .7 * S(d / 19 + 2)), cy1 = d => vy * (1.2 / 33 * K(d / 33) + .7 / 19 * K(d / 19 + 2));
    const D = [0, 0], bx = (i, s) => cx(D[i] + s) - cx(D[i]) - cx1(D[i]) * s, by = (i, s) => cy(D[i] + s) - cy(D[i]) - cy1(D[i]) * s, large = d => larg / 2 + (o.elargi ? o.elargi(d) : 0);
    const haut = (x, d) => { const a = Math.abs(x) - large(d), u = Math.max(0, a); return smooth(0, .9, a) * (o.talus ?? .34) + smooth(1, 16, u) * (2.6 + 2 * fbm(x * .11 + 3, d * .07, 1, 2)) + (fbm(x * .5, d * .5, 7, 2) - .5) * .5 * smooth(.2, 2, u); };
    /** nappe : colonnes cs(d) -> x, rangées fixes dans le monde, recalculées seulement quand elles entrent */
    function nappe(i, cols, xOf, yOf, uv, cOf, m, cast) {
      const nc = cols.length, P = new Float32Array(nc * rows * 3), U = new Float32Array(nc * rows * 2), Q = new Float32Array(nc * rows * 3), I = [], g = new THREE.BufferGeometry(), cache = new Map(); for (let r = 0; r < rows - 1; r++) for (let c = 0; c < nc - 1; c++) { const a = r * nc + c, b = a + nc; I.push(a, a + 1, b, b, a + 1, b + 1); }
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(Q, 3)); g.setIndex(I); const q = W3.mesh(g, m, { cast: !!cast }); q.frustumCulled = false; w.scene.add(q); let der = 1e9;
      return () => { const b0 = Math.floor(D[i] / DS); for (let r = 0; r < rows; r++) { const k = b0 + R0 + r, d = k * DS, s = d - D[i], ox = X[i] + bx(i, s), oy = by(i, s); let L = cache.get(k); if (!L) { L = cols.map(c => { const x = xOf(c, d), y = yOf(x, d, c); return [x, y, ...uv(x, d, c), ...cOf(x, d, c)]; }); cache.set(k, L); if (cache.size > rows * 3) for (const z of cache.keys()) if (z < k - rows * 2 || z > k + rows * 2) cache.delete(z); } for (let c = 0; c < nc; c++) { const a = (r * nc + c), e = L[c]; P[a * 3] = ox + e[0]; P[a * 3 + 1] = oy + e[1]; P[a * 3 + 2] = -s; if (b0 !== der) { U[a * 2] = e[2]; U[a * 2 + 1] = e[3]; Q[a * 3] = e[4]; Q[a * 3 + 1] = e[5]; Q[a * 3 + 2] = e[6]; } } } if (b0 !== der) { g.attributes.uv.needsUpdate = g.attributes.color.needsUpdate = true; der = b0; } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); };
    }
    const cols = [-24, -19, -15, -12, -9.5, -7.6, -6.2, -5.2, -4.4, -3.9, -3.5, -3.1, -2, 0, 2, 3.1, 3.5, 3.9, 4.4, 5.2, 6.2, 7.6, 9.5, 12, 15, 19, 24], ban = [-1.12, -1, -.86, -.6, -.3, 0, .3, .6, .86, 1, 1.12], F = [];
    X.forEach((_, i) => { F.push(nappe(i, cols, (c, d) => c + Math.sign(c) * (large(d) - larg / 2) * (Math.abs(c) > 2.5 ? 1 : 0), haut, (x, d) => [x / (o.maille || 5), d / (o.maille || 5)], o.teinte || (() => [1, 1, 1]), o.sol)); if (o.bande) F.push(nappe(i, ban, (c, d) => c * (large(d) + .12), (x, d, c) => .025 + (Math.abs(c) > 1 ? -.03 : 0) + haut(x, d) * .9, (x, d, c) => [(c / 1.12 + 1) / 2, d / (o.pas || 6)], o.teinteB || (() => [1, 1, 1]), o.bande)); });
    const pos = (i, s, x = 0, y = 0, sol = 1) => [X[i] + bx(i, s) + x, by(i, s) + (sol ? haut(x, D[i] + s) : 0) + y, -s];
    /** arbres des deux bords : protos = modèles, N par personne */
    function foret(protos, N, f = {}) { const esp = f.esp || 1.5, Lp = N * esp, A = protos.map(p => semis(w, p, Math.ceil(N * n / protos.length) + n)); return () => { A.forEach(a => a.debut()); for (let i = 0; i < n; i++) for (let k = 0; k < N; k++) { const s = mod(k * esp + rnd(k, 1) * esp - D[i], Lp) - 8, cote = k % 2 ? 1 : -1, x = cote * ((f.pres || 5.6) + Math.pow(rnd(k, 2), 1.4) * (f.prof || 13)), a = A[k % A.length]; a.put(pos(i, s, x, f.y ?? -.15), rnd(k, 4) * 6, (f.s || 1) * (.75 + rnd(k, 3) * .55) * smooth(Lp - 8, Lp - 20, s + 8)); } A.forEach(a => a.fin()); }; }
    const cams = X.map(() => new THREE.PerspectiveCamera(o.fov || 46, 8 / 9, .1, 1500)); if (n > 1) w.split(cams[0], cams[1]); w.shadowBox([X[n - 1] / 2, 0, -9], n > 1 ? 32 : 17);
    return { X, D, F, pos, haut, foret, semis: (p, q) => semis(w, p, q), cx1: i => cx1(D[i]), cam(i, p, to) { const a = pos(i, 0), c = n > 1 ? cams[i] : w.cam; if (n > 1) { c.position.set(X[i] + p[0], a[1] + p[1], p[2]); c.lookAt(X[i] + to[0], a[1] + to[1], to[2]); } else w.look([p[0], a[1] + p[1], p[2]], [to[0], a[1] + to[1], to[2]], o.fovSolo || 38); }, maj() { for (const f of F) f(); }, ecran: (i, v) => n > 1 ? w.project(v, cams[i], { x: i * .5, y: 0, w: .5, h: 1 }) : w.project(v) };
  }
  window.Sentier = Sentier; window.Sentier.semis = semis;
})();
