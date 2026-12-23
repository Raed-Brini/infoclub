import type { Progress } from './store';

const strings = (x: unknown): string[] => (Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string') : []);
/** Any value (server document, old storage) turned into a valid Progress. */
export function clean(x: unknown): Progress {
  const o = (x ?? {}) as Record<string, unknown>, q = (o.quiz ?? {}) as Record<string, unknown>;
  return { done: strings(o.done), fav: strings(o.fav), recent: strings(o.recent), days: strings(o.days), quiz: Object.fromEntries(Object.entries(q).filter((e): e is [string, number] => typeof e[1] === 'number')) };
}
export const same = (a: Progress, b: Progress) => {
  const key = (p: Progress) => JSON.stringify([[...p.done].sort(), [...p.fav].sort(), p.recent, [...p.days].sort(), Object.entries(p.quiz).sort()]);
  return key(a) === key(b);
};
/**
 * Three-way merge. `base` is what this device and the account last agreed on, so a document
 * unmarked here is removed there, while anything added on either side is kept.
 */
export function merge(base: Progress, local: Progress, cloud: Progress): Progress {
  const set = (k: 'done' | 'fav' | 'days') => [...new Set([...cloud[k].filter(x => local[k].includes(x) || !base[k].includes(x)), ...local[k].filter(x => cloud[k].includes(x) || !base[k].includes(x))])];
  const quiz: Record<string, number> = {};
  for (const k of new Set([...Object.keys(local.quiz), ...Object.keys(cloud.quiz)])) {
    const l = local.quiz[k], c = cloud.quiz[k];
    if ((l === undefined || c === undefined) && k in base.quiz) continue; // cleared on one side
    quiz[k] = Math.max(l ?? 0, c ?? 0);
  }
  const moved = JSON.stringify(local.recent) !== JSON.stringify(base.recent);
  const recent = !moved ? cloud.recent : !local.recent.length ? [] : [...new Set([...local.recent, ...cloud.recent])].slice(0, 6);
  return { done: set('done'), fav: set('fav'), days: set('days'), recent, quiz };
}
