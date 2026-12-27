/* Moteur de dessin pixel : 480x270 logique (x4 = 1080p, x8 = 4K, toujours entier).
   Deux calques : monde (passe par la palette du style) + interface (texte net). */
(function () {
  const W = 480, H = 270, R = Math.round, F = Math.floor;
  const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, R(v))).toString(16).padStart(2, '0')).join('');
  const raw = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  /* --- mode lisse (Themes.cur.smooth) : mêmes primitives, tracées en vectoriel à K fois la résolution ---
     Un tampon Px.mk garde ses dimensions logiques ; sa vraie résolution s'adapte au style au moment de getContext(). */
  const SM = 3, CP = CanvasRenderingContext2D.prototype, _draw = CP.drawImage, _setT = CP.setTransform;
  CP.drawImage = function (im, ...a) { const k = im && im._k; if (!k || k === 1) return _draw.call(this, im, ...a); if (a.length === 2) return _draw.call(this, im, a[0], a[1], im._lw, im._lh); if (a.length === 4) return _draw.call(this, im, ...a); return _draw.call(this, im, a[0] * k, a[1] * k, a[2] * k, a[3] * k, a[4], a[5], a[6], a[7]); };
  const hook = (x, k) => { x._k = k; x.setTransform = function (a, ...r) { if (typeof a !== 'number') return _setT.call(this, a); return _setT.call(this, a * k, ...r.map(v => v * k)); }; return x; };
  const mk = (w, h) => { const c = raw(w, h), get = c.getContext.bind(c); c._lw = w; c._lh = h; c._k = 1; let x; c.getContext = (t, o) => { const k = Themes.cur.smooth ? SM : 1; if (!x) x = get(t, o); if (c._k !== k || !x._k) { if (c._k !== k) { c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); c._k = k; } hook(x, k); x.setTransform(1, 0, 0, 1, 0, 0); } return x; }; return c; };
  const NU = { S: 9, M: 15.5, L: 11, XL: 20, XXL: 35 };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const txtCache = new Map(), mixC = new Map();

  class Px {
    constructor(w = W, h = H) {
      this.w = this.lw = w; this.h = this.lh = h; this.K = 0; this.insets = []; this._alloc();
    }
    _alloc() {
      const sm = !!Themes.cur.smooth, k = sm ? (this.k || SM) : 1; if (this.K === k) return; this.K = k; const one = o => { const c = raw(Math.ceil(this.lw * k), Math.ceil(this.lh * k)); c._k = k; c._lw = this.lw; c._lh = this.lh; return [c, hook(c.getContext('2d', o), k)]; };
      [this.world, this.wc] = one(sm ? undefined : { willReadFrequently: true }); [this.uiC, this.uc] = one(); this.ctx = this.wc;
    }
    get sm() { return Themes.cur.smooth; }
    begin() { this._alloc(); this.insets = []; for (const x of [this.wc, this.uc]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, this.lw, this.lh); } this.ctx = this.wc; }
    /** couleur : nom de palette ('snow') ou '#hex' */
    c(n) { return n[0] === '#' ? n : (Themes.cur.c[n] || '#ff00ff'); }
    /** mélange deux couleurs, t 0..1 */
    mix(a, b, t) { a = this.c(a); b = this.c(b); const key = a + b + t, m = mixC.get(key); if (m) return m; const r = this._mix(a, b, t); if (mixC.size > 6000) mixC.clear(); mixC.set(key, r); return r; }
    _mix(a, b, t) { const x = hx(this.c(a)), y = hx(this.c(b)); return toHex(x.map((v, i) => v + (y[i] - v) * t)); }
    shade(a, t = .3) { return this.mix(a, 'ink', t); }
    tint(a, t = .3) { return this.mix(a, 'white', t); }
    /** hasard stable 0..1 (même i = même valeur, donc pas de scintillement) */
    rnd(i, s = 0) { const v = Math.sin(i * 127.1 + s * 311.7 + 74.7) * 43758.5453; return v - F(v); }

    rect(x, y, w, h, c) { if (this.sm) { const s = v => R(v * SM) / SM, X = s(x), Y = s(y); this.ctx.fillStyle = this.c(c); this.ctx.fillRect(X, Y, s(x + w) - X || .34, s(y + h) - Y || .34); return; } this.ctx.fillStyle = this.c(c); this.ctx.fillRect(R(x), R(y), R(w), R(h)); }
    px(x, y, c) { this.rect(x, y, 1, 1, c); }
    frame(x, y, w, h, c, t = 1) { this.rect(x, y, w, t, c); this.rect(x, y + h - t, w, t, c); this.rect(x, y, t, h, c); this.rect(x + w - t, y, t, h, c); }
    /** rectangle à coins coupés */
    round(x, y, w, h, c, r = 2) { if (this.sm) { this.ctx.fillStyle = this.c(c); this.ctx.beginPath(); this.ctx.roundRect(x, y, Math.max(.3, w), Math.max(.3, h), Math.min(r * 1.9, w / 2, h / 2)); this.ctx.fill(); return; } this.ctx.fillStyle = this.c(c); x = R(x); y = R(y); w = R(w); h = R(h); r = Math.min(r, F(h / 2), F(w / 2)); for (let i = 0; i < r; i++) { const d = r - F(Math.sqrt(r * r - (r - i - .5) ** 2) + .5); this.ctx.fillRect(x + d, y + i, w - 2 * d, 1); this.ctx.fillRect(x + d, y + h - 1 - i, w - 2 * d, 1); } this.ctx.fillRect(x, y + r, w, h - 2 * r); }
    line(x0, y0, x1, y1, c, th = 1) {
      if (this.sm) { const x = this.ctx; x.lineCap = 'round'; x.strokeStyle = this.c(c); x.lineWidth = th >= 4 ? th + .6 : th * .95; x.beginPath(); x.moveTo(x0 + .5, y0 + .5); x.lineTo(x1 + .51, y1 + .5); x.stroke();
        if (th >= 4 && x !== this.uc && x.globalAlpha > .9) { const o = x.globalAlpha; x.globalAlpha = o * .3; x.strokeStyle = this.mix(c, 'white', .7); x.lineWidth = th * .34; x.beginPath(); x.moveTo(x0 + .5 - th * .14, y0 + .5 - th * .17); x.lineTo(x1 + .5 - th * .14, y1 + .5 - th * .17); x.stroke(); x.globalAlpha = o; } return; }
      this.ctx.fillStyle = this.c(c); const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), o = (th - 1) / 2;
      if (th >= 4) { for (let i = 0; i <= n; i++) this._disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, th / 2); return; }
      for (let i = 0; i <= n; i++) this.ctx.fillRect(R(x0 + (x1 - x0) * i / n - o), R(y0 + (y1 - y0) * i / n - o), R(th), R(th));
    }
    _disc(cx, cy, r) { const a = Math.ceil(r); cx = R(cx); cy = R(cy); for (let y = -a; y <= a; y++) { const k = r * r - y * y; if (k < 0) continue; const w = F(Math.sqrt(k)); this.ctx.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }
    /** volume doux : dégradé en boule (mode lisse) */
    _ball(cx, cy, rx, ry, c) { const x = this.ctx, big = Math.max(rx, ry); x.beginPath(); x.ellipse(cx + .5, cy + .5, Math.max(.2, rx), Math.max(.2, ry), 0, 0, 7); if (big >= 2.6 && big < 70 && Math.min(rx, ry) / big > .34 && x !== this.uc && x.globalAlpha > .9) { const q = x.createRadialGradient(cx - rx * .35, cy - ry * .45, big * .08, cx, cy, big * 1.12); q.addColorStop(0, this.mix(c, 'white', .3)); q.addColorStop(.45, this.c(c)); q.addColorStop(1, this.mix(c, 'ink', .2)); x.fillStyle = q; } else x.fillStyle = this.c(c); x.fill(); }
    circ(cx, cy, r, c) { if (this.sm) return this._ball(cx, cy, r + .45, r + .45, c); this.ctx.fillStyle = this.c(c); this._disc(cx, cy, r + .3); }
    ell(cx, cy, rx, ry, c) { if (this.sm) return this._ball(cx, cy, rx + .45, ry + .45, c); this.ctx.fillStyle = this.c(c); cx = R(cx); cy = R(cy); const a = Math.ceil(ry); for (let y = -a; y <= a; y++) { const k = 1 - (y * y) / (ry * ry + .3); if (k < 0) continue; const w = R(rx * Math.sqrt(k)); this.ctx.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }
    ring(cx, cy, r, c, th = 1, a0 = 0, a1 = Math.PI * 2) { if (this.sm) { const x = this.ctx; x.strokeStyle = this.c(c); x.lineWidth = th; x.lineCap = 'round'; x.beginPath(); x.arc(cx + .5, cy + .5, Math.max(.2, r), Math.min(a0, a1), Math.max(a0, a1)); x.stroke(); return; } const n = Math.ceil(r * Math.abs(a1 - a0) * 1.4) + 1; this.ctx.fillStyle = this.c(c); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; this.ctx.fillRect(R(cx + Math.cos(a) * r - (th - 1) / 2), R(cy + Math.sin(a) * r - (th - 1) / 2), th, th); } }
    /** polygone rempli : pts = [[x,y],...] */
    poly(pts, c) {
      if (this.sm) { const x = this.ctx; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fillStyle = this.c(c); x.fill(); if (x.globalAlpha > .95) { x.lineJoin = 'round'; x.lineWidth = .9; x.strokeStyle = x.fillStyle; x.stroke(); } return; }
      this.ctx.fillStyle = this.c(c); let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      y0 = Math.max(R(y0), -400); y1 = Math.min(R(y1), 700);
      for (let y = y0; y <= y1; y++) { const xs = [], yy = y + .5; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yy) !== (b[1] <= yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) { const l = R(xs[i]), r = R(xs[i + 1]); this.ctx.fillRect(l, y, Math.max(1, r - l), 1); } }
    }
    /** dégradé vertical par bandes, tramé si le style le permet */
    grad(x, y, w, h, cols, steps) {
      const th = Themes.cur; x = R(x); y = R(y); w = R(w); h = R(h);
      if (this.sm) { const q = this.ctx.createLinearGradient(0, y, 0, y + h); if (cols.length === 1) cols = [cols[0], cols[0]]; cols.forEach((k, i) => q.addColorStop(i / (cols.length - 1), this.c(k))); this.ctx.fillStyle = q; this.ctx.fillRect(x, y, w, h); return; }
      const n = steps || (th.flat ? cols.length : Math.max(cols.length, Math.min(14, F(h / 7))));
      const pal = []; for (let i = 0; i < n; i++) { const f = n === 1 ? 0 : i / (n - 1) * (cols.length - 1), k = Math.min(cols.length - 2, F(f)); pal.push(cols.length === 1 ? this.c(cols[0]) : this.mix(cols[k], cols[k + 1], f - k)); }
      if (!th.dither) { for (let i = 0; i < n; i++) { const a = R(h * i / n), b = R(h * (i + 1) / n); this.rect(x, y + a, w, b - a, pal[i]); } return; }
      for (let r = 0; r < h; r++) { const f = r / h * n - .5, k = Math.max(0, Math.min(n - 1, F(f))), fr = f < 0 ? 0 : f - k; this.ctx.fillStyle = pal[k]; this.ctx.fillRect(x, y + r, w, 1); if (k + 1 < n && fr > .25) { this.ctx.fillStyle = pal[k + 1]; const row = (r & 3) * 4; for (let q = 0; q < 4; q++) if (BAYER[row + q] / 16 < fr - .2) for (let xx = x + q; xx < x + w; xx += 4) this.ctx.fillRect(xx, y + r, 1, 1); } }
    }
    alpha(a, fn) { const o = this.ctx.globalAlpha; this.ctx.globalAlpha = o * a; fn(); this.ctx.globalAlpha = o; }
    at(dx, dy, fn) { const q = this.sm ? SM : 1; this.ctx.save(); this.ctx.translate(R(dx * q) / q, R(dy * q) / q); fn(); this.ctx.restore(); }
    clip(x, y, w, h, fn) { const cs = [this.wc, this.uc]; for (const k of cs) { k.save(); k.beginPath(); k.rect(R(x), R(y), R(w), R(h)); k.clip(); } fn(); for (const k of cs) k.restore(); }
    /** dessine dans le calque interface (au-dessus de tout, jamais altéré par la palette) */
    ui(fn) { const o = this.ctx; if (o !== this.uc) { this.uc.save(); _setT.call(this.uc, o.getTransform()); this.ctx = this.uc; fn(); this.uc.restore(); this.ctx = o; } else fn(); }
    /** ombre au sol */
    shadow(cx, cy, rx, ry = 2) { this.alpha(Themes.cur.shadow, () => this.ell(cx, cy, rx, ry, 'ink')); }

    /* --- texte ---  size: 'S' (8px) 'M' (16px, gros) 'L' (8px large, PressStart) 'XL' (16px PressStart) 'XXL' (32px) */
    _font(size) { return { S: ['Silk', 8], M: ['Silk', 16], L: ['PressStart', 8], XL: ['PressStart', 16], XXL: ['PressStart', 32] }[size] || ['Silk', 8]; }
    textW(s, size = 'S') { if (this.sm) { this.uc.font = `800 ${NU[size] || 9}px Nunito`; return Math.ceil(this.uc.measureText(String(s)).width); } const [f, p] = this._font(size); this.uc.font = `${p}px ${f}`; return Math.ceil(this.uc.measureText(String(s)).width); }
    _glyphs(s, size, col) {
      const key = size + col + s; let t = txtCache.get(key); if (t) return t;
      const [f, p] = this._font(size), w = Math.max(1, this.textW(s, size) + 2), h = R(p * 1.5), c = raw(w, h), x = c.getContext('2d', { willReadFrequently: true });
      x.font = `${p}px ${f}`; x.textBaseline = 'alphabetic'; x.fillStyle = col;
      // Press Start 2P rapetisse les majuscules accentuées : on dessine la lettre pleine + l'accent
      const big = f === 'PressStart', A = { É: ['E', [[4, -2], [3, -1]]], È: ['E', [[2, -2], [3, -1]]], À: ['A', [[2, -2], [3, -1]]], Ê: ['E', [[3, -2], [2, -1], [4, -1]]], Ô: ['O', [[3, -2], [2, -1], [4, -1]]], Û: ['U', [[3, -2], [2, -1], [4, -1]]] }, u = p / 8;
      x.fillText(big ? [...String(s)].map(q => A[q] ? A[q][0] : q).join('') : s, 1, R(p * 1.15)); if (big) [...String(s)].forEach((q, i) => A[q] && A[q][1].forEach(([a, b]) => x.fillRect(1 + i * p + a * u, R(p * 1.15) - 7 * u + b * u, 2 * u, u)));
      const d = x.getImageData(0, 0, w, h); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; x.putImageData(d, 0, 0);
      if (document.fonts.check(`${p}px ${f}`)) { if (txtCache.size > 3000) txtCache.clear(); txtCache.set(key, c); } return c;
    }
    /** y = haut des majuscules. o: {c, size, align:'left|center|right', outline:'ink', max:largeur} — toujours dans le calque interface */
    text(s, x, y, o = {}) {
      s = String(s); let size = o.size || 'S'; const order = ['XXL', 'XL', 'M', 'L', 'S'];
      if (o.max) while (this.textW(s, size) > o.max && size !== 'S') size = order[order.indexOf(size) + 1];
      if (this.sm) {
        const w = this.textW(s, size), p = NU[size], cp = { S: 5, M: 10, L: 7, XL: 14, XXL: 28 }[size], Y = y + cp / 2 + p * .353, X = x + (o.align === 'center' ? -w / 2 : o.align === 'right' ? -w : 0);
        this.ui(() => { const k = this.ctx; k.font = `800 ${p}px Nunito`; k.textBaseline = 'alphabetic'; k.lineJoin = 'round'; if (o.outline) { k.strokeStyle = this.c(o.outline); k.lineWidth = Math.max(2.4, p * .2); k.strokeText(s, X, Y); } k.fillStyle = this.c(o.c || (o.outline ? 'white' : 'uiFg')); k.fillText(s, X, Y); }); return w;
      }
      const w = this.textW(s, size), p = this._font(size)[1], cap = this._font(size)[0] === 'Silk' ? R(p * .625) : R(p * .875);
      const dx = o.align === 'center' ? -w / 2 : o.align === 'right' ? -w : 0, X = R(x + dx) - 1, Y = R(y) - (R(p * 1.15) - cap);
      this.ui(() => { if (o.outline) { const g = this._glyphs(s, size, this.c(o.outline)); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) this.ctx.drawImage(g, X + a, Y + b); } this.ctx.drawImage(this._glyphs(s, size, this.c(o.c || (o.outline ? 'white' : 'uiFg'))), X, Y); });
      return w;
    }

    /** incruste une autre scène dans un rectangle (écran de tutoriel). fn(px, t) ; dessinée entre le décor et l'interface */
    inset(fn, t, x, y, w, h, o = {}) { const p = this._sub || (this._sub = new Px(W, H)); p.begin(); fn(p, t); const c = this._ic || (this._ic = raw(W * 2, H * 2)); p.present(c); this.insets.push([c, x, y, w, h, o.r || 0]); }

    /** compose le tout dans le canvas visible */
    present(out) {
      const th = Themes.cur, o = out.getContext('2d'), k = out.width / this.w;
      if (th.lut) { const d = this.wc.getImageData(0, 0, this.w, this.h), a = new Uint32Array(d.data.buffer), L = th.lut; for (let i = 0; i < a.length; i++) { const v = a[i]; a[i] = L[(v >> 3 & 31) << 10 | (v >> 11 & 31) << 5 | (v >> 19 & 31)]; } this.wc.setTransform(1, 0, 0, 1, 0, 0); this.wc.putImageData(d, 0, 0); }
      o.imageSmoothingEnabled = !!th.smooth; o.imageSmoothingQuality = 'high'; o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.drawImage(this.world, 0, 0, out.width, out.height);
      if (th.glow) { o.save(); o.globalCompositeOperation = 'screen'; o.globalAlpha = th.glow; o.filter = `blur(${3 * k}px) saturate(1.6)`; o.drawImage(this.world, 0, 0, out.width, out.height); o.restore(); o.imageSmoothingEnabled = false; }
      for (const [c, x, y, w, h, r] of this.insets) { o.save(); if (r && th.smooth) { o.beginPath(); o.roundRect(x * k, y * k, w * k, h * k, r * k); o.clip(); } o.imageSmoothingEnabled = true; o.drawImage(c, x * k, y * k, w * k, h * k); o.restore(); }
      o.imageSmoothingEnabled = !!th.smooth; o.drawImage(this.uiC, 0, 0, out.width, out.height);
      if (th.scan && k >= 2) { o.fillStyle = `rgba(0,0,0,${th.scan})`; for (let y = 0; y < out.height; y += k) o.fillRect(0, y + k - Math.ceil(k / 3), out.width, Math.ceil(k / 3)); }
    }
  }
  window.Px = Px; Px.W = W; Px.H = H; Px.mk = mk; Px.raw = raw;
})();
