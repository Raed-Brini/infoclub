import { Bookmark, Check, ChevronLeft, ChevronRight, Download, ListChecks, Timer } from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { remembered, useAccount } from './account';
import { DEMO_IDS } from './demoIds';
import { CHAPTER_QUIZ } from './data/chapterQuiz';
import { QUIZ, type Q } from './data/quiz';
import { byId, DOCS, LEVELS, levelIds, pdfUrl, SUBJECTS, type Doc, type Lang, type LevelId } from './docs';
import { dur, useT } from './i18n';
import { look, twenty } from './art';
import Hero from './Hero';
import LessonView from './LessonView';
import PdfView from './PdfView';
import { Art, chapterOf, Poster } from './Poster';
import Route from './Route';
import { actions, useProgress } from './store';

// Home page: one poster per big idea, mixing the three classes.
const WALL: [string, string][] = [['3si-algo-c3', 'big'], ['4si-algo-c3', 'tall'], ['4si-algo-c1', ''], ['3si-algo-c2', ''], ['3si-algo-c5', 'big'], ['2ti-info-c3', ''], ['4si-sti-c2', ''], ['3si-sti-c2', ''], ['4si-algo-c5', '']];

export function Home() {
  const { t, to, lang, colon } = useT();
  return (
    <>
      <Hero />
      <Route />
      <Join />
      <section className="wall-s wrap">
        <h2>{t('wallT')}</h2>
        <div className="wall">{WALL.map(([id, span]) => <Poster key={id} d={byId(id)!} span={span} tag={LEVELS[byId(id)!.level].code} />)}</div>
      </section>
      <section className="paper">
        <div className="wrap paper-in">
          <div className="paper-text">
            <h2>{t('paperT')}</h2>
            <p>{t('paperP')}</p>
            <p>{t('paperP2')}</p>
            <a className="btn" href={to('doc/4si-algo-bb')}>{t('openExam')}</a>
          </div>
          <div className="paper-img">
            <img src={`/img/exam-${lang}.webp`} width="720" height="1018" loading="lazy" alt={`${t('paper')}${colon}${byId('4si-algo-bb')!.title[lang]}`} />
            <img src={`/img/key-${lang}.webp`} width="720" height="1018" loading="lazy" alt={`${t('key')}${colon}${byId('4si-algo-bb')!.title[lang]}`} />
          </div>
        </div>
      </section>
    </>
  );
}

/** Says what an account is for, to people who are not signed in. */
function Join() {
  const { t, to } = useT();
  if (useAccount().user || remembered()) return null;
  return (
    <aside className="join"><div className="wrap">
      <div><h2>{t('joinT')}</h2><p>{t('joinP')}</p></div>
      <div className="join-b"><a className="btn" href={to('compte/nouveau')}>{t('signUp')}</a><a className="btn ghost" href={to('compte')}>{t('signIn')}</a></div>
    </div></aside>
  );
}

function DocLink({ d, corr, children }: { d: Doc; corr?: boolean; children: ReactNode }) {
  const done = useProgress().done.includes(d.id) && !corr;
  const { t, to } = useT();
  return <a className={done ? 'doclink done' : 'doclink'} href={to(`doc/${d.id}${corr ? '/corr' : ''}`)}>{done && <Check size={16} aria-label={t('isDone')} />}{children}</a>;
}

function QuizLink({ id }: { id: string }) {
  const { t, to, colon } = useT();
  const best = useProgress().quiz[id], n = CHAPTER_QUIZ[id].length;
  return <a className={best === n ? 'doclink done' : 'doclink'} href={to(`quiz/${id}`)} aria-label={best === undefined ? t('quizCh') : `${t('quiz')}, ${t('score')}${colon}${best}/${n}`}>{t('quiz')} {best !== undefined && `${best}/${n}`}</a>;
}

