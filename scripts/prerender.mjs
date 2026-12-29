// After the build: writes one HTML file per page and language, with its own title, description and text,
// then sitemap.xml, robots.txt and 404.html. The app takes over once it has loaded.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { ROOT } from './parse.mjs';
const dist = path.join(ROOT, 'dist');
// The few browser things the components read while drawing. Pretend to be a phone: that gives the reading view.
const none = () => {}, place = { pathname: '/', hash: '', search: '' };
Object.assign(globalThis, { addEventListener: none, removeEventListener: none, location: place, matchMedia: () => ({ matches: true }), document: { addEventListener: none, removeEventListener: none } });
const app = await import(pathToFileURL(path.join(ROOT, 'node_modules/.ssr/ssr.js')).href);
const { KEYS, SITE, LEVELS } = app, langs = ['fr', 'en'], page = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
if (!page.includes('<!--page-->') || !page.includes('<div id="root"></div>')) throw new Error('index.html has lost its markers');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const person = { '@type': 'Person', name: 'Raed Brini', url: 'https://github.com/Raed-Brini' };
function data(key, l, m, url) {
  if (m.kind === 'home') return { '@context': 'https://schema.org', '@type': 'WebSite', name: 'AlgoBob', alternateName: 'AlgoBob, par InfoClub', url, description: m.description, inLanguage: langs, isAccessibleForFree: true, image: SITE + m.image, author: person, publisher: { '@type': 'Organization', name: 'InfoClub', founder: person, email: app.SUPPORT, logo: SITE + '/icon-512.png' } };
  if (!m.doc) return null;
  const d = m.doc, L = LEVELS[d.level], step = (name, item, position) => ({ '@type': 'ListItem', position, name, item });
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'LearningResource', name: d.title[l], description: d.sum[l], url, inLanguage: l, educationalLevel: L.name[l], learningResourceType: { cours: 'Lesson', serie: 'Exercise', exam: 'Exam' }[d.kind], timeRequired: `PT${d.min}M`, isAccessibleForFree: true, image: SITE + m.image, author: person },
    { '@type': 'BreadcrumbList', itemListElement: [step('AlgoBob', SITE + app.path('', l), 1), step(L.code, SITE + app.path(d.level, l), 2), step(d.title[l], url, 3)] }] };
}
function html(key, l) {
  const m = app.meta(key, l), own = app.path(key, l), url = SITE + app.path(m.same, l), missing = key === '404';
  if (!fs.existsSync(path.join(dist, m.image))) throw new Error('No picture ' + m.image);
  place.pathname = missing ? '/introuvable/' : own;
  const doc = m.doc && (key.endsWith('/corr') ? m.doc.id + '-corr' : m.doc.id), text = doc && fs.readFileSync(path.join(dist, 'lessons', l, doc + '.html'), 'utf8');
  globalThis.lessonInPage = doc ? { name: `${l}/${doc}`, html: text } : undefined;
  const body = app.render(), ld = data(key, l, m, url), P = (n, c) => `<meta property="og:${n}" content="${esc(c)}">`, N = (n, c) => `<meta name="${n}" content="${esc(c)}">`;
  if (doc && !body.includes(text.trim().slice(0, 80))) throw new Error('No text in ' + own);
  const head = [`<title>${esc(m.title)}</title>`, N('description', m.description), ...(missing ? [N('robots', 'noindex')] : [
    ...(m.index ? [`<link rel="canonical" href="${url}">`, ...langs.map(x => `<link rel="alternate" hreflang="${x}" href="${SITE + app.path(m.same, x)}">`), `<link rel="alternate" hreflang="x-default" href="${SITE + app.path(m.same, 'fr')}">`] : [N('robots', 'noindex')]),
    P('type', m.kind === 'doc' ? 'article' : 'website'), P('site_name', 'AlgoBob'), P('title', m.title), P('description', m.description), P('url', url), P('locale', l === 'fr' ? 'fr_FR' : 'en_US'), P('locale:alternate', l === 'fr' ? 'en_US' : 'fr_FR'),
    P('image', SITE + m.image), P('image:type', 'image/png'), P('image:width', '1200'), P('image:height', '630'), P('image:alt', m.title), N('twitter:card', 'summary_large_image'), N('twitter:title', m.title), N('twitter:description', m.description), N('twitter:image', SITE + m.image),
    ...(ld ? [`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`] : [])])].join('\n');
  return page.replace('<html lang="fr">', `<html lang="${l}">`).replace('<!--page-->', () => head).replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
}
const urls = []; let n = 0; const titles = new Map();
for (const key of KEYS) for (const l of langs) {
  const own = app.path(key, l), file = path.join(dist, own, 'index.html'), m = app.meta(key, l);
  if (n && own !== '/' && fs.existsSync(file)) throw new Error('Two pages at ' + own);
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, html(key, l)); n++;
  if (m.index && m.same === key) { const id = l + m.title; if (titles.has(id)) throw new Error(`Same title: ${titles.get(id)} and ${key}: ${m.title}`); titles.set(id, key); if (l === 'fr') urls.push(key); }
}
fs.writeFileSync(path.join(dist, '404.html'), html('404', 'fr'));
const entry = (key, l) => `<url><loc>${SITE + app.path(key, l)}</loc>${langs.map(x => `<xhtml:link rel="alternate" hreflang="${x}" href="${SITE + app.path(key, x)}"/>`).join('')}</url>`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.flatMap(k => langs.map(l => entry(k, l))).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(n, 'pages,', urls.length * 2, 'in the sitemap'); process.exit(0);
