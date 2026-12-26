import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { lineOf, readInput, run, type Algo, type Frame, type Grid, type Param, type Row } from './algos';
import { typo, type Lang } from './docs';
import { useT } from './i18n';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SPEEDS = [[2200, 'slow'], [1250, 'normal'], [550, 'fast']] as const;

/** One value. When it changes place it travels in an arc, like the balls on the home page. */
function Item({ at, v, size, ball, held, st }: { at: number; v: string; size: number; ball: boolean; held: boolean; st: string }) {
  const ref = useRef<HTMLSpanElement>(null), was = useRef(at);
  useLayoutEffect(() => {
    const from = was.current, el = ref.current!; was.current = at;
    if (from === at || calm()) return;
    const d = from - at, up = held ? 0 : Math.min(70, 18 + Math.abs(d) * 14) * (d < 0 ? 1 : 0.45);
    el.animate([{ translate: `${d * 100}% 0` }, { translate: `${d * 50}% ${-up}%` }, { translate: '0 0' }], { duration: 300 + 60 * Math.min(4, Math.abs(d)), easing: 'ease-in-out' });
  }, [at]);
  return <span ref={ref} className={`it ${st}${held ? ' held' : ''}`} style={{ '--at': at } as CSSProperties}><i className={ball ? 'ball' : 'sq'} style={ball ? { width: `${size}%` } : undefined}><b>{v}</b></i></span>;
}
function RowView({ r }: { r: Row }) {
  const n = Math.max(1, r.cells.length), nums = r.cells.map(c => Number(c?.v ?? 0)), max = Math.max(1, ...nums), min = Math.min(...nums, max);
  const st = (i: number) => [r.done.includes(i) && 'done', r.off.includes(i) && 'off', r.best.includes(i) && 'best', r.look.includes(i) && 'look'].filter(Boolean).join(' ');
  return (
    <div className={r.ball ? 'arr balls' : 'arr'} style={{ '--n': n } as CSSProperties}>
      {r.name && <span className="arr-n">{r.name}</span>}
      <div className="cells">
        {r.cells.map((_, i) => <span key={'s' + i} className={r.cuts.includes(i) && i ? 'slot cut' : 'slot'} style={{ '--at': i } as CSSProperties} />)}
        {r.cells.map((c, i) => ({ c, i })).filter(x => x.c).sort((x, y) => x.c!.id - y.c!.id).map(({ c, i }) => <Item key={c!.id} at={i} v={c!.v} ball={r.ball} held={r.held === i} st={st(i)} size={max === min ? 80 : 52 + 44 * ((Number(c!.v) - min) / (max - min))} />)}
      </div>
      {(r.ptr.length > 0 || r.labels) && <div className="ptrs">{r.cells.map((_, i) => <span key={i}><small>{r.labels?.[i] ?? i}</small>{r.ptr.filter(q => r.at[q] === i).map(q => <em key={q}>{q}</em>)}</span>)}</div>}
    </div>
  );
}
function GridView({ g }: { g: Grid }) {
  return <table className="mat"><tbody>{g.cells.map((r, i) => <tr key={i}>{r.map((v, j) => { const k = `${i},${j}`; return <td key={j} className={g.look.includes(k) ? 'look' : g.done.includes(k) ? 'done' : ''}>{v}</td>; })}</tr>)}</tbody></table>;
}
function Plot({ b, n, k }: { b: number; n: number; k: number }) {
  const X = (x: number) => 24 + (x / b) * 272, Y = (y: number) => 176 - (y / (b * b)) * 160, h = b / n, curve = Array.from({ length: 61 }, (_, i) => (i * b) / 60).map(x => `${X(x)} ${Y(x * x)}`).join('L');
  return (
    <svg className="plot" viewBox="0 0 320 200" aria-hidden="true">
      {Array.from({ length: k }, (_, i) => { const x = i * h, y = x + h; return <path key={i} d={`M${X(x)} ${Y(0)}V${Y(x * x)}L${X(y)} ${Y(y * y)}V${Y(0)}Z`} className={i === k - 1 ? 'strip last' : 'strip'} />; })}
      <path d="M24 10V176H306" className="axis" /><path d={`M${curve}`} className="curve" />
      {Array.from({ length: b + 1 }, (_, i) => <text key={i} x={X(i)} y="193">{i}</text>)}
    </svg>
  );
}
function Stage({ f }: { f: Frame }) {
  const top = Math.max(1, ...(f.bars ?? []).map(b => b.v));
  return (
    <div className="stage">
      {f.rows.map((r, i) => <RowView key={i} r={r} />)}
      {f.grid && <GridView g={f.grid} />}
      {f.plot && <Plot {...f.plot} />}
      {f.bars && <div className="hbars">{f.bars.map(b => <div key={b.name}><span>{b.name}</span><i style={{ '--w': b.v / top } as CSSProperties} /><b>{b.v}</b></div>)}</div>}
      {f.stack && f.stack.length > 0 && <ol className="calls">{f.stack.map((c, i) => <li key={i} className={c.gives ? 'back' : i === f.stack!.length - 1 ? 'now' : ''} style={{ '--d': i } as CSSProperties}><span>{c.call}{c.does && ` = ${c.does}`}</span>{c.gives && <b>{c.gives}</b>}</li>)}</ol>}
      {f.trace && <div className="trace" tabIndex={0}><table><thead><tr>{f.trace.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{(f.trace.rows.length ? f.trace.rows : [f.trace.head.map(() => '')]).map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>{v}</td>)}</tr>)}</tbody></table></div>}
    </div>
  );
}

