/* Pointage pondéré : chaque jeu vaut 100 points. Le record = 100, les autres = leur % du record. */
(function () {
  const pct = (type, best, v) => v == null || !best ? 0 : Math.max(0, Math.min(100, Math.round(1000 * (type === 'time' ? best / v : v / best)) / 10));
  window.Score = {
    pct,
    /** results: [{game, type, player, value}] (value null = pas fini à temps = 0 point) -> classement d'un jeu (meilleur essai de chaque personne) */
    board(results, game) { const r = results.filter(x => x.game === game); if (!r.length) return []; const type = r[0].type, better = (a, b) => b === null ? a !== null : a !== null && (type === 'time' ? a < b : a > b), m = {}; r.forEach(x => { if (m[x.player] === undefined || better(x.value, m[x.player])) m[x.player] = x.value; }); const l = Object.entries(m).map(([player, value]) => ({ player, value })).sort((a, b) => better(a.value, b.value) ? -1 : a.value === b.value ? 0 : 1); return l.map(x => ({ ...x, pts: pct(type, l[0].value, x.value) })); },
    /** total de toutes les parties */
    global(results) { const t = {}; [...new Set(results.map(r => r.game))].forEach(g => this.board(results, g).forEach(({ player, pts }) => { (t[player] = t[player] || { player, total: 0, played: 0 }).total += pts; t[player].played++; })); return Object.values(t).map(x => ({ ...x, total: Math.round(x.total * 10) / 10 })).sort((a, b) => b.total - a.total); },
  };
})();
