/* Personnages en mode lisse (style Resort) : têtes rondes, visages simples, membres d'un seul trait. Mêmes traits et mêmes poses que la version pixel. */
(function () {
  const PI = Math.PI;
  /** tête, unités locales : rayon ~7, centre (0,0) */
  function head(g, ch, X, Y, o = {}) {
    const s = o.s || 1, f = o.flip ? -1 : 1, view = o.view || 'side', back = view === 'back', side = view === 'side', q = side ? 2 : 0, x = g.ctx, gear = o.gear, hs = ch.hair, hc = g.c(ch.hc), sk = g.c(ch.skin);
    const hd = g.mix(hc, 'ink', .28), hl = g.mix(hc, '#ffffff', .22), skd = g.mix(sk, '#b0523a', .22), dark = '#33262b';
    x.save(); x.translate(X + .5, Y + .5); x.scale(s * f, s); x.lineCap = 'round'; x.lineJoin = 'round';
    const ball = (cx, cy, rx, ry, c, a = 0) => { const b = Math.max(rx, ry), r = x.createRadialGradient(cx - rx * .3, cy - ry * .45, b * .1, cx, cy, b * 1.15); r.addColorStop(0, g.mix(c, '#ffffff', .2)); r.addColorStop(.5, c); r.addColorStop(1, g.mix(c, 'ink', .16)); x.fillStyle = r; x.beginPath(); x.ellipse(cx, cy, rx, ry, a, 0, 7); x.fill(); };
    const el = (cx, cy, rx, ry, c, a = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, rx, ry, a, 0, 7); x.fill(); }, st = (c, w, fn) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); fn(); x.stroke(); }, rr = (a, b, w, h, r, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
    const grad = (c, y0 = -8, y1 = 2) => { const r = x.createLinearGradient(0, y0, 0, y1); r.addColorStop(0, g.mix(c, '#ffffff', .2)); r.addColorStop(.55, c); r.addColorStop(1, g.mix(c, 'ink', .14)); return r; };
    /** calotte : arc du crâne + ligne de cheveux/chapeau. line(x) trace de droite à gauche */
    const cap = (rx, ry, cy, yb, c, line) => { x.fillStyle = grad(c); x.beginPath(); const a = Math.asin(Math.max(-1, Math.min(1, (yb - cy) / ry))); x.ellipse(0, cy, rx, ry, 0, PI - a, 2 * PI + a); line ? line() : 0; x.closePath(); x.fill(); };
    const hat = ['helmet', 'moto', 'chef', 'toque', 'swim', 'goggles', 'cap'].includes(gear), long = hs === 'long', bob = hs === 'bob';
    // --- derrière le visage
    if (long) { if (back) rr(-7.6, -3, 15.2, 13, 5, hd); else if (side) rr(-8.2, -4, 8.4, 13.6, 4, hd); else { rr(-7.9, -4, 15.8, 13, 5, hd); } }
    if (bob) { if (side) rr(-8.2, -5, 9.4, 11.6, 4.6, hd); else rr(-8, -5, 16, 11.6, 5, hd); }
    if (hs === 'pony') { if (side) { el(-8.6, 0, 2.6, 5.4, hd, .35); el(-8.8, -1, 1.9, 4, hc, .35); } else if (back) { ball(0, 3, 2.6, 5.4, hc); } else ball(7, -1, 2.4, 4.6, hd, -.3); }
    if (hs === 'bun' && !['helmet', 'moto', 'chef', 'toque', 'swim', 'goggles'].includes(gear)) ball(side ? -3.4 : 0, -8.4, 3.4, 3.1, hc);
    if (hs === 'curly' && !hat) for (let i = 0; i < 9; i++) { const a = PI + (i / 8) * PI; ball(Math.cos(a) * 6.6, -1.6 + Math.sin(a) * 6.2, 2.7, 2.6, hc); }
    if (back) {
      if (hs === 'bald') { ball(0, 0, 6.9, 6.9, sk); x.save(); x.beginPath(); x.rect(-9, 1, 18, 8); x.clip(); el(0, 0, 7.1, 6.9, hc); x.restore(); }
      else { el(-6.6, 1, 1.3, 1.7, sk); el(6.6, 1, 1.3, 1.7, sk); ball(0, -.3, 7.2, 7.2, hc); if (!long && !bob) { x.save(); x.beginPath(); x.rect(-9, 4.6, 18, 5); x.clip(); el(0, 0, 6.5, 6.8, sk); x.restore(); } }
      if (hs === 'pony') ball(0, 3, 2.5, 5, hc);
    } else {
      if (side) ball(-1.5, -.2, 6.4, 6.6, hs === 'bald' ? sk : hc);       // arrière du crâne
      ball(side ? .5 : 0, .1, side ? 6.5 : 6.9, 6.8, sk);                  // visage
      if (side) { el(-3.6, 1.1, 1.5, 1.9, sk); el(-3.5, 1.2, .8, 1.1, skd); } else { el(-6.9, .9, 1.3, 1.8, sk); el(6.9, .9, 1.3, 1.8, sk); }
      x.globalAlpha *= .55; el(side ? .6 : -4.4, 2.7, 1.5, .95, '#ff8f86'); if (!side) el(4.4, 2.7, 1.5, .95, '#ff8f86'); else el(5.6, 2.7, .9, .9, '#ff8f86'); x.globalAlpha /= .55;
      if (ch.beard) { x.fillStyle = grad(hc, 0, 8); x.beginPath(); if (side) { x.moveTo(-3.4, 1.4); x.quadraticCurveTo(-3, 7.4, 2.4, 7.3); x.quadraticCurveTo(7, 7, 7, 2.6); x.quadraticCurveTo(4.6, 1.9, 2.8, 2.8); x.quadraticCurveTo(0, 2.4, -2, 1.2); } else { x.moveTo(-6.9, .8); x.quadraticCurveTo(-6.6, 7.7, 0, 7.7); x.quadraticCurveTo(6.6, 7.7, 6.9, .8); x.quadraticCurveTo(5, 2.7, 0, 2.3); x.quadraticCurveTo(-5, 2.7, -6.9, .8); } x.closePath(); x.fill(); }
      // yeux
      const ex = side ? [1.5, 5] : [-2.6, 2.6], ew = side ? [1, .85] : [1, 1], shut = o.eyes === 'closed' || (o.t !== undefined && o.t % 3.3 < .12), covered = ['goggles', 'moto'].includes(gear) || gear === 'swim', mood = o.mood || 'smile';
      if (!covered) ex.forEach((e, i) => { if (ch.glasses) { x.globalAlpha *= .5; el(e, -.1, 1.95, 1.8, '#ffffff'); x.globalAlpha /= .5; } if (shut) st(dark, .6, () => { x.moveTo(e - 1, .1); x.quadraticCurveTo(e, .9, e + 1, .1); }); else { el(e, 0, .85 * ew[i], 1.35, dark); el(e + .22, -.5, .3, .42, '#ffffff'); }
        const lift = mood === 'open' ? -.5 : 0, tilt = mood === 'effort' ? .6 : mood === 'sad' ? -.6 : 0, d = side ? 1 : (i ? 1 : -1); st(g.mix(hc, dark, hs === 'bald' ? .15 : .4), .65, () => { x.moveTo(e - 1.05, -2.6 + lift - tilt * d * .5); x.quadraticCurveTo(e, -3.1 + lift, e + 1.05, -2.6 + lift + tilt * d * -.5 * -1); }); });
      if (ch.glasses && !covered) { ex.forEach(e => st('#4a4a60', .5, () => { x.moveTo(e + 1.95, -.1); x.ellipse(e, -.1, 1.95, 1.8, 0, 0, 7); })); st('#4a4a60', .5, () => { x.moveTo(ex[0] + 1.9, -.4); x.lineTo(ex[1] - 1.9, -.4); if (side) { x.moveTo(ex[0] - 1.9, -.4); x.lineTo(-3, .2); } }); }
      const nx = side ? 3.9 : 0; st(skd, .6, () => { x.moveTo(nx - .5, 1.7); x.quadraticCurveTo(nx + .2, 2.3, nx + .8, 1.7); });
      const mx = side ? 3.3 : 0; if (mood === 'open') { x.fillStyle = '#8e2b36'; x.beginPath(); x.ellipse(mx, 4.2, 1.8, 1.5, 0, 0, 7); x.fill(); el(mx, 5, 1.1, .55, '#f07f86'); rr(mx - 1.1, 2.85, 2.2, .6, .25, '#fff'); } else if (mood === 'sad') st('#8e2b36', .65, () => { x.moveTo(mx - 1.4, 4.8); x.quadraticCurveTo(mx, 3.5, mx + 1.4, 4.8); }); else if (mood === 'effort') { rr(mx - 1.7, 3.3, 3.4, 1.7, .6, '#8e2b36'); rr(mx - 1.4, 3.5, 2.8, 1.2, .4, '#fff'); } else st('#8e2b36', .65, () => { x.moveTo(mx - 1.7, 3.6); x.quadraticCurveTo(mx, 5.3, mx + 1.7, 3.6); });
      if (ch.stache) { x.fillStyle = hs === 'bald' ? hc : hd; x.beginPath(); x.moveTo(mx, 2.5); x.quadraticCurveTo(mx + 1.6, 1.9, mx + 3, 3.6); x.quadraticCurveTo(mx + 1.2, 3.8, mx, 3.3); x.quadraticCurveTo(mx - 1.2, 3.8, mx - 3, 3.6); x.quadraticCurveTo(mx - 1.6, 1.9, mx, 2.5); x.fill(); }
      // --- cheveux devant
      if (!['helmet', 'moto', 'swim', 'goggles', 'chef', 'toque'].includes(gear)) {
        if (hs === 'bald') { if (side) el(-5, .4, 1.9, 2.8, hc); else { el(-6.7, -.2, 1.3, 2.6, hc); el(6.7, -.2, 1.3, 2.6, hc); } }
        else if (hs === 'buzz') cap(7, 7, -.1, -1.6, g.mix(hc, sk, .12), () => { x.quadraticCurveTo(6, -4.4, 1.5, -4.4); x.quadraticCurveTo(-3, -4.4, side ? -4.4 : -6, -2.4); });
        else {
          if (side) { x.fillStyle = hc; x.beginPath(); x.moveTo(-7.4, -2); x.lineTo(-7.2, long || bob ? 5 : 2.4); x.quadraticCurveTo(-5.4, long || bob ? 6 : 3.4, -4.9, 1); x.lineTo(-3.4, -3.6); x.closePath(); x.fill(); }
          else if (long || bob) { rr(-7.7, -4, 2.7, long ? 12 : 9, 1.3, hc); rr(5, -4, 2.7, long ? 12 : 9, 1.3, hc); }
          const L = { side: () => { x.quadraticCurveTo(7, -4, 5.4, -3.2); x.quadraticCurveTo(1, -2.4, -2.6, -5); x.quadraticCurveTo(-5.4, -4, -6.4, -1); }, messy: () => { x.lineTo(6.2, -3.6); x.lineTo(4.4, -2.6); x.lineTo(3, -4.2); x.lineTo(1, -2.8); x.lineTo(-.8, -4.4); x.lineTo(-3, -3); x.lineTo(-4.6, -4); }, curly: () => { for (let i = 0; i < 5; i++) x.quadraticCurveTo(5.8 - i * 2.4, -2.2, 4.4 - i * 2.4, -3.7); } }[hs] || (() => { x.quadraticCurveTo(6.2, -4.1, 2, -4.1); x.quadraticCurveTo(-1.5, -4.1, -3.4, -3); x.quadraticCurveTo(-5.6, -2.6, -6.4, -.6); });
          cap(7.45, 7.3, -.7, -1, hc, L);
          if (hs === 'messy') { x.fillStyle = hc; x.beginPath(); x.moveTo(-6.2, -4.6); x.quadraticCurveTo(-7.4, -7.4, -5.4, -8.4); x.quadraticCurveTo(-4.6, -7.4, -3.4, -7.6); x.quadraticCurveTo(-2.6, -9.6, -.2, -9.6); x.quadraticCurveTo(.2, -8.4, 1.6, -8.1); x.quadraticCurveTo(3, -9.3, 5, -8.2); x.quadraticCurveTo(4.6, -6.6, 5.4, -4.8); x.closePath(); x.fill(); }
          if (hs === 'side') ball(3.2, -5.7, 4.2, 2.1, hc, .2); if (hs === 'curly') for (const [a, b] of [[-5, -5], [-1.8, -7.2], [2, -7.2], [5.2, -4.8]]) ball(a, b, 2.5, 2.3, hc);
          st(hl, .8, () => { x.moveTo(-4.4, -5.4); x.quadraticCurveTo(-2.6, -7, -.2, -7); });
        }
      }
    }
    // --- chapeaux
    const gc = g.c(o.gearC || ch.top), gd = g.mix(gc, 'ink', .28), w8 = '#ffffff';
    if (gear === 'toque') { cap(7.7, 8, -.9, -2.2, gc); rr(-7.9, -4.2, 15.8, 3.2, 1.5, g.mix(gc, w8, .72)); ball(0, -9.6, 2.2, 2.1, w8); }
    if (gear === 'helmet') { cap(8, 8, -.7, -1.8, gc); rr(-8.1, -3, 16.2, 1.7, .8, gd); st(g.mix(gc, w8, .7), 1.1, () => { x.moveTo(-3.6, -6.6); x.quadraticCurveTo(0, -8.2, 3.6, -6.6); }); }
    if (gear === 'moto') { ball(0, -.4, 8.4, 8.3, gc); if (back) rr(-1.1, -8.4, 2.2, 13, 1, g.mix(gc, w8, .6)); else { rr(side ? -.6 : -6, -3.4, side ? 8.8 : 12, 6.6, 3, '#2a3d5c'); st('#a9dcff', .9, () => { x.moveTo(side ? 3 : -3.6, -1.9); x.quadraticCurveTo(side ? 4.6 : -1, -2.5, side ? 6.4 : 1, -1.9); }); } }
    if (gear === 'cap' || gear === 'visor') { if (gear === 'cap') cap(7.7, 7.8, -.9, -2.6, gc); else rr(-7.6, -4.6, 15.2, 2.2, 1.1, gc); if (!back) { x.fillStyle = gd; x.beginPath(); if (side) x.ellipse(7.4, -2.9, 4.6, 1.2, .06, 0, 7); else x.ellipse(0, -2.7, 6.4, 1.7, 0, 0, 7); x.fill(); } }
    if (gear === 'chef') { ball(-4.2, -10.6, 3.9, 3.7, w8); ball(4.2, -10.6, 3.9, 3.7, w8); ball(0, -12, 4.6, 4.2, w8); rr(-6.6, -9.6, 13.2, 6.2, 1.2, '#f7fafd'); rr(-6.8, -5, 13.6, 2, 1, '#dde8f1'); }
    if (gear === 'swim') { cap(7.35, 7.4, -.3, -1.8, gc); if (!back) { const gx = side ? [2.2, 5.5] : [-2.7, 2.7]; st('#2a3d5c', .8, () => { x.moveTo(-6.8, -.6); x.lineTo(gx[1], -.4); }); gx.forEach(e => { el(e, 0, 2, 1.6, '#2a3d5c'); el(e, 0, 1.4, 1.05, '#7fd3ff'); }); } }
    if (gear === 'goggles') { cap(8, 8, -.7, -1.8, gc); if (!back) { rr(side ? -.8 : -6.2, -3, side ? 8.6 : 12.4, 5, 2.3, '#2a3d5c'); rr(side ? .2 : -5.2, -2.1, side ? 6.8 : 10.4, 3.2, 1.6, '#ffa24a'); st('#ffe0b0', .7, () => { x.moveTo(side ? 3.6 : 1.6, -1.3); x.lineTo(side ? 5.6 : 3.8, -1.3); }); } }
    if (gear === 'phones') { st('#33405a', 1.4, () => x.arc(0, -.6, 8, PI * 1.02, PI * 1.98)); ball(side ? -2.6 : -7.6, .6, 2.3, 3, gc); if (!side) ball(7.6, .6, 2.3, 3, gc); }
    if (gear === 'band') rr(-7.4, -4.6, 14.8, 2.2, 1, gc);
    x.restore();
  }

  /** corps : même ordre de dessin et mêmes articulations que la version pixel */
  function body(g, ch, j, o) {
    const s = o.s || 1, x = g.ctx, view = o.view || 'side', side = view === 'side', top = g.c(o.top || ch.top), pants = g.c(o.pants || ch.pants), sk = g.c(ch.skin), dk = c => g.mix(c, 'ink', .2), shoe = g.c(o.shoes || '#4a5568'), lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    const tube = (pts, c, w, hi = true) => { x.lineCap = 'round'; x.lineJoin = 'round'; const go = (dx, dy) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0] + .5 + dx, p[1] + .5 + dy) : x.moveTo(p[0] + .5 + dx, p[1] + .5 + dy)); x.stroke(); }; x.strokeStyle = c; x.lineWidth = w; go(0, 0); if (hi && w > 2) { const a = x.globalAlpha; x.globalAlpha = a * .22; x.strokeStyle = '#ffffff'; x.lineWidth = w * .3; go(-w * .14, -w * .16); x.globalAlpha = a; } };
    const arm = (a, e, h, far) => { const c = far ? dk(top) : top, k = far ? g.mix(sk, '#b0523a', .2) : sk; if (o.bare) { tube([a, e, h], k, 3.5 * s); tube([a, lerp(a, e, .55)], c, 4.2 * s); } else tube([a, e, lerp(e, h, .82)], c, 3.9 * s); g._ball(h[0], h[1], 2.15 * s, 2.15 * s, o.gloves || k); };
    const leg = (a, k, ft, far) => { const c = far ? dk(pants) : pants, kk = far ? g.mix(sk, '#b0523a', .2) : sk, sc = far ? dk(shoe) : shoe; if (o.shorts) { tube([a, k, ft], kk, 3.9 * s); tube([a, lerp(a, k, .72)], c, 5 * s); } else tube([a, k, lerp(k, ft, .9)], c, 4.6 * s); if (!side) g._ball(ft[0], ft[1] + .4 * s, 2.7 * s, 2 * s, sc); else { const an = Math.atan2(ft[1] - k[1], ft[0] - k[0]), f = o.flip ? -1 : 1, nx = Math.sin(an) * f, ny = -Math.cos(an) * f; tube([ft, [ft[0] + nx * 3 * s, ft[1] + ny * 3 * s]], sc, 3.5 * s); } };
    if (o.behind) o.behind(j);
    if (side) arm(j.shB, j.elB, j.handB, true); else if (view === 'back') { arm(j.shB, j.elB, j.handB); arm(j.shF, j.elF, j.handF); }
    leg(j.hipB, j.kneeB, j.footB, side); leg(j.hipF, j.kneeF, j.footF);
    // torse : poire douce
    const [hx, hy] = j.hip, [nx, ny] = j.neck, w = (side ? 7 : 8.6) * s; tube([[nx, ny], lerp(j.neck, j.head, .5)], g.mix(sk, '#b0523a', .18), 3 * s, false); tube([j.hip, lerp(j.hip, j.neck, .2)], pants, w * .92, false);
    { const L = Math.hypot(nx - hx, ny - hy) || 1, ux = (nx - hx) / L, uy = (ny - hy) / L, px = -uy, py = ux, P = (k, d) => [hx + .5 + ux * L * k + px * d, hy + .5 + uy * L * k + py * d], wb = w * .5, wt = w * (side ? .46 : .54), a = P(.14, -wb), b = P(.14, wb), c = P(.86, wt), d = P(.86, -wt), c1 = P(1.02, wt * .5), d1 = P(1.02, -wt * .5), cc = P(1.0, wt), dd = P(1.0, -wt), bb = P(.02, 0);
      const q = x.createLinearGradient(...P(.5, -wt), ...P(.5, wt)); const li = g.mix(top, '#ffffff', .16), da = g.mix(top, 'ink', .13), lf = P(.5, -wt)[0] < P(.5, wt)[0]; q.addColorStop(0, lf ? li : da); q.addColorStop(.5, top); q.addColorStop(1, lf ? da : li);
      x.fillStyle = q; x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(...bb, ...b); x.lineTo(...c); x.quadraticCurveTo(...cc, ...c1); x.lineTo(...d1); x.quadraticCurveTo(...dd, ...d); x.closePath(); x.fill(); }
    if (o.torso) o.torso(j);
    head(g, ch, j.head[0], j.head[1], { s, flip: o.flip, view, gear: o.gear, gearC: o.gearC, mood: o.mood, t: o.t, eyes: o.eyes });
    if (view === 'front') { arm(j.shB, j.elB, j.handB); arm(j.shF, j.elF, j.handF); } else if (side) arm(j.shF, j.elF, j.handF);
    if (o.front) o.front(j);
  }
  window.SmoothChar = { head, body };
})();
