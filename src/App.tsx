import { Pause, Play, Search, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { remembered, shownName, useAccount } from './account';
import AccountPage, { NewPassword } from './AccountPage';
import { CHAPTER_QUIZ } from './data/chapterQuiz';
import { byId, DOCS, LEVELS, levelIds, SUBJECTS, type Doc, type Lang, type LevelId } from './docs';
import { LangCtx, useT } from './i18n';
import { go, here, meta, path, remember, SITE, SUPPORT, watch } from './routes';
import About from './About';
import Logo from './Logo';
import { DocPage, Home, Level, NotFound, Notebook, Quiz } from './pages';

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* storage blocked */ } };
const isLevel = (x?: string): x is LevelId => !!x && x in LEVELS;
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function App() {
  const [at, setAt] = useState(here);
  useEffect(() => watch(() => setAt(here())), []);
  const setLang = (l: Lang) => { remember(l); go(path(at.key, l), true); };
  return <LangCtx.Provider value={{ lang: at.lang, setLang }}><Shell at={at.key} /></LangCtx.Provider>;
}

function Shell({ at }: { at: string }) {
  const { t, to, lang, setLang } = useT();
  const { user } = useAccount(), name = shownName() || undefined;
  const route = at.split('/').filter(Boolean);
  const [search, setSearch] = useState(false);
  const [timer, setTimer] = useState<TimerState | null>(() => { try { return JSON.parse(read('infoclub-timer') || 'null'); } catch { return null; } });
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);
  const saveTimer = (s: TimerState | null) => { setTimer(s); write('infoclub-timer', s && JSON.stringify(s)); };

  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === '/' && !(e.target as HTMLElement).closest('input,textarea')) { e.preventDefault(); setSearch(true); } };
    addEventListener('keydown', key);
    return () => { removeEventListener('keydown', key); };
  }, []);
    useEffect(() => {
    if (first.current) { first.current = false; return; }
    setSearch(false);
    scrollTo(0, 0);
    main.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [at]);
  useEffect(() => {
    document.documentElement.lang = lang;
    const m = meta(at, lang);
    document.title = m.title;
    document.querySelector('link[rel=canonical]')?.setAttribute('href', SITE + path(m.same, lang));
  }, [at, lang]);

  const [a, b, c] = route, doc = a === 'doc' ? byId(b) : undefined, lesson = a === 'quiz' && b in CHAPTER_QUIZ ? byId(b) : undefined;
  const page = !a ? <Home />
    : isLevel(a) ? <Level level={a} sub={b} />
    : doc ? <DocPage key={doc.id + (c === 'voir' ? c : '')} d={doc} corr={c === 'corr' && doc.corr} see={c === 'voir'} startTimer={(d: Doc) => saveTimer({ id: d.id, end: Date.now() + d.min * 60000, left: null })} />
    : a === 'quiz' && isLevel(b) ? <Quiz key={b} level={b} />
    : a === 'quiz' && lesson ? <Quiz key={b} level={lesson.level} lesson={lesson} />
    : a === 'apropos' ? <About />
    : a === 'cahier' ? <Notebook />
    : a === 'compte' && b === 'motdepasse' ? <NewPassword />
    : a === 'compte' && (!b || b === 'nouveau' || b === 'oubli') ? <AccountPage key={b} mode={b === 'nouveau' ? 'up' : b === 'oubli' ? 'reset' : 'in'} /> : <NotFound />;
  const here = isLevel(a) ? a : doc?.level ?? lesson?.level ?? (isLevel(b) ? b : '');
  return (
    <>
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); main.current?.focus(); }}>{t('skip')}</a>
      <header className="top">
        <div className="wrap top-in">
          <a className="logo" href={to('')}><Logo /></a>
          <nav aria-label={t('menu')}>
            <a href={to('')} aria-current={!a ? 'page' : undefined}>{t('navHome')}</a>
            {levelIds.map(l => <a key={l} href={to(`${l}`)} aria-current={here === l ? 'page' : undefined}>{LEVELS[l].code}</a>)}
            <a href={to('cahier')} aria-current={a === 'cahier' ? 'page' : undefined}>{t('progress')}</a>
          </nav>
          <button className="tool" onClick={() => setSearch(true)} aria-label={t('search')}><Search size={20} aria-hidden /></button>
          <button className="tool lang" lang={lang === 'fr' ? 'en' : 'fr'} onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')} aria-label={lang === 'fr' ? 'Switch to English' : 'Passer en français'}>
            <span className={lang === 'fr' ? 'on' : ''}>FR</span><span className={lang === 'en' ? 'on' : ''}>EN</span>
          </button>
          {user || remembered() ? <a className="btn ghost acc me" href={to('compte')} aria-label={name && `${t('account')}, ${name}`} aria-current={a === 'compte' ? 'page' : undefined}><UserRound size={18} aria-hidden />{name ? <span className="acc-name">{name}</span> : <><span className="w">{t('account')}</span><span className="n">{t('accountS')}</span></>}</a>
            : <><a className="btn ghost acc" href={to('compte')} aria-current={a === 'compte' && !b ? 'page' : undefined}><span className="w">{t('signIn')}</span><span className="n">{t('signInS')}</span></a><a className="btn acc acc-new" href={to('compte/nouveau')} aria-current={b === 'nouveau' ? 'page' : undefined}>{t('signUp')}</a></>}
        </div>
      </header>
      <main ref={main} tabIndex={-1} id="main">{page}</main>
      <footer className="foot"><div className="wrap"><div className="logo"><Logo /></div><div className="foot-t"><p>{t('made')} <a href={to('apropos')} aria-current={a === 'apropos' ? 'page' : undefined} translate="no">Raed Brini</a></p><p>{t('help')} <a href={'mailto:' + SUPPORT} translate="no">{SUPPORT}</a></p><p>{t('foot')}</p></div></div></footer>
      {search && <SearchBox close={() => setSearch(false)} />}
      {timer && <TimerBar s={timer} set={saveTimer} />}
    </>
  );
}

