import raw from './data/docs.json';
export type Lang = 'fr' | 'en';
export type LevelId = '2ti' | '3si' | '4si';
export type Kind = 'cours' | 'serie' | 'exam';
export interface Doc {
  id: string; level: LevelId; subject: 'info' | 'algo' | 'sti'; kind: Kind;
  ch?: number; no?: string; term?: number; min: number; corr: boolean;
  title: Record<Lang, string>; sum: Record<Lang, string>; pages: Record<string, number>;
}
/** Curly apostrophes, and no-break spaces around French punctuation. */
export const typo = (s: string, l: Lang) => {
  const c = s.replace(/'/g, '’');
  return l === 'fr' ? c.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : c;
};
const both = (o: Record<Lang, string>) => ({ fr: typo(o.fr, 'fr'), en: typo(o.en, 'en') });
// Exams in the order of the school year: DC then DS in each term, mock Bac last.
const rank = (d: Doc) => (d.kind === 'exam' ? d.term! * 10 + ['DC', 'DS', 'BB'].indexOf(d.no!.slice(0, 2)) : 0);
export const DOCS = (raw as unknown as Doc[]).map(d => ({ ...d, title: both(d.title), sum: both(d.sum) })).sort((a, b) => rank(a) - rank(b));
export const byId = (id: string) => DOCS.find(d => d.id === id);
export const pdfUrl = (d: Doc, l: Lang, corr: boolean) => `./pdf/${l}/${d.id}${corr ? '-corr' : ''}.pdf`;
export const LEVELS: Record<LevelId, { code: string; name: Record<Lang, string>; topics: Record<Lang, string>; subjects: Doc['subject'][] }> = {
  '2ti': { code: '2TI', name: { fr: "2e année Technologies de l’informatique", en: '2nd year, Computer Technology' }, topics: { fr: 'Bases de Python, conditions, boucles, tableaux, HTML et CSS', en: 'Python basics, conditions, loops, arrays, HTML and CSS' }, subjects: ['info'] },
  '3si': { code: '3SI', name: { fr: "3e année Sciences de l’informatique", en: '3rd year, Computer Science' }, topics: { fr: 'Modules, chaînes, tris, arithmétique, formulaires, JavaScript, SQL', en: 'Modules, strings, sorting, arithmetic, forms, JavaScript, SQL' }, subjects: ['algo', 'sti'] },
  '4si': { code: '4SI', name: { fr: "4e année Sciences de l’informatique", en: '4th year, Computer Science' }, topics: { fr: 'Fichiers, récursivité, tri Shell et fusion, SQL, PHP, bac blanc', en: 'Files, recursion, Shell and merge sort, SQL, PHP, mock Bac' }, subjects: ['algo', 'sti'] },
};
export const SUBJECTS = {
  info: { fr: 'Informatique', en: 'Computer studies' },
  algo: { fr: 'Algorithmique et programmation', en: 'Algorithms and programming' },
  sti: { fr: "Systèmes et technologies (STI)", en: 'Systems and technologies (STI)' },
} as const;
export const levelIds = Object.keys(LEVELS) as LevelId[];