export default function Demo({ a, block, lang }: { a: Algo; block: HTMLElement; lang: Lang }) {
  const { t } = useT(), id = useId(), L = lang === 'fr' ? 0 : 1;
  const start = useMemo(() => Object.fromEntries(a.params.map(p => [p.key, p.def])), [a]);
  const [raw, setRaw] = useState<Record<string, string>>(start);
  const [used, setUsed] = useState(start);
  const [bad, setBad] = useState<Param | null>(null);
  const [k, setK] = useState(0);
  const [on, setOn] = useState(false);
  const [speed, setSpeed] = useState(1);
  const frames = useMemo(() => { const q = readInput(a, used); return 'ok' in q ? run(a, q.ok) : []; }, [a, used]);
  const f = frames[Math.min(k, frames.length - 1)], end = k >= frames.length - 1;
  const lines = useMemo(() => [...block.querySelectorAll<HTMLElement>('.lines>div')], [block]);
  const at = useMemo(() => lineOf(lines.map(x => x.textContent!), f.at), [lines, f.at]);
  const before = frames[k - 1]?.vars;

  useEffect(() => { lines[at]?.classList.add('now'); return () => lines[at]?.classList.remove('now'); }, [lines, at]);
  useEffect(() => {
    if (!on) return;
    if (end) { setOn(false); return; }
    const i = setTimeout(() => setK(k + 1), SPEEDS[speed][0]);
    return () => clearTimeout(i);
  }, [on, k, end, speed]);
  const go = (to: number) => { setOn(false); setK(Math.max(0, Math.min(frames.length - 1, to))); };
  const apply = (e: FormEvent) => {
    e.preventDefault();
    const q = readInput(a, raw);
    if ('bad' in q) { setBad(q.bad); (e.currentTarget as HTMLFormElement).querySelector<HTMLInputElement>(`[name="${q.bad.key}"]`)?.focus(); return; }
    setBad(null); setUsed({ ...raw }); setK(0); setOn(true);
  };
  const [lo, hi] = bad?.len ?? [1, 1];
  const why = bad && (bad.kind === 'text' ? `${lo} ${t('to')} ${hi} ${t('letters')}` : bad.kind === 'int' ? `${t('oneInt')} ${bad.min} ${t('to')} ${bad.max}` : `${lo === hi ? lo : `${lo} ${t('to')} ${hi}`} ${t('ints')} ${bad.min} ${t('to')} ${bad.max}`);
  return (
    <section className="demo" aria-label={`${t('anim')}, ${a.name[L]}`}>
      <p className="demo-t">{typo(a.name[L], lang)}</p>
      <Stage f={f} />
      <div className="demo-now">
        <code translate="no">{lines[at]?.textContent?.trim()}</code>
        <p aria-live={on ? 'off' : 'polite'}>{typo(f.say[L], lang)}</p>
        <ul className="vars" aria-label={t('vars')}>{f.vars.map(([n, v]) => <li key={n} className={before && !before.some(([m, w]) => m === n && w === v) ? 'new' : ''}><b>{n}</b>{v}</li>)}</ul>
      </div>
      <div className="demo-ctl">
        <button className="btn" onClick={() => { if (end) setK(0); setOn(!on); }}>{on ? <Pause size={18} aria-hidden /> : end ? <RotateCcw size={18} aria-hidden /> : <Play size={18} aria-hidden />}{t(on ? 'pause' : end ? 'replay' : 'play')}</button>
        <button className="tool" aria-label={t('stepB')} disabled={k === 0} onClick={() => go(k - 1)}><ChevronLeft size={22} aria-hidden /></button>
        <button className="tool" aria-label={t('stepF')} disabled={end} onClick={() => go(k + 1)}><ChevronRight size={22} aria-hidden /></button>
        <input type="range" min={0} max={frames.length - 1} value={k} aria-label={t('step')} aria-valuetext={`${k + 1}/${frames.length}`} style={{ '--p': frames.length > 1 ? k / (frames.length - 1) : 1 } as CSSProperties} onChange={e => go(Number(e.target.value))} />
        <span className="demo-n">{k + 1}/{frames.length}</span>
        <select aria-label={t('speed')} value={speed} onChange={e => setSpeed(Number(e.target.value))}>{SPEEDS.map(([, n], i) => <option key={n} value={i}>{t(n)}</option>)}</select>
      </div>
      <form className="demo-in" onSubmit={apply} noValidate>
        {a.params.map(p => (
          <div key={p.key} className={p.kind === 'int' ? 'f-int' : ''}>
            <label htmlFor={id + p.key}>{p.label[L]}</label>
            <input id={id + p.key} name={p.key} value={raw[p.key]} inputMode={p.kind === 'int' ? 'numeric' : 'text'} autoComplete="off" autoCapitalize="none" spellCheck={false} aria-invalid={bad?.key === p.key} aria-describedby={bad?.key === p.key ? id + 'bad' : undefined} onChange={e => setRaw({ ...raw, [p.key]: e.target.value })} />
          </div>
        ))}
        <button className="btn ghost">{t('tryIt')}</button>
        {why && <p className="err" role="alert" id={id + 'bad'}>{bad.label[L]}{lang === 'fr' ? '\u00a0: ' : ': '}{why}.</p>}
      </form>
    </section>
  );
}
