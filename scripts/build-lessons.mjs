// Writes the on-screen version of every lesson to public/lessons/{fr,en}/<id>.html.
// Runs before each build and dev start, so it always matches content/.
import fs from 'node:fs'; import path from 'node:path';
import { loadDocs, ROOT } from './parse.mjs';
import { renderBody } from './render.mjs';
let n = 0;
for (const l of ['fr', 'en']) {
  const dir = path.join(ROOT, 'public/lessons', l);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  for (const d of loadDocs().filter(d => d.kind === 'cours')) { fs.writeFileSync(path.join(dir, d.id + '.html'), renderBody(d.body, l, true)); n++; }
}
console.log(n, 'lesson pages');
