import { useSyncExternalStore } from 'react';
export interface Progress { done: string[]; fav: string[]; recent: string[]; days: string[]; quiz: Record<string, number> }
const KEY = 'infoclub-v1';
const empty: Progress = { done: [], fav: [], recent: [], days: [], quiz: {} };
let canStore = true;
const load = (): Progress => { try { return { ...empty, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return empty; } };
let state: Progress = load();
const subs = new Set<() => void>();
function set(make: (now: Progress) => Partial<Progress>) {
  // Another tab may have saved something since: start from what is stored.
  if (canStore) state = load();
  state = { ...state, ...make(state) };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { canStore = false; /* private mode: keep in memory */ }
  subs.forEach(f => f());
}
addEventListener('storage', e => { if (e.key === KEY || e.key === null) { state = load(); subs.forEach(f => f()); } });
const flip = (a: string[], x: string) => (a.includes(x) ? a.filter(y => y !== x) : [...a, x]);
export const actions = {
  done: (id: string) => set(s => ({ done: flip(s.done, id) })),
  fav: (id: string) => set(s => ({ fav: flip(s.fav, id) })),
  opened: (id: string) => {
    const d = new Date(), day = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    set(s => ({ recent: [id, ...s.recent.filter(x => x !== id)].slice(0, 6), days: s.days.includes(day) ? s.days : [...s.days, day] }));
  },
  quiz: (id: string, score: number) => set(s => ({ quiz: { ...s.quiz, [id]: Math.max(score, s.quiz[id] ?? 0) } })),
  reset: () => set(() => empty),
};
export const getProgress = () => { if (canStore) state = load(); return state; };
export const setProgress = (p: Progress) => set(() => p);
export const onProgress = (f: () => void) => { subs.add(f); };
export const useProgress = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => state, () => state);
