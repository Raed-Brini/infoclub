import { DEMO_COUNT } from './demoIds';
import { DOCS } from './docs';
import { useT } from './i18n';
import { Bob } from './Logo';
import { SUPPORT } from './routes';

/** Who made the site. The figures are counted from the content, so they stay true. */
export default function About() {
  const { t, to } = useT();
  const balls = ([[DOCS.filter(d => d.kind === 'cours').length, 'chaptersN'], [DEMO_COUNT, 'demosN'], [DOCS.length, 'docsN']] as const);
  return (
    <div className="about">
      <div className="wrap about-in">
        <div className="about-t">
          <div className="about-h"><img src="/img/raed.webp" width="518" height="760" alt={t('avatar')} /><h1 tabIndex={-1} translate="no">Raed Brini</h1></div>
          <p className="about-lead">{t('aboutLead')}</p>
          <p>{t('aboutP')}</p>
          <p>{t('aboutClub')}</p>
          <p>{t('aboutFix')} <a href={'mailto:' + SUPPORT}>{t('aboutFixA')}</a></p>
          <div className="about-b"><a className="btn" href="https://github.com/Raed-Brini">{t('aboutGit')}</a><a className="btn ghost" href={to('')}>{t('aboutGo')}</a></div>
        </div>
        <ul className="about-balls">{balls.map(([n, k], i) => <li key={k}>{i === 2 && <Bob ball={false} />}<b>{n}</b><span>{t(k)}</span></li>)}</ul>
      </div>
    </div>
  );
}
