import { useT } from './i18n';

/** Bob on his ball: the same drawing as guy.ts, standing still. One unit is a tenth of his height. */
export function Bob({ ball = true }: { ball?: boolean }) {
  const body = 'M0-4.3V-7.4M0-6.8Q-1.1-7-2.7-8.2M0-6.8Q1.1-7 2.7-8.2M0-4.3Q-.5-2.2-.9 0M0-4.3Q.5-2.2.9 0';
  return (
    <svg className="bob" viewBox={ball ? '-4 -11 8 16.6' : '-4 -11.1 8 12.3'} aria-hidden="true">
      {ball && <circle cy="2.9" r="2.7" fill="#ff4a1c" />}
      <g fill="none" stroke="#14110f" strokeLinecap="round" strokeLinejoin="round"><path d={body} strokeWidth="2.3" /><circle cy="-8.9" r="2" fill="#14110f" stroke="none" /></g>
      <path d={body} fill="none" stroke="#ffc83d" strokeWidth="1.2" strokeLinecap="round" /><circle cy="-8.9" r="1.55" fill="#ffc83d" />
      <g fill="#14110f"><circle cx="-.5" cy="-9.1" r=".27" /><circle cx=".5" cy="-9.1" r=".27" /></g><path d="M-.55-8.4Q0-7.9.55-8.4" fill="none" stroke="#14110f" strokeWidth=".32" strokeLinecap="round" />
    </svg>
  );
}
export default function Logo() {
  const { t } = useT();
  return <><Bob /><span className="logo-t" translate="no"><b>AlgoBob</b> <small>{t('by')} InfoClub</small></span></>;
}
