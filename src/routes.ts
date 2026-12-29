// Every page has an address in French (/3si/tri/) and one in English (/en/3si/sorting/).
// Inside the app a page is known by its key: '', '3si', '3si/sti', 'doc/<id>', 'doc/<id>/corr', 'doc/<id>/voir', 'quiz/<level or lesson>', 'cahier'…
import { byId, DOCS, LEVELS, levelIds, SUBJECTS, typo, type Doc, type Lang } from './docs';
import { DEMO_IDS } from './demoIds';

/** Public address of the site, without the final slash. The only line to change for a new domain. */
export const SITE = 'https://algobob.com';
/** Received through Cloudflare, answered from Gmail. */
export const SUPPORT = 'support@algobob.com';
type Two = [fr: string, en: string];
const LESSON: Record<string, Two> = {
  '2ti-info-c1': ['bases', 'basics'], '2ti-info-c2': ['conditions', 'conditions'], '2ti-info-c3': ['boucles', 'loops'], '2ti-info-c4': ['tableaux', 'arrays'], '2ti-info-c5': ['html-css', 'html-css'],
  '3si-algo-c1': ['modules', 'modules'], '3si-algo-c2': ['chaines', 'strings'], '3si-algo-c3': ['tri', 'sorting'], '3si-algo-c4': ['recherche', 'searching'], '3si-algo-c5': ['arithmetique', 'arithmetic'],
  '3si-sti-c1': ['formulaires', 'forms'], '3si-sti-c2': ['javascript', 'javascript'], '3si-sti-c3': ['bases-de-donnees', 'databases'],
  '4si-algo-c1': ['matrices', 'matrices'], '4si-algo-c2': ['fichiers', 'files'], '4si-algo-c3': ['recursivite', 'recursion'], '4si-algo-c4': ['tri-shell-fusion', 'shell-merge-sort'], '4si-algo-c5': ['approximation', 'approximation'],
  '4si-sti-c1': ['dom', 'dom'], '4si-sti-c2': ['sql', 'sql'], '4si-sti-c3': ['php', 'php'],
};
const PLAIN: Record<string, Two> = { '': ['', ''], cahier: ['parcours', 'my-route'], apropos: ['a-propos', 'about'], compte: ['compte', 'account'], 'compte/nouveau': ['compte/nouveau', 'account/new'], 'compte/oubli': ['compte/oubli', 'account/forgot'], 'compte/motdepasse': ['compte/mot-de-passe', 'account/password'] };
const EXAM: Record<string, Two> = { DC: ['devoir-de-controle', 'test'], DS: ['devoir-de-synthese', 'end-of-term-exam'], BB: ['bac-blanc', 'mock-bac'] };
const chapter = (d: Doc) => d.id.replace(/-s(\d)$/, '-c$1');
const both = (f: (i: 0 | 1) => string): Two => [f(0), f(1)];

