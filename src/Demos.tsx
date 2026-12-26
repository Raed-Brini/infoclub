import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ALGOS, startsBlock, type Algo } from './algos';
import Demo from './Demo';
import type { Lang } from './docs';

/** Puts each player just above the pseudocode it runs. */
export default function Demos({ id, box, lang }: { id: string; box: HTMLElement; lang: Lang }) {
  const [slots, setSlots] = useState<{ a: Algo; el: HTMLElement; block: HTMLElement }[]>([]);
  useEffect(() => {
    const blocks = [...box.querySelectorAll<HTMLElement>('.algo')];
    const s = (ALGOS[id] ?? []).flatMap(a => {
      const block = blocks.find(b => startsBlock([...b.querySelectorAll('.lines>div')].map(x => x.textContent).join(' '), a.block));
      if (!block) return [];
      const el = document.createElement('div'); el.className = 'demo-slot keep'; block.before(el); block.classList.add('keep', 'has-demo');
      let h = el.previousElementSibling; while (h && !/^H[23]$/.test(h.tagName)) h = h.previousElementSibling;
      h?.classList.add('keep');
      return [{ a, el, block }];
    });
    setSlots(s);
    return () => { setSlots([]); s.forEach(x => x.el.remove()); };
  }, [id, box]);
  return <>{slots.map(x => createPortal(<Demo a={x.a} block={x.block} lang={lang} />, x.el, x.a.id))}</>;
}
