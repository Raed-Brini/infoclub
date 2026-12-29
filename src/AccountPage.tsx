import { Check, Circle, Eye, EyeOff } from 'lucide-react';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { account, start, useAccount } from './account';
import { forgetCode, resetCode } from './emailLink';
import { useT, type Key } from './i18n';
import { checkPassword, strong } from './password';
import { go, path } from './routes';

const ERR: Record<string, Key> = {
  'auth/invalid-credential': 'eCred', 'auth/wrong-password': 'eCred', 'auth/user-not-found': 'eCred', 'auth/user-mismatch': 'eCred', 'auth/email-already-in-use': 'eUsed', 'auth/invalid-email': 'eMail', 'auth/missing-email': 'eMail',
  'auth/weak-password': 'ePw', 'auth/password-does-not-meet-requirements': 'ePw', 'auth/too-many-requests': 'eMany', 'auth/network-request-failed': 'eNet', 'auth/popup-blocked': 'ePopup',
};
/** The message to show, or null when the person simply closed the Google window. */
const message = (e: unknown): Key | null => {
  const code = (e as { code?: string }).code ?? '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return null;
  if (!ERR[code]) console.warn('AlgoBob account', e);
  return ERR[code] ?? (navigator.onLine ? 'eOther' : 'eNet');
};
const GoogleLogo = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>
);

function Password({ id, label, value, set, auto, bad, rules }: { id: string; label: string; value: string; set: (v: string) => void; auto: string; bad?: boolean; rules?: boolean }) {
  const { t } = useT();
  const [show, setShow] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="pwbox">
        <input id={id} name="password" type={show ? 'text' : 'password'} autoComplete={auto} autoCapitalize="none" spellCheck={false} required aria-invalid={bad} aria-describedby={rules ? id + '-rules' : undefined} value={value} onChange={e => set(e.target.value)} />
        <button type="button" className="tool" aria-label={t('pwShow')} aria-pressed={show} onClick={() => setShow(!show)}>{show ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}</button>
      </div>
      {rules && (
        <div className="rules" id={id + '-rules'}>
          <p>{t('ruleT')}</p>
          <ul>{checkPassword(value).map(r => <li key={r.key} className={r.ok ? 'ok' : ''}>{r.ok ? <Check size={16} aria-hidden /> : <Circle size={16} aria-hidden />}{t(r.key)}<span className="sr"> ({t(r.ok ? 'ruleOk' : 'ruleNo')})</span></li>)}</ul>
        </div>
      )}
    </div>
  );
}

const tidyName = (s: string) => s.trim().replace(/\s+/g, ' ');
function NameField({ value, set }: { value: string; set: (v: string) => void }) {
  const { t } = useT();
  return (
    <div className="field">
      <label htmlFor="name">{t('name')}</label>
      <input id="name" name="name" autoComplete="given-name" autoCapitalize="words" spellCheck={false} maxLength={30} required value={value} onChange={e => set(e.target.value)} />
    </div>
  );
}

export default function AccountPage({ mode }: { mode: 'in' | 'up' | 'reset' }) {
  const { t, to, lang } = useT();
  const { phase, user } = useAccount();
  const [name, setName] = useState('');
  const [mail, setMail] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<Key | null>(null);
  const [note, setNote] = useState<Key | null>(null);
  // Loaded now, so that the Google window opens directly from the click and is not blocked.
  useEffect(() => { start().then(f => f.setLanguage(lang)).catch(() => setErr('eNet')); }, [lang]);
  const act = async (f: () => Promise<unknown>) => {
    setBusy(true); setErr(null); setNote(null);
    try { await f(); return true; } catch (e) { setErr(message(e)); return false; } finally { setBusy(false); }
  };
  const enter = async (f: () => Promise<unknown>) => { if (await act(f)) go(path('cahier', lang)); };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (mode === 'up' && !tidyName(name)) { setErr('eName'); return; }
    if (mode === 'up' && !strong(pw)) { setErr('ePw'); return; }
    if (mode === 'reset') { if (await act(async () => (await start()).sendReset(mail.trim(), lang))) setNote('resetOk'); return; }
    void enter(async () => { const f = await start(); await (mode === 'up' ? f.signUp(mail.trim(), pw, tidyName(name)) : f.signIn(mail.trim(), pw)); });
  };
  const status = <div role="status">{note && <p className="okmsg">{t(note)}</p>}</div>;
  const alert = <div role="alert">{err && <p className="err">{t(err)}</p>}</div>;

  if (user) return <Shell title={t('account')} aside={<p>{t('shared')}</p>}><Signed onGone={() => setNote('delOk')} /></Shell>;
  if (phase === 'loading' && !busy) return <Shell title={t('account')}><p className="meta" role="status">{t('loading').replace(/ (du|the) document/, '')}</p></Shell>;
  const g = <button type="button" className="btn gbtn" disabled={busy} onClick={() => void enter(async () => (await start()).withGoogle())}><GoogleLogo />{t('google')}</button>;
  return (
    <Shell title={t(mode === 'up' ? 'signUp' : mode === 'reset' ? 'resetT' : 'signIn')} aside={mode !== 'reset' && <><p>{t('accP')}</p><p>{t('accKeep')}</p><p className="meta">{t('accData')}</p></>}>
      <div className="stack">
        {status}
        {mode !== 'reset' && <nav className="seg" aria-label={t('account')}><a href={to('compte')} aria-current={mode === 'in' ? 'page' : undefined}>{t('signIn')}</a><a href={to('compte/nouveau')} aria-current={mode === 'up' ? 'page' : undefined}>{t('signUp')}</a></nav>}
        {mode === 'reset' ? <p>{t('resetP')}</p> : <>{g}<p className="sep">{t('or')}</p></>}
        <form onSubmit={submit}>
          {mode === 'up' && <NameField value={name} set={setName} />}
          <div className="field">
            <label htmlFor="mail">{t('mail')}</label>
            <input id="mail" name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required aria-invalid={err === 'eMail' || err === 'eUsed'} value={mail} onChange={e => setMail(e.target.value)} />
          </div>
          {mode !== 'reset' && <Password id="pw" label={t('pw')} value={pw} set={setPw} auto={mode === 'up' ? 'new-password' : 'current-password'} bad={err === 'ePw'} rules={mode === 'up'} />}
          {alert}
          <button className="btn" disabled={busy}>{t(mode === 'up' ? 'signUp' : mode === 'reset' ? 'sendLink' : 'signIn')}</button>
        </form>
        {mode === 'in' && <a className="link" href={to('compte/oubli')}>{t('forgot')}</a>}
        {mode === 'reset' && <a className="link" href={to('compte')}>{t('signIn')}</a>}
      </div>
    </Shell>
  );
}

