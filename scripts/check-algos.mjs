// Runs every film with its default values and with random ones, and checks that each step names a real line
// of the lesson's pseudocode. Run with: node scripts/check-algos.mjs
import fs from 'node:fs'; import path from 'node:path';
import { ROOT } from './parse.mjs';
import { DEMO_COUNT, DEMO_IDS } from '../src/demoIds.ts';
import { ALGOS, lineOf, readInput, run, startsBlock } from '../src/algos.ts';
const clean = s => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&');
const R = n => Math.floor(Math.random() * n); let bad = 0, films = 0, most = 0; const fail = m => { bad++; if (bad < 25) console.log('BAD', m); };
const sorted = a => a.every((x, i) => !i || a[i - 1] <= x), vals = r => r.cells.map(c => Number(c?.v));
for (const [doc, list] of Object.entries(ALGOS)) for (const l of ['fr', 'en']) {
  const html = fs.readFileSync(path.join(ROOT, `public/lessons/${l}/${doc}.html`), 'utf8');
  const blocks = [...html.matchAll(/<div class="algo"><div class="lines">(.*?)<\/div><\/div>/gs)].map(m => m[1].split(/<\/div>/).map(clean));
  for (const a of list) {
    const lines = blocks.find(b => startsBlock(b.join(' '), a.block)); if (!lines) { fail(`${doc} ${a.id}: no block "${a.block}"`); continue; }
    for (let k = 0; k < 150; k++) {
      const raw = Object.fromEntries(a.params.map(p => { if (!k) return [p.key, p.def]; const n = p.len ? p.len[0] + R(p.len[1] - p.len[0] + 1) : 1, x = () => p.min + R(p.max - p.min + 1);
        return [p.key, p.kind === 'int' ? String(x()) : p.kind === 'list' ? Array.from({ length: n }, x).join(' ') : Array.from({ length: n }, () => 'ABCAB'[R(5)]).join('')]; }));
      const q = readInput(a, raw); if (!('ok' in q)) { fail(`${a.id} refuses ${JSON.stringify(raw)}`); continue; }
      let fr; try { fr = run(a, q.ok); } catch (e) { fail(`${a.id} ${JSON.stringify(raw)}: ${e.message}`); continue; }
      films++; most = Math.max(most, fr.length); const where = `${doc} ${a.id} ${JSON.stringify(raw)}`;
      for (const f of fr) { if (lineOf(lines, f.at) < 0) fail(`${where}: no line "${f.at}"`); if (/undefined|NaN/.test(f.say.join() + f.vars.join())) fail(`${where}: "${f.say[0]}" ${f.vars}`); }
      const end = fr.at(-1), O = q.ok, say = end.say[0], want = (c, m) => { if (!c) fail(`${where}: ${m} / ${say}`); };
      if (['selection', 'bulles', 'insertion', 'shell', 'trifusion'].includes(a.id)) want(sorted(vals(end.rows[0])) && String([...O.T].sort((x, y) => x - y)) === String(vals(end.rows[0])), 'not sorted');
      if (a.id === 'fusion') want(String([...O.A, ...O.B].sort((x, y) => x - y)) === String(vals(end.rows[2])), 'bad merge');
      if (a.id === 'max') want(say.includes(`est ${Math.max(...O.T)}.`), 'max');
      if (a.id === 'somme') want(say.endsWith(` ${O.n * (O.n + 1) / 2}.`), 'sum');
      if (a.id === 'chiffres') want(say.includes(` ${String(O.n).length} `), 'digits');
      if (a.id === 'pgcd') { const g = (x, y) => (y ? g(y, x % y) : x); want(say.includes(`est ${g(O.a, O.b)}.`), 'gcd'); }
      if (a.id === 'premier') { let p = O.n > 1; for (let d = 2; d < O.n; d++) if (O.n % d === 0) p = false; want(/pas premier/.test(say) !== p, 'prime'); }
      if (a.id === 'base') want(say.includes(` ${O.n.toString(O.b).toUpperCase()} `), 'base');
      if (a.id === 'facteurs') want(eval(say.split('=')[1].split('.')[0].replace(/×/g, '*')) === O.n, 'factors');
      if (['palindrome', 'pal'].includes(a.id)) want(/pas/.test(say) === ([...O.ch].reverse().join('') !== O.ch), 'pal');
      if (['dichotomie', 'dicho'].includes(a.id)) want(/pas/.test(say) !== O.T.includes(O.x), 'search');
      if (a.id === 'sequentielle') want(O.T.includes(O.x) ? say.includes(`position ${O.T.indexOf(O.x)}.`) : say.includes('-1'), 'search');
      if (a.id === 'inserer') { const t = [...O.T]; t.splice(Math.min(O.p, t.length), 0, O.x); want(String(t) === String(vals(end.rows[0])), 'insert'); }
      if (a.id === 'supprimer') { const t = [...O.T]; t.splice(Math.min(O.p, t.length - 1), 1); want(String(t) === String(vals(end.rows[0]).slice(0, -1)), 'delete'); }
      if (a.id === 'puiss') want(say.endsWith(` ${O.x ** O.n}.`), 'power');
      if (a.id === 'symetrique') want(/pas/.test(say) === !(O.M[1] === O.M[3] && O.M[2] === O.M[6] && O.M[5] === O.M[7]), 'sym');
      if (a.id === 'racine') want(Math.abs(Number(say.match(/≈ ([\d.]+?)\. /)[1]) - Math.sqrt(O.x)) < 0.001, 'sqrt');
    }
  }
}
if (DEMO_COUNT !== Object.values(ALGOS).flat().length || String([...DEMO_IDS]) !== String(Object.keys(ALGOS))) fail('demoIds.ts is out of date');
console.log(`${Object.values(ALGOS).flat().length} algorithms, ${films} films, longest ${most} steps, ${bad} problems`); process.exit(bad ? 1 : 0);