const TABLE = new Map<string, Two>(Object.entries(PLAIN));
for (const l of levelIds) {
  TABLE.set(l, [l, l]); TABLE.set('quiz/' + l, [`${l}/quiz`, `${l}/quiz`]);
  LEVELS[l].subjects.slice(1).forEach(s => TABLE.set(`${l}/${s}`, [`${l}/${s}`, `${l}/${s}`]));
}
for (const d of DOCS) {
  const base = d.kind === 'exam'
    ? both(i => `${d.level}/${d.subject === 'info' ? '' : d.subject + '/'}${EXAM[d.no!.slice(0, 2)][i]}${d.no === 'BB' ? '' : '-' + d.no!.slice(2)}`)
    : both(i => `${d.level}/${LESSON[chapter(d)][i]}${d.kind === 'serie' ? ['/exercices', '/exercises'][i] : ''}`);
  TABLE.set('doc/' + d.id, base);
  if (d.corr) TABLE.set(`doc/${d.id}/corr`, both(i => base[i] + ['/correction', '/answers'][i]));
  if (DEMO_IDS.has(d.id)) TABLE.set(`doc/${d.id}/voir`, both(i => base[i] + '/animations'));
  if (d.kind === 'cours') TABLE.set('quiz/' + d.id, both(i => base[i] + '/quiz'));
}
export const KEYS = [...TABLE.keys()];
const wrap = (s: string, l: Lang) => (l === 'en' ? '/en/' : '/') + (s && s + '/');
const PATHS = new Map(KEYS.flatMap(k => (['fr', 'en'] as const).map((l, i) => [wrap(TABLE.get(k)![i], l), { key: k, lang: l }] as const)));
// The first subject of a class is the class page itself.
const tidy = (key: string) => { const k = key.replace(/\/+$/, ''), [l, s] = k.split('/'); return s && l in LEVELS && LEVELS[l as keyof typeof LEVELS].subjects[0] === s ? l : k; };
/** The address of a page. */
export function path(key: string, lang: Lang) { const p = TABLE.get(tidy(key)); return p ? wrap(p[lang === 'fr' ? 0 : 1], lang) : wrap('', lang) + 'introuvable/'; }
export interface Place { key: string; lang: Lang }
const NOWHERE = '?';
export function find(pathname: string): Place {
  const p = decodeURI(pathname).replace(/index\.html$/, '').replace(/\/*$/, '/');
  const alias = p.replace(/^(\/en)?\/(\dsi\/algo|2ti\/info)\/$/, (_, e = '', s) => `${e}/${s.slice(0, 3)}/`);
  return PATHS.get(alias) ?? { key: NOWHERE, lang: p.startsWith('/en/') ? 'en' : 'fr' };
}
export const known = (pathname: string) => find(pathname).key !== NOWHERE;

// ---- moving around
const saved = (): Lang | null => { try { const l = localStorage.getItem('infoclub-lang'); return l === 'fr' || l === 'en' ? l : null; } catch { return null; } };
export const remember = (l: Lang) => { try { localStorage.setItem('infoclub-lang', l); } catch { /* storage blocked */ } };
const subs = new Set<() => void>();
/** Old addresses (algobob.com/#/doc/3si-algo-c3) keep working for ever. */
function fromOldLink(wanted?: string) {
  if (!location.hash.startsWith('#/')) return false;
  const key = tidy(location.hash.slice(2)), lang = saved() ?? ((wanted ?? navigator.language).startsWith('en') ? 'en' : 'fr');
  history.replaceState(null, '', TABLE.has(key) ? path(key, started ? here().lang : lang) : path('?', lang));
  return true;
}
let started = false;
export const here = () => find(location.pathname);
/** Before the first render: old links, and the visitor's language on the bare home page. */
export function begin(linkLang?: string) {
  if (!fromOldLink(linkLang) && location.pathname === '/' && !/bot|crawl|spider|slurp|preview/i.test(navigator.userAgent)) {
    if ((saved() ?? navigator.language).startsWith('en')) history.replaceState(null, '', '/en/' + location.search);
  }
  started = true;
}
export function go(to: string, replace = false) {
  if (to === location.pathname) return;
  history[replace ? 'replaceState' : 'pushState'](null, '', to);
  subs.forEach(f => f());
}
/** Calls back when the page changes; links inside the site change page without reloading. */
export function watch(f: () => void) {
  const click = (e: MouseEvent) => {
    const a = (e.target as Element).closest?.('a'), to = a?.getAttribute('href');
    if (!a || !to || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.hasAttribute('download') || a.getAttribute('target')) return;
    if (to.startsWith('/') && known(to)) { e.preventDefault(); go(to); }
  };
  const old = () => { if (fromOldLink()) f(); };
  subs.add(f); addEventListener('popstate', f); addEventListener('hashchange', old); document.addEventListener('click', click);
  return () => { subs.delete(f); removeEventListener('popstate', f); removeEventListener('hashchange', old); document.removeEventListener('click', click); };
}