/** Opened from the link in the password email. */
export function NewPassword() {
  const { t, to, lang, colon } = useT();
  const [mail, setMail] = useState<string | null>(null);
  const [old, setOld] = useState(!resetCode);
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<Key | null>(null);
  const [tries, setTries] = useState(0);
  const fail = (e: unknown) => { if (/action-code|user-disabled|user-not-found/.test((e as { code?: string }).code ?? '')) setOld(true); else setErr(message(e)); };
  useEffect(() => {
    if (!resetCode || mail) return;
    setErr(null);
    start().then(f => { f.setLanguage(lang); return f.resetFor(resetCode!); }).then(setMail, fail);
  }, [lang, tries]);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!strong(pw)) { setErr('ePw'); return; }
    setBusy(true); setErr(null);
    try { await (await start()).setPassword(resetCode!, mail!, pw); forgetCode(); go(path('cahier', lang)); } catch (x) { fail(x); }
    setBusy(false);
  };
  return (
    <Shell title={t('resetT')}>
      <div className="stack">
        {old ? <><p className="err" role="alert">{t('linkOld')}</p><a className="btn" href={to('compte/oubli')}>{t('newLink')}</a></>
          : mail ? (
            <form onSubmit={e => void submit(e)}>
              <div><p className="meta">{t('newFor')}{colon.trimEnd()}</p><p className="who">{mail}</p></div>
              <input type="email" name="email" autoComplete="username" value={mail} readOnly hidden />
              <Password id="newpw" label={t('pwNew')} value={pw} set={setPw} auto="new-password" bad={err === 'ePw'} rules />
              <div role="alert">{err && <p className="err">{t(err)}</p>}</div>
              <button className="btn" disabled={busy}>{t('savePw')}</button>
            </form>
          ) : err ? <><p className="err" role="alert">{t(err)}</p><button className="btn" onClick={() => setTries(tries + 1)}>{t('retry')}</button></> : <p className="meta" role="status">{t('wait')}</p>}
      </div>
    </Shell>
  );
}

function Shell({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return <div className="wrap page acct"><h1 tabIndex={-1}>{title}</h1>{children}{aside && <aside>{aside}</aside>}</div>;
}

function Signed({ onGone }: { onGone: () => void }) {
  const { t, to, colon } = useT();
  const { user, sync } = useAccount();
  const [name, setName] = useState(user!.name);
  const [named, setNamed] = useState(false);
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<Key | null>(null);
  const rename = async (e: FormEvent) => {
    e.preventDefault();
    if (!tidyName(name)) { setErr('eName'); return; }
    setBusy(true); setErr(null); setNamed(false);
    try { await account.rename(tidyName(name)); setName(tidyName(name)); setNamed(true); } catch (x) { setErr(message(x)); }
    setBusy(false);
  };
  const out = async () => {
    setBusy(true); setErr(null);
    try { if (!(await account.signOut()) && confirm(t('outAnyway'))) await account.signOut(true); } catch (e) { setErr(message(e)); }
    setBusy(false);
  };
  const del = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setErr(null);
    try { await account.erase(user!.password ? pw : null); onGone(); } catch (x) { setErr(message(x)); }
    setBusy(false);
  };
  return (
    <div className="stack">
      <div><p className="meta">{t('accAs')}{colon.trimEnd()}</p><p className="who">{user!.email}</p></div>
      <form className="name-form" onSubmit={e => void rename(e)}>
        {!user!.name && <p>{t('nameAsk')}</p>}
        <NameField value={name} set={v => { setName(v); setNamed(false); }} />
        <button className="btn ghost" disabled={busy || tidyName(name) === user!.name}>{t('saveName')}</button>
        <p role="status" className="meta">{named && t('nameOk')}</p>
      </form>
      <p role="status" className={sync === 'error' ? 'err' : 'meta'}>{t(sync === 'error' ? 'syncError' : sync === 'saving' ? 'syncSaving' : 'syncSaved')}</p>
      {sync === 'error' && <button className="btn ghost" onClick={account.retry}>{t('retry')}</button>}
      <a className="btn" href={to('cahier')}>{t('progress')}</a>
      <button className="btn ghost" disabled={busy} onClick={() => void out()}>{t('signOut')}</button>
      <details>
        <summary>{t('del')}</summary>
        <form onSubmit={e => void del(e)}>
          <p>{t('delP')}</p>
          {user!.password ? <Password id="delpw" label={t('delPw')} value={pw} set={setPw} auto="current-password" bad={err === 'eCred'} /> : <p>{t('delG')}</p>}
          <button className="btn danger" disabled={busy}>{t('del')}</button>
        </form>
      </details>
      <div role="alert">{err && <p className="err">{t(err)}</p>}</div>
    </div>
  );
}
