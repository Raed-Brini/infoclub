import { useSyncExternalStore } from 'react';
export interface Progress { done: string[]; fav: string[]; recent: string[]; days: string[]; quiz: Record<string, number> }
const KEY = 'infoclub-v1';
const empty: Progress = { done: [], fav: [], recent: [], days: [], quiz: {} };
let state: Progress = (() => { try { return { ...empty, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return empty; } })();
const subs = new Set<() => void>();
function set(p: Partial<Progress>) {
  state = { ...state, ...p };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: keep in memory */ }
  subs.forEach(f => f());
}
const flip = (a: string[], x: string) => (a.includes(x) ? a.filter(y => y !== x) : [...a, x]);
export const actions = {
  done: (id: string) => set({ done: flip(state.done, id) }),
  fav: (id: string) => set({ fav: flip(state.fav, id) }),
  opened: (id: string) => {
    const d = new Date(), day = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    set({ recent: [id, ...state.recent.filter(x => x !== id)].slice(0, 6), days: state.days.includes(day) ? state.days : [...state.days, day] });
  },
  quiz: (level: string, score: number) => set({ quiz: { ...state.quiz, [level]: Math.max(score, state.quiz[level] ?? 0) } }),
  reset: () => set(empty),
};
export const useProgress = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => state);
