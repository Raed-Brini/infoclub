import { useMemo, type CSSProperties } from 'react';
import { DOCS, LEVELS, levelIds, SUBJECTS, type Doc, type Lang } from './docs';
import { useT } from './i18n';
import { useProgress } from './store';

export const SHORT: Record<string, Record<Lang, string>> = {
  '2ti-info-c1': { fr: 'Bases', en: 'Basics' }, '2ti-info-c2': { fr: 'Conditions', en: 'Conditions' }, '2ti-info-c3': { fr: 'Boucles', en: 'Loops' }, '2ti-info-c4': { fr: 'Tableaux', en: 'Arrays' }, '2ti-info-c5': { fr: 'HTML', en: 'HTML' },
  '3si-algo-c1': { fr: 'Modules', en: 'Modules' }, '3si-algo-c2': { fr: 'Chaînes', en: 'Strings' }, '3si-algo-c3': { fr: 'Tris', en: 'Sorting' }, '3si-algo-c4': { fr: 'Recherche', en: 'Searching' }, '3si-algo-c5': { fr: 'Arithmétique', en: 'Arithmetic' },
  '3si-sti-c1': { fr: 'Formulaires', en: 'Forms' }, '3si-sti-c2': { fr: 'JavaScript', en: 'JavaScript' }, '3si-sti-c3': { fr: 'Données', en: 'Databases' },
  '4si-algo-c1': { fr: 'Matrices', en: 'Matrices' }, '4si-algo-c2': { fr: 'Fichiers', en: 'Files' }, '4si-algo-c3': { fr: 'Récursivité', en: 'Recursion' }, '4si-algo-c4': { fr: 'Tris avancés', en: 'Fast sorts' }, '4si-algo-c5': { fr: 'Approximation', en: 'Approximation' },
  '4si-sti-c1': { fr: 'DOM', en: 'DOM' }, '4si-sti-c2': { fr: 'SQL', en: 'SQL' }, '4si-sti-c3': { fr: 'PHP', en: 'PHP' },
};
const ALGO = '#ff4a1c', STI = '#8db8ff', BG = '#14110f';
interface Stop { d: Doc; x: number; y: number; both?: boolean; up?: boolean }
const lessons = (l: string, s: string) => DOCS.filter(d => d.kind === 'cours' && d.level === l && d.subject === s).sort((a, b) => a.ch! - b.ch!);

