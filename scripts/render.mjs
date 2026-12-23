import hljs from 'highlight.js';
import { blocks, pick } from './parse.mjs';

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0001${codes.length - 1}\u0001`; });
  s = s.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/\(([\d.,]+) (pts?|marks?)\)/g, '($1\u00a0$2)');
  s = esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>').replace(/_\{([^}]+)\}/g, '<sub>$1</sub>')
    .replace(/&lt;-/g, '←').replace(/-&gt;/g, '→').replace(/&lt;=/g, '≤').replace(/&gt;=/g, '≥').replace(/!=/g, '≠');
  return s.replace(/\u0001(\d+)\u0001/g, (_, i) => `<code>${esc(codes[i]).replace(/\{or\}/g, '||')}</code>`);
}
const KW = /(?<![\wÀ-ÿ"])(Algorithme|Fonction|Procédure|Début|Fin Tant que|Fin Pour|Fin Si|Fin|Sinon Si|Sinon|Si|Alors|Pour|de|à|Faire|Tant que|Répéter|Jusqu'à|Retourner|Selon|Fin Selon|MOD|DIV|ET|OU|NON|Vrai|Faux|Tableau de|Enregistrement)(?![\wÀ-ÿ])/g;
function algoLine(l) {
  // keep string literals and comments untouched by keyword bolding
  const parts = l.split(/("[^"]*"|\/\/.*$)/);
  return parts.map(p => p.startsWith('"') ? esc(p) : p.startsWith('//') ? `<i>${esc(p)}</i>`
    : esc(p).replace(/&lt;-/g, '←').replace(/&lt;=/g, '≤').replace(/&gt;=/g, '≥').replace(/!=/g, '≠').replace(KW, '<b>$1</b>')).join('');
}
/** One block per line, so that long lines wrap under their own indentation. */
const webLines = (src, html) => src.map((l, i) => `<div style="--i:${l.search(/\S|$/)}">${html[i] || ' '}\n</div>`).join('');
/** Cuts highlighted code into lines, closing and reopening the <span>s that run over several lines. */
function splitHtml(h) {
  const open = [];
  return h.split('\n').map(l => {
    const start = open.join('');
    for (const m of l.matchAll(/<span[^>]*>|<\/span>/g)) if (m[0] === '</span>') open.pop(); else open.push(m[0]);
    return start + l + '</span>'.repeat(open.length);
  });
}
function algo(b, web) {
  const k = b.lines.indexOf('---');
  const code = k < 0 ? b.lines : b.lines.slice(0, k);
  let side = '';
  if (k >= 0) {
    let rows = [], head = 'TDO';
    const flush = () => {
      if (!rows.length) return;
      const one = head === 'TDNT';
      side += `<table class="tdo"><caption>${head}</caption><tr>${one ? '<th>Type</th>' : '<th>Objet</th><th>Type / Nature</th>'}</tr>${rows.map(r => '<tr>' + r.split('|').map(c => `<td>${esc(c)}</td>`).join('') + '</tr>').join('')}</table>`;
      rows = [];
    };
    for (const l of b.lines.slice(k + 1)) { if (l.startsWith('=')) { flush(); head = l.slice(1); } else if (l.trim()) rows.push(l); }
    flush();
  }
  return `<div class="algo">${web ? `<div class="lines">${webLines(code, code.map(algoLine))}</div>` : `<pre>${code.map(algoLine).join('\n')}</pre>`}${side && `<div class="side">${side}</div>`}</div>`;
}
const LABEL = { py: 'Python', html: 'HTML', css: 'CSS', js: 'JavaScript', sql: 'SQL', php: 'PHP', text: '' };
const HL = { py: 'python', html: 'xml', css: 'css', js: 'javascript', sql: 'sql', php: 'php' };
const BOX = { note: ['À retenir', 'Key points'], warn: ['Attention', 'Watch out'], ex: ['Exemple', 'Example'], goal: ['Objectif', 'Goal'], db: ['Base de données', 'Database'], out: ['Résultat attendu', 'Expected result'] };

function lineHtml(text, l, web) {
  let m;
  if ((m = text.match(/^#ex (\d+)(?: ([\d.,]+))?(?:\s*:\s*(.*))?$/))) {
    const pts = m[2] ? (l === 'en' ? ` <span>(${m[2].replace(',', '.')} marks)</span>` : ` <span>(${m[2].replace('.', ',')} points)</span>`) : '';
    return `<h2 class="ex">${l === 'en' ? 'Exercise' : 'Exercice'} ${m[1]}${m[3] ? ' : ' + inline(pick(m[3], l)) : ''}${pts}</h2>`;
  }
  if (text.startsWith('## ')) return `<h3>${inline(pick(text.slice(3), l))}</h3>`;
  if (text.startsWith('# ')) return `<h2>${inline(pick(text.slice(2), l))}</h2>`;
  if ((m = text.match(/^\.\.(\d+)$/))) return web ? '' : '<div class="dots"></div>'.repeat(+m[1]);
  if ((m = text.match(/^\s*\[( |x)\] (.*)$/))) return `<div class="chk"><i class="${m[1] === 'x' ? 'on' : ''}"></i><span>${inline(pick(m[2], l))}</span></div>`;
  if ((m = text.match(/^(\s*)(\d+\)|[a-h]\)|-) (.*)$/)))
    return `<div class="li${m[1] || /^[a-h]/.test(m[2]) ? ' sub' : ''}"><span>${m[2] === '-' ? '–' : m[2]}</span><div>${inline(pick(m[3], l))}</div></div>`;
  const t = pick(text, l);
  return `<p${/[::]\**$/.test(t) ? ' class="lead"' : ''}>${inline(t)}</p>`;
}
/** web: markup for the on-screen lesson (wrapping pseudo-code lines, scrollable tables and code, no dotted answer lines) instead of the PDF. */
export function renderBody(lines, l, web = false) {
  const scroll = web ? ' tabindex="0"' : '';
  return blocks(lines).map(b => {
    if (b.t === 'line') return lineHtml(b.text, l, web);
    if (b.lang === 'algo') return algo(b, web);
    if (b.lang === 'table') {
      const rows = b.lines.filter(Boolean).map(r => pick(r, l).split('|').map(c => inline(c.trim())));
      return `${web ? '<div class="scroll" tabindex="0">' : ''}<table class="tb ${b.arg}">${rows.map((r, i) => '<tr>' + r.map(c => i || b.arg.includes('nohead') ? `<td>${c}</td>` : `<th>${c}</th>`).join('') + '</tr>').join('')}</table>${web ? '</div>' : ''}`;
    }
    if (BOX[b.lang]) return `<div class="box ${b.lang}"><b class="bt">${BOX[b.lang][l === 'en' ? 1 : 0]}</b>${b.lines.filter(x => x.trim()).map(x => lineHtml(x, l)).join('')}</div>`;
    if (b.lang in LABEL) {
      const code = b.lines.filter(x => !x.startsWith('%')).join('\n');
      const h = HL[b.lang] ? hljs.highlight(code, { language: HL[b.lang] }).value : esc(code);
      return `<div class="code">${LABEL[b.lang] && `<em>${LABEL[b.lang]}</em>`}${web && LABEL[b.lang] ? `<div class="lines num">${webLines(code.split('\n'), splitHtml(h))}</div>` : `<pre${scroll}>${h}</pre>`}</div>`;
    }
    throw new Error('Unknown block ' + b.lang);
  }).join('\n');
}
