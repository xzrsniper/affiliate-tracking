import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Sun, Moon, Menu, X } from 'lucide-react';
import { changeUserLanguage } from '../i18n.js';
import { useTheme } from '../context/ThemeContext.jsx';
import '../styles/home-preview-5c.css';

/**
 * CONCEPT C — ATTRIBUTION EXPERIENCE
 * Visual journey through attribution. Path from source to revenue.
 * Strong contrast. Motion tells the product story.
 */

function AttributionFlow() {
  const { t } = useTranslation();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setStage(4); return; }
    const timers = [
      setTimeout(() => setStage(1), 300),
      setTimeout(() => setStage(2), 900),
      setTimeout(() => setStage(3), 1600),
      setTimeout(() => setStage(4), 2300)
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const sources = [
    { name: 'Instagram', pct: 100, val: '2,344' },
    { name: 'Google Ads', pct: 68, val: '1,590' },
    { name: 'Telegram', pct: 42, val: '887' }
  ];

  return (
    <div className={`h5c-flow${stage >= 1 ? ' is-active' : ''}`}>
      <div className="h5c-flow__head">
        <span className="h5c-flow__title">{t('home.previewAttribution')}</span>
        <span className="h5c-flow__tag">{t('home.previewDemoData')}</span>
      </div>

      <div className="h5c-flow__body">
        {/* Stage 1: Sources appear */}
        <div className={`h5c-flow__stage${stage >= 1 ? ' is-on' : ''}`}>
          <div className="h5c-flow__stage-label">{t('home.previewSourcesLabel')}</div>
          <div className="h5c-flow__sources">
            {sources.map((s) => (
              <div key={s.name} className="h5c-flow__src">
                <span className="h5c-flow__dot" />
                <span className="h5c-flow__name">{s.name}</span>
                <span className="h5c-flow__bar"><i style={{ '--w': `${s.pct}%` }} /></span>
                <span className="h5c-flow__val">{s.val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Connector 1 */}
        <div className={`h5c-flow__conn${stage >= 2 ? ' is-on' : ''}`} aria-hidden="true">
          <svg viewBox="0 0 24 60" width="24" height="60">
            <path className="h5c-flow__conn-line" d="M12,0 L12,50 L6,42 M12,50 L18,42" />
          </svg>
        </div>

        {/* Stage 2: Clicks */}
        <div className={`h5c-flow__stage h5c-flow__stage--metric${stage >= 2 ? ' is-on' : ''}`}>
          <div className="h5c-flow__stage-label">{t('home.clicks')}</div>
          <div className="h5c-flow__metric">4,821</div>
        </div>

        {/* Connector 2 */}
        <div className={`h5c-flow__conn${stage >= 3 ? ' is-on' : ''}`} aria-hidden="true">
          <svg viewBox="0 0 24 60" width="24" height="60">
            <path className="h5c-flow__conn-line" d="M12,0 L12,50 L6,42 M12,50 L18,42" />
          </svg>
        </div>

        {/* Stage 3: Conversions */}
        <div className={`h5c-flow__stage h5c-flow__stage--metric${stage >= 3 ? ' is-on' : ''}`}>
          <div className="h5c-flow__stage-label">{t('home.conversions')}</div>
          <div className="h5c-flow__metric">312</div>
          <div className="h5c-flow__metric-meta">CR 6.5%</div>
        </div>

        {/* Connector 3 */}
        <div className={`h5c-flow__conn${stage >= 4 ? ' is-on' : ''}`} aria-hidden="true">
          <svg viewBox="0 0 24 60" width="24" height="60">
            <path className="h5c-flow__conn-line" d="M12,0 L12,50 L6,42 M12,50 L18,42" />
          </svg>
        </div>

        {/* Stage 4: Revenue — the climax */}
        <div className={`h5c-flow__stage h5c-flow__stage--rev${stage >= 4 ? ' is-on' : ''}`}>
          <div className="h5c-flow__stage-label">{t('home.revenue')}</div>
          <div className="h5c-flow__metric h5c-flow__metric--purple">$2,140</div>
          <div className="h5c-flow__rev-glow" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

export default function HomePreview5C() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const isUk = i18n.language === 'uk';
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.title = 'Lehko — Concept C · Attribution Experience';
  }, []);

  return (
    <div className="h5c">
      {/* Nav */}
      <header className="h5c-nav">
        <div className="h5c-nav__inner">
          <Link to="/" className="h5c-nav__brand" aria-label="Lehko">
            <span className="h5c-nav__mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 16 L9 11 L13 14 L20 6" />
                <circle cx="20" cy="6" r="1.6" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <span className="h5c-nav__name">Lehko</span>
          </Link>
          <nav className="h5c-nav__links">
            <a href="#features" className="h5c-nav__link">{t('home.navFeatures')}</a>
            <a href="#pricing" className="h5c-nav__link">{t('home.navPricing')}</a>
            <Link to="/blog" className="h5c-nav__link">{t('common.blog')}</Link>
            <Link to="/guide" className="h5c-nav__link">{t('home.navGuide')}</Link>
          </nav>
          <div className="h5c-nav__actions">
            <button type="button" onClick={() => changeUserLanguage(isUk ? 'en' : 'uk')} className="h5c-lang">{isUk ? 'EN' : 'УКР'}</button>
            <button type="button" onClick={toggleTheme} className="h5c-icon" aria-label={theme === 'dark' ? t('common.lightTheme') : t('common.darkTheme')}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
            <Link to="/login" className="h5c-btn h5c-btn--ghost h5c-btn--sm h5c-nav__signin">{t('home.signIn')}</Link>
            <Link to="/login?register=true" className="h5c-btn h5c-btn--primary h5c-btn--sm h5c-nav__cta">{t('home.startFree')}</Link>
            <button type="button" className="h5c-icon h5c-nav__menu" onClick={() => setMenuOpen(v => !v)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="h5c-hero">
        <div className="h5c-hero__wrap">
          <span className="h5c-hero__eyebrow h5c-rise">LEHKO · TRACKING & ATTRIBUTION</span>
          <h1 className="h5c-hero__title h5c-rise h5c-rise--2">
            {t('home.heroLine1Before')}<span className="h5c-muted">{t('home.heroLine1Accent')}</span>{t('home.heroLine1After')}<br />
            {t('home.heroLine2Before')}<em>{t('home.heroLine2Accent')}</em>{t('home.heroLine2After')}
          </h1>
          <p className="h5c-hero__sub h5c-rise h5c-rise--3">{t('home.previewSubline')}</p>
          <div className="h5c-hero__actions h5c-rise h5c-rise--3">
            <Link to="/login?register=true" className="h5c-btn h5c-btn--primary h5c-btn--lg">{t('home.previewCtaPrimary')}<ArrowRight size={18} /></Link>
            <Link to="/guide" className="h5c-btn h5c-btn--ghost h5c-btn--lg">{t('home.previewCtaSecondary')}</Link>
          </div>

          <div className="h5c-hero__scene h5c-rise h5c-rise--4">
            <AttributionFlow />
          </div>
        </div>
      </section>

      <div className="h5c-label">
        <Link to="/home-preview/5">← All concepts</Link>
        <span>Concept C · Attribution Experience</span>
      </div>
    </div>
  );
}