import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { DEMO_IDS } from './demoIds';
import type { Lang } from './docs';
import { useT } from './i18n';

const Demos = lazy(() => import('./Demos'));

/** The text that came with the page itself, so that nothing has to load twice. */
const ready = (id: string, l: Lang) => { const w = globalThis as { lessonInPage?: { name: string; html: string } }; return w.lessonInPage?.name === `${l}/${id}` ? w.lessonInPage.html : null; };

/** A document as a normal web page: text reflows, only long code and wide tables scroll sideways. */
export default function LessonView({ id, lang: l, only }: { id: string; lang: Lang; only?: boolean }) {
  const { t } = useT();
  const box = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState<string | null>(() => ready(id, l));
  const [err, setErr] = useState(false);
  const [parts, setParts] = useState<string[]>([]);
  useEffect(() => {
    if (html !== null && ready(id, l) === html) return; // already in the page
    const stop = new AbortController();
    setHtml(null); setErr(false);
    fetch(`/lessons/${l}/${id}.html`, { signal: stop.signal })
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.text(); })
      .then(setHtml).catch(() => { if (!stop.signal.aborted) setErr(true); });
    return () => stop.abort();
  }, [id, l]);
  useEffect(() => { setParts([...(box.current?.querySelectorAll('h2') ?? [])].map(h => h.textContent!)); }, [html]);
  if (err) return <p className="viewer-msg err" role="status">{t('lessonErr')}</p>;
  if (html === null) return <p className="lesson-wait" role="status">{t('loading')}</p>;
  const go = (i: number) => {
    const h = box.current!.querySelectorAll('h2')[i];
    h.tabIndex = -1; h.focus({ preventScroll: true });
    h.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  return (
    <article className={only ? 'lesson only' : 'lesson'} lang={l}>
      {only && <p className="only-p">{t('animP')}</p>}
      {!only && parts.length > 1 && (
        <details className="toc">
          <summary>{t('toc')}</summary>
          <ul>{parts.map((p, i) => <li key={i}><button onClick={e => { e.currentTarget.closest('details')!.open = false; go(i); }}>{p}</button></li>)}</ul>
        </details>
      )}
      <div ref={box} data-lesson={`${l}/${id}`} dangerouslySetInnerHTML={{ __html: html }} />
      {DEMO_IDS.has(id) && parts.length > 0 && <Suspense>{<Demos key={id + l} id={id} box={box.current!} lang={l} />}</Suspense>}
    </article>
  );
}
