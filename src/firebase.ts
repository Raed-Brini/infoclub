// Loaded only when someone opens the account page or is already signed in.
import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence, browserPopupRedirectResolver, confirmPasswordReset, connectAuthEmulator, createUserWithEmailAndPassword, deleteUser, EmailAuthProvider,
  GoogleAuthProvider, indexedDBLocalPersistence, initializeAuth, onAuthStateChanged, reauthenticateWithCredential, reauthenticateWithPopup,
  sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile, verifyPasswordResetCode, type User,
} from 'firebase/auth';
import { connectFirestoreEmulator, deleteDoc, doc, getFirestore, runTransaction } from 'firebase/firestore/lite';
import { clean, merge, same } from './merge';
import type { Progress } from './store';

// These values identify the project and are public by design. Access is controlled by firestore.rules.
const app = initializeApp({
  apiKey: 'AIzaSyAm2K5xbS1kHvwEI3xH4TgAhFdPpRgZY0U',
  authDomain: 'infoclub-6b338.firebaseapp.com',
  projectId: 'infoclub-6b338',
  storageBucket: 'infoclub-6b338.firebasestorage.app',
  messagingSenderId: '322290387818',
  appId: '1:322290387818:web:3cbd01a326cc66d949b313',
});
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver });
const db = getFirestore(app);
if (import.meta.env.VITE_EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

export interface Account { uid: string; email: string; name: string; password: boolean }
const view = (u: User): Account => ({ uid: u.uid, email: u.email ?? '', name: u.displayName ?? '', password: u.providerData.some(p => p.providerId === 'password') });
let tell: (a: Account | null) => void = () => {};
export const watch = (f: typeof tell) => { tell = f; onAuthStateChanged(auth, u => f(u && view(u))); };
/** Firebase does not announce a new name by itself. */
export const rename = async (name: string) => { const u = auth.currentUser!; await updateProfile(u, { displayName: name }); if (auth.currentUser === u) tell(view(u)); };
export const setLanguage = (l: string) => { auth.languageCode = l; };

const google = () => { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p; };
export const withGoogle = async () => { await signInWithPopup(auth, google()); };
export const signIn = async (mail: string, pw: string) => { await signInWithEmailAndPassword(auth, mail, pw); };
export const signUp = async (mail: string, pw: string, name: string) => {
  await createUserWithEmailAndPassword(auth, mail, pw);
  await rename(name).catch(e => console.warn('AlgoBob name', e)); // the account exists: the name can be added later
};
// Our own designed email, sent through Resend (see reset-api/). Firebase only sends its plain one while this address is empty.
const RESET_API: string = import.meta.env.VITE_RESET_API ?? 'https://algobob-email.vercel.app/api/reset';
export const sendReset = async (mail: string, lang: string) => {
  if (!RESET_API) return sendPasswordResetEmail(auth, mail);
  const r = await fetch(RESET_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: mail, lang }), signal: AbortSignal.timeout(20000) }).catch(() => null);
  if (r?.ok) return;
  const code = !r ? 'auth/network-request-failed' : r.status === 429 ? 'auth/too-many-requests' : r.status === 400 ? 'auth/invalid-email' : 'reset/server';
  throw Object.assign(new Error('Reset email: ' + (r?.status ?? 'no answer')), { code });
};
/** The address a reset link was sent to; fails if the link is too old or already used. */
export const resetFor = (code: string) => verifyPasswordResetCode(auth, code);
export const setPassword = async (code: string, mail: string, pw: string) => { await confirmPasswordReset(auth, code, pw); await signInWithEmailAndPassword(auth, mail, pw); };
export const leave = () => signOut(auth);

/** Applies this device's changes to the account and returns the result. */
export const push = (uid: string, base: Progress, local: Progress): Promise<Progress> => {
  const ref = doc(db, 'users', uid);
  return runTransaction(db, async t => {
    const cloud = clean((await t.get(ref)).data()), next = merge(base, local, cloud);
    if (!same(next, cloud)) t.set(ref, { ...next });
    return next;
  });
};
/** Confirms who is asking, then removes the saved progress and the account. */
export const erase = async (pw: string | null) => {
  const u = auth.currentUser!;
  if (pw === null) await reauthenticateWithPopup(u, google());
  else await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email!, pw));
  await deleteDoc(doc(db, 'users', u.uid));
  await deleteUser(u);
};
