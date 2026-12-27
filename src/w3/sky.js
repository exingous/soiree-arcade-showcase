import * as THREE from 'three'; import { once, keep, noise, fbm, rnd, clamp, smooth, lerp } from './util.js';
/* Ambiances : couleurs du ciel, soleil, brouillard */
export const MOODS = {
  day: { top: '#0647b8', mid: '#1b7de8', hor: '#a9dcfb', sun: '#fff1d2', sunK: 4, dir: [-.55, .8, .45], hemi: ['#d6ecff', '#9db46a'], hemiK: 1.15, fog: '#a9d8f5', near: 60, far: 420, cloud: '#ffffff', shade: '#a9c6e6', env: .55 },
  winter: { top: '#0f54b8', mid: '#3f97e8', hor: '#d3ecfd', sun: '#fff0d4', sunK: 3.1, dir: [-.6, .66, .5], hemi: ['#cfe4ff', '#c3d8f0'], hemiK: 1.35, fog: '#d9ecf9', near: 45, far: 300, cloud: '#ffffff', shade: '#b6cde6', env: .5 },
  sunset: { top: '#33479f', mid: '#e58a8a', hor: '#ffd58f', sun: '#ffb870', sunK: 3.6, dir: [-.75, .36, .3], hemi: ['#ffe4d8', '#a294bc'], hemiK: 1.3, fill: ['#fff0e2', .7], fog: '#f8c79a', near: 50, far: 380, cloud: '#ffd9b8', shade: '#b778a0', env: .6 },
  autumn: { top: '#2f79cf', mid: '#79b8ec', hor: '#fbeccb', sun: '#ffe2ab', sunK: 3.9, dir: [-.6, .66, .4], hemi: ['#fff0d6', '#b98f5c'], hemiK: 1.2, fog: '#f6e2ba', near: 35, far: 220, cloud: '#ffffff', shade: '#c9c3cf', env: .5 },
  night: { top: '#060b2c', mid: '#142a63', hor: '#3f5fa3', sun: '#a9c4ff', sunK: 1.9, dir: [-.45, .75, .5], hemi: ['#a3baf0', '#5a6796'], hemiK: 1.3, fill: ['#ffe2c4', 1.1], fog: '#243a70', near: 40, far: 280, cloud: '#51689f', shade: '#22335f', env: .5, stars: 1 },
  /* intérieur : pas de ciel, lumière douce venant du haut */
  indoor: { top: '#ffe9cc', mid: '#f3d3a9', hor: '#e2b988', sun: '#fff0d8', sunK: 2.5, dir: [-.4, .85, .6], hemi: ['#fff8ee', '#d9c2a8'], hemiK: 1.25, fog: '#e2b988', near: 60, far: 400, env: .55, inside: 1 },
  stage: { top: '#1a1240', mid: '#33205f', hor: '#4a2a72', sun: '#ffe9d0', sunK: 1.9, dir: [-.3, .8, .6], hemi: ['#d9ccff', '#7a5a9a'], hemiK: 1.1, fill: ['#ffe8d8', 1.5], fog: '#2a1a4c', near: 30, far: 160, env: .45, inside: 1 },
};
/** nuages cumulus : amas de sphères éclairées, bords rongés par du bruit */
export const cloudTex = v => once('cloud' + v, () => {
  const W = 512, H = 288, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data, B = [], n = 26 + v * 5;
  for (let i = 0; i < n; i++) { const u = rnd(i, v) * 2 - 1, r = (30 + 44 * rnd(i, v + 20)) * (1 - Math.abs(u) * .55); B.push([W / 2 + u * W * .36, H * .72 - r * .55 - rnd(i, v + 40) * 84 * (1 - u * u), r]); }
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const wx = (fbm(px * .03, py * .03, v, 4) - .5) * 46 + (fbm(px * .1, py * .1, v + 5, 3) - .5) * 16, wy = (fbm(px * .03 + 40, py * .03, v, 4) - .5) * 40 + (fbm(px * .1, py * .1 + 30, v + 5, 3) - .5) * 14, X = px + wx, Y = py + wy; let z = 0, bi = 0, cov = 0;
    for (let i = 0; i < n; i++) { const b = B[i], q = b[2] * b[2] - (X - b[0]) ** 2 - (Y - b[1]) ** 2; if (q > 0) { const h = Math.sqrt(q) + b[2] * .25; cov += q / (b[2] * b[2]); if (h > z) { z = h; bi = i; } } }
    const base = smooth(H * .86, H * .68, py + wy * .5), a = clamp(cov * 2.4) * base; if (a <= 0) continue; const b = B[bi], nx = (X - b[0]) / b[2], ny = (Y - b[1]) / b[2]; let l = .62 - ny * .42 - nx * .22 + clamp(cov * .16) * .25; l -= smooth(H * .5, H * .8, py) * .5; l += (fbm(px * .07, py * .07, 9, 3) - .5) * .25; l = clamp(l);
    const k = (py * W + px) * 4; d[k] = 255 * l; d[k + 1] = 0; d[k + 2] = 0; d[k + 3] = 255 * a * a * (3 - 2 * a);
  }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return keep(t);
});
const skyGeo = () => once('skyGeo', () => keep(new THREE.SphereGeometry(1, 48, 32)));
export function skyDome(M) {
  const u = { top: M.top, mid: M.mid, hor: M.hor, sunC: M.sun }; const un = { dir: { value: new THREE.Vector3(...M.dir).normalize() }, stars: { value: M.stars || 0 }, inside: { value: M.inside || 0 }, time: { value: 0 } }; for (const k in u) un[k] = { value: new THREE.Color(u[k]) };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: un, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * vec4(mat3(modelViewMatrix) * position * 100., 1.); gl_Position.z = gl_Position.w * .9999; }',
    fragmentShader: `varying vec3 d; uniform vec3 top, mid, hor, sunC, dir; uniform float stars, inside, time; float h(vec3 p){ return fract(sin(dot(p, vec3(12.98,78.23,45.16))) * 43758.5); }
    void main(){ vec3 n = normalize(d); float y = max(n.y, 0.); vec3 c = mix(hor, mid, smoothstep(-.02, .2, y)); c = mix(c, top, smoothstep(.12, .62, y)); float s = max(dot(n, dir), 0.); if (inside < .5) { c += sunC * (pow(s, 1400.) * 6. * (1. - stars) + pow(s, 60.) * .2 + pow(s, 9.) * .07); c += stars * pow(s, 3000.) * 4.; }
    if (stars > .5) { vec3 g = floor(n * 130.); float r = h(g); vec3 q = fract(n * 130.) - .5; c += step(.985, r) * smoothstep(.3, .0, length(q)) * smoothstep(.02, .3, n.y) * (.7 + .3 * sin(time * 2. + r * 900.)) * 1.3; } gl_FragColor = vec4(c, 1.); }` });
  const q = new THREE.Mesh(skyGeo(), m); q.frustumCulled = false; q.renderOrder = -100; q.name = 'sky'; return q;
}
export function clouds(M, o = {}) {
  const g = new THREE.Group(), n = o.n ?? 22, seed = o.seed || 0; for (let i = 0; i < n; i++) { const a = (i / n + rnd(i, seed) * .05) * Math.PI * 2, far = rnd(i, seed + 1), dist = 300 + far * 260, el = lerp(.03, .36, Math.pow((i * .618 + rnd(i, seed + 2) * .3) % 1, 1.25)), sz = (55 + rnd(i, seed + 3) * 75 + el * 170) * (o.s || 1);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { map: { value: cloudTex(Math.floor(rnd(i, seed + 4) * 5)) }, a: { value: new THREE.Color(M.cloud) }, b: { value: new THREE.Color(M.shade) }, h: { value: new THREE.Color(M.hor) }, f: { value: clamp(.34 - el * 2.4, 0, .34) }, fl: { value: rnd(i, seed + 5) > .5 ? 1 : 0 } },
      vertexShader: 'varying vec2 v; uniform float fl; void main(){ v = uv; if (fl > .5) v.x = 1. - v.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform sampler2D map; uniform vec3 a, b, h; uniform float f; void main(){ vec4 t = texture2D(map, v); if (t.a < .01) discard; vec3 c = mix(b, a * 1.06, smoothstep(.12, .72, t.r)); gl_FragColor = vec4(mix(c, h, f), t.a * .97); }' });
    const q = new THREE.Mesh(once('cloudGeo', () => keep(new THREE.PlaneGeometry(1, .5625))), m); q.position.set(Math.sin(a) * dist, el * dist, Math.cos(a) * dist); q.scale.setScalar(sz); q.lookAt(0, q.position.y * .3, 0); q.renderOrder = -90; q.userData.a = a; q.userData.d = dist; g.add(q); }
  g.tick = t => g.children.forEach(q => { const a = q.userData.a + t * .0016; q.position.x = Math.sin(a) * q.userData.d; q.position.z = Math.cos(a) * q.userData.d; q.lookAt(0, q.position.y * .3, 0); }); return g;
}