function SearchBox({ close }: { close: () => void }) {
  const { t, to, lang } = useT();
  const ref = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState('');
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); }, []);
  const words = plain(q).split(/\s+/).filter(Boolean);
  const found = words.length ? DOCS.filter(d => {
    const hay = plain([d.title.fr, d.title.en, d.sum.fr, d.sum.en, LEVELS[d.level].code, d.subject, SUBJECTS[d.subject].fr, SUBJECTS[d.subject].en].join(' '));
    return words.every(w => hay.includes(w));
  }) : [];
  return (
    <dialog ref={ref} className="search" aria-label={t('search')} onClose={close} onClick={e => { if (e.target === ref.current) ref.current.close(); }}>
      <div className="search-in">
        <div className="search-top">
          <Search size={20} aria-hidden />
          <input autoFocus type="search" name="q" autoComplete="off" aria-label={t('search')} placeholder={t('searchPh')} value={q} onChange={e => setQ(e.target.value)} />
          <button className="tool" onClick={() => ref.current!.close()} aria-label={t('close')}><X size={20} aria-hidden /></button>
        </div>
        <div className="search-res" aria-live="polite">
          {words.length > 0 && !found.length && <p>{t('noRes')}</p>}
          {found.length > 0 && <ul className="plain">{found.map(d => <li key={d.id}><a href={to(`doc/${d.id}`)} onClick={() => ref.current!.close()}><b>{LEVELS[d.level].code}</b><span>{d.title[lang]}<small>{d.sum[lang]}</small></span></a></li>)}</ul>}
        </div>
      </div>
    </dialog>
  );
}

/** end: timestamp while running. left: milliseconds left while paused. */
interface TimerState { id: string; end: number; left: number | null }
function TimerBar({ s, set }: { s: TimerState; set: (s: TimerState | null) => void }) {
  const { t, to, lang } = useT();
  const [now, setNow] = useState(Date.now);
  useEffect(() => { setNow(Date.now()); const i = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(i); }, [s]);
  const ms = Math.max(0, s.left ?? s.end - now), sec = Math.ceil(ms / 1000), z = (x: number) => String(x).padStart(2, '0');
  const over = sec === 0, d = byId(s.id);
  return (
    <div className={over ? 'timer over' : 'timer'} role="region" aria-label={t('startT')}>
      <a href={to(`doc/${s.id}`)}>{d && `${LEVELS[d.level].code} ${d.title[lang]}`}</a>
      {over ? <strong role="alert">{t('timeUp')}</strong> : <strong role="timer">{Math.floor(sec / 3600)}:{z(Math.floor(sec / 60) % 60)}:{z(sec % 60)}</strong>}
      {!over && <button className="tool" aria-label={t(s.left === null ? 'pause' : 'resume')} onClick={() => set(s.left === null ? { ...s, left: ms } : { ...s, end: Date.now() + s.left, left: null })}>{s.left === null ? <Pause size={20} aria-hidden /> : <Play size={20} aria-hidden />}</button>}
      <button className="tool" aria-label={t('stop')} onClick={() => set(null)}><X size={20} aria-hidden /></button>
    </div>
  );
}