/** The whole programme as one line, from the first lesson to the Bac. Finished lessons are filled in. */
export default function Route() {
  const { t, to, lang } = useT();
  const p = useProgress();
  // "You are here": the chapter of the document opened last.
  const here = p.recent[0]?.replace(/-s(\d)$/, '-c$1');
  const wide = useMemo(() => {
    const s: Stop[] = [];
    lessons('2ti', 'info').forEach((d, i) => s.push({ d, x: 78 + i * 90, y: 258, both: true }));
    lessons('3si', 'algo').forEach((d, i) => s.push({ d, x: 562 + i * 76, y: 158, up: true }));
    lessons('4si', 'algo').forEach((d, i) => s.push({ d, x: 988 + i * 66, y: 158, up: true }));
    lessons('3si', 'sti').forEach((d, i) => s.push({ d, x: 590 + i * 142, y: 366 }));
    lessons('4si', 'sti').forEach((d, i) => s.push({ d, x: 1004 + i * 116, y: 366 }));
    return s;
  }, []);
  const tall = useMemo(() => {
    const s: Stop[] = [];
    lessons('2ti', 'info').forEach((d, i) => s.push({ d, x: 120, y: 92 + i * 58, both: true }));
    (['3si', '4si'] as const).forEach((l, k) => {
      lessons(l, 'algo').forEach((d, i) => s.push({ d, x: 34, y: 500 + k * 380 + i * 58 }));
      lessons(l, 'sti').forEach((d, i) => s.push({ d, x: 208, y: 529 + k * 380 + i * 87 }));
    });
    return s;
  }, []);
  const stop = (s: Stop, big: boolean) => {
    const done = p.done.includes(s.d.id), now = s.d.id === here, label = SHORT[s.d.id][lang], col = done ? '#ffc83d' : BG;
    const text = big ? (s.up ? { x: s.x - 4, y: s.y - 26, transform: `rotate(-38 ${s.x - 4} ${s.y - 26})` } : { x: s.x, y: s.y + (s.both ? 52 : 42), textAnchor: 'middle' as const }) : { x: s.x + (s.both ? 32 : 24), y: s.y + 6 };
    return (
      <a key={s.d.id} href={to(`doc/${s.d.id}`)} className={now ? 'now' : ''} aria-label={[s.d.title[lang], LEVELS[s.d.level].code, done && t('isDone'), now && t('here')].filter(Boolean).join(', ')}>
        <rect x={big ? s.x - 34 : s.x - 22} y={big && s.up ? s.y - 74 : s.y - 26} width={big ? 68 : 150} height={big ? 100 : 52} fill="transparent" />
        {s.both ? <rect x={s.x - (big ? 13 : 20)} y={s.y - (big ? 20 : 13)} width={big ? 26 : 40} height={big ? 40 : 26} rx={13} fill={col} stroke="#fff" strokeWidth={4.5} /> : <circle cx={s.x} cy={s.y} r={12} fill={col} stroke="#fff" strokeWidth={4.5} />}
        <text {...text}>{label}</text>
        {now && <circle cx={s.x} cy={s.y} r={big && s.both ? 29 : 21} fill="none" stroke="#ffc83d" strokeWidth={4} className="ping" />}
      </a>
    );
  };
  const zone = (l: (typeof levelIds)[number], x: number, y: number, size: number) => <a key={l} href={to(`${l}`)} className="zone" aria-label={LEVELS[l].name[lang]}><text x={x} y={y} style={{ '--z': size + 'px' } as CSSProperties}>{LEVELS[l].code}</text></a>;
  return (
    <section className="route" aria-labelledby="route-t">
      <div className="route-head">
        <h2 id="route-t">{t('routeT')}</h2>
        <p>{t('routeP')}</p>
      </div>
      <svg className="route-wide" viewBox="0 0 1440 440" role="group" aria-labelledby="route-t">
        <path d="M500 0V440M936 0V440" stroke="#fff" strokeOpacity=".2" strokeWidth="2" />
        {zone('2ti', 40, 58, 56)}{zone('3si', 528, 58, 56)}{zone('4si', 964, 58, 56)}
        <path d="M46 250H452L516 158H1284L1352 236" className="track" stroke={ALGO} /><path d="M46 266H452L516 366H1284L1352 284" className="track" stroke={STI} />
        {wide.map(s => stop(s, true))}
        <rect x="1300" y="212" width="112" height="94" fill="#fff" /><text x="1356" y="274" className="bac" textAnchor="middle">Bac</text>
      </svg>
      <svg className="route-tall" viewBox="0 0 375 1250" role="group" aria-labelledby="route-t">
        <path d="M0 414H375M0 794H375" stroke="#fff" strokeOpacity=".2" strokeWidth="2" />
        {zone('2ti', 18, 46, 42)}{zone('3si', 286, 460, 42)}{zone('4si', 286, 840, 42)}
        <path d="M113 60V356L34 440V1180" className="track" stroke={ALGO} /><path d="M127 60V356L208 440V1180" className="track" stroke={STI} />
        {tall.map(s => stop(s, false))}
        <rect x="18" y="1168" width="206" height="62" fill="#fff" /><text x="121" y="1212" className="bac" textAnchor="middle">Bac</text>
      </svg>
      <p className="legend"><span style={{ background: ALGO }} />{SUBJECTS.algo[lang]}<span style={{ background: STI }} />{SUBJECTS.sti[lang]}<span className="dot" />{t('stationDone')}</p>
    </section>
  );
}
