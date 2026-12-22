import { RotateCcw, StepBack, StepForward } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Lang } from './docs';
import { useT } from './i18n';

const CODE = ['Fonction Somme(n : Entier) : Entier', 'Début', '  s ← 0', '  Tant que n ≠ 0 Faire', '    s ← s + n MOD 10', '    n ← n DIV 10', '  Fin Tant que', '  Retourner s', 'Fin'];
interface Step { line: number; n: number[]; s: number[]; hit?: 'n' | 's'; say: Record<Lang, string> }

/** Every state of the algorithm, so that going back is only an index change. */
function run(n0: number): Step[] {
  const n = [n0], s: number[] = [], out: Step[] = [];
  const add = (line: number, fr: string, en: string, hit?: Step['hit']) => out.push({ line, n: [...n], s: [...s], hit, say: { fr, en } });
  add(0, `On appelle la fonction avec n = ${n0}.`, `The function is called with n = ${n0}.`, 'n');
  s.push(0); add(2, 's reçoit 0 : aucun chiffre compté.', 's gets 0: no digit counted yet.', 's');
  for (;;) {
    const a = n[n.length - 1], b = s[s.length - 1];
    if (!a) { add(3, 'n vaut 0 : la condition est fausse, on sort de la boucle.', 'n is 0: the condition is false, so the loop ends.'); break; }
    add(3, `${a} ≠ 0 est vrai : on entre dans la boucle.`, `${a} ≠ 0 is true: we enter the loop.`);
    s.push(b + (a % 10)); add(4, `${a} MOD 10 = ${a % 10}, donc s = ${b} + ${a % 10} = ${b + (a % 10)}.`, `${a} MOD 10 = ${a % 10}, so s = ${b} + ${a % 10} = ${b + (a % 10)}.`, 's');
    n.push(Math.floor(a / 10)); add(5, `${a} DIV 10 = ${Math.floor(a / 10)} : le dernier chiffre disparaît.`, `${a} DIV 10 = ${Math.floor(a / 10)}: the last digit is gone.`, 'n');
  }
  const r = s[s.length - 1];
  add(7, `La fonction retourne ${r}.`, `The function returns ${r}.`);
  return out;
}

export default function Stepper() {
  const { t, lang } = useT();
  const [text, setText] = useState('472');
  const [i, setI] = useState(4);
  const steps = useMemo(() => run(Number(text) || 0), [text]);
  const cur = steps[Math.min(i, steps.length - 1)], last = i >= steps.length - 1;
  const cols = steps[steps.length - 1].n.length;
  const row = (name: 'n' | 's') => (
    <tr>
      <th scope="row">{name}</th>
      {Array.from({ length: cols }, (_, k) => <td key={k} className={cur.hit === name && k === cur[name].length - 1 ? 'hit' : ''}>{cur[name][k] ?? ''}</td>)}
    </tr>
  );
  return (
    <section className="stepper" aria-label={t('tryit')}>
      <div className="stepper-top">
        <label htmlFor="n">{t('tryit')}</label>
        <input id="n" name="n" inputMode="numeric" autoComplete="off" value={text} onChange={e => { setText(e.target.value.replace(/\D/g, '').slice(0, 5)); setI(0); }} />
      </div>
      <div className="code" translate="no">
        <span className="hl" style={{ transform: `translateY(${cur.line * 100}%)` }} aria-hidden="true" />
        {CODE.map((l, k) => <div key={k} className={k === cur.line ? 'on' : ''}>{l}</div>)}
      </div>
      <p className="say" aria-live="polite">{cur.say[lang]}</p>
      <table className="trace">
        <caption>{t('trace')}</caption>
        <tbody>{row('n')}{row('s')}</tbody>
      </table>
      <div className="stepper-nav">
        <button className="btn" onClick={() => setI(last ? 0 : i + 1)}>{last ? <RotateCcw size={18} aria-hidden /> : <StepForward size={18} aria-hidden />}{t(last ? 'restart' : 'next')}</button>
        <button className="btn ghost icon" aria-label={t('prev')} disabled={i === 0} onClick={() => setI(Math.min(i, steps.length - 1) - 1)}><StepBack size={18} aria-hidden /></button>
        <span className="count">{t('step')} {Math.min(i, steps.length - 1) + 1}/{steps.length}</span>
      </div>
    </section>
  );
}
