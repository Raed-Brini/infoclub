import { useEffect, useMemo, useRef } from 'react';
import { draw, look, whole } from './art';
import { SHORT } from './Route';
import { byId, type Doc } from './docs';
import { useT } from './i18n';
import { useProgress } from './store';

/** The drawing alone. It plays once when it comes on screen, and again on hover or focus. */
export function Art({ id, svg }: { id?: string; svg?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const html = useMemo(() => svg ?? draw(id!), [id, svg]);
  useEffect(() => {
    const el = ref.current!, o = new IntersectionObserver(([x]) => { if (x.isIntersecting) { el.classList.add('run'); o.disconnect(); } }, { threshold: 0.35 });
    o.observe(el);
    return () => o.disconnect();
  }, [html]);
  return <svg ref={ref} className="art" viewBox="0 0 400 226" preserveAspectRatio={whole(id) ? 'xMidYMid meet' : 'xMidYMid slice'} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
}
/** The lesson that gives a document its colours: exercises share their chapter's poster. */
export const chapterOf = (d: Doc) => (d.kind === 'exam' ? undefined : byId(d.id.replace(/-s(\d)$/, '-c$1')));

export function Poster({ d, span = '', tag }: { d: Doc; span?: string; tag?: string }) {
  const { lang, t, to } = useT();
  const done = useProgress().done.includes(d.id), k = look(d.id);
  return (
    <a className={`poster ${span}`} href={to(`doc/${d.id}`)} aria-label={`${d.title[lang]}, ${tag}${done ? ', ' + t('isDone') : ''}`} style={{ background: k.bg, color: k.ink }}>
      <span className="poster-t">{SHORT[d.id][lang]}</span>
      <Art id={d.id} />
      {(tag || done) && <span className="poster-f">{tag}{done && <span className="stamp">{t('isDone')}</span>}</span>}
    </a>
  );
}
