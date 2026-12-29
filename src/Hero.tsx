import { ChevronUp, Pause, Play, Shuffle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { byId, LEVELS, levelIds } from './docs';
import { act, drawGuy, newPose, tumble, type Balls } from './guy';
import { useT, type Key } from './i18n';

type Step = { cmp: [number, number] } | { swap: [number, number] };
/** ok: how many are in place at the start of the row; tail: how many at the end. */
interface Sorted { ok: number; tail: number }
/** Real sorting algorithms: each comparison and each move is one step. `v` changes as they run. */
function* selection(v: number[], s: Sorted): Generator<Step> {
  for (let i = 0; i < v.length - 1; i++) {
    let m = i;
    for (let j = i + 1; j < v.length; j++) { yield { cmp: [m, j] }; if (v[j] < v[m]) m = j; }
    if (m !== i) { [v[i], v[m]] = [v[m], v[i]]; yield { swap: [i, m] }; }
    s.ok = i + 1;
  }
}
function* insertion(v: number[], s: Sorted): Generator<Step> {
  for (let i = 1; i < v.length; i++) {
    for (let j = i; j > 0; j--) { yield { cmp: [j - 1, j] }; if (v[j - 1] <= v[j]) break; [v[j - 1], v[j]] = [v[j], v[j - 1]]; yield { swap: [j, j - 1] }; }
    s.ok = i + 1;
  }
}
function* shell(v: number[]): Generator<Step> {
  let p = 1; while (3 * p + 1 < v.length) p = 3 * p + 1;
  for (; p >= 1; p = Math.floor(p / 3)) for (let i = p; i < v.length; i++) for (let j = i; j >= p; j -= p) { yield { cmp: [j - p, j] }; if (v[j - p] <= v[j]) break; [v[j - p], v[j]] = [v[j], v[j - p]]; yield { swap: [j, j - p] }; }
}
function* bubble(v: number[], s: Sorted): Generator<Step> {
  for (let end = v.length - 1; end > 0; end--) {
    let moved = false;
    for (let i = 0; i < end; i++) { yield { cmp: [i, i + 1] }; if (v[i] > v[i + 1]) { [v[i], v[i + 1]] = [v[i + 1], v[i]]; moved = true; yield { swap: [i, i + 1] }; } }
    s.tail++;
    if (!moved) return;
  }
}
const ALGOS: { name: Key; doc: string; run: (v: number[], s: Sorted) => Generator<Step> }[] = [
  { name: 'algoSel', doc: '3si-algo-c3', run: selection }, { name: 'algoBub', doc: '3si-algo-c3', run: bubble }, { name: 'algoIns', doc: '3si-algo-c3', run: insertion }, { name: 'algoShell', doc: '4si-algo-c4', run: shell },
];
const shuffled = (n: number) => { const v = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; };

export default function Hero() {
  const { t, to, lang } = useT();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [which, setWhich] = useState(0);
  const [round, setRound] = useState(0);
  const [on, setOn] = useState(!calm);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null), count = useRef<HTMLSpanElement>(null), live = useRef(on);
  live.current = on;
  const wake = useRef(() => {});
  const [menu, setMenu] = useState(false);
  const [kicked, setKicked] = useState(false);
  const change = (i: number) => { setWhich(i); setRound(q => q + 1); setKicked(false); };
  const now = useRef(which);
  now.current = which;
  // The acrobat has his own canvas, over the whole area.
  const over = useRef<HTMLCanvasElement>(null), guy = useRef({ enter: (_: Balls) => {}, leave: () => {}, wake: () => {} });
  useEffect(() => {
    const el = over.current!, g = el.getContext('2d')!, p = newPose();
    let show: Generator<void> | null = null, raf = 0, last = 0, step = 16, free = false, h = 50, late: ReturnType<typeof setTimeout>;
    const fit = () => { const q = Math.min(devicePixelRatio, 2); el.width = el.clientWidth * q; el.height = el.clientHeight * q; g.setTransform(q, 0, 0, q, 0, 0); h = Math.max(40, Math.min(84, el.clientWidth * 0.054)); };
    const bar = () => {
      const box = el.getBoundingClientRect(), q = (s: string) => root.current!.querySelector(s)!.getBoundingClientRect(), l = q('.pick'), a = q('.deck>a');
      return { bottom: box.height, width: box.width, label: l.right - box.left, linkL: a.left - box.left, linkR: a.right - box.left };
    };
    const tick = (t: number) => {
      raf = 0; if (!show) return;
      step = Math.min(40, last ? t - last : 16); last = t;
      if (!live.current) { last = 0; return; }
      const end = show.next().done;
      g.clearRect(0, 0, el.clientWidth, el.clientHeight);
      if (end) { show = null; return; }
      drawGuy(g, p, h); raf = requestAnimationFrame(tick);
    };
    const wakeGuy = () => { if (show && !raf) { last = 0; raf = requestAnimationFrame(tick); } };
    guy.current = {
      enter: balls => {
        fit(); Object.assign(p, newPose()); free = false;
        show = act(p, h, () => step, balls, bar, () => { free = true; setKicked(true); late = setTimeout(() => change((now.current + 1) % ALGOS.length), 300); });
        wakeGuy();
      },
      leave: () => { if (show && !free) { free = true; show = tumble(p, h, () => step, el.clientHeight); wakeGuy(); } },
      wake: wakeGuy,
    };
    return () => { show = null; clearTimeout(late); cancelAnimationFrame(raf); guy.current = { enter: () => {}, leave: () => {}, wake: () => {} }; };
  }, []);
  useEffect(() => {
    const el = canvas.current!, g = el.getContext('2d')!, a = ALGOS[which];
    const n = innerWidth < 700 ? 6 : innerWidth < 1100 ? 8 : 9;
    // v[slot] = ball. Balls are numbered by size, so the row is sorted when v = 0, 1, 2…
    const v = shuffled(n), st: Sorted = { ok: 0, tail: 0 }, it = a.run(v, st);
    const ball = Array.from({ length: n }, () => ({ x: 0, lift: 0, warm: 0, settled: 0, land: 1, push: 0 }));
    let W = 0, H = 0, r: number[] = [], sky = 0, side = 0, made = 0, raf = 0, last = 0, seen = true, rest = 0;
    let look: number[] = [], doneAt = -1, clock = 0, intro = true, called = false;
    let fly: { a: number; b: number; from: [number, number]; t: number; ms: number } | null = null;
    const slots = () => { // where each ball belongs, for the present order
      const gap = (W - 2 * side - r.reduce((s, x) => s + 2 * x, 0)) / (n - 1), at = new Array<number>(n);
      let x = side;
      for (const k of v) { at[k] = x + r[k]; x += 2 * r[k] + gap; }
      return at;
    };
    const measure = () => {
      const q = Math.min(devicePixelRatio, 2), box = el.getBoundingClientRect();
      W = el.clientWidth; H = el.clientHeight; el.width = W * q; el.height = H * q; g.setTransform(q, 0, 0, q, 0, 0);
      // Balls never rise above the lowest line of text.
      sky = Math.max(...[...root.current!.querySelectorAll('h1,.hero-side')].map(x => x.getBoundingClientRect().bottom - box.top)) + 14;
      side = Math.max(W < 700 ? 16 : W < 941 ? 24 : 40, W / 2 - 680);
      const raw = Array.from({ length: n }, (_, i) => 0.3 + (0.7 * i) / (n - 1)), sum = raw.reduce((s, x) => s + 2 * x, 0);
      const wide = ((W - 2 * side) * 0.86) / sum, unit = Math.max(wide * 0.55, Math.min(wide, (H - sky) * 0.3));
      r = raw.map(x => x * unit);
    };
    const smooth = (t: number) => t * t * (3 - 2 * t);
    const disc = (k: number, x: number, y: number) => {
      const b = ball[k], s = 1 - 0.09 * Math.sin(Math.PI * Math.min(1, b.land)) * (b.land < 1 ? 1 : 0);
      // Colours grow from the centre: blending them would give muddy tones.
      for (const [col, part] of [['#0f3d3a', 1], ['#ff4a1c', b.settled], ['#ffc83d', b.warm]] as const) {
        if (part < 0.02) continue;
        g.fillStyle = col; g.beginPath(); g.ellipse(x, y + r[k] * (1 - s), r[k] * (2 - s) * Math.min(1, part * 1.03), r[k] * s * Math.min(1, part * 1.03), 0, 0, 7); g.fill();
      }
    };
    function paint() {
      g.clearRect(0, 0, W, H);
      for (let k = 0; k < n; k++) if (!fly || (k !== fly.a && k !== fly.b)) disc(k, ball[k].x + ball[k].push, H - r[k] - ball[k].lift);
      if (fly) {
        const at = slots(), t = smooth(Math.min(1, fly.t / fly.ms));
        const arc = (k: number, from: number, part: number) => {
          const to = at[k], high = Math.max(12, Math.min(Math.abs(to - from) * 0.62, H - sky - 2 * r[k])) * part;
          return { x: (u: number) => from + (to - from) * u, y: (u: number) => H - r[k] - 4 * high * u * (1 - u) };
        };
        const p = arc(fly.a, fly.from[0], 1), q = arc(fly.b, fly.from[1], 0.55);
        g.fillStyle = 'rgb(20 17 15 / .5)';
        const dots = Math.max(6, Math.round(Math.abs(p.x(1) - p.x(0)) / 13));
        for (let i = 1; i < dots; i++) { const u = i / dots; if (u > t) { g.beginPath(); g.arc(p.x(u), p.y(u), 1.7, 0, 7); g.fill(); } }
        disc(fly.b, q.x(t), q.y(t)); disc(fly.a, p.x(t), p.y(t));
      }
      if (count.current) count.current.textContent = made.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB');
    }
    /** Starts the next step of the algorithm and says how long to stay on it. */
    const next = () => {
      const s = it.next();
      if (s.done) { st.ok = n; look = []; doneAt = clock; return; }
      if ('cmp' in s.value) { made++; look = s.value.cmp.map(i => v[i]); rest = 330; return; }
      const [i, j] = s.value.swap; // already exchanged in v
      const A = v[j], B = v[i];
      fly = { a: A, b: B, from: [ball[A].x, ball[B].x], t: 0, ms: 520 + 70 * Math.abs(i - j) };
      look = [A, B];
    };
    const tick = (now: number) => {
      raf = 0;
      if (!seen || document.hidden) { last = 0; return; }
      const dt = Math.min(50, last ? now - last : 16); last = now;
      if (!live.current) { paint(); return; }
      clock += dt;
      if (fly) {
        fly.t += dt;
        if (fly.t >= fly.ms) { const at = slots(); for (const k of [fly.a, fly.b]) { ball[k].x = at[k]; ball[k].land = 0; } fly = null; rest = 200; }
      } else if (doneAt < 0) { rest -= dt; if (rest <= 0) next(); }
      const at = slots(), ease = 1 - Math.exp(-dt / (intro ? 240 : 110));
      for (let i = 0; i < n; i++) {
        const k = v[i], b = ball[k], hop = doneAt < 0 ? 0 : Math.max(0, Math.sin(Math.min(1, Math.max(0, (clock - doneAt - 250 - i * 85) / 420)) * Math.PI)) * Math.min(46, r[k]);
        if (!fly || (k !== fly.a && k !== fly.b)) b.x += (at[k] - b.x) * ease;
        b.lift = doneAt < 0 ? b.lift + ((look.includes(k) && !fly ? Math.min(14, r[k] * 0.35) : 0) - b.lift) * (1 - Math.exp(-dt / 80)) : hop;
        b.warm += ((look.includes(k) ? 1 : 0) - b.warm) * (1 - Math.exp(-dt / 90));
        b.settled += ((i < st.ok || i >= n - st.tail ? 1 : 0) - b.settled) * (1 - Math.exp(-dt / 160));
        b.land = Math.min(1, b.land + dt / 220);
      }
      paint();
      if (doneAt >= 0 && calm && clock - doneAt > 3600) { change((which + 1) % ALGOS.length); return; }
      // Sorted and celebrated: the acrobat takes over, and he is the one who changes the sort.
      if (doneAt >= 0 && !calm && !called && clock - doneAt > 700 + n * 85) {
        called = true;
        guy.current.enter({ row: [...v], x: k => ball[k].x + ball[k].push, r: k => r[k], floor: H, push: (k, dx) => { ball[k].push = dx; }, squash: k => { ball[k].land = 0; } });
      }
      raf = requestAnimationFrame(tick);
    };
    wake.current = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
    const resize = () => { if (!el.clientWidth) return; /* being removed */ measure(); if (!fly) { const at = slots(); ball.forEach((b, k) => { b.x = at[k]; }); } paint(); };
    measure();
    if (calm && !live.current) { // stand still, half sorted
      while (st.ok < n / 2) { const s = it.next(); if (s.done) break; if ('cmp' in s.value) made++; }
      ball.forEach((b, k) => { b.settled = v.indexOf(k) < st.ok ? 1 : 0; });
      const at = slots(); ball.forEach((b, k) => { b.x = at[k]; });
    } else { // begin in order, then roll into the mess
      const mess = [...v]; v.sort((p, q) => p - q); const tidy = slots(); mess.forEach((k, i) => { v[i] = k; });
      ball.forEach((b, k) => { b.x = tidy[k]; b.settled = 1; }); rest = 1300;
      setTimeout(() => { intro = false; }, 1300);
    }
    paint(); wake.current();
    let first = true;
    const ro = new ResizeObserver(() => { if (first) { first = false; return; } resize(); }), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake.current(); });
    const vis = () => { if (!document.hidden) wake.current(); };
    let gone = false; document.fonts.ready.then(() => { if (!gone && el.clientWidth) { measure(); paint(); } });
    ro.observe(el); io.observe(el); document.addEventListener('visibilitychange', vis);
    return () => { gone = true; guy.current.leave(); cancelAnimationFrame(raf); raf = 1; ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, [which, round, lang]);
  useEffect(() => { if (on) { wake.current(); guy.current.wake(); } }, [on]);
  const a = ALGOS[which];
  return (
    <div className="hero" ref={root}>
      <canvas ref={canvas} aria-hidden="true" />
      <h1 tabIndex={-1}>{t('h1')}</h1>
      <div className="hero-side">
        <p>{t('lead')}</p>
        <nav aria-label={t('choose')}>{levelIds.map(l => <a key={l} href={to(`${l}`)}>{LEVELS[l].code}</a>)}</nav>
      </div>
      <div className="deck">
        <button className="tool" onClick={() => setOn(!on)} aria-label={t(on ? 'pause' : 'play')}>{on ? <Pause size={20} aria-hidden /> : <Play size={20} aria-hidden />}</button>
        <button className="tool" onClick={() => { setRound(round + 1); setOn(true); }} aria-label={t('shuffle')}><Shuffle size={20} aria-hidden /></button>
        <div className="pick" onPointerEnter={e => { if (e.pointerType === 'mouse') setMenu(true); }} onPointerLeave={e => { if (e.pointerType === 'mouse') setMenu(false); }}
          onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false); }} onKeyDown={e => { if (e.key === 'Escape') { setMenu(false); e.currentTarget.querySelector('button')!.focus(); } }}>
          <button className="pick-now" aria-expanded={menu} aria-controls="sorts" onClick={() => setMenu(!menu || matchMedia('(hover:hover)').matches)}>
            <span className={kicked ? 'pick-t kicked' : 'pick-t'} key={which}><strong>{t(a.name)}</strong><span className="deck-n"><span ref={count}>0</span> {t('compares')}</span></span>
            <ChevronUp size={18} aria-hidden /><span className="sr">{t('chooseSort')}</span>
          </button>
          <ul id="sorts" hidden={!menu}>
            {ALGOS.map((q, i) => <li key={q.name}><button aria-current={i === which || undefined} onClick={() => { change(i); setOn(true); setMenu(false); }}>{t(q.name)}<span>{LEVELS[byId(q.doc)!.level].code}</span></button></li>)}
          </ul>
        </div>
        <a href={to(`doc/${a.doc}`)}>{t('openLesson')}</a>
      </div>
      <canvas ref={over} className="over" aria-hidden="true" />
    </div>
  );
}
