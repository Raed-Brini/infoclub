import { useEffect, useRef, useState } from 'react';
import { useT } from './i18n';
import type { PDFDocumentLoadingTask } from 'pdfjs-dist';

/** Draws each page on a canvas, with a selectable text layer on top so students can copy code. */
export default function PdfView({ url, title, pages }: { url: string; title: string; pages: number }) {
  const { t } = useT();
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'load' | 'ok' | 'err'>('load');
  useEffect(() => {
    let dead = false, task: PDFDocumentLoadingTask | undefined;
    setState('load');
    const slots = [...box.current!.children] as HTMLElement[];
    slots.forEach(s => s.replaceChildren());
    const ro = new ResizeObserver(es => es.forEach(e => (e.target as HTMLElement).style.setProperty('--total-scale-factor', String(e.contentRect.width / 595.28))));
    slots.forEach(s => ro.observe(s));
    (async () => {
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/legacy/build/pdf.worker.min.mjs', import.meta.url).href;
      if (dead) return;
      task = pdfjs.getDocument({ url, verbosity: 0 });
      const doc = await task.promise;
      for (let i = 1; i <= doc.numPages && !dead; i++) {
        const page = await doc.getPage(i), slot = slots[i - 1];
        if (!slot) break;
        const w = slot.clientWidth || 800;
        const vp = page.getViewport({ scale: Math.min(3, Math.max(2.2, (w / 595.28) * Math.min(devicePixelRatio, 2))) });
        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(vp.width); canvas.height = Math.floor(vp.height);
        canvas.setAttribute('aria-hidden', 'true');
        await page.render({ canvas, viewport: vp }).promise;
        const layer = document.createElement('div');
        layer.className = 'textLayer';
        await new pdfjs.TextLayer({ textContentSource: page.streamTextContent(), container: layer, viewport: page.getViewport({ scale: 1 }) }).render();
        if (dead) return;
        slot.replaceChildren(canvas, layer);
        if (i === 1) setState('ok');
      }
    })().catch(() => { if (!dead) setState('err'); });
    return () => { dead = true; ro.disconnect(); void task?.destroy(); };
  }, [url]);
  return (
    <div className="viewer">
      <p className={state === 'err' ? 'viewer-msg err' : 'viewer-msg'} role="status" hidden={state === 'ok'}>{state === 'err' ? t('pdfErr') : t('loading')}</p>
      <div ref={box} hidden={state === 'err'}>
        {Array.from({ length: pages }, (_, i) => <section key={url + i} className="sheet" aria-label={`${title}, ${t('page')} ${i + 1}`} />)}
      </div>
    </div>
  );
}
