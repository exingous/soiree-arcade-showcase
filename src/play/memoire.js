/* Mémoire des scores. Trois filets : localStorage (principal), IndexedDB (copie automatique), fichier à télécharger (Sauvegarder / Restaurer). */
(function () {
  const KEY = 'soiree-arcade-demo-resultats', cle = r => [r.at, r.game, r.player].join(), bon = r => r && typeof r.game === 'string' && Cast.all[r.player] && Games.list.some(g => g.id === r.game) && (r.type === 'time' || r.type === 'points') && (r.value === null || Number.isFinite(r.value));
  const lit = () => { try { const l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? l.filter(bon) : []; } catch (e) { return []; } };
  const fusion = (a, b) => { const vu = new Set(a.map(cle)); return [...a, ...b.filter(r => bon(r) && !vu.has(cle(r)) && vu.add(cle(r)))]; };
  let suivi = () => {}, vive = null;   // vive : la liste en mémoire, au cas où le navigateur refuse d'écrire
  const base = f => { try { const o = indexedDB.open('soiree-arcade-demo', 1); o.onupgradeneeded = () => o.result.createObjectStore('copie'); o.onsuccess = () => { const d = o.result; try { f(d.transaction('copie', 'readwrite').objectStore('copie')); } catch (e) {} setTimeout(() => d.close(), 2000); }; } catch (e) {} };
  const ecrit = l => { vive = l; try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) { console.warn('scores non enregistrés', e); } base(s => s.put(l, KEY)); return l; };
  const tout = () => { const l = lit(); return vive && vive.length > l.length ? fusion(l, vive) : l; };
  /** soirées livrées avec le jeu (dossier sauvegardes) : ajoutées une seule fois par navigateur, donc « Effacer » les efface pour de bon */
  const FAIT = KEY + '-integrees', integre = () => { try { const f = JSON.parse(localStorage.getItem(FAIT)) || [], S = window.Sauvegardes || {}, neuf = Object.keys(S).filter(k => !f.includes(k)); if (!neuf.length) return; localStorage.setItem(FAIT, JSON.stringify([...f, ...neuf])); suivi(ecrit(fusion(tout(), neuf.flatMap(k => S[k])))); } catch (e) { console.warn('sauvegarde non intégrée', e); } };
  window.Memoire = {
    lit,
    /** relit avant d'écrire : deux fenêtres ouvertes ne s'effacent pas l'une l'autre */
    ajoute: l => ecrit(fusion(tout(), l)), efface: () => ecrit([]),
    /** appelle f(liste) quand la copie de secours sert ou qu'une autre fenêtre change les scores */
    suit(f) { suivi = f; addEventListener('storage', e => { if (e.key === KEY) f(vive = lit()); }); if (localStorage.getItem(KEY)) setTimeout(integre); else { /* la copie de secours d'abord, pour ne pas l'écraser */ base(s => { const q = s.get(KEY); q.onsuccess = () => { if (Array.isArray(q.result) && q.result.length) f(ecrit(fusion(tout(), q.result))); integre(); }; }); setTimeout(integre, 2500); } if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => 0); },
    exporte() { const d = new Date(), z = n => String(n).padStart(2, '0'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ jeu: 'soiree-arcade', resultats: tout() }, null, 1)], { type: 'application/json' })); a.download = `scores-soiree-arcade-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}-${z(d.getHours())}h${z(d.getMinutes())}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); },
    /** ajoute les scores d'un fichier sans rien perdre ; f(nombre ajouté, -1 = illisible) */
    importe(f) { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = async () => { try { const o = JSON.parse(await i.files[0].text()), l = Array.isArray(o) ? o : o.resultats; if (!Array.isArray(l)) throw 0; const n = tout().length, r = ecrit(fusion(tout(), l)); suivi(r); f(r.length - n); } catch (e) { f(-1); } }; i.click(); },
  };
})();
