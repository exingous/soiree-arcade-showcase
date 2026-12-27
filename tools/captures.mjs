// Captures du README : vraies parties jouées par les robots.   node tools/captures.mjs [partie/total]   -> docs/*.jpg
import { chromium } from 'playwright-core'; import fs from 'fs'; import path from 'path'; import os from 'os'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(root, 'docs'), [part, tot] = (process.argv[2] || '0/1').split('/').map(Number); fs.mkdirSync(out, { recursive: true });
const cache = path.join(os.homedir(), 'Library/Caches/ms-playwright'), dir = fs.readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell')).sort().pop(), sub = fs.readdirSync(path.join(cache, dir)).find(d => d.startsWith('chrome-'));
const b = await chromium.launch({ executablePath: path.join(cache, dir, sub, sub.includes('shell') ? 'chrome-headless-shell' : 'headless_shell'), args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.setDefaultTimeout(60000);
await p.goto(pathToFileURL(path.join(root, 'index.html')).href); await p.waitForFunction(() => window.App && App.etat()[0] === 'titre'); const photo = (n, q = 82) => p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: q });
// jeu : personnes, moment
const J = { nils: ['nils,freya', 30], emile: ['emile,ines', 12], basile: ['basile,perle', 8], sacha: ['sacha,hugo', 14], ines: ['ines,victor', 16], victor: ['victor,bruno', 8.5], oscar: ['oscar,flora', 12], flora: ['flora,anatole', 12], freya: ['freya,basile', 14], ziggy: ['ziggy,simone', 26], bruno: ['bruno,oscar', 9], maya: ['maya,nils', 40], hugo: ['hugo,emile', 10], anatole: ['anatole,odette', 14], odette: ['odette,sacha', 14], perle: ['perle,maya', 12], simone: ['simone,ziggy', 26] };
if (!part) { await p.waitForTimeout(1200); await photo('titre'); }
await p.evaluate(() => { App.manuel = true; App.son = false; });
for (const [id, [ids, t]] of Object.entries(J).filter((_, i) => i % tot === part)) {
  await p.evaluate(([id, ids]) => { App.ids = ids.split(','); App.joue(id, 3); }, [id, ids]); await p.waitForFunction(() => App.etat()[1] === 'compte');
  await p.evaluate(t => { const f = Robots.brancher(App.M, [.95, .75], 2); App.robot = () => f(); let n = 0; while (App.M.C.t < t && !App.M.over && n++ < 20000) { App.avance(1 / 60); if (n % 30 === 0 || t - App.M.C.t < .6) App.rend(); } App.rend(); }, t); await photo(id);
  if (id === 'freya') { await p.evaluate(() => { for (let i = 0; i < 20000 && App.etat()[0] !== 'resultats'; i++) App.avance(1 / 60); }); await p.waitForTimeout(300); await photo('resultats'); }
}
if (!part) { await p.evaluate(() => { App.manuel = false; App.ids = ['nils', 'freya']; App.menu(); }); await p.waitForTimeout(900); await photo('menu'); await p.evaluate(() => App.perso()); await p.waitForTimeout(500); await photo('personnages'); await p.evaluate(() => App.fiche('simone')); await p.waitForFunction(() => App.etat()[0] === 'fiche'); await p.waitForTimeout(2500); await photo('tutoriel'); }
await b.close(); console.log(errs.length ? 'ERREURS ' + [...new Set(errs)].join('\n') : 'OK ' + part + '/' + tot); if (errs.length) process.exitCode = 1;
