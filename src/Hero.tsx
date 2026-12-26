import { Pause, Play, Shuffle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LEVELS, levelIds } from './docs';
import { useT, type Key } from './i18n';

type Step = { cmp?: [number, number]; from?: number; to?: number };
/** Real sorting algorithms: each comparison and each move is one step. `v` changes as they run. */
function* selection(v: number[], s: { ok: number }): Generator<Step> {
  for (let i = 0; i < v.length - 1; i++) {
    let m = i;
    for (let j = i + 1; j < v.length; j++) { yield { cmp: [m, j] }; if (v[j] < v[m]) m = j; }
    if (m !== i) { [v[i], v[m]] = [v[m], v[i]]; yield { from: i, to: m }; }
    s.ok = i + 1;
  }
}
function* insertion(v: number[], s: { ok: number }): Generator<Step> {
  for (let i = 1; i < v.length; i++) {
    for (let j = i; j > 0; j--) { yield { cmp: [j - 1, j] }; if (v[j - 1] <= v[j]) break; [v[j - 1], v[j]] = [v[j], v[j - 1]]; yield { from: j, to: j - 1 }; }
    s.ok = i + 1;
  }
}
function* shell(v: number[]): Generator<Step> {
  let p = 1; while (3 * p + 1 < v.length) p = 3 * p + 1;
  for (; p >= 1; p = Math.floor(p / 3)) for (let i = p; i < v.length; i++) for (let j = i; j >= p; j -= p) { yield { cmp: [j - p, j] }; if (v[j - p] <= v[j]) break; [v[j - p], v[j]] = [v[j], v[j - p]]; yield { from: j, to: j - p }; }
}
const ALGOS: { name: Key; doc: string; run: (v: number[], s: { ok: number }) => Generator<Step>; secs: number }[] = [
  { name: 'algoSel', doc: '3si-algo-c3', run: selection, secs: 20 }, { name: 'algoShell', doc: '4si-algo-c4', run: shell, secs: 12 }, { name: 'algoIns', doc: '3si-algo-c3', run: insertion, secs: 18 },
];
const shuffled = (n: number) => { const v = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; };

export default function Hero() {
  const { t, lang } = useT();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [which, setWhich] = useState(0);
  const [round, setRound] = useState(0);
  const [on, setOn] = useState(!calm);
  const canvas = useRef<HTMLCanvasElement>(null), count = useRef<HTMLSpanElement>(null), live = useRef(on);
  live.current = on;
  const wake = useRef(() => {});
  useEffect(() => {
    const el = canvas.current!, g = el.getContext('2d')!, a = ALGOS[which];
    const n = innerWidth < 700 ? 24 : innerWidth < 1100 ? 40 : 56;
    const v = shuffled(n), st = { ok: 0 };
    let total = 0; for (const _ of a.run([...v], { ok: 0 })) total++;
    const it = a.run(v, st), x = v.map((_, i) => i), at = new Array<number>(n), per = total / (a.secs * 60);
    let hot: number[] = [], made = 0, owed = 0, end = 0, raf = 0, seen = true, last = 0, W = 0, H = 0;
    const place = () => v.forEach((val, i) => { at[val] = i; });
    const size = () => { const r = Math.min(devicePixelRatio, 2); W = el.clientWidth; H = el.clientHeight; el.width = W * r; el.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); paint(); };
    const step = () => {
      const s = it.next();
      if (s.done) { end = performance.now(); st.ok = n; hot = []; return; }
      if (s.value.cmp) { made++; hot = [v[s.value.cmp[0]], v[s.value.cmp[1]]]; }
      place();
    };
    function paint() {
      g.clearRect(0, 0, W, H);
      const w = W / n, low = H * 0.12, tall = H * (W < 700 ? 0.44 : 0.56);
      for (let val = 0; val < n; val++) {
        const h = low + (tall * val) / n;
        g.fillStyle = hot.includes(val) ? '#ffc83d' : at[val] < st.ok ? '#ff4a1c' : '#9fb3ae';
        g.fillRect(x[val] * w + 0.75, H - h, w - 1.5, h);
      }
      if (count.current) count.current.textContent = made.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB');
    }
    const tick = (now: number) => {
      raf = 0;
      if (!seen || document.hidden) return;
      const dt = Math.min(3, last ? (now - last) / 16.7 : 1); last = now;
      if (live.current && !end) { owed += per * dt; while (owed >= 1 && !end) { owed--; step(); } }
      let moving = false;
      for (let val = 0; val < n; val++) { const d = at[val] - x[val]; if (Math.abs(d) > 0.01) { x[val] += d * Math.min(1, 0.28 * dt); moving = true; } else x[val] = at[val]; }
      paint();
      if (end && now - end > 3200 && live.current) { setWhich((which + 1) % ALGOS.length); setRound(r => r + 1); return; }
      if (live.current || moving) raf = requestAnimationFrame(tick);
    };
    wake.current = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
    place(); v.forEach((val, i) => { x[val] = i; });
    if (calm) while (st.ok < n * 0.42 && !end) step();
    v.forEach((val, i) => { x[val] = i; });
    size(); wake.current();
    const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake.current(); });
    const vis = () => { if (!document.hidden) wake.current(); };
    ro.observe(el); io.observe(el); document.addEventListener('visibilitychange', vis);
    return () => { cancelAnimationFrame(raf); raf = 1; ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, [which, round, lang]);
  useEffect(() => { if (on) wake.current(); }, [on]);
  const a = ALGOS[which];
  return (
    <div className="hero">
      <canvas ref={canvas} aria-hidden="true" />
      <h1 tabIndex={-1}>{t('h1')}</h1>
      <div className="hero-side">
        <p>{t('lead')}</p>
        <nav aria-label={t('choose')}>{levelIds.map(l => <a key={l} href={`#/${l}`}>{LEVELS[l].code}</a>)}</nav>
      </div>
      <div className="deck">
        <button className="tool" onClick={() => setOn(!on)} aria-label={t(on ? 'pause' : 'play')}>{on ? <Pause size={20} aria-hidden /> : <Play size={20} aria-hidden />}</button>
        <button className="tool" onClick={() => { setRound(round + 1); setOn(true); }} aria-label={t('shuffle')}><Shuffle size={20} aria-hidden /></button>
        <p><strong>{t(a.name)}</strong><span className="deck-n"><span ref={count}>0</span> {t('compares')}</span></p>
        <a href={`#/doc/${a.doc}`}>{t('openLesson')}</a>
      </div>
    </div>
  );
}
