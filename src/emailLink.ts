// Links in Firebase emails point here: <site>/?mode=resetPassword&oobCode=...&lang=fr
// Runs before the first render: the code is taken out of the address, then the reset page opens.
const q = new URLSearchParams(location.search), mode = q.get('mode'), code = q.get('oobCode');
export let resetCode: string | null = null;
export const linkLang = q.get('lang')?.slice(0, 2);
if (mode && code) {
  if (mode === 'resetPassword') {
    resetCode = code;
    history.replaceState(null, '', location.pathname + '#/compte/motdepasse');
  } else {
    // Any other kind of email link: Firebase's own page handles it.
    location.replace('https://infoclub-6b338.firebaseapp.com/__/auth/action' + location.search);
  }
}
export const forgetCode = () => { resetCode = null; };
