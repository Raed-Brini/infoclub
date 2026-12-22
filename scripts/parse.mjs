// Parses the bilingual course sources in /content (see content/README.md for the syntax).
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '..');
const pick = (s, l) => { const p = s.split(' || '); return (l === 'en' && p[1] !== undefined ? p[1] : p[0]).trim(); };

export function loadDocs() {
  const docs = [];
  for (const f of fs.readdirSync(path.join(ROOT, 'content')).filter(f => f.endsWith('.txt')).sort()) {
    const raw = fs.readFileSync(path.join(ROOT, 'content', f), 'utf8');
    for (const chunk of raw.split(/^@id /m).slice(1)) {
      const lines = chunk.split('\n');
      const d = { id: lines.shift().trim(), file: f, body: [], corr: [] };
      let cur = d.body;
      for (const ln of lines) {
        const m = ln.match(/^@(\w+)\s*(.*)$/);
        if (m && m[1] === 'corr') { cur = d.corr; continue; }
        if (m && ['kind', 'ch', 'title', 'sum', 'min', 'term', 'no'].includes(m[1])) { d[m[1]] = m[2].trim(); continue; }
        cur.push(ln);
      }
      [d.level, d.subject] = d.id.split('-');
      docs.push(d);
    }
  }
  return docs;
}

/** Split lines into blocks: {t:'fence',lang,lines} | {t:'line',text} */
export function blocks(lines) {
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^~~~(\w+)\s*(.*)$/);
    if (m) {
      const b = { t: 'fence', lang: m[1], arg: m[2], lines: [] };
      while (++i < lines.length && lines[i].trim() !== '~~~') b.lines.push(lines[i]);
      if (i >= lines.length) throw new Error('Unclosed fence ~~~' + m[1] + ' : ' + b.lines[0]);
      out.push(b);
    } else if (lines[i].trim()) out.push({ t: 'line', text: lines[i] });
  }
  return out;
}
export { pick };