// ---- what search engines and shared links show
export interface Meta { title: string; description: string; image: string; index: boolean; same: string; doc?: Doc; kind: 'home' | 'level' | 'doc' | 'quiz' | 'page' }
export function meta(key: string, lang: Lang): Meta {
  const i = lang === 'fr' ? 0 : 1, T = (fr: string, en: string) => typo([fr, en][i], lang), [a, b, c] = key.split('/');
  const home = `/share/${lang}/home.png`, m = (title: string, description: string, x: Partial<Meta> = {}): Meta => ({ title: title + ' | AlgoBob', description, image: home, index: true, same: key, kind: 'page', ...x });
  if (!key) return { ...m('', T("Cours, séries corrigées et devoirs d'algorithmique, Python, web, SQL et PHP pour les élèves tunisiens de 2TI, 3SI et 4SI. Gratuit, en français et en anglais.", 'Lessons, exercises with answers and exams in algorithms, Python, web, SQL and PHP for 2TI, 3SI and 4SI students in Tunisia. Free, in French and English.')), kind: 'home', title: T("AlgoBob : cours, séries et devoirs d'informatique (2TI, 3SI, 4SI)", 'AlgoBob: computer science lessons, exercises and exams (2TI, 3SI, 4SI)') };
  if (a in LEVELS) {
    const L = LEVELS[a as keyof typeof LEVELS], s = (b ?? L.subjects[0]) as Doc['subject'];
    return m(T(`${L.code} ${b ? 'STI ' : ''}: cours, séries et devoirs corrigés`, `${L.code}${b ? ' STI' : ''}: lessons, exercises and exams with answers`), `${L.name[lang]}. ${SUBJECTS[s][lang]}${T(' : ', ': ')}${T('cours, exercices corrigés, devoirs de contrôle et de synthèse à lire ou à télécharger en PDF.', 'lessons, exercises with answers, tests and end-of-term exams to read or download as PDF.')}`, { kind: 'level' });
  }
  const d = byId(b ?? '');
  if (a === 'quiz') {
    if (!d) { const code = LEVELS[b as keyof typeof LEVELS].code; return m(`Quiz ${code}`, T(`Huit questions pour réviser tout le programme de ${code}, avec les explications.`, `Eight questions to revise the whole ${code} programme, with explanations.`), { kind: 'quiz' }); }
    return m(T(`Quiz : ${d.title.fr}, ${LEVELS[d.level].code}`, `Quiz: ${d.title.en}, ${LEVELS[d.level].code}`), T(`Teste-toi sur le chapitre « ${d.title.fr} » (${LEVELS[d.level].code}), avec les explications.`, `Test yourself on "${d.title.en}" (${LEVELS[d.level].code}), with explanations.`), { kind: 'quiz', image: `/share/${lang}/${d.id}.png` });
  }
  if (d) {
    const code = LEVELS[d.level].code, name = d.title[lang], corr = c === 'corr', sub = d.no === 'BB' ? '' : d.subject === 'algo' ? T('algorithmique ', 'algorithms ') : d.subject === 'info' ? T('informatique ', 'computing ') : '';
    const what = d.kind === 'cours' ? (c === 'voir' ? T('animations', 'animations') : T('cours', 'lesson')) : corr ? T('correction', 'answers') : d.kind === 'serie' ? T('exercices', 'exercises') : '';
    const title = d.kind === 'exam' ? `${name}, ${corr ? what + ', ' : ''}${i ? `${code} ${sub}`.trim() : sub + code}` : `${name}, ${i ? `${code} ${what}` : `${what} ${code}`}`;
    const more = d.kind === 'cours' ? (DEMO_IDS.has(d.id) ? T(`Cours de ${code} gratuit, avec des algorithmes animés étape par étape et le PDF.`, `Free ${code} lesson with algorithms animated step by step, and the PDF.`) : T(`Cours de ${code} gratuit, à lire en ligne ou en PDF.`, `Free ${code} lesson, online or as a PDF.`))
      : corr ? T(`Correction complète, ${code} : algorithmes et programmes, à lire en ligne ou en PDF.`, `Full answers, ${code}: algorithms and programs, online or as a PDF.`) : T(`${d.kind === 'exam' ? 'Sujet' : 'Exercices'} de ${code} avec correction, à lire en ligne ou en PDF.`, `${code} ${d.kind === 'exam' ? 'paper' : 'exercises'} with answers, online or as a PDF.`);
    return m(title, `${d.sum[lang]} ${more}`, { kind: 'doc', doc: d, image: d.kind === 'exam' ? home : `/share/${lang}/${chapter(d)}.png`, same: c === 'voir' ? `doc/${d.id}` : key });
  }
  if (key === 'apropos') return m('Raed Brini', T("Raed Brini a créé AlgoBob, des cours d'informatique gratuits et des algorithmes animés pour les élèves tunisiens.", 'Raed Brini made AlgoBob: free computer science lessons and animated algorithms for students in Tunisia.'));
  const own: Record<string, Two> = { cahier: ['Mon parcours', 'My route'], compte: ['Se connecter', 'Sign in'], 'compte/nouveau': ['Créer un compte', 'Create an account'], 'compte/oubli': ['Nouveau mot de passe', 'New password'], 'compte/motdepasse': ['Nouveau mot de passe', 'New password'] };
  return m((own[key] ?? ['Page introuvable', 'Page not found'])[i], T("Cours d'informatique gratuits pour 2TI, 3SI et 4SI.", 'Free computer science lessons for 2TI, 3SI and 4SI.'), { index: false });
}
