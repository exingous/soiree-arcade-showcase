/* Son : petit synthé maison (Web Audio), aucun fichier audio. Une scène déclare audio(s, a, b) : elle programme les sons dont le temps de scène est dans [a, b[. */
(function () {
  let ac, out, noise;
  function boot() { if (ac) { if (ac.state === 'suspended' && !Sound.fige) ac.resume(); return ac; } ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .5; out.connect(c); c.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return ac; }
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  /** offset = temps audio correspondant au temps de scène 0 */
  function kit(offset, bus) {
    const T = t => Math.max(ac.currentTime + .002, offset + t);
    const env = (t, a, peak, d) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(bus); return g; };
    const osc = (type, f, t, d, to) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to); o.start(t); o.stop(t + d + .05); return o; };
    const nz = (t, d, type, f, to, q = 1) => { const n = ac.createBufferSource(), fl = ac.createBiquadFilter(); n.buffer = noise; n.loop = true; fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; n.connect(fl); fl.connect(to); n.start(t); n.stop(t + d + .05); return fl; };
    return {
      kick(t) { t = T(t); const o = osc('sine', 150, t, .32, env(t, .003, .95, .3)); o.frequency.exponentialRampToValueAtTime(42, t + .13); },
      hat(t) { t = T(t); nz(t, .06, 'highpass', 8200, env(t, .002, .16, .05)); }, clap(t) { t = T(t); for (const d of [0, .012, .026]) nz(t + d, .14, 'bandpass', 1700, env(t + d, .002, .26, .13), .9); },
      bass(t, m, d = .2) { t = T(t); const g = env(t, .006, .42, d), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(180, t + d); f.connect(g); osc('sawtooth', hz(m), t, d, f); osc('sine', hz(m), t, d, g); },
      chord(t, ns, d = .4) { t = T(t); const g = env(t, .01, .15, d), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; f.connect(g); ns.forEach(n => { osc('sawtooth', hz(n), t, d, f); osc('sawtooth', hz(n) * 1.006, t, d, f); }); },
      lead(t, m, d = .18) { t = T(t); osc('square', hz(m), t, d, env(t, .005, .11, d)); }, beep(t, f = 660, d = .12) { t = T(t); osc('sine', f, t, d, env(t, .004, .3, d)); }, click(t) { t = T(t); osc('triangle', 1500, t, .04, env(t, .001, .3, .03)); },
      /** tension constante et sans repère : ne donne aucun indice sur le temps qui reste */
      tension(t, d = 4) { const t0 = T(t), g = ac.createGain(), e = offset + t + d; if (e <= t0 + .1) return; g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(.2, t0 + .25); g.gain.setValueAtTime(.2, Math.max(t0 + .26, e - .05)); g.gain.linearRampToValueAtTime(.0001, e); g.connect(bus); const n = e - t0; nz(t0, n, 'lowpass', 240, g, 1); osc('sine', 55, t0, n, g); osc('sine', 58.3, t0, n, g); },
      riser(t, d = 4) { t = T(t); const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.24, t + d); g.gain.linearRampToValueAtTime(.0001, t + d + .04); g.connect(bus); nz(t, d, 'bandpass', 300, g, 1.6).frequency.exponentialRampToValueAtTime(7000, t + d); osc('sawtooth', 90, t, d, g).frequency.exponentialRampToValueAtTime(760, t + d); },
      boom(t) { t = T(t); osc('sine', 90, t, 1.5, env(t, .004, 1, 1.4)).frequency.exponentialRampToValueAtTime(26, t + 1.1); nz(t, .9, 'lowpass', 1300, env(t, .003, .5, .8)); }, cheer(t, d = 2) { t = T(t); nz(t, d, 'bandpass', 1150, env(t, .25, .3, d), .7); nz(t, d, 'bandpass', 2300, env(t, .3, .12, d), 1.4); }, scratch(t) { t = T(t); const f = nz(t, .16, 'bandpass', 700, env(t, .01, .4, .14), 5); f.frequency.linearRampToValueAtTime(3200, t + .08); f.frequency.linearRampToValueAtTime(600, t + .16); },
    };
  }
  /** joueur : p = play(fnAudio, t) ; p.tick(t) à chaque image ; p.stop() */
  let vif; window.Sound = { boot, hz, kit, /** sons immédiats pendant une partie : Sound.live().beep(0) */ live() { boot(); return vif = vif || kit(0, out); }, play(fn, t) { boot(); const bus = ac.createGain(); bus.connect(out); let done = t, off = ac.currentTime - t; const s = kit(off, bus); let last = t; return { tick(now) { if (Math.abs(now - last) > .5) { off = ac.currentTime - now; done = now; } last = now; const to = now + .25; if (to > done) { fn(s, done, to); done = to; } }, stop() { bus.gain.setTargetAtTime(0, ac.currentTime, .03); setTimeout(() => bus.disconnect(), 300); } }; } };
})();
