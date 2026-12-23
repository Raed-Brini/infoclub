// Runs every Python block of the courses and answer keys; lints PHP; parses SQL-free blocks.
import { execFile } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { loadDocs, blocks } from './parse.mjs';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'infoclub-'));
const run = (cmd, args, input, cwd) => new Promise(r => {
  const p = execFile(cmd, args, { timeout: 20000, cwd }, (e, o, s) => r({ ok: !e, o, s: s || String(e || '') })); p.stdin.end(input ?? '');
});
const jobs = []; let n = 0;
for (const d of loadDocs()) for (const [part, lines] of [['body', d.body], ['corr', d.corr]]) {
  let acc = '';
  for (const b of blocks(lines)) {
    if (b.t !== 'fence') continue;
    const id = `${d.id}/${part}`; const k = n++;
    if (b.lang === 'py') {
      const get = t => b.lines.filter(x => x.startsWith('%' + t)).map(x => x.slice(t.length + 2));
      let code = b.lines.filter(x => !x.startsWith('%')).join('\n');
      const flags = b.lines.filter(x => x.startsWith('%'));
      if (flags.includes('%more')) code = acc + '\n' + code;
      acc = code;
      const tail = get('test').join('\n');
      jobs.push(async () => {
        const dir = path.join(tmp, String(k)); fs.mkdirSync(dir);
        const file = path.join(dir, 'a.py'); fs.writeFileSync(file, get('pre').join('\n') + '\n' + code + '\n' + tail);
        if (flags.includes('%skip')) { const r = await run('python3', ['-m', 'py_compile', file]); return r.ok ? null : `${id}: ${r.s}`; }
        const r = await run('python3', [file], get('in').join('|').split('|').join('\n') + '\n', dir);
        if (!r.ok) return `${id}: ${r.s.slice(-500)}\n${code.slice(0, 200)}`;
        for (const o of get('out').flatMap(x => x.split('|'))) if (!r.o.includes(o)) return `${id}: expected "${o}" in:\n${r.o.slice(0, 800)}`;
        return null;
      });
    }
    const get = t => b.lines.filter(x => x.startsWith('%' + t + ' ')).map(x => x.slice(t.length + 2));
    const code = b.lines.filter(x => !x.startsWith('%')).join('\n');
    const expect = (r, name) => { if (!r.ok) return `${id}: ${(r.o + r.s).slice(-600)}`; for (const o of get('out').flatMap(x => x.split('|'))) if (!r.o.includes(o)) return `${id} (${name}): expected "${o}" in:\n${r.o.slice(0, 900)}`; return null; };
    // PHP: linted, and executed on SQLite when the block has a %db or %test line (see scripts/shims).
    if (b.lang === 'php' && code.includes('<?php')) jobs.push(async () => {
      const f = path.join(tmp, k + '.php'); fs.writeFileSync(f, code);
      const r = await run('php', ['-l', f]); if (!r.ok) return `${id}: ${r.o}${r.s}`;
      if (!get('db').length && !get('test').length) return null;
      let bad = null;
      // Each %test sets the request, then the page runs on the same database.
      for (const [i, t] of get('test').entries()) {
        fs.writeFileSync(f, `<?php namespace T; $DBFILE = '${f}.db'; ${i ? '' : '@unlink($DBFILE);'} require '${path.resolve('scripts/shims/mysqli.php')}'; ${i ? '' : `setup(<<<'SQL'\n${get('db').join('\n')}\nSQL);`} ${t.split(' ==> ')[0]} ?>` + code);
        const o = await run('php', ['-d', 'display_errors=1', f]);
        if (!o.ok || /Warning|Fatal|Notice/.test(o.o)) return `${id}: ${o.o}${o.s}`.slice(0, 900);
        for (const w of (t.split(' ==> ')[1] || '').split('|')) if (!o.o.includes(w)) bad ??= `${id}: test ${i + 1} expected "${w}" in:\n${o.o.slice(0, 700)}`;
      }
      return bad;
    });
    // JavaScript: syntax check, and executed with a tiny fake DOM when the block has a %test line.
    if (b.lang === 'js') jobs.push(async () => { const f = path.join(tmp, k + '.cjs'); fs.writeFileSync(f, code); const r = await run('node', ['--check', f]); if (!r.ok) return `${id}: ${r.s.slice(0, 400)}`;
      if (!get('test').length) return null;
      fs.writeFileSync(f, fs.readFileSync('scripts/shims/dom.js', 'utf8') + code + '\n' + get('test').join('\n')); return expect(await run('node', [f]), 'js'); });
    if (b.lang === 'sql' && get('db').length) jobs.push(async () => { const f = path.join(tmp, k + '.json'); fs.writeFileSync(f, JSON.stringify([get('db').join('\n'), code])); return expect(await run('python3', ['scripts/shims/sql.py', f]), 'sql'); });
  }
}
const errs = []; let done = 0; const total = jobs.length;
await Promise.all(Array.from({ length: os.cpus().length }, async () => { while (jobs.length) { const e = await jobs.shift()(); done++; if (e) errs.push(e); } }));
fs.rmSync(tmp, { recursive: true });
console.log(errs.join('\n----\n')); console.log(`${done - errs.length}/${total} code blocks OK`);
process.exit(errs.length ? 1 : 0);
