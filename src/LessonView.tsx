import { useEffect, useRef, useState } from 'react';
import type { Lang } from './docs';
import { useT } from './i18n';

/** A lesson, exercise set or answer key as a normal web page: text reflows, only long code and wide tables scroll sideways. */
export default function LessonView({ id, lang: l }: { id: string; lang: Lang }) {
  const { t } = useT();
  const box = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState<string | null>(null);
  const [err, setErr] = useState(false);
  const [parts, setParts] = useState<string[]>([]);
  useEffect(() => {
    const stop = new AbortController();
    setHtml(null); setErr(false);
    fetch(`./lessons/${l}/${id}.html`, { signal: stop.signal })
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
    <article className="lesson" lang={l}>
      {parts.length > 1 && (
        <details className="toc">
          <summary>{t('toc')}</summary>
          <ul>{parts.map((p, i) => <li key={i}><button onClick={e => { e.currentTarget.closest('details')!.open = false; go(i); }}>{p}</button></li>)}</ul>
        </details>
      )}
      <div ref={box} dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  );
}
