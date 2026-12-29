import { useSyncExternalStore } from 'react';
import type { Account } from './firebase';
import { clean, merge, same } from './merge';
import { getProgress, onProgress, setProgress, type Progress } from './store';

/** What the interface needs to know. `sync`: is this device's progress safe in the account? */
export interface AccountState { phase: 'off' | 'loading' | 'in' | 'out'; user: Account | null; sync: 'saving' | 'saved' | 'error' }
const BASE = 'infoclub-sync'; // { uid, p }: progress last agreed with the server
const NAME = 'infoclub-name'; // shown in the header before Firebase has loaded
const none = clean(null);
const keepName = (n: string) => { try { if (n) localStorage.setItem(NAME, n); else localStorage.removeItem(NAME); } catch { /* storage blocked */ } };
/** The student's name, if known: all of it when short, otherwise the first word. */
export const shownName = () => {
  let n = state.user?.name;
  if (n === undefined) try { n = localStorage.getItem(NAME) ?? ''; } catch { n = ''; }
  return n.length > 14 ? n.split(' ')[0] : n;
};
let state: AccountState = { phase: 'off', user: null, sync: 'saved' };
const subs = new Set<() => void>();
const put = (p: Partial<AccountState>) => { state = { ...state, ...p }; subs.forEach(f => f()); };
const readBase = (): { uid: string; p: Progress } | null => { try { const b = JSON.parse(localStorage.getItem(BASE) || 'null'); return b && { uid: b.uid, p: clean(b.p) }; } catch { return null; } };
/** Someone is signed in on this device, even if Firebase has not answered yet. */
export const remembered = () => state.phase !== 'out' && !!readBase();
const writeBase = (b: { uid: string; p: Progress } | null) => { try { if (b) localStorage.setItem(BASE, JSON.stringify(b)); else localStorage.removeItem(BASE); } catch { /* storage blocked */ } };

let mod: Promise<typeof import('./firebase')> | undefined;
let closing = false, running: Promise<boolean> | null = null, again = false, wait: ReturnType<typeof setTimeout> | undefined;

/** Starts Firebase. Safe to call many times; a failed download can be retried. */
export function start() {
  if (mod) return mod;
  put({ phase: 'loading' });
  mod = import('./firebase').then(f => {
    f.watch(user => {
      const base = readBase();
      keepName(user?.name ?? '');
      if (user) { put({ phase: 'in', user, sync: 'saving' }); if (base?.uid !== user.uid) writeBase({ uid: user.uid, p: none }); void sync(); return; }
      // Session ended elsewhere: what is already saved in the account leaves this device.
      if (base) { if (same(base.p, getProgress())) setProgress(none); writeBase(null); }
      put({ phase: 'out', user: null, sync: 'saved' });
    });
    return f;
  }, e => { mod = undefined; put({ phase: 'off' }); throw e; });
  return mod;
}

/** One exchange with the server at a time. Resolves to false if this device's changes are not saved. */
function sync(): Promise<boolean> {
  clearTimeout(wait);
  const uid = state.user?.uid;
  if (!uid || closing) return Promise.resolve(false);
  if (running) { again = true; return running.then(() => running ?? state.sync !== 'error'); }
  put({ sync: 'saving' });
  running = (async () => {
    try {
      const f = await start(), base = readBase(), sent = getProgress();
      // Firestore keeps retrying silently when the network is down: give up after 8 s and say so.
      // If the write still lands later, the next merge gives the same result.
      if (!navigator.onLine) throw new Error('offline');
      const saved = await Promise.race([f.push(uid, base?.uid === uid ? base.p : none, sent), new Promise<never>((_, no) => setTimeout(() => no(new Error('timeout')), 8000))]);
      if (state.user?.uid !== uid) return false;
      const now = getProgress(); // may have changed while waiting
      writeBase({ uid, p: saved });
      const next = merge(sent, now, saved);
      if (!same(next, now)) setProgress(next);
      if (!same(next, saved)) again = true;
      put({ sync: 'saved' });
      return true;
    } catch (e) { console.warn('AlgoBob sync', e); put({ sync: 'error' }); return false; }
  })();
  return running.then(ok => { running = null; if (again && ok) { again = false; return sync(); } again = false; return ok; });
}

onProgress(() => {
  if (!state.user || closing) return;
  const base = readBase();
  if (base?.uid === state.user.uid && same(base.p, getProgress())) return;
  clearTimeout(wait); put({ sync: 'saving' }); wait = setTimeout(() => void sync(), 900);
});
addEventListener('online', () => void sync());
addEventListener('offline', () => { if (state.user) void sync(); });
document.addEventListener('visibilitychange', () => void sync());

export const account = {
  async signOut(force = false) {
    if (!force && !(await sync())) return false;
    const f = await start();
    closing = true;
    try { await f.leave(); writeBase(null); setProgress(none); } finally { closing = false; }
    return true;
  },
  async erase(pw: string | null) {
    const f = await start();
    closing = true;
    try { await f.erase(pw); writeBase(null); setProgress(none); } finally { closing = false; }
  },
  async rename(name: string) { await (await start()).rename(name); },
  retry: () => void sync(),
};
// Someone was signed in on this device: reconnect in the background.
if (readBase()) start().catch(() => {});

export const useAccount = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => state, () => state);
