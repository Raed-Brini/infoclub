// Renders every document to public/pdf/{fr,en}/ and writes src/data/docs.json.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { createRequire } from 'node:module';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { loadDocs, pick, ROOT } from './parse.mjs';
import { renderBody } from './render.mjs';
let chromium;
try { ({ chromium } = await import('playwright')); } catch { ({ chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright')); }

const font = f => `data:font/woff2;base64,${fs.readFileSync(path.join(import.meta.dirname, 'fonts', f + '.woff2')).toString('base64')}`;
const LEVEL = {
  '2ti': ["2e année Technologies de l'informatique", '2nd year, Computer Technology', '2TI'],
  '3si': ["3e année Sciences de l'informatique", '3rd year, Computer Science', '3SI'],
  '4si': ["4e année Sciences de l'informatique", '4th year, Computer Science', '4SI'],
};
const SUBJ = { info: ['Informatique', 'Computer studies'], algo: ['Algorithmique et programmation', 'Algorithms and programming'], sti: ["Systèmes et technologies de l'informatique", 'Computer systems and technologies'] };
const face = [['SrcSerif', '400', 'SrcSerif-400'], ['SrcSerif', '700', 'SrcSerif-700'], ['Rec', '100 599', 'Archivo-500'], ['Rec', '600 900', 'Archivo-800'], ['RecMono', '100 599', 'JetMono-450'], ['RecMono', '600 900', 'JetMono-800']]
  .map(([n, w, f]) => `@font-face{font-family:${n};font-weight:${w};src:url(${font(f)})}`).join('');
const css = `${face}
@page{size:A4;margin:20mm 17mm 17mm}
*{box-sizing:border-box}
body{font:10.4pt/1.5 SrcSerif,"DejaVu Serif",serif;color:#15182b;margin:0;font-variant-ligatures:none}
p{margin:0 0 5pt;text-align:left}
b{font-weight:700}
sup,sub{font-size:.72em;line-height:0}
code{font:500 .88em RecMono,"DejaVu Sans Mono",monospace;background:#e8eeeb;padding:0 2.5pt;border-radius:2pt}
h1{font:800 23pt/1.02 Rec,sans-serif;margin:0 0 5pt;letter-spacing:-.035em}
h2{font:800 14.5pt/1.15 Rec,sans-serif;margin:15pt 0 6pt;break-after:avoid;color:#14110f}
h2.ex{color:#15182b;border-bottom:1.2pt solid #15182b;padding-bottom:2pt;font-size:12pt}
h2.ex span{font-weight:500;font-size:10pt;float:right;padding-top:2pt}
h3{font:650 10.8pt/1.3 Rec,sans-serif;margin:9pt 0 4pt;break-after:avoid}
.head{border-bottom:5pt solid #14110f;padding-bottom:8pt;margin-bottom:10pt}
.head p{margin:0;font:500 9.4pt/1.45 Rec,sans-serif;color:#4a504e}
.exam{width:100%;border-collapse:collapse;border:1.6pt solid #15182b;margin-bottom:9pt;font:500 9.6pt/1.45 Rec,sans-serif}
.exam td{border:.8pt solid #15182b;padding:5pt 8pt;width:50%;vertical-align:middle}
.exam td{text-align:center}.exam strong{display:block;font-size:13.5pt;line-height:1.2;font-weight:750}
.name{font:500 9.6pt/1 Rec,sans-serif;margin:11pt 0 10pt;display:flex;gap:6pt}.name i{flex:1;border-bottom:.8pt dotted #555}.name i+span+i{flex:.35}
.inst{border:solid #888;border-width:.6pt 0;padding:4pt 0;font-size:9.6pt;font-style:normal}
.li{display:grid;grid-template-columns:17pt 1fr;margin:0 0 3.5pt}.li.sub{margin-left:15pt}.li>span{font-weight:600}
.algo{display:flex;justify-content:space-between;gap:12pt;border:.9pt solid #15182b;padding:7pt 9pt;margin:6pt 0 8pt;break-inside:avoid}
.algo pre,.code pre{margin:0;white-space:pre-wrap;font:450 8.9pt/1.5 RecMono,"DejaVu Sans Mono",monospace}
.algo pre{flex:1;min-width:0}.algo b{font-weight:800}.algo i{color:#5d6385;font-style:normal}
.side{flex:none;max-width:44%}
.tdo{border-collapse:collapse;font:500 8.2pt/1.35 Rec,sans-serif;margin:0 0 6pt auto}.tdo caption{font-weight:750;padding-bottom:2pt}
.tdo td,.tdo th{border:.7pt solid #15182b;padding:1.2pt 5pt;text-align:center}.tdo th{font-weight:700}
.code{position:relative;background:#f1f4f3;border-left:3pt solid #14110f;padding:7pt 9pt;margin:6pt 0 8pt;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.code em{position:absolute;right:7pt;top:5pt;font:600 7.6pt Rec,sans-serif;color:#5b6462}
.hljs-keyword,.hljs-name,.hljs-selector-tag,.hljs-literal{color:#b5300a;font-weight:700}.hljs-string,.hljs-attr{color:#a3213d}.hljs-comment{color:#5f7350}.hljs-number{color:#8a4b00}.hljs-title{color:#0c5f63}
.tb{border-collapse:collapse;margin:6pt auto 9pt;font-size:9.6pt;line-height:1.35;break-inside:avoid;max-width:100%}
.tb td,.tb th{border:.7pt solid #7f8b87;padding:3pt 8pt;min-width:24pt;height:16pt;text-align:left;vertical-align:top}.tb th{font:650 9pt Rec,sans-serif;background:#dfe7e4}.tb.nohead td{text-align:center}
.box{border:.8pt solid #c3cfca;padding:6pt 10pt 4pt;margin:7pt 0 9pt;break-inside:avoid;background:#f1f5f3}
.bt{font:700 9.6pt Rec,sans-serif;display:block;margin-bottom:2pt;color:#14110f}
.warn{border-color:#dba3ae;background:#fef7f8}.warn .bt{color:#a3213d}
.ex.box,.db.box,.out.box{background:#fff}
.dots{border-bottom:.9pt dotted #777;height:17pt}.dots+:not(.dots){margin-top:9pt}.lead{break-after:avoid}.code pre{orphans:4;widows:4}
.chk{display:flex;gap:7pt;margin:0 0 3pt 17pt;align-items:baseline}.chk i{flex:none;width:9pt;height:9pt;border:.9pt solid #15182b}.chk i.on{background:#14110f}
.end{text-align:center;font:600 9pt Rec,sans-serif;margin-top:16pt;color:#4a504e}
`;
const LAB = { fr: { cours: 'Cours', serie: 'Exercices', exam: 'Devoir', corr: 'Correction', name: 'Nom et prénom :', cls: 'Classe :', dur: 'Durée', by: "Sujet d'entraînement AlgoBob", total: 'Barème : 20 points. Les réponses peuvent être rédigées sur cette feuille.', good: 'Bon travail !', ch: 'Chapitre' },
  en: { cours: 'Lesson', serie: 'Exercises', exam: 'Exam', corr: 'Answer key', name: 'Full name:', cls: 'Class:', dur: 'Time', by: 'AlgoBob practice paper', total: 'Total: 20 marks. Answers may be written on this sheet.', good: 'Good luck!', ch: 'Chapter' } };
const hm = m => m % 60 ? (m > 60 ? `${Math.floor(m / 60)} h ${m % 60}` : `${m} min`) : `${m / 60} h`;

function page(d, l, corr) {
  const i = l === 'en' ? 1 : 0, L = LAB[l], t = pick(d.title, l), lv = LEVEL[d.level][i], sj = SUBJ[d.subject][i];
  let head;
  if (d.kind === 'exam' && !corr) head = `<table class="exam"><tr><td rowspan="2">${L.by}<strong>${t}</strong></td><td>${lv}</td></tr><tr><td>${sj}<br>${L.dur} : ${hm(+d.min)}</td></tr></table><div class="name"><span>${L.name}</span><i></i><span>${L.cls}</span><i></i></div><p class="inst">${L.total}</p>`;
  else head = `<div class="head"><h1>${corr ? L.corr + (l === 'fr' ? ' : ' : ': ') + t.charAt(0).toLowerCase() + t.slice(1) : t}</h1><p>${sj}, ${lv}</p></div>`;
  return `<!doctype html><html lang="${l}"><meta charset="utf-8"><title>${t}${corr ? ' - ' + L.corr : ''} | AlgoBob</title><style>${css}</style><body>${head}${renderBody(corr ? d.corr : d.body, l)}${d.kind === 'exam' && !corr ? `<p class="end">${L.good}</p>` : ''}</body></html>`;
}
const only = process.argv[2];
const docs = loadDocs(); const browser = await chromium.launch();
for (const l of ['fr', 'en']) fs.mkdirSync(path.join(ROOT, 'public/pdf', l), { recursive: true });
const jobs = [], out = [];
for (const d of docs) {
  const e = { id: d.id, level: d.level, subject: d.subject, kind: d.kind, ch: d.ch ? +d.ch : undefined, no: d.no, term: d.term ? +d.term : undefined, min: +d.min, title: { fr: pick(d.title, 'fr'), en: pick(d.title, 'en') }, sum: { fr: pick(d.sum, 'fr'), en: pick(d.sum, 'en') }, corr: d.corr.length > 0, pages: {} };
  out.push(e);
  for (const l of ['fr', 'en']) for (const c of e.corr ? [false, true] : [false]) if (!only || d.id.startsWith(only)) jobs.push([d, e, l, c]);
}
await Promise.all(Array.from({ length: Math.min(6, os.cpus().length + 1) }, async () => {
  const p = await browser.newPage();
  while (jobs.length) {
    const [d, e, l, c] = jobs.shift(), file = path.join(ROOT, 'public/pdf', l, d.id + (c ? '-corr' : '') + '.pdf');
    await p.setContent(page(d, l, c)); await p.evaluate(() => document.fonts.ready);
    const st = 'font:7.5pt Liberation Sans,sans-serif;color:#4a504e;width:100%;padding:0 17mm;display:flex;justify-content:space-between';
    const t = pick(d.title, l);
    const print = () => p.pdf({ format: 'A4', printBackground: true, displayHeaderFooter: true, tagged: true, preferCSSPageSize: true,
      headerTemplate: `<div style="${st}"><span><b>AlgoBob</b> ${l === 'fr' ? 'par' : 'by'} InfoClub</span><span>${t}${c ? ' (' + LAB[l].corr.toLowerCase() + ')' : ''}</span><span>${LEVEL[d.level][2]}</span></div>`,
      footerTemplate: `<div style="${st};justify-content:center"><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>` });
    const count = async b => (await getDocument({ data: new Uint8Array(b), verbosity: 0 }).promise).numPages;
    let buf = await print(), n = await count(buf);
    // An exam must not end with a few answer lines alone on a page: drop up to 9 lines if that saves the page.
    if (d.kind === 'exam' && !c && n > 1) {
      const lines = k => p.evaluate(k => { const e = [...document.querySelectorAll('.dots')].reverse(); e.slice(0, 9).forEach((x, i) => { x.style.display = i < k ? 'none' : ''; }); }, k);
      await lines(9);
      if (await count(await print()) < n) {
        let k = 0, b;
        do { await lines(++k); b = await print(); } while (await count(b) === n);
        buf = b; n--;
      }
    }
    fs.writeFileSync(file, buf);
    e.pages[l + (c ? '-corr' : '')] = n;
  }
}));
await browser.close();
if (!only) { fs.mkdirSync(path.join(ROOT, 'src/data'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'src/data/docs.json'), JSON.stringify(out, null, 1)); }
console.log(out.length, 'documents,', out.reduce((s, e) => s + Object.keys(e.pages).length, 0), 'PDFs');