export function Level({ level, sub }: { level: LevelId; sub?: string }) {
  const { t, to, lang, colon } = useT();
  const L = LEVELS[level], subject = L.subjects.find(s => s === sub) ?? L.subjects[0];
  const docs = DOCS.filter(d => d.level === level && d.subject === subject);
  const p = useProgress(), best = p.quiz[level];
  const lessons = docs.filter(d => d.kind === 'cours').sort((x, y) => x.ch! - y.ch!), exams = docs.filter(d => d.kind === 'exam');
  const mock = exams.find(d => d.no === 'BB'), n = lessons.filter(d => p.done.includes(d.id)).length;
  const links = (d: Doc) => <div className="links"><DocLink d={d}>{t('paper')}, {dur(d.min)}</DocLink><DocLink d={d} corr>{t('key')}</DocLink></div>;
  return (
    <div className={`level-page sub-${subject}`}>
      <header className="wrap level-head">
        <span className="level-code" aria-hidden="true">{L.code}</span>
        <div><h1 tabIndex={-1}>{L.name[lang]}</h1><p>{L.topics[lang]}</p></div>
      </header>
      {L.subjects.length > 1 && (
        <nav className="tabs wrap" aria-label={t('chapters')}>
          {L.subjects.map(s => <a key={s} className={`tab-${s}`} href={to(`${level}/${s}`)} aria-current={s === subject ? 'page' : undefined}>{SUBJECTS[s][lang]}</a>)}
        </nav>
      )}
      <section className="wrap">
        <div className="sec-head"><h2>{t('chapters')}</h2><p>{n}/{lessons.length} {t(lessons.length > 1 ? 'stationsDone' : 'stationDone')}</p></div>
        <ol className="track-list">
          {lessons.map(c => {
            const s = docs.find(d => d.kind === 'serie' && d.ch === c.ch), k = look(c.id), done = p.done.includes(c.id);
            return (
              <li key={c.id} className={done ? 'done' : ''}>
                <span className="stop" aria-hidden="true">{done ? <Check size={18} strokeWidth={3.5} /> : c.ch}</span>
                <a className="cover" href={to(`doc/${c.id}`)} style={{ background: k.bg, color: k.ink }} tabIndex={-1} aria-hidden="true"><Art id={c.id} /></a>
                <div className="row-main">
                  <h3><a href={to(`doc/${c.id}`)}>{c.title[lang]}</a></h3>
                  <p>{c.sum[lang]}</p>
                  <div className="links">
                    <DocLink d={c}>{t('lesson')}, {dur(c.min)}</DocLink>
                    {DEMO_IDS.has(c.id) && <a className="doclink" href={to(`doc/${c.id}/voir`)}>{t('anim')}</a>}
                    {s && <><DocLink d={s}>{t('set')}, {dur(s.min)}</DocLink><DocLink d={s} corr>{t('key')}</DocLink></>}
                    <QuizLink id={c.id} />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="wrap">
        <div className="sec-head"><h2>{t('examsH')}</h2></div>
        <div className="terms">
          {[1, 2, 3].map(q => (
            <div key={q}>
              <h3>{t('term')} {q}</h3>
              <ul className="exams">{exams.filter(d => d.term === q && d !== mock).map(d => <li key={d.id}><h4>{d.title[lang]}</h4><p>{d.sum[lang]}</p>{links(d)}</li>)}</ul>
            </div>
          ))}
        </div>
        {mock && <div className="mock"><span aria-hidden="true">Bac</span><div><h3>{mock.title[lang]}</h3><p>{mock.sum[lang]}</p>{links(mock)}</div></div>}
      </section>
      <aside className="quizbar"><div className="wrap">
        <div><h2>{t('quizT')}</h2><p>{t('quizP')} {best !== undefined && `${t('best')}${colon}${best}/${QUIZ[level].length}`}</p></div>
        <a className="btn" href={to(`quiz/${level}`)}>{t('quizGo')}</a>
      </div></aside>
    </div>
  );
}

type View = 'read' | 'pdf' | 'see';
/** The reader's own choice if there is one, otherwise the reading view on small screens and for lessons with animations. */
const firstView = (id: string): View => {
  try { const v = localStorage.getItem('infoclub-view'); if (v === 'read' || v === 'pdf') return v; } catch { /* storage blocked */ }
  // Someone who arrives straight on a document already has its text on screen: do not swap it for the PDF.
  const how = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if ('lessonInPage' in globalThis && how?.type !== 'reload') return 'read';
  return DEMO_IDS.has(id) || matchMedia('(max-width: 940px)').matches ? 'read' : 'pdf';
};

export function DocPage({ d, corr, see, startTimer }: { d: Doc; corr: boolean; see: boolean; startTimer: (d: Doc) => void }) {
  const { t, to, lang, colon } = useT();
  const p = useProgress();
  const [pl, setPl] = useState<Lang>(lang);
  const [view, setV] = useState<View>(() => (see ? 'see' : firstView(d.id)));
  const setView = (v: View) => { setV(v); if (v !== 'see') try { localStorage.setItem('infoclub-view', v); } catch { /* storage blocked */ } };
  const reading = view !== 'pdf', demos = DEMO_IDS.has(d.id);
  const timerBtn = d.kind === 'exam' && !corr && <button className="btn ghost" onClick={() => startTimer(d)}><Timer size={18} aria-hidden />{t('startT')}</button>;
  useEffect(() => setPl(lang), [lang]);
  useEffect(() => actions.opened(d.id), [d.id]);
  const same = DOCS.filter(x => x.level === d.level && x.subject === d.subject);
  // Reading order: lesson then its set, chapter by chapter, then the exams.
  const order = [...same.filter(x => x.ch).sort((a, b) => a.ch! - b.ch! || (a.kind === 'cours' ? -1 : 1)), ...same.filter(x => x.kind === 'exam')];
  const at = order.indexOf(d), prev = order[at - 1], next = order[at + 1];
  const url = pdfUrl(d, pl, corr), n = d.pages[pl + (corr ? '-corr' : '')], done = p.done.includes(d.id), fav = p.fav.includes(d.id);
  const ch = chapterOf(d), k = ch ? look(ch.id) : look('');
  return (
    <>
    <header className={k.bg === '#ffc83d' ? 'banner on-sun' : 'banner'} style={{ background: k.bg, color: k.ink }}>
      <div className="wrap">
        <div className="banner-t">
          <a className="back" href={to(`${d.level}/${d.subject}`)}><ChevronLeft size={18} aria-hidden />{t('back')} {LEVELS[d.level].code}</a>
          <h1 tabIndex={-1}>{d.title[lang]}</h1>
          <p>{d.sum[lang]}</p>
          <p className="banner-m">{SUBJECTS[d.subject][lang]}. {t('time') + colon + dur(d.min)}{!reading && `, ${n} ${t(n > 1 ? 'pages' : 'page')}`}.</p>
        </div>
        {ch ? <Art id={ch.id} /> : <Art svg={twenty} />}
      </div>
    </header>
    <div className={reading ? 'wrap page doc reading' : 'wrap page doc'}>
      <aside className="doc-side">
        {reading && timerBtn && <p className="meta">{t('onPaper')}</p>}
        <div className={demos ? 'seg three' : 'seg'} role="group" aria-label={t('view')}>
          {(demos ? (['read', 'see', 'pdf'] as const) : (['read', 'pdf'] as const)).map(v => <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>{v === 'read' ? t('read') : v === 'see' ? t('anim') : 'PDF'}</button>)}
        </div>
        {d.corr && (
          <nav className="seg" aria-label={d.title[lang]}>
            <a href={to(`doc/${d.id}`)} aria-current={!corr ? 'page' : undefined}>{t('paper')}</a>
            <a href={to(`doc/${d.id}/corr`)} aria-current={corr ? 'page' : undefined}>{t('key')}</a>
          </nav>
        )}
        {/* While reading on a phone the other buttons come after the text, but the timer is needed first. */}
        {reading && timerBtn}
        <div className="acts">
          <a className="btn" href={url} download={`AlgoBob-${d.id}${corr ? '-correction' : ''}-${pl}.pdf`}><Download size={18} aria-hidden />{t('download')}</a>
          {d.kind === 'cours' && <a className="btn ghost" href={to(`quiz/${d.id}`)}><ListChecks size={18} aria-hidden />{t('quizCh')}</a>}
          {!reading && timerBtn}
          <button className="btn ghost" aria-pressed={done} onClick={() => actions.done(d.id)}><Check size={18} aria-hidden />{t(done ? 'isDone' : 'markDone')}</button>
          <button className="btn ghost" aria-pressed={fav} onClick={() => actions.fav(d.id)}><Bookmark size={18} aria-hidden fill={fav ? 'currentColor' : 'none'} />{t(fav ? 'saved' : 'save')}</button>
        </div>
        <fieldset className="pdflang">
          <legend>{t('pdfLang')}</legend>
          {(['fr', 'en'] as const).map(l => <label key={l}><input type="radio" name="pdflang" checked={pl === l} onChange={() => setPl(l)} />{l === 'fr' ? 'Français' : 'English'}</label>)}
        </fieldset>
      </aside>
      <div className="doc-main">
        {reading ? <LessonView id={d.id + (corr ? '-corr' : '')} lang={pl} only={view === 'see'} /> : <PdfView key={url} url={url} title={d.title[lang]} pages={n} />}
        {reading && d.corr && !corr && <a className="btn see-key" href={to(`doc/${d.id}/corr`)}>{t('seeKey')}</a>}
        <nav className="pn" aria-label={t('chapters')}>
          {prev && <a href={to(`doc/${prev.id}`)}><small><ChevronLeft size={16} aria-hidden />{t('prevDoc')}</small>{prev.title[lang]}</a>}
          {next && <a className="nx" href={to(`doc/${next.id}`)}><small>{t('nextDoc')}<ChevronRight size={16} aria-hidden /></small>{next.title[lang]}</a>}
        </nav>
      </div>
    </div>
    </>
  );
}

/** Text where `code` between backquotes and **bold** are marked up. */
function Rich({ s }: { s: string }) {
  return <>{s.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((x, i) => (i % 2 ? (x[0] === '`' ? <code key={i} translate="no">{x.slice(1, -1).replace(/<-/g, '←')}</code> : <b key={i}>{x.slice(2, -2)}</b>) : x))}</>;
}

/** Same question with its options in a random order, the same order in both languages. */
function shuffle(x: Q): Q {
  const o = Array.isArray(x.o) ? { fr: x.o, en: x.o } : x.o, p = o.fr.map((_, i) => i);
  for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  return { ...x, o: { fr: p.map(i => o.fr[i]), en: p.map(i => o.en[i]) }, a: p.indexOf(x.a) };
}

export function Quiz({ level, lesson }: { level: LevelId; lesson?: Doc }) {
  const { t, to, lang, colon } = useT();
  const id = lesson?.id ?? level;
  const [round, setRound] = useState(0);
  const qs = useMemo(() => (lesson ? CHAPTER_QUIZ[lesson.id] : QUIZ[level]).map(shuffle), [id, round]);
  const set = lesson && DOCS.find(d => d.kind === 'serie' && d.level === level && d.subject === lesson.subject && d.ch === lesson.ch);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [ans, setAns] = useState<number[]>([]);
  const over = i >= qs.length, q = qs[Math.min(i, qs.length - 1)];
  const opts = (x: typeof q) => (Array.isArray(x.o) ? x.o : x.o[lang]);
  const score = ans.filter((a, k) => a === qs[k].a).length;
  const go = () => {
    if (pick === null) return;
    if (!checked) { setChecked(true); setAns([...ans, pick]); return; }
    if (i + 1 === qs.length) actions.quiz(id, score);
    setI(i + 1); setPick(null); setChecked(false);
  };
  const wrong = qs.map((x, k) => ({ x, k })).filter(({ x, k }) => ans[k] !== x.a);
  const k = look(id);
  return (
    <div className={k.bg === '#ffc83d' ? 'quiz-page on-sun' : 'quiz-page'} style={{ background: k.bg, color: k.ink }}>
    <div className="wrap page quiz">
      <a className="back" href={to(`${level}${lesson ? '/' + lesson.subject : ''}`)}><ChevronLeft size={18} aria-hidden />{t('back')} {LEVELS[level].code}</a>
      <h1 tabIndex={-1}>{lesson ? `${t('quiz')}${colon}${lesson.title[lang]}` : `${t('quizT')} ${LEVELS[level].code}`}</h1>
      {over ? (
        <div role="status">
          <p className="score">{score}/{qs.length}</p>
          {wrong.length ? (
            <><h2>{t('review')}</h2><ul className="review">{wrong.map(({ x, k }) => <li key={k}><strong><Rich s={x.q[lang]} /></strong><span><Rich s={opts(x)[x.a]} /></span><span className="meta"><Rich s={x.why[lang]} /></span></li>)}</ul></>
          ) : <p>{t('perfect')}</p>}
          <div className="after">
            {lesson && (wrong.length || !set ? <a className="btn" href={to(`doc/${lesson.id}`)}>{t('quizLesson')}</a> : <a className="btn" href={to(`doc/${set.id}`)}>{t('quizSet')}</a>)}
            <button className={lesson ? 'btn ghost' : 'btn'} onClick={() => { setRound(round + 1); setI(0); setAns([]); setPick(null); setChecked(false); }}>{t('again')}</button>
          </div>
        </div>
      ) : (
        <form onSubmit={e => { e.preventDefault(); go(); }}>
          <p className="meta">{t('question')} {i + 1}/{qs.length}</p>
          <fieldset disabled={checked}>
            <legend><Rich s={q.q[lang]} /></legend>
            {opts(q).map((o, k) => (
              <label key={i + '-' + k} className={checked ? (k === q.a ? 'opt good' : k === pick ? 'opt bad' : 'opt') : 'opt'}>
                <input type="radio" name="answer" checked={pick === k} onChange={() => setPick(k)} /><span><Rich s={o} /></span>
              </label>
            ))}
          </fieldset>
          <p className="why" role="status">{checked && <><strong>{t(pick === q.a ? 'right' : 'wrong')}</strong> <Rich s={q.why[lang]} /></>}</p>
          <button className="btn" disabled={pick === null}>{t(!checked ? 'check' : i + 1 === qs.length ? 'see' : 'nextQ')}</button>
        </form>
      )}
    </div>
    </div>
  );
}

export function Notebook() {
  const { t, to, lang } = useT();
  const p = useProgress();
  const { user, sync } = useAccount();
  const list = (ids: string[], none: string) => {
    const ds = ids.map(byId).filter((d): d is Doc => !!d);
    return ds.length ? <ul className="plain">{ds.map(d => <li key={d.id}><a href={to(`doc/${d.id}`)}><b>{LEVELS[d.level].code}</b>{d.title[lang]}</a></li>)}</ul> : <p className="none">{none}</p>;
  };
  return (
    <>
    <div className="wrap page book-top">
      <h1 tabIndex={-1}>{t('progress')}</h1>
      {user ? <p>{t(sync === 'error' ? 'syncError' : 'progAcc')}</p> : <p>{t('progP')}</p>}
    </div>
    <Join />
    <Route />
    <div className="wrap page book">
      <table className="prog">
        <thead><tr><td /><th scope="col">{t('finished')}</th><th scope="col">{t('quizTaken')}</th><th scope="col">{t('quizT')}</th></tr></thead>
        <tbody>
          {levelIds.map(l => {
            const all = DOCS.filter(d => d.level === l), n = all.filter(d => p.done.includes(d.id)).length;
            return (
              <tr key={l}>
                <th scope="row"><a href={to(`${l}`)}>{LEVELS[l].code}</a></th>
                <td><span className="bar" aria-hidden="true"><i style={{ transform: `scaleX(${n / all.length})` }} /></span>{n}/{all.length}</td>
                <td>{Object.keys(CHAPTER_QUIZ).filter(k => k.startsWith(l) && k in p.quiz).length}/{all.filter(d => d.kind === 'cours').length}</td>
                <td>{p.quiz[l] === undefined ? t('none') : `${p.quiz[l]}/${QUIZ[l].length}`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="two">
        <section><h2>{t('recent')}</h2>{list(p.recent, t('recE'))}</section>
        <section><h2>{t('fav')}</h2>{list(p.fav, t('favE'))}</section>
      </div>
      <p className="meta">{p.days.length} {t(p.days.length === 1 ? 'day' : 'days')}</p>
      <button className="btn ghost" onClick={() => { if (confirm(t(user ? 'sureAcc' : 'sure'))) actions.reset(); }}>{t('reset')}</button>
    </div>
    </>
  );
}

export function NotFound() {
  const { t, to } = useT();
  return <div className="wrap page"><h1 tabIndex={-1}>{t('notFound')}</h1><p className="nf" translate="no">Si page = Rien Alors</p><a className="btn" href={to('')}>{t('home')}</a></div>;
}
