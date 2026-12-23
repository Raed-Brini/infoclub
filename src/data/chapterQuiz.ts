import raw from '../../content/quiz.txt?raw';
import { typo, type Lang } from '../docs';
import type { Q } from './quiz';

// Curly apostrophes everywhere except inside `code`.
const nice = (s: string, l: Lang) => s.split('`').map((x, i) => (i % 2 ? x : typo(x, l))).join('`');
const both = (s: string): Record<Lang, string> => { const [fr, en = fr] = s.split(' || '); return { fr: nice(fr, 'fr'), en: nice(en, 'en') }; };

/** Questions by lesson id. The right answer comes first here; the quiz page shuffles the options. */
export const CHAPTER_QUIZ: Record<string, Q[]> = {};
let list: Q[] = [];
for (const line of raw.split('\n')) {
  const kind = line[0], text = line.slice(2);
  if (kind === '#') CHAPTER_QUIZ[line.slice(1).trim()] = list = [];
  else if (kind === '?') list.push({ q: both(text), o: { fr: [], en: [] }, a: 0, why: { fr: '', en: '' } });
  else if (kind === '=' || kind === '-') { const o = both(text), q = list[list.length - 1].o as Record<Lang, string[]>; q.fr.push(o.fr); q.en.push(o.en); }
  else if (kind === '>') list[list.length - 1].why = both(text);
}
