/* Micro ouvert : petit théâtre d'humour en vraie 3D. Même mécanique et même minutage que src/games/03-basile.js */
(function () {
  const S = Math.sin, C = Math.cos, F = Math.floor, PI = Math.PI;
  const { clamp, lerp, smooth, rnd, noise, once, keep, tex, mat, mesh, group, tube, lathe, organic, Pose, box, cyl, ball, rod } = W3;
  const V = (...a) => new THREE.Vector3(...a);

  /* ================= outils de géométrie ================= */
  const merge = gs => { const P = [], N = [], K = [], I = [], hasC = gs.every(g => g.attributes.color); let o = 0; for (const g of gs) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); if (hasC) K.push(...g.attributes.color.array); const n = g.attributes.position.count; if (g.index) for (const i of g.index.array) I.push(i + o); else for (let i = 0; i < n; i++) I.push(i + o); o += n; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); if (hasC) g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); return g; };
  const M = (k, f) => once('art:' + k, () => keep(f()));

  /* ================= matières ================= */
  const chrome = () => M('chrome', () => mat('#e3e8ef', { rough: .16, metal: 1, env: 2.2 }));
  const gold = () => M('gold', () => mat('#f0b440', { rough: .28, metal: .75, env: 2 }));
  const black = () => M('black', () => mat('#23262f', { rough: .38, coat: .5 }));
  const velvet = () => M('velvet', () => W3.windy(new THREE.MeshPhysicalMaterial({ color: '#d8142a', vertexColors: true, roughness: .72, sheen: 1, sheenColor: new THREE.Color('#ff6a5c'), sheenRoughness: .38, side: THREE.DoubleSide, envMapIntensity: .7 }), .012, { h: '(4.4 - position.y) * .5' }));
  const plankTex = () => M('planks', () => tex(1024, 1024, (x, W) => {
    const n = 8, w = W / n; for (let i = 0; i < n; i++) { const off = rnd(i, 3) * W; for (let j = 0; j < 2; j++) { const l = .88 + rnd(i * 2 + j, 5) * .24, y = (off + j * W / 2) % W; x.fillStyle = `rgb(${F(214 * l)},${F(138 * l)},${F(68 * l)})`; for (const d of [0, -W]) x.fillRect(i * w, y + d, w, W / 2); }
      x.save(); x.beginPath(); x.rect(i * w, 0, w, W); x.clip(); for (let k = 0; k < 26; k++) { x.strokeStyle = k % 3 ? 'rgba(122,62,20,.22)' : 'rgba(255,205,130,.2)'; x.lineWidth = 1 + rnd(k + i * 40, 7) * 3; const X = (i + rnd(k + i * 40, 8)) * w, a = 5 + rnd(k, 9) * 9; x.beginPath(); x.moveTo(X, 0); x.bezierCurveTo(X + a, W * .3, X - a, W * .66, X, W); x.stroke(); } x.restore();
      x.fillStyle = 'rgba(80,36,10,.75)'; x.fillRect(i * w, 0, 3.4, W); x.fillStyle = 'rgba(255,220,160,.35)'; x.fillRect(i * w + 3.4, 0, 2, W); x.fillStyle = 'rgba(80,36,10,.7)'; for (let j = 0; j < 2; j++) x.fillRect(i * w, (off + j * W / 2) % W, w, 3.4); }
  }, { repeat: [1, 1] }));

  /* ================= plancher verni avec vrais reflets ================= */
  const vLen = 4.6;
  function floor(w, hide) {
    const W = 9.4, z0 = -2.6, z1 = 1.95, r = W3.water(w.M, { reflect: true, w: W, d: z1 - z0, z: (z0 + z1) / 2, y: 0 }), u = r.material.uniforms, T = u.tDiffuse, X = u.textureMatrix; r.material.dispose(); r.tick = null;
    const m = new THREE.MeshStandardMaterial({ map: plankTex(), roughness: .62, envMapIntensity: .55 });
    m.onBeforeCompile = s => { s.uniforms.tR = T; s.uniforms.mR = X; s.vertexShader = 'uniform mat4 mR; varying vec4 vR; varying vec3 vWp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vR = mR * vec4(position, 1.); vWp = (modelMatrix * vec4(position, 1.)).xyz;');
      s.fragmentShader = 'uniform sampler2D tR; varying vec4 vR; varying vec3 vWp;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec4 wc = texture2D(map, vWp.xz / 1.25); diffuseColor *= wc;').replace('#include <opaque_fragment>', `vec3 vd = normalize(cameraPosition - vWp); float fr = .17 + .83 * pow(1. - max(vd.y, 0.), 3.2); vec2 ru = vR.xy / vR.w; vec3 rc = vec3(0.); float wt = 0.; for (int i = 0; i < 11; i++) { float f = float(i), k = (f + .5) / 11., a = f * 2.4; vec2 o = vec2(cos(a) * .0042, sin(a) * .0105) * sqrt(k) * .95; rc += min(texture2D(tR, ru + o).rgb, vec3(3.)); wt += 1.; } rc /= wt; float gl = .72 + .5 * dot(wc.rgb, vec3(.33)); outgoingLight = outgoingLight * (1. - fr * .35) + rc * fr * gl * .95;\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'solCabaret'; r.material = m; r.castShadow = false; r.receiveShadow = true;
    const ob = r.onBeforeRender; r.onBeforeRender = function (...a) { const v = hide.map(h => h.visible); hide.forEach(h => { h.visible = false; }); ob.apply(this, a); hide.forEach((h, i) => { h.visible = v[i]; }); }; w.scene.add(r); return r;
  }

  /* ================= mur de briques en relief ================= */
  function brickWall(w, W = 7.6, H = 4.4, z = -2.6) {
    const bw = .4, bh = .15, nx = Math.ceil(W / bw) + 1, ny = Math.ceil(H / bh), I = new THREE.InstancedMesh(M('brickG', () => { const g = box(bw - .022, bh - .022, .2, black(), { r: .022, seg: 3 }).geometry.clone(), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) + (noise(P.getX(i) * 18 + 4, P.getY(i) * 22 + 9) - .5) * .012); return g; }), M('brickM', () => mat('#fff', { rough: .8, map: tex(256, 128, (x, a, b) => { x.fillStyle = '#e9e9e9'; x.fillRect(0, 0, a, b); for (let i = 0; i < 900; i++) { x.globalAlpha = .28; x.fillStyle = i % 2 ? '#a89a94' : '#ffffff'; x.beginPath(); x.ellipse(rnd(i, 1) * a, rnd(i, 2) * b, 1 + rnd(i, 3) * 7, 1 + rnd(i, 4) * 3, 0, 0, 7); x.fill(); } }) })), nx * ny), m4 = new THREE.Matrix4(), c = new THREE.Color(), P = ['#b87558', '#c58466', '#a5644a', '#cf9474', '#ad6c52', '#945741'];
    let k = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) { m4.makeRotationFromEuler(new THREE.Euler((rnd(k, 5) - .5) * .05, (rnd(k, 6) - .5) * .05, (rnd(k, 7) - .5) * .02)); m4.setPosition(-W / 2 + (i + (j % 2) * .5) * bw, (j + .5) * bh, z + rnd(k, 8) * .035); I.setMatrixAt(k, m4); I.setColorAt(k, c.set(P[F(rnd(k, 9) * P.length)]).multiplyScalar(.9 + rnd(k, 10) * .2)); }
    I.castShadow = I.receiveShadow = true; I.frustumCulled = false; w.scene.add(I); const mo = mesh(M('mortar', () => new THREE.PlaneGeometry(9, 5)), M('mortarM', () => mat('#6f5a66', { rough: .95 })), { p: [0, 2.2, z + .072], cast: false }); w.scene.add(mo);
    // plinthe en bois
    const wd = M('plinthe', () => mat('#7c3d1d', { rough: .35, coat: .5 })); w.add(box(9, .24, .07, wd, { r: .02 }), [0, .12, z + .16]); w.add(box(9, .045, .1, wd, { r: .02 }), [0, .25, z + .17]); return I;
  }

  /* ================= rideaux : grands plis en oméga ================= */
  function drape(W, H, n, amp, o = {}) { const nx = n * 22, ny = o.ny || 22, y0 = o.y0 ?? 0, y1 = o.y1 ?? H, P = [], K = [], I = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, y = lerp(y0, y1, j / ny), v = 1 - y / H, a = u * n * PI * 2 + S(u * 9 + 1) * .5, A = amp * (.72 + .5 * v) * (1 + .3 * S(u * 13.7)), sp = 1 + .05 * v; P.push(u * W * sp + S(a * 2) * W / n * .11 + S(v * 3 + u * 20) * .006, y, C(a) * A + S(v * 2.6 + u * 7) * .02 + (o.dz || 0)); const ao = .3 + .7 * smooth(-1, .75, C(a)); K.push(ao, ao * .92, ao); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.push(a, a + 1, a + nx + 1, a + nx + 1, a + 1, a + nx + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
  const CW = 1.62, CX = 3.86;
  function curtains(w) {
    const g = M('drape', () => drape(CW, 4.4, 6, .125)), tr = M('drapeT', () => drape(CW, 4.4, 6, .125, { y0: .1, y1: .2, ny: 2, dz: .008 })), tr2 = M('drapeT2', () => drape(CW, 4.4, 6, .125, { y0: .235, y1: .262, ny: 1, dz: .008 })), go = M('goldCloth', () => { const m = mat('#f3b73e', { rough: .42, metal: .35, side2: 1, env: 1.4, vc: 1 }); return W3.windy(m, .012, { h: '(4.4 - position.y) * .5' }); });
    const sides = [-1, 1].map(s => { const q = group(mesh(g, velvet()), mesh(tr, go, { cast: false }), mesh(tr2, go, { cast: false })); q.position.set(s * CX, .015, .78); q.userData.s = s; w.scene.add(q); return q; });
    // cantonnière en festons
    const sw = M('swag', () => { const nx = 90, ny = 26, W = 1.36, P = [], I = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, sg = S(u * PI), y = -v * (.2 + .5 * Math.pow(sg, .8)), f = S(v * PI * 6.5) * .035 * (.35 + sg); P.push((u - .5) * W * (1 - .06 * v), y, .1 * sg * S(v * PI * .8) + f + v * .02); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.push(a, a + nx + 1, a + 1, a + nx + 1, a + nx + 2, a + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); return q; });
    const fr = M('swagF', () => { const L = []; for (let i = 0; i <= 44; i++) { const u = i / 44, sg = S(u * PI); const q = new THREE.CapsuleGeometry(.013, .055, 3, 8); q.translate((u - .5) * 1.36 * .94, -(.2 + .5 * Math.pow(sg, .8)) - .03, .1 * sg * .59 + .035); L.push(q); } return merge(L); }), sv = M('velvet2', () => { const m = velvet().clone(); m.onBeforeCompile = () => {}; m.customProgramCacheKey = () => 'v2'; m.vertexColors = false; m.color.set('#d5162a'); return m; });
    const val = group(); for (let i = -3; i <= 3; i++) { val.add(mesh(sw, sv, { p: [i * 1.24, 3.62, .98] }), mesh(fr, gold(), { p: [i * 1.24, 3.62, .98], cast: false })); } w.scene.add(val);
    return { set(open) { for (const q of sides) { const s = q.userData.s, k = lerp(3.98 / CW, 1, open); q.scale.set(-s * k, 1, lerp(.75, 1, open)); } }, sides };
  }

  /* ================= avant-scène, rampe de lumières ================= */
  function apron(w) {
    const wd = M('apronW', () => mat('#8a4320', { rough: .3, coat: .7 })), dk = M('apronD', () => mat('#5b1f2a', { rough: .55 }));
    w.add(box(9.4, .11, .2, wd, { r: .05 }), [0, -.04, 1.98]); w.add(box(9.4, 1, .1, dk, { r: .02 }), [0, -.55, 1.93]); w.add(box(9.4, .05, .06, gold(), { r: .02 }), [0, -.15, 2.0]);
    for (let i = -4; i <= 4; i++) w.add(box(.8, .5, .05, M('apronP', () => mat('#7a2b38', { rough: .5 })), { r: .02 }), [i * .98, -.48, 1.985]);
    // coquilles dorées et ampoules
    const sh = M('shell', () => { const q = new THREE.SphereGeometry(.105, 28, 14, 0, PI, 0, PI * .62), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getY(i), P.getX(i)), r = 1 + .05 * Math.abs(S(a * 6)); P.setXYZ(i, P.getX(i) * r, P.getY(i) * r, P.getZ(i) * .8); } q.computeVertexNormals(); return q; }), shM = M('shellM', () => mat('#eab045', { rough: .3, metal: .7, side2: 1, env: 1.8 })), bu = M('bulbM', () => mat('#fff3cf', { emi: '#ffdf9a', emiK: 1.9, rough: .4 })), X = [-2.6, -2.05, -1.5, -.95, -.4, .15, .7, 1.25, 1.8, 2.35].map(x => x + .125);
    for (const x of X) { w.add(mesh(sh, shM, { cast: false }), [x, .02, 1.88]); w.add(ball(.042, bu), [x, .06, 1.84]); w.add(cyl(.06, .075, .03, gold()), [x, .015, 1.86]); }
    w.add(W3.particles(X.length, (i, t) => ({ p: [X[i], .1, 1.78], s: .62, o: .24 + .03 * S(t * 3 + i), c: '#ffd98a' }), { kind: 'soft', add: 1 }));
  }

  /* ================= faisceau ================= */
  function beam(w, from, r0, r1, col, o) {
    const g = new THREE.CylinderGeometry(r0, r1, 1, 72, 1, true); g.translate(0, -.5, 0); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(col) }, o: { value: o } }, vertexShader: 'varying vec3 n, v; varying float h; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); v = -p.xyz; n = normalMatrix * normal; h = uv.y; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 c; uniform float o; varying vec3 n, v; varying float h; void main(){ float e = abs(dot(normalize(n), normalize(v))); gl_FragColor = vec4(c, pow(e, 2.1) * o * (.35 + .65 * h) * smoothstep(0., .1, h)); }' });
    const q = new THREE.Mesh(g, m), A = V(...from), up = V(0, 1, 0), d = V(); q.position.copy(A); q.renderOrder = 6; w.scene.add(q); return { q, m, aim(x, y, z) { d.set(A.x - x, A.y - y, A.z - z); const L = d.length(); q.quaternion.setFromUnitVectors(up, d.normalize()); q.scale.set(1, L, 1); } };
  }

  /* ================= néons ================= */
  function neon(w, strokes, x, y, s, col, core) {
    const g = group(), m = M('neon' + col, () => mat(core, { emi: col, emiK: 2.3, rough: .3 })); const bk = M('neonB', () => mat('#2a2d38', { rough: .5, metal: .3 }));
    for (const k of strokes) { const P = k.map(p => [p[0] * s, p[1] * s, 0]); g.add(mesh(tube(P, .017, { seg: Math.max(24, P.length * 10), rad: 10 }), m, { cast: false })); for (const e of [P[0], P[P.length - 1]]) g.add(mesh(M('neonC', () => { const q = new THREE.CylinderGeometry(.021, .021, .1, 12); q.rotateX(PI / 2); return q; }), bk, { p: [e[0], e[1], -.05], cast: false })); }
    w.add(g, [x, y, -2.34]); w.add(W3.particles(1, (i, t) => ({ p: [x, y, -2.3], s: 2.1 * s, o: .3 + .03 * S(t * 9) * S(t * 2.3), c: col }), { kind: 'soft', add: 1, order: 2 })); return g;
  }
  const arc = (cx, cy, r, a0, a1, n = 14, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [cx + C(a) * r, cy + S(a) * ry]; });
  const NMIC = [[...arc(0, .28, .17, 0, PI, 12), [-.17, .02], ...arc(0, .02, .17, PI, PI * 2, 12), [.17, .28]], [[-.17, .17], [0, .17], [.17, .17]], [[-.29, .1], [-.29, .0], ...arc(0, -.01, .29, PI, PI * 2, 14), [.29, .1]], [[0, -.3], [0, -.4], [0, -.5]], [[-.17, -.5], [0, -.5], [.17, -.5]]];
  const HA = (x, y, k) => { const f = a => a.map(p => [x + p[0] * k, y + p[1] * k]); return [f([[0, 0], [0, .5], [0, 1]]), f([[.5, 0], [.5, .5], [.5, 1]]), f([[0, .5], [.25, .5], [.5, .5]]), f([[.75, 0], [.88, .5], [1.02, 1], [1.16, .5], [1.3, 0]]), f([[.84, .35], [1.02, .35], [1.2, .35]])]; };
  const NHA = [...HA(-.5, .05, .42), ...HA(-.24, -.5, .42), [[.42, -.3], [.44, -.18], [.47, .0]], [[.4, -.49], [.4, -.48], [.4, -.47]]];

  /* ================= micro et pied ================= */
  function micro() {
    const g = group(), gr = M('grille', () => { const m = mat('#d5dae2', { rough: .34, metal: .9, env: 2, map: tex(256, 256, (x, W) => { x.fillStyle = '#4b515c'; x.fillRect(0, 0, W, W); x.lineWidth = 5; for (let i = -32; i < 64; i++) { x.strokeStyle = '#ffffff'; x.beginPath(); x.moveTo(i * 12, 0); x.lineTo(i * 12 + W, W); x.stroke(); x.beginPath(); x.moveTo(i * 12, 0); x.lineTo(i * 12 - W, W); x.stroke(); } }, { repeat: [2, 1] }) }); m.bumpMap = m.map; m.bumpScale = 1.2; return m; });
    g.add(mesh(M('micG', () => new THREE.SphereGeometry(.066, 36, 26)), gr, { p: [0, .135, 0], s: [1, 1.05, 1] }), mesh(M('micB', () => { const q = new THREE.TorusGeometry(.0655, .0085, 10, 40); q.rotateX(PI / 2); return q; }), chrome(), { p: [0, .13, 0] }));
    g.add(mesh(M('micH', () => lathe([[0, -.16], [.024, -.158], [.028, -.13], [.031, -.02], [.038, .05], [.052, .082], [.05, .09], [0, .092]], 32)), black()), mesh(M('micS', () => lathe([[.0275, -.125], [.031, -.12], [.031, -.105], [.0285, -.1]], 32)), chrome()), box(.012, .034, .012, chrome(), { r: .004, p: [0, .0, .034] })); return g;
  }
  /** pied : base lestée, tube chromé, bague, pince. Le bout de la pince est à la hauteur h */
  function stand(h = .84) { const g = group(); g.add(mesh(M('stB', () => lathe([[0, 0], [.17, 0], [.18, .012], [.172, .03], [.1, .045], [.035, .06], [.026, .085], [0, .09]], 48)), black()), mesh(M('stR', () => { const q = new THREE.TorusGeometry(.172, .009, 10, 60); q.rotateX(PI / 2); return q; }), chrome(), { p: [0, .02, 0] }), cyl(.016, .016, h * .6, chrome(), { p: [0, h * .3 + .06, 0] }), mesh(M('stK', () => lathe([[0, -.045], [.022, -.043], [.027, -.03], [.027, .03], [.022, .043], [0, .045]], 28)), black(), { p: [0, h * .6 + .06, 0] }), cyl(.0105, .0105, h * .4, chrome(), { p: [0, h * .8, 0] })); return g; }
  const cable = pts => mesh(tube(pts, .011, { seg: 90, rad: 8 }), M('cable', () => mat('#2b2e38', { rough: .5 })));

  /* ================= tabouret et verre d'eau ================= */
  function stool() {
    const g = group(), wd = M('stoolW', () => mat('#a65a28', { rough: .3, coat: .7 })), le = M('stoolL', () => mat('#d6253a', { rough: .5 }));
    for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, q = mesh(M('leg', () => { const c = new THREE.CapsuleGeometry(.021, .6, 6, 16); return c; }), wd, { p: [C(a) * .148, .315, S(a) * .148] }); q.rotation.set(-S(a) * -.1, 0, C(a) * .1); q.rotation.order = 'YXZ'; q.rotation.set(S(a) * -.11, 0, C(a) * .11); g.add(q); }
    g.add(mesh(M('ring', () => { const q = new THREE.TorusGeometry(.158, .012, 10, 48); q.rotateX(PI / 2); return q; }), chrome(), { p: [0, .24, 0] }), mesh(M('seatW', () => lathe([[0, .6], [.17, .6], [.19, .612], [.19, .635], [.17, .645], [0, .645]], 48)), wd), mesh(M('seatL', () => lathe([[0, .64], [.18, .64], [.2, .66], [.196, .69], [.16, .712], [0, .72]], 48)), le));
    const st = new THREE.InstancedMesh(M('stud', () => new THREE.SphereGeometry(.0085, 10, 8)), gold(), 26), m = new THREE.Matrix4(); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; m.makeTranslation(C(a) * .197, .652, S(a) * .197); st.setMatrixAt(i, m); } g.add(st);
    const gl = group(mesh(M('glass', () => lathe([[0, .0], [.046, .0], [.05, .008], [.058, .17], [.0565, .172], [.053, .168], [.046, .018], [0, .014]], 40, { sharp: 1 })), M('glassM', () => { const q = mat('#cfeeff', { rough: .04, env: 1.2, opacity: .26, side2: 1 }); return q; }), { cast: false }), mesh(M('eau', () => lathe([[0, .016], [.0455, .018], [.0525, .118], [0, .118]], 36, { sharp: 1 })), M('eauM', () => mat('#2fa8ea', { rough: .08, env: .8, opacity: .7 })), { cast: false }), mesh(M('rim', () => { const q = new THREE.TorusGeometry(.0572, .0022, 8, 40); q.rotateX(PI / 2); return q; }), M('rimM', () => mat('#ffffff', { rough: .1, env: 2 })), { p: [0, .171, 0], cast: false }), mesh(M('rim2', () => { const q = new THREE.TorusGeometry(.0515, .0016, 8, 40); q.rotateX(PI / 2); return q; }), M('rimM2', () => mat('#d5f3ff', { rough: .1, env: 2 })), { p: [0, .118, 0], cast: false }));
    gl.position.set(.03, .716, .03); g.add(gl); g.userData.glass = gl; return g;
  }

  /* ================= roses ================= */
  function roseGeo() { return M('rose', () => { const L = [], pet = (r, h, open, a, w, c0, c1) => { const nu = 9, nv = 7, P = [], K = [], I = [], A = new THREE.Color(c0), B = new THREE.Color(c1), c = new THREE.Color(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = (i / nu - .5) * 2, v = j / nv, wd = w * Math.pow(S(PI * lerp(.16, .74, v)), .7), R = r * (.35 + .65 * S(v * PI * .5)) + open * v * v, an = a + u * wd, y = h * v * (1 - .16 * u * u) - open * .5 * smooth(.7, 1, v) - .006 * smooth(.8, 1, v); P.push(S(an) * R, y, C(an) * R); c.copy(A).lerp(B, v); K.push(c.r, c.g, c.b); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i; I.push(q, q + 1, q + nu + 1, q + nu + 1, q + 1, q + nu + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
    [[3, .016, .07, 0, 1.3], [4, .03, .074, .006, 1.05], [5, .043, .07, .018, .85], [6, .054, .06, .032, .72]].forEach(([n, r, h, o, w], k) => { for (let i = 0; i < n; i++) L.push(pet(r, h, o, i / n * PI * 2 + k * .7, w, '#8e0a22', k > 1 ? '#f0344f' : '#d3173a')); }); return merge(L); }); }
  const stemGeo = () => M('roseS', () => { const L = [tube([[0, 0, 0], [.008, -.12, 0], [-.006, -.24, .006], [0, -.34, 0]], .0062, { seg: 24, rad: 8 }), lathe([[0, -.012], [.018, -.008], [.024, .008], [.012, .014], [0, .014]], 16)]; for (const [y, a] of [[-.12, 0], [-.2, 2.6]]) { const q = new THREE.SphereGeometry(.036, 16, 12); q.scale(1.35, .12, .62); q.translate(.052, 0, 0); q.rotateZ(.5); q.rotateY(a); q.translate(0, y, 0); L.push(q); } return merge(L); });
  function rose() { const g = group(mesh(roseGeo(), M('roseM', () => mat('#fff', { vc: 1, rough: .5, side2: 1 }))), mesh(stemGeo(), M('roseG', () => mat('#3f9a3a', { rough: .5 })))); g.scale.setScalar(1.25); return g; }

  /* ================= tomates, éclaboussures ================= */
  const red = () => M('tomM', () => mat('#fff', { vc: 1, rough: .22, coat: .8, env: .9 }));
  const tomGeo = () => M('tomG', () => { const q = new THREE.SphereGeometry(1, 48, 34), P = q.attributes.position, K = [], a = new THREE.Color('#f0301c'), b = new THREE.Color('#ff7a35'), c = new THREE.Color(); for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const an = Math.atan2(z, x), rr = Math.hypot(x, z), l = 1 + .055 * Math.cos(an * 5) * rr; const dip = .3 * Math.exp(-rr * rr * 9) * (y > 0 ? 1 : .35); y = y * .82 - Math.sign(y) * dip; P.setXYZ(i, x * l, y, z * l); c.copy(a).lerp(b, .55 * smooth(.45, 0, rr) * (y > 0 ? 1 : 0)); K.push(c.r, c.g, c.b); } q.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); q.computeVertexNormals(); return q; });
  const calyx = () => M('calyx', () => { const L = [tube([[0, .5, 0], [.03, .68, 0], [.1, .84, .02]], [.075, .06, .075], { seg: 12, rad: 10 })]; for (let i = 0; i < 6; i++) { const q = tube([[0, .56, 0], [.24, .66, 0], [.5, .67, 0], [.68, .56, 0]], [.05, .1, .07, .004], { seg: 16, rad: 8, flat: .3 }); q.rotateY(i * PI / 3 + .2); L.push(q); } return merge(L); });
  function tomato(r = .1) { const g = group(mesh(tomGeo(), red()), mesh(calyx(), M('calM', () => mat('#3f9e34', { rough: .5 })))); g.scale.setScalar(r); return g; }
  /** tache lisse dans le plan XY (épaisseur vers +Z). bend = rayon du corps autour duquel elle s'enroule */
  const splatGeo = (v, bend = 0) => M('spl' + v + bend, () => {
    const n = 9, LB = Array.from({ length: n }, (_, i) => ({ a: i / n * PI * 2 + (rnd(i, v) - .5) * .36, d: .72 + rnd(i, v + 4) * .42, r: .1 + rnd(i, v + 8) * .075 })), L = [], A = new THREE.Color('#ea2c1a'), B = new THREE.Color('#c1140e'), G = new THREE.Color('#ff6238'), c = new THREE.Color();
    const rad = a => { let r = .52; for (const l of LB) { const d = Math.abs(Math.atan2(S(a - l.a), C(a - l.a))); r += (l.d - .52) * Math.exp(-Math.pow(d / (l.r / l.d * 1.05 + .035), 2)); } return r; }, NA = 200, NR = 26, P = [], K = [], I = [];
    for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) { const a = i / NA * PI * 2, q = Math.sin(j / NR * PI / 2), R = rad(a), r = R * q, x = C(a) * r, y = S(a) * r, pulp = Math.pow(noise(x * 7 + v * 9 + 5, y * 7 + 5, 3), 2), h = Math.sqrt(Math.max(0, 1 - q * q)) * (.1 + .13 * pulp * smooth(.62, .1, r)) + .035 * smooth(.6, .9, q) * Math.sqrt(Math.max(0, 1 - q * q)); P.push(x, y, h); c.copy(B).lerp(A, smooth(1, .72, q)).lerp(G, .8 * smooth(.3, .55, pulp) * smooth(.6, .3, r)); K.push(c.r, c.g, c.b); }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); L.push(g);
    const dot = (x, y, z, r, sx, sy, sz, col, rot = 0) => { const q = new THREE.SphereGeometry(r, 16, 12), k = []; q.scale(sx, sy, sz); q.rotateZ(rot); q.translate(x, y, z); c.set(col); for (let i = 0; i < q.attributes.position.count; i++) k.push(c.r, c.g, c.b); q.setAttribute('color', new THREE.Float32BufferAttribute(k, 3)); L.push(q); };
    for (const l of LB) dot(C(l.a) * (l.d - l.r * .55), S(l.a) * (l.d - l.r * .55), .012, l.r, 1.1, .95, .5, '#d6200f', l.a); LB.forEach((l, i) => { if (i % 3 !== 1) dot(C(l.a + .1) * (l.d + .2 + rnd(i, 3) * .14), S(l.a + .1) * (l.d + .2 + rnd(i, 3) * .14), 0, .03 + rnd(i, v + 2) * .03, 1.35, .9, .55, '#d6200f', l.a); });
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + v, d = .13 + rnd(i, v + 13) * .3; dot(C(a) * d, S(a) * d, .15, .026, .75, 1.35, .7, '#ffe39a', a); }
    const m = merge(L); if (bend) { const p = m.attributes.position, N = m.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = x / bend, nx = N.getX(i), nz = N.getZ(i); p.setX(i, S(a) * (bend + z)); p.setZ(i, C(a) * (bend + z) - bend); N.setX(i, nx * C(a) + nz * S(a)); N.setZ(i, nz * C(a) - nx * S(a)); } } return m; });
  const dripG = () => M('drip', () => { const q = lathe([[0, -1], [.5, -.98], [.62, -.93], [.6, -.86], [.46, -.7], [.42, -.3], [.6, 0], [0, .02]], 20); return q; }), dripM = () => M('dripM', () => mat('#d81c12', { rough: .22, coat: 1 }));
  /** tache + coulures. grow(âge) : 0 = impact ; les coulures s'allongent avec le temps */
  function splat(r, v, bend = 0, flat = 0) { const g = group(), s = mesh(splatGeo(v, bend ? bend / r : 0), red(), { cast: false }), dr = []; g.add(s); s.scale.setScalar(r); if (!flat) for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .3 + (rnd(i, v + 20) - .5) * .15, d = mesh(dripG(), dripM(), { cast: false }), a = bend ? x * r / bend : 0; d.position.set(bend ? S(a) * bend : x * r, -r * (.35 + rnd(i, v + 21) * .3), bend ? C(a) * bend - bend : 0); g.add(d); d.userData.l = (.55 + rnd(i, v + 22) * 1.15) * r * 1.5; d.userData.w = r * (.085 + rnd(i, v + 23) * .05); dr.push(d); }
    g.userData.grow = a => { const k = a < .16 ? smooth(-.05, .13, a) * (1 + .18 * S(clamp(a / .16) * PI)) : 1; s.scale.set(r * k, r * k, r * Math.min(1, k)); for (const d of dr) { const l = d.userData.l * (1 - Math.exp(-Math.max(0, a - .15) * .75)); d.visible = l > .004; d.scale.set(d.userData.w, Math.max(.001, l + r * .25), d.userData.w * .55); } }; return g; }
  /** gouttes projetées : list = [{p, n, t0}] ; tq(t) -> temps de boucle */
  function drops(w, list, tq, per = 16) { const I = new THREE.InstancedMesh(M('dropG', () => { const q = new THREE.SphereGeometry(1, 14, 10); return q; }), dripM(), list.length * per), m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V(), s = V(), up = V(0, 1, 0), d = V(); I.frustumCulled = false; I.castShadow = false; w.scene.add(I); w.tick(t => { const T = tq(t); let k = 0; list.forEach((h, j) => { const a = T - h.t0; for (let i = 0; i < per; i++, k++) { if (a < 0 || a > .62) { m.makeScale(0, 0, 0); I.setMatrixAt(k, m); continue; } const an = rnd(i, j) * PI * 2, sp = .7 + rnd(i, j + 5) * 1.7, vx = C(an) * sp + h.n[0] * 1.1, vy = S(an) * sp * .8 + .9 + h.n[1] * .8, vz = h.n[2] * (.8 + rnd(i, j + 7) * 1.4); p.set(h.p[0] + vx * a, h.p[1] + vy * a - 4.4 * a * a, h.p[2] + vz * a); d.set(vx, vy - 8.8 * a, vz); const l = d.length(); q.setFromUnitVectors(up, d.normalize()); const r = (.012 + rnd(i, j + 9) * .02) * smooth(.62, .42, a); s.set(r, r * (1 + l * .22), r); m.compose(p, q, s); I.setMatrixAt(k, m); } }); I.instanceMatrix.needsUpdate = true; }); return I; }

  const cam = (w, t) => w.look([.55 + S(t * .4) * .1, 2.02, 7.7], [.03, 1.17, 0], 28.4);

  /* ================= salle complète ================= */
  const EX = ['ines', 'emile', 'oscar', 'maya', 'hugo', 'bruno', 'freya', 'ziggy', 'sacha', 'odette', 'flora'];
  function room(w, o = {}) {
    w.mood('stage', { top: '#3a2350', mid: '#5a2f55', hor: '#7a3b4e', sun: '#fff0da', sunK: 1.25, dir: [-.35, .8, .62], hemi: ['#fff0f0', '#b87a6a'], hemiK: .9, fill: ['#ffe9d6', .9], fog: '#4a2440', near: 40, far: 200 }); w.bloom = .15; const hide = [];
    cam(w, 0); w.shadowBox([0, .6, .4], 4.2);
    floor(w, hide); brickWall(w); const cur = curtains(w); cur.set(1); apron(w);
    // éclairage du décor : lavande sur les briques, projecteur chaud
    for (const [x, c] of [[-2.5, '#4a6dff'], [-.9, '#7a5cff'], [.9, '#7a5cff'], [2.5, '#4a6dff']]) { const L = new THREE.PointLight(c, 3.6, 3.6, 1.4); L.position.set(x, 1.0, -1.7); w.scene.add(L); }
    const spot = new THREE.SpotLight('#fff0cf', 62, 12, .165, .22, 1.5); spot.position.set(-1.9, 5.4, 3.6); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -.0006; spot.shadow.normalBias = .02; spot.shadow.radius = 3; spot.shadow.intensity = .8; w.scene.add(spot, spot.target);
    const b1 = beam(w, [-1.7, 4.6, -.4], .1, .78, '#fff0c8', .34), b2 = beam(w, [2.2, 4.6, -.9], .08, .66, '#ffc2dd', .16);
    // guirlande d'ampoules
    const P = Array.from({ length: 25 }, (_, i) => { const u = i / 24; return [lerp(-2.9, 2.9, u), 1.98 - .3 * Math.abs(S(u * PI * 3)), -2.28]; }); w.add(mesh(tube(P, .008, { seg: 140, rad: 6 }), black(), { cast: false }));
    const bl = new THREE.InstancedMesh(M('gBulb', () => lathe([[0, -.05], [.022, -.043], [.032, -.02], [.024, .012], [.013, .03], [0, .032]], 16)), M('gBulbM', () => mat('#fff0c4', { emi: '#ffcf70', emiK: 1.9, rough: .3 })), 24), m4 = new THREE.Matrix4(); const BP = []; for (let i = 0; i < 24; i++) { const u = (i + .5) / 24, p = [lerp(-2.9, 2.9, u), 1.94 - .3 * Math.abs(S(u * PI * 3)), -2.26]; BP.push(p); m4.makeTranslation(...p); bl.setMatrixAt(i, m4); } w.scene.add(bl); w.add(W3.particles(24, (i, t) => ({ p: BP[i], s: .34, o: .3 + .1 * S(t * 2.2 + i * 1.7), c: '#ffc765' }), { kind: 'soft', add: 1, order: 3 }));
    neon(w, NMIC, -2.0, 1.12, .82, '#19c4ff', '#7fe0ff'); neon(w, NHA, 2.18, 1.1, .8, '#ff2f8e', '#ff9ccb');
    // poussière dans le faisceau
    w.add(W3.particles(46, (i, t) => { const k = (rnd(i, 5) + t * .03) % 1, y = 3 - k * 2.9, a = rnd(i, 6) * 6.3 + t * .1; return { p: [(o.sx ? o.sx(t) : 0) - .37 * y + C(a) * .45 * rnd(i, 7), y, S(a) * .4], s: .012 + rnd(i, 8) * .016, o: .55 * S(k * PI), c: '#fff2cc' }; }, { kind: 'dot', add: 1 }));
    // salle : tapis, public
    const car = w.ground('grey', { w: 14, d: 8, y: -1.05, z: 5.6, tint: '#7a2036', size: 2 }); hide.push(car);
    const ids = EX.filter(i => !(o.no || []).includes(i)), row = [[-.42, -.6, 5, PI - .1], [.3, -.62, 5.05, PI], [1.0, -.64, 5, PI + .1]], cr = w.crowd(row, { ids, seed: o.seed || 0, cheer: o.cheer ?? .7 }); hide.push(cr); cr.children.forEach(q => { q.rotation.x = -.42; q.traverse(e => { e.castShadow = false; }); });
    return { cur, hide, crowd: cr, light(x, k = 1) { spot.target.position.set(x, .7, 0); spot.target.updateMatrixWorld(); b1.aim(x, 0, 0); b2.aim(x, 0, -.05); b1.m.uniforms.o.value = .7 * k; b2.m.uniforms.o.value = .34 * k; } };
  }
  /** les quatre spectateurs vedettes, de trois quarts, au bord de la scène */
  const SIDE = [[-2.12, -.6, 2.3, .95], [-1.42, -.9, 2.75, 1.0], [2.14, -.66, 2.35, -.8], [1.56, -.92, 2.75, -.36]];
  const side = (w, ids, opts = []) => ids.map((id, i) => w.mii(id, { ...(opts[i] || {}) }).at(...SIDE[i])).map(m => (m.root.traverse(e => { e.castShadow = false; }), m));
  const laugh = (t, i) => { const a = Math.abs(S(t * 11 + i)); return [
    { lean: 12 + a * 9, bob: a * .015, armL: [58, -18, 92], armR: [40, 2, 96], head: [-14 - a * 8, 0, 6] },
    { ...Pose.clap(t + i * .3), lean: 4 + a * 5, head: [-10, 0, -5] },
    { lean: -6 + a * 7, armL: [30, 22, 70], armR: [118, 14, 66 + S(t * 12) * 16], bob: a * .02, head: [-12, 0, 7] },
    { ...Pose.cheer(t * .8 + i), head: [-8, 0, 0] }][i % 4]; };

  /* ================= interface : texte à taper + aiguille ================= */
  const J1 = 'J’ai pelleté deux heures. C’était la cour du voisin.', J2 = 'Ma diète commence demain. Ça fait depuis 1998 que je le dis.';
  const nRit = t => 17 + F((t * 2.7) % 34), nMal = t => 18 + F((t % 4.8) / 4.8 * 34), ERR2 = [4, 5, 9, 14, 15, 19, 21, 22, 26, 29, 33, 34, 38, 41, 45];
  const letter = (s, i) => { const c = (s[i] || '').normalize('NFD')[0] || ''; return /[a-z0-9]/i.test(c) ? c.toUpperCase() : ''; };
  const kRit = t => { const c = letter(J1, nRit(t) - 1); return c && (t * 2.7) % 1 < .6 ? [c] : []; };
  const kMal = t => { const i = nMal(t) - 1, c = letter(J2, i); return ERR2.includes(i) ? ['KPXWM'[i % 5]] : c && ((t % 4.8) / 4.8 * 34) % 1 < .7 ? [c] : []; };
  const lay = (k, s, cu) => once('artL' + s, () => { const cut = cu || s.indexOf('. ') + 2, L = [[0, s.slice(0, cut)], [cut, s.slice(cut)]]; let px = 19.5; const font = () => { k.font = `800 ${px}px Nunito`; }; font(); while (Math.max(...L.map(l => k.measureText(l[1].trimEnd()).width)) > 326) { px -= .25; font(); } return { px, out: L.flatMap(([o, l], r) => { const w = k.measureText(l.trimEnd()).width; return [...l].map((c, i) => ({ c, i: o + i, r, x: -w / 2 + k.measureText(l.slice(0, i)).width, w: k.measureText(l.slice(0, i + 1)).width - k.measureText(l.slice(0, i)).width })); }) }; });
  function prompt(g, s, n, err, t, rate, cu) {
    const x = 28, y = 35, w = 424, h = 58, cx = 198; g.glass(x, y, w, h, { r: 14, lw: 2, a: 1 });
    g.ui(() => { const k = g.ctx; k.save(); const L = lay(k, s, cu), Y = [y + 23.5, y + 46]; k.font = `800 ${L.px}px Nunito`; k.textAlign = 'left'; k.textBaseline = 'alphabetic';
      for (const q of L.out) { const X = cx + q.x, B = Y[q.r], bad = err.includes(q.i); if (q.i < n && bad) { k.fillStyle = '#ffd3ce'; k.beginPath(); k.roundRect(X - .6, B - 15.4, q.w + 1.2, 19.6, 3.4); k.fill(); k.fillStyle = '#e3262f'; k.beginPath(); k.roundRect(X + .4, B + 2.4, q.w - .8, 1.9, 1); k.fill(); }
        if (q.i === n) { const a = .5 + .5 * S(t * 9), gr = k.createLinearGradient(0, B - 16, 0, B + 4); gr.addColorStop(0, '#ffe07a'); gr.addColorStop(1, '#ffb01c'); k.shadowColor = 'rgba(240,140,0,.55)'; k.shadowBlur = 5 + a * 7; k.fillStyle = gr; k.beginPath(); k.roundRect(X - 1.6, B - 16, Math.max(6, q.w) + 3.2, 20.6, 4); k.fill(); k.shadowColor = 'transparent'; k.shadowBlur = 0; k.globalAlpha = a > .3 ? 1 : .25; k.fillStyle = '#c25e00'; k.beginPath(); k.roundRect(X - 2.6, B - 16.8, 1.7, 22, .8); k.fill(); k.globalAlpha = 1; }
        k.fillStyle = q.i < n ? (bad ? '#d81f2a' : '#23932a') : q.i === n ? '#3a2300' : '#75899b'; if (q.c !== ' ') k.fillText(q.c, X, B); }
      // cadran
      const sx = 371; k.strokeStyle = '#cfdde7'; k.lineWidth = 1.2; k.beginPath(); k.moveTo(sx, y + 9); k.lineTo(sx, y + h - 9); k.stroke();
      const X = 411, Yc = y + 37.5, R = 24, z0 = .36, z1 = .64, an = v => PI + PI * v, seg = (a, b, c0, c1) => { const q = k.createLinearGradient(X - R, 0, X + R, 0); q.addColorStop(0, c0); q.addColorStop(1, c1); k.strokeStyle = q; k.lineWidth = 8.4; k.lineCap = 'butt'; k.beginPath(); k.arc(X, Yc, R, an(a), an(b)); k.stroke(); };
      k.save(); k.shadowColor = 'rgba(12,45,80,.35)'; k.shadowBlur = 5; k.shadowOffsetY = 2; k.lineCap = 'round'; k.strokeStyle = '#fff'; k.lineWidth = 11.6; k.beginPath(); k.arc(X, Yc, R, PI, PI * 2); k.stroke(); k.restore(); seg(0, z0 - .012, '#3fa2f2', '#7cc8ff'); seg(z0 + .012, z1 - .012, '#6fd44d', '#3fb52f'); seg(z1 + .012, 1, '#ffb52e', '#f2602a');
      k.strokeStyle = 'rgba(255,255,255,.55)'; k.lineWidth = 2; k.beginPath(); k.arc(X, Yc, R + 2.2, PI * 1.02, PI * 1.98); k.stroke();
      const A = an(clamp(rate, .03, .97)); k.save(); k.translate(X, Yc); k.rotate(A); k.shadowColor = 'rgba(12,30,60,.45)'; k.shadowBlur = 4; k.shadowOffsetY = 2; k.fillStyle = '#26384c'; k.beginPath(); k.moveTo(R + 4.4, 0); k.lineTo(0, -2.7); k.arc(0, 0, 2.7, -PI / 2, PI / 2, true); k.closePath(); k.fill(); k.restore(); k.fillStyle = '#26384c'; k.beginPath(); k.arc(X, Yc, 4.8, 0, 7); k.fill(); k.fillStyle = '#fff'; k.beginPath(); k.arc(X, Yc, 2, 0, 7); k.fill();
      const lb = rate < z0 ? ['TROP LENT', '#1f7fd6'] : rate > z1 ? ['TROP VITE', '#e2521c'] : ['PARFAIT', '#23932a']; k.font = '900 9.6px Nunito'; k.textAlign = 'center'; k.fillStyle = lb[1]; k.fillText(lb[0], X, y + 52); k.restore(); });
  }
  const float = (g, s, x, y, k, c, size = 'L') => { if (k > 0 && k < 1) g.shout(s, x, y - k * 16, { c, size, a: k > .75 ? (1 - k) / .25 : smooth(0, .1, k), k: .7 + .3 * smooth(0, .16, k), r: S(k * 9) * .05 }); };

  /* ================= vraie partie ================= */
  const coupe = s => once('artC' + s, () => { const m = s.length / 2; let b = 0; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && Math.abs(i - m) < Math.abs(b - m)) b = i; const c = s.indexOf('. ') + 1; return c > 14 && c < s.length - 14 ? c + 1 : b + 1; });
  const partie = (w, C) => {
    const inv = Cast.order.filter(i => !C.ids.includes(i)), aid = [0, 1, 2, 3].map(i => inv[(i * 3 + C.seed) % inv.length]), R = room(w, { no: [...C.ids, ...aid], cheer: 1 }); onStand(w); w.add(stool(), [.92, 0, -.25]); const L = C.ids.map(id => w.mii(id, {})), au = side(w, aid); R.hide.push(...au.map(a => a.root)); R.light(0);
    const tom = [0, 1, 2, 3].map(() => w.add(tomato(.095))), ros = [0, 1, 2].map(() => w.add(rose())); let x = [0, 2.6], rire = 0;
    return { update(t) { cam(w, t); const p = C.P[C.turn], fini = C.pause > 0, mal = p.tom > 0; rire += ((p.serie > 3 && !mal ? 1 : 0) - rire) * .05; R.crowd.level = .4 + rire;
      L.forEach((m, i) => { const act = i === C.turn && !fini, but = act ? 0 : fini && i === C.turn ? -3.4 : i > C.turn ? 3.4 : -3.4, v = but - (x[i] ?? 3.4); x[i] = (x[i] ?? 3.4) + Math.sign(v) * Math.min(Math.abs(v), .035); const mv = Math.abs(v) > .04, X = x[i]; m.root.visible = Math.abs(X) < 3.3; const g1 = S(t * 2.6), g2 = S(t * 4.1 + 1);
        if (mv) m.at(X, 0, -.3 * Math.min(1, Math.abs(X)), Math.sign(v) * 1.2).pose(Pose.walk(t * 1.1, 9)).mood('smile', t); else { const k = mal ? 1 : 0; m.at(X + (k ? S(t * 40) * .01 : 0), 0, 0, .06 + S(t * 1.1) * .07).pose(k ? { lean: -8, armL: [118, 26, 96], armR: [60, 6, 60], legL: [16, 9, 30], legR: [10, 9, 24], head: [10, 14, -8] } : { lean: 5 + S(t * 2.2) * 2, side: S(t * 1.3) * 3, twist: S(t * 1.3) * 7, armL: [48 + g1 * 26, 34 + g2 * 16, 78 + g2 * 34], armR: [60, 0, 60], legL: [3, 8, 6], legR: [-2, 8, 4], head: [-3 + S(t * 5.5) * 2.5, S(t * 1.1) * 12, S(t * 2.2) * 5] }).ik('handR', [-.115, .87, .43], { pole: [-1, -.7, 0] }).mood(k ? 'sad' : C.t - p.lt < .25 ? 'open' : 'smile', t); } });
      au.forEach((m, i) => rire > .5 ? m.pose(laugh(t, i)).mood((t * .7 + i * .37) % 1 < .55 ? 'joy' : 'open') : m.pose(mal ? { armL: [104, -20, 74], armR: [104, -20, 74], head: [-6, 0, 0] } : { armL: [30, 10, 50], armR: [30, 10, 50], head: [-8, S(t + i) * 8, 0] }).mood(mal ? 'effort' : 'smile', t));
      tom.forEach((o, i) => { const k = (t * 1.5 + i / 4) % 1; o.visible = mal; o.position.set(lerp(i % 2 ? -2 : 2, S(i * 9) * .2, k), lerp(.5, .9 + i * .16, k) + S(k * PI) * .5, lerp(2.6, .2, k)); o.rotation.set(t * 9, i, t * 6); }); ros.forEach((r, i) => { const k = (t * .55 + i / 3) % 1; r.visible = p.mult >= 4 && !mal; r.position.set(lerp(i % 2 ? 2 : -2, i - 1, k), .4 + S(k * PI) * .95, lerp(2.6, .8, k)); r.rotation.set(t * 5 + i, i, t * 4); r.scale.setScalar(1.25); }); },
      hud(g, t) { const p = C.P[C.turn]; if (C.pause > 0) { const n = C.P[C.turn + 1]; g.glass(110, 40, 260, 54, { r: 16, edge: 'accent' }); g.text('Score à battre : ' + Math.round(p.pts) + ' pts', 240, 48, { align: 'center', size: 'L', c: '#2d455c' }); g.text('Au tour de ' + Cast.all[n.id].name + '!', 240, 66, { align: 'center', size: 'M', c: '#1673b8', max: 240 }); return; }
        const f = p.g[Math.min(2, p.gi)], r = clamp(p.lt < 0 ? .5 : (Math.min(p.r, 1 / Math.max(.05, C.t - p.lt - .15)) - 1.4) / 3.2 * .28 + .36, .03, .97); prompt(g, f, p.stop ? f.length : p.ix, p.fautes, t, r, coupe(f)); if (rire > .6) [[46, 150], [434, 146], [52, 116], [430, 114]].forEach(([x, y], i) => float(g, i % 2 ? 'HA HA!' : 'HA!', x, y, (t * .6 + i * .27) % 1 / .85, ['accent', 'p2', 'good', 'accent'][i], i < 2 ? 'M' : 'L'));
        g.glass(196, 240, 88, 22, { r: 11, edge: p.mult > 3 ? 'good' : 'accent' }); g.text('Points x' + p.mult, 240, 246.5, { align: 'center', size: 'L', c: '#2d455c' }); if (C.tt < 6) g.hint(['Tape les lettres. Espaces et accents se font tout seuls.'], { y: 214 }); } };
  };

  /* ================= 1. ça rit ================= */
  const MIC = [-.02, .97, .4], MR = [-.62, .5, .3];
  function onStand(w) { const st = w.add(stand(.8), [-.16, 0, .5]), m = w.add(micro()); m.position.set(...MIC); m.rotation.set(-.75, .0, -.42); w.add(cable([[-.15, .86, .5], [-.26, .6, .52], [-.24, .2, .56], [-.36, .012, .5], [-.7, .012, .62], [-1.0, .012, .34], [-1.5, .012, .5], [-2.4, .012, .1]])); return m; }
  const rit = W3.scene(w => {
    const R = room(w, { no: ['anatole', 'simone', 'ines', 'emile', 'victor', 'freya'], cheer: 1 }); R.light(0); onStand(w); const st = w.add(stool(), [.92, 0, -.25]);
    const p = w.mii('anatole', { top: '#3f78dc', print: 'plaid', top2: '#a9ccff' }), au = side(w, ['ines', 'emile', 'victor', 'freya']); R.hide.push(...au.map(a => a.root));
    const RP = [[-.72, .5, .3], [-1.12, .2, 2.4], [.55, .95, 4], [.3, 1.25, 1.2], [-.38, 1.15, 5.2]]; RP.forEach(([x, z, a], i) => { const r = w.add(rose()); r.position.set(x, .055, z); r.rotation.set(PI / 2 - .12, 0, a, 'YXZ'); r.rotation.set(0, a, 0); r.children.forEach(c => { c.rotation.x = PI / 2; }); });
    const fly = [0, 1, 2].map(() => w.add(rose())), A = [[-2.0, .4, 2.6], [2.0, .5, 2.6], [1.5, .3, 3]], B = [[-.72, .06, .8], [.62, .06, .9], [1.35, .06, .5]];
    return { update(t) {
      cam(w, t); const g1 = S(t * 2.6), g2 = S(t * 4.1 + 1); p.at(0, 0, 0, .06 + S(t * 1.1) * .07).pose({ lean: 5 + S(t * 2.2) * 2, side: S(t * 1.3) * 3, twist: S(t * 1.3) * 7, bob: Math.abs(S(t * 4)) * .008 - .004, armL: [48 + g1 * 26, 34 + g2 * 16, 78 + g2 * 34], armR: [60, 0, 60], legL: [3, 8, 6], legR: [-2, 8, 4], head: [-3 + S(t * 5.5) * 2.5, S(t * 1.1) * 12, S(t * 2.2) * 5] }).ik('handR', [-.115, .87, .43], { pole: [-1, -.7, 0] }).mood(S(t * 11) > -.2 ? 'open' : 'smile', t);
      au.forEach((m, i) => m.pose(laugh(t, i)).mood((t * .7 + i * .37) % 1 < .55 ? 'joy' : 'open'));
      fly.forEach((r, i) => { const k = (t * .55 + i / 3) % 1; r.position.set(lerp(A[i][0], B[i][0], k), lerp(A[i][1], B[i][1], k) + S(k * PI) * .95, lerp(A[i][2], B[i][2], k)); r.rotation.set(t * 5 + i, i, t * 4); r.scale.setScalar(1.25 * smooth(0, .06, k) * smooth(1, .96, k)); });
    }, hud(g, t) {
      [[46, 150], [434, 146], [52, 116], [430, 114]].forEach(([x, y], i) => float(g, i % 2 ? 'HA HA!' : 'HA!', x, y, (t * .6 + i * .27) % 1 / .85, ['accent', 'p2', 'good', 'accent'][i], i < 2 ? 'M' : 'L'));
      const n = nRit(t); prompt(g, J1, n, [15], t, .5 + S(t * 1.3) * .08); g.tag(1, 'anatole', `${1240 + (n - 17) * 20} points`); g.tag(2, 'simone', 'En coulisse'); g.clock(24.6 + t % 15); g.hint(['Tape le gag. Garde l’aiguille dans PARFAIT.']); g.pop('Série x4', 304, 122, (t * .5) % 1 * 1.6, 'good', 'M');
    } }; });

  /* ================= 2. ça va mal ================= */
  const TM = 4.8, DF = .62, ON = [0, 1, 4, 7];
  const mal = W3.scene(w => {
    const R = room(w, { no: ['perle', 'victor', 'oscar', 'maya', 'hugo', 'bruno'], seed: 2, cheer: .8 }); R.light(0); onStand(w); w.add(stool(), [.92, 0, -.25]);
    const p = w.mii('perle', {}), au = side(w, ['oscar', 'maya', 'hugo', 'bruno'], [{}, {}, { top: '#7a56c8' }, {}]); R.hide.push(...au.map(a => a.root));
    const body = q => ({ lean: -5 + S(q * 2 * PI / TM * 4) * 3, side: -5, twist: 9, armL: [118, 26, 96], armR: [60, 6, 60], legL: [16, 9, 30], legR: [10, 9, 24], head: [10, 14 + S(q * 2 * PI / TM * 3) * 6, -8] });
    const wind = { lean: -6, twist: -34, armR: [-70, 58, 78], armL: [70, 16, 20], legL: [16, 5, 6], legR: [-14, 5, 8], head: [-6, 20, 0] }, rel = { lean: 20, twist: 30, armR: [104, 14, 10], armL: [-18, 22, 40], legL: [18, 5, 20], legR: [-22, 5, 14], head: [-14, -10, 0] }, fol = { lean: 26, twist: 46, armR: [38, -16, 20], armL: [-26, 22, 40], legL: [18, 5, 22], legR: [-26, 5, 18], head: [-18, -16, 0] };
    // cibles : tête et corps de Perle, briques, plancher
    p.at(0, 0, 0, .1).pose(body(0)); const HP = { 0: ['head', [-.13, .25, .23]], 1: ['spine', [.055, .2, .128]], 4: ['spine', [-.045, .09, .136]], 7: ['head', [.09, .33, .13]] }, WL = { 2: [.78, 1.28, -2.36], 3: [-.76, 1.16, -2.36], 5: [2.02, .72, -2.36], 6: [-2.02, .8, -2.36], 8: [.62, .004, .72] };
    const thr = Array.from({ length: 9 }, (_, i) => { const who = i % 2 ? 2 + (i >> 1) % 2 : (i >> 1) % 2, m = au[who]; m.pose(rel); const a = m.where('haR', [0, -.07, .02]).toArray(), b = HP[i] ? p.where(HP[i][0], HP[i][1]).toArray() : WL[i], n = HP[i] ? [0, .5, 1] : i === 8 ? [0, 1.4, .2] : [0, .1, 1]; return { i, who, t0: .1 + i * .46, a, b, n, o: tomato(.095), h: au[who] }; });
    thr.forEach(o => w.add(o.o)); const inHand = au.map(m => { const q = tomato(.09); m.hold('R', q, [0, -.075, .02]); return q; });
    const spl = thr.map(o => { let s; if (HP[o.i]) { const hd = HP[o.i][0] === 'head', q = HP[o.i][1]; s = splat(hd ? .15 : .1, o.i % 3, hd ? .33 : .15); p.hold(hd ? 'head' : 'spine', s, q, hd ? [Math.asin(clamp(-q[1] / .36, -1, 1)) * .9, Math.atan2(q[0], q[2]), 0, 'YXZ'] : [0, Math.atan2(q[0], q[2]), 0]); if (hd) s.rotation.order = 'YXZ'; } else { s = splat(o.i === 8 ? .19 : .25, o.i % 3, 0, o.i === 8); w.add(s, o.b, o.i === 8 ? [-PI / 2, 0, 0] : [0, 0, rnd(o.i, 2) * .3 - .15]); } return s; });
    // vieilles taches fixes
    [[-.62, .004, .95, .15, 1], [1.25, .004, .7, .13, 2], [-1.35, .004, .1, .16, 0]].forEach(([x, y, z, r, v]) => w.add(splat(r, v, 0, 1), [x, y, z], [-PI / 2, 0, v * 2])); { const s = splat(.14, 1); s.userData.grow(6); w.add(s, [-.33, 1.52, -2.36]); const s2 = splat(.12, 2); s2.userData.grow(6); w.add(s2, [1.55, .5, -2.36]); }
    drops(w, thr.map(o => ({ p: o.b, n: o.n, t0: o.t0 + DF })), t => t % TM, 18);
    const boo = (t, i) => [{ lean: 8, armL: [104, -20, 74], armR: [104, -20, 74], head: [-6, 0, 0], bob: Math.abs(S(t * 6 + i)) * .02 }, { lean: 6, armL: [24, 26, 80], armR: [128 + S(t * 13 + i) * 18, 10, 52], head: [-8, 0, 5] }][i % 2];
    return { update(t) {
      const q = t % TM; cam(w, t); let hit = 0; for (const o of thr) if (ON.includes(o.i)) { const a = q - o.t0 - DF; if (a > 0 && a < .34) hit = Math.max(hit, 1 - a / .34); }
      const b = body(q); b.lean -= hit * 13; b.bob = -hit * .02; b.head = [b.head[0] - hit * 16, b.head[1], b.head[2] + S(q * 50) * hit * 5]; b.armL = [b.armL[0] + S(t * 8) * 5, b.armL[1], b.armL[2] + hit * 14]; p.at(S(q * 55) * hit * .012, 0, 0, .1).pose(b).ik('handR', [-.13, .84, .44], { pole: [-1, -.6, 0] }).mood(hit > .05 ? 'effort' : 'sad', t);
      au.forEach((m, i) => { let P = boo(t, i), md = i % 2 ? 'effort' : 'sad', held = false; for (const o of thr) { if (o.who !== i) continue; const a = q - o.t0; if (a > -.55 && a < .5) { if (a < -.12) P = Pose.mix(P, wind, smooth(-.55, -.2, a)); else if (a < 0) P = Pose.mix(wind, rel, smooth(-.12, 0, a)); else if (a < .14) P = Pose.mix(rel, fol, smooth(0, .14, a)); else P = Pose.mix(fol, P, smooth(.14, .5, a)); md = 'effort'; held = a > -.5 && a < 0; } } m.pose(P).mood(md, t); inHand[i].visible = held; });
      for (const o of thr) { const a = q - o.t0, k = a / DF; o.o.visible = k > 0 && k < 1; if (o.o.visible) { o.o.position.set(lerp(o.a[0], o.b[0], k), lerp(o.a[1], o.b[1], k) + S(k * PI) * .42, lerp(o.a[2], o.b[2], k)); o.o.rotation.set(t * 11 + o.i, o.i, t * 7); o.o.scale.setScalar(.095); } const e = a - DF; spl[o.i].userData.grow(e >= 0 ? e : e + TM); }
    }, hud(g, t) {
      const q = t % TM; [[46, 150], [434, 146], [52, 116], [430, 114]].forEach(([x, y], i) => float(g, ['BOUH!', 'OUCH!', 'AYOYE!', 'BOUH!'][i], x, y, (t * .6 + i * .31) % 1 / .85, ['p2', 'accent', 'bad', 'p2'][i], i < 2 ? 'M' : 'L'));
      const n = nMal(t); prompt(g, J2, n, ERR2, t, .87 + S(t * 6) * .05); g.tag(1, 'victor', '1 840 points'); g.tag(2, 'perle', `${Math.max(0, 620 - F(q * 40))} points`); g.clock(38.2 + q); g.hint(['Trop vite et plein de fautes : ralentis!']);
    } }; });

  /* ================= 3. passage au joueur 2 ================= */
  const relais = W3.scene(w => {
    const X = q => q < 3.6 ? -.02 : lerp(-.02, .2, smooth(3.6, 4.4, q)), R = room(w, { no: ['anatole', 'simone', 'sacha', 'ines', 'hugo', 'maya'], seed: 1, cheer: 1, sx: t => X(t % 7) }); w.add(stool(), [1.3, 0, -.5]); w.add(stand(.8), [-1.25, 0, -.45]);
    const a = w.mii('anatole', { top: '#3f78dc', print: 'plaid', top2: '#a9ccff' }), b = w.mii('simone', { print: 'star', top2: '#ffd23f' }), m = w.add(micro()), au = side(w, ['ines', 'sacha', 'hugo', 'maya'], [{}, {}, { top: '#2fa58a' }, {}]); R.hide.push(...au.map(q => q.root));
    w.add(W3.confetti({ n: 150, box: [5, 3, 2.6], at: [0, 0, .3], loop: 1, t0: -20 })); const ex = w.add(W3.particles(18, (i, t) => { const k = (t % 7 - 2.1) / .5; if (k < 0 || k > 1) return null; const an = i / 18 * PI * 2; return { p: [C(an) * k * .55, 1.02 + S(an) * k * .5, .3], s: .16 * (1 - k * .5), o: 1 - k, c: i % 2 ? '#ffd23f' : '#ffffff', r: i }; }, { kind: 'star', glow: 1.4 }));
    const pass = 2.1, HO = V(-.0, .93, .2), v1 = V(), v2 = V(), Y = V(0, 1, 0), hd = V(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), e = new THREE.Euler();
    return { update(t) {
      const q = t % 7, cu = q > 6.4 ? 1 - smooth(0, 1, (q - 6.4) / .55) : q < .4 ? smooth(0, 1, (q + .1) / .5) : 1; cam(w, t); R.cur.set(cu); R.light(X(q));
      const x2 = q < 1.5 ? lerp(3.05, .44, smooth(-.5, 1.5, q)) : lerp(.44, .2, smooth(3.4, 4.3, q)), out = clamp((q - 3) / 2.2), x1 = -.44 - out * 2.5, tn = smooth(pass + .1, pass + .5, q), go = smooth(2.75, 3.1, q), r1 = lerp(lerp(1.12, .15, tn), -1.25, go), r2 = lerp(-1.12, 0, smooth(2.35, 3, q));
      // Anatole
      a.root.visible = out < 1; const off = { lean: 6, armR: [70, 8, 20], armL: [10, 14, 24], legL: [6, 6, 6], legR: [-6, 6, 4], head: [-2, 6, 0] }; let P = Pose.mix(off, Pose.cheer(t), smooth(pass, pass + .3, q)); if (go > 0) P = Pose.mix(P, { ...Pose.walk(t, 9), armL: [10, 150 + S(t * 12) * 16, 14], head: [-4, 26, 0] }, go); a.at(x1, 0, 0, r1).pose(P).mood(q > pass && q < 3 ? 'joy' : 'smile', t);
      // Simone
      const wk = smooth(1.55, 1.2, q), rch = { lean: 5, armL: [66, 6, 20], armR: [8, 14, 22], legL: [6, 6, 6], legR: [-6, 6, 4], head: [-2, -6, 0] }, wave = { lean: 0, armL: [60, 10, 70], armR: [10, 152 + S(t * 13) * 15, 12], legL: [2, 8, 3], legR: [-2, 8, 3], head: [-6, 4, 4] }, talk = { lean: 4 + S(t * 2.2) * 2, twist: S(t * 1.5) * 7, side: S(t * 1.3) * 3, bob: Math.abs(S(t * 4)) * .008, armL: [60, 10, 70], armR: [48 + S(t * 2.9) * 26, 32 + S(t * 4.1) * 14, 80 + S(t * 4.1) * 32], legL: [3, 8, 5], legR: [-2, 8, 4], head: [-3, S(t * 1.1) * 12, S(t * 2.2) * 5] }; let Q = Pose.mix(rch, Pose.walk(t, 9), wk); if (q > pass) Q = Pose.mix(Pose.mix(rch, wave, smooth(pass + .2, pass + .6, q)), talk, smooth(3.5, 3.9, q)); b.at(x2, 0, 0, r2).pose(Q).mood(q > pass ? (S(t * 11) > -.2 ? 'open' : 'smile') : 'smile', t);
      // le micro : poitrine d’Anatole -> échange -> bouche de Simone
      v1.set(-.1, .98, .36).applyAxisAngle(Y, r1).add(a.root.position); v2.set(.075, .95, .37).applyAxisAngle(Y, r2).add(b.root.position); const k1 = smooth(.5, 1.5, q), k2 = smooth(pass + .1, pass + .75, q); m.position.copy(v1).lerp(HO, k1).lerp(v2, k2); q0.setFromEuler(e.set(0, 0, .1)); q1.setFromEuler(e.set(-.62, r2, .22, 'YXZ')); e.order = 'XYZ'; m.quaternion.copy(q0).slerp(q1, k2);
      hd.set(0, -.06, 0).applyQuaternion(m.quaternion).add(m.position); if (q < pass + .12) a.ik('handR', hd.clone().add(v1.set(0, -.02, 0)), { pole: [-.6, -1, -.2] }); if (q > 1.55) { const kk = smooth(1.55, pass - .05, q), h = b.where('haL'); b.ik('handL', h.lerp(hd.clone().add(v1.set(0, q < pass + .1 ? .05 : 0, 0)), kk), { pole: [.7, -1, -.2] }); }
      au.forEach((s, i) => s.pose(i % 2 ? Pose.cheer(t + i) : laugh(t, 1 + (i >> 1))).mood(i % 2 ? 'joy' : 'open', t));
    }, hud(g, t) {
      const q = t % 7; g.glass(74, 35, 332, 62, { r: 14, lw: 2, a: 1 }); g.ui(() => { const k = g.ctx; k.fillStyle = '#cfdde7'; k.fillRect(238, 43, 1.2, 46); });
      g.text('Anatole a fini', 90, 41, { size: 'L', c: '#c81e2e' }); [['Justesse', '94 %'], ['Bon débit', '81 %'], ['Plus longue série', 'x6']].forEach(([a, v], i) => { g.text(a, 90, 55.5 + i * 12.6, { size: 'L', c: '#6b8397' }); g.text(v, 226, 55.5 + i * 12.6, { size: 'L', align: 'right', c: '#2d455c' }); });
      g.text('SCORE À BATTRE', 322, 41, { align: 'center', c: '#6b8397' }); g.shout('1 840', 322, 58.5, { size: 'XL', c: 'accent', k: 1 + Math.max(0, S(t * 5)) * .05 }); g.text('Au tour de Simone', 322, 83, { size: 'L', align: 'center', c: '#155fc0', max: 156 });
      g.tag(1, 'anatole', '1 840 points'); g.tag(2, 'simone', q > 3.6 ? 'À toi!' : 'Prépare-toi'); g.clock(q < 3 ? '3' : q < 4 ? '2' : q < 5 ? '1' : 'Go!'); g.hint(['Nouveau gag, même longueur, même difficulté']);
    } }; });

  /* ================= case de menu ================= */
  const tile = W3.scene(w => {
    w.mood('stage', { hemi: ['#fff0f0', '#b87a6a'], hemiK: 1.1, sunK: 2.6, sun: '#fff0da', fill: ['#ffe9d6', 1.4] }); brickWall(w, 5, 3); const c = curtains(w); c.set(1); c.sides.forEach(q => { q.position.x *= .57; q.position.z = -.7; }); w.ground('wood', { w: 8, d: 6, size: 2 }); const L = new THREE.PointLight('#a46bff', 6, 5, 1.5); L.position.set(0, .5, -1.8); w.scene.add(L); beam(w, [-1.1, 3.4, -.5], .1, .7, '#fff0c8', .4).aim(0, 0, 0);
    const p = w.mii('basile', {}), m = w.add(micro()); m.position.set(-.06, .96, .43); m.rotation.set(-.62, 0, -.5); m.scale.setScalar(1.35); w.add(stand(.76), [-.24, 0, .52]); const to = w.add(tomato(.12)); w.look([.2, 1.35, 3.5], [.02, 1.1, 0], 27); w.shadowBox([0, .8, 0], 2.2);
    return t => { p.at(0, 0, 0, .05).pose({ lean: 4, twist: S(t * 1.5) * 7, bob: Math.abs(S(t * 4)) * .008, armL: [66 + S(t * 2.7) * 22, 34, 88 + S(t * 4) * 26], armR: [60, 0, 60], head: [-3, S(t * 1.2) * 9, S(t * 2.2) * 5] }).ik('handR', [-.17, .86, .44], { pole: [-1, -.6, 0] }).mood(S(t * 9) > -.2 ? 'open' : 'smile', t); const k = (t * .8) % 1; to.position.set(lerp(1.5, .62, k), 1.0 + S(k * PI) * .62, lerp(1, .2, k)); to.rotation.set(t * 7, 1, t * 5); };
  }, { tile: 1 });

  Games.register({
    play: partie,
    id: 'basile', no: 3, name: 'Basile', title: 'Micro ouvert', status: 'clair', mechanic: 'Frappe au bon débit', length: '60 s par personne', score: { type: 'points', label: 'Points de rire', unit: 'pts' },
    pitch: 'Tape des gags au clavier à la vitesse d’un bon humoriste : la salle rit, ou elle sort les tomates.',
    how: ['Le gag s’affiche en haut. Chaque bonne lettre vaut 5 points.', 'Garde l’aiguille au centre : environ 2 à 3,5 lettres par seconde. Dans la zone, tes points montent jusqu’à x6.', 'Trop lent, le public s’endort. Trop vite, il ne comprend rien. Dans les deux cas, la série retombe à x1.', 'Une faute enlève 15 points. Trois fautes de suite : pluie de tomates pendant 3 secondes.', '3 gags d’environ 60 lettres par personne, dans un temps limite de 60 secondes.'],
    controls: [['clavier', 'Taper le gag affiché']],
    duo: 'L’un après l’autre, sur le même clavier au choix. La deuxième personne voit le score à battre pendant tout son tour.',
    fair: 'Taper très vite ne donne rien : le bon débit se fait à deux doigts. Accents, majuscules et ponctuation sont optionnels (é = e accepté). La meilleure personne gagne par sa précision et sa régularité.',
    ask: ['Est-ce qu’on offre un débit plus doux (1 à 2 lettres par seconde) pour qui tape rarement?'],
    tuto: { steps: [
      { text: 'Tape le gag affiché, une lettre à la fois.', shot: 'rit', t0: .4, len: 4.4, only: ['clavier'], keys: kRit },
      { text: 'Garde l’aiguille dans PARFAIT, sans te presser.', shot: 'rit', t0: 7.8, len: 4.4, only: ['clavier'], keys: kRit },
      { text: 'Évite les fautes, sinon la salle lance des tomates.', shot: 'mal', t0: 0, len: 4.8, only: ['clavier'], keys: kMal },
    ], tip: 'Tape comme si tu racontais le gag à voix haute.' },
    shots: [{ id: 'rit', label: 'Ça rit', draw: rit }, { id: 'mal', label: 'Ça va mal', draw: mal }, { id: 'relais', label: 'Au tour du joueur 2', draw: relais }],
    tile,
  });
})();
