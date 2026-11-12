import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Sun, Moon, Menu, X } from 'lucide-react';
import { changeUserLanguage } from '../i18n.js';
import { useTheme } from '../context/ThemeContext.jsx';
import '../styles/home-preview-5a.css';

/**
 * CONCEPT A — CINEMATIC PRODUCT
 * Dark deep scene. Purple as light source. Large central product composition.
 * Elements appear sequentially. Feeling of depth and crafted space.
 */

function CinematicScene() {
  const { t } = useTranslation();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setStage(4); return; }
    const timers = [
      setTimeout(() => setStage(1), 400),
      setTimeout(() => setStage(2), 1000),
      setTimeout(() => setStage(3), 1700),
      setTimeout(() => setStage(4), 2400)
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const sources = [
    { name: 'Instagram', pct: 100, val: '2,344' },
    { name: 'Google Ads', pct: 68, val: '1,590' },
    { name: 'Telegram', pct: 42, val: '887' }
  ];

  return (
    <div className={`h5a-scene${stage >= 1 ? ' is-active' : ''}`}>
      {/* Ambient glow */}
      <div className="h5a-scene__glow" aria-hidden="true" />

      <div className="h5a-scene__inner">
        {/* Sources */}
        <div className={`h5a-scene__col${stage >= 1 ? ' is-on' : ''}`}>
          <div className="h5a-scene__label">{t('home.previewSourcesLabel')}</div>
          {sources.map((s) => (
            <div key={s.name} className="h5a-scene__src">
              <span className="h5a-scene__dot" />
              <span className="h5a-scene__name">{s.name}</span>
              <span className="h5a-scene__bar"><i style={{ '--w': `${s.pct}%` }} /></span>
              <span className="h5a-scene__val">{s.val}</span>
            </div>
          ))}
        </div>

        {/* Thread */}
        <div className={`h5a-scene__thread${stage >= 2 ? ' is-on' : ''}`} aria-hidden="true">
          <svg viewBox="0 0 60 120" width="60" height="120">
            <path className="h5a-scene__thread-line" d="M30,0 L30,80 L22,70 M30,80 L38,70" />
          </svg>
        </div>

        {/* Clicks */}
        <div className={`h5a-scene__col h5a-scene__col--node${stage >= 2 ? ' is-on' : ''}`}>
          <div className="h5a-scene__label">{t('home.clicks')}</div>
          <div className="h5a-scene__num">4,821</div>
        </div>

        {/* Thread */}
        <div className={`h5a-scene__thread${stage >= 3 ? ' is-on' : ''}`} aria-hidden="true">
          <svg viewBox="0 0 60 120" width="60" height="120">
            <path className="h5a-scene__thread-line" d="M30,0 L30,80 L22,70 M30,80 L38,70" />
          </svg>
        </div>

        {/* Conversions */}
        <div className={`h5a-scene__col h5a-scene__col--node${stage >= 3 ? ' is-on' : ''}`}>
          <div className="h5a-scene__label">{t('home.conversions')}</div>
          <div className="h5a-scene__num">312</div>
          <div className="h5a-scene__meta">CR 6.5%</div>
        </div>

        {/* Thread */}
        <div className={`h5a-scene__thread${stage >= 4 ? ' is-on' : ''}`} aria-hidden="true">
          <svg viewBox="0 0 60 120" width="60" height="120">
            <path className="h5a-scene__thread-line" d="M30,0 L30,80 L22,70 M30,80 L38,70" />
          </svg>
        </div>

        {/* Revenue — the climax */}
        <div className={`h5a-scene__col h5a-scene__col--rev${stage >= 4 ? ' is-on' : ''}`}>
          <div className="h5a-scene__label">{t('home.revenue')}</div>
          <div className="h5a-scene__num h5a-scene__num--purple">$2,140</div>
          <div className="h5a-scene__glow-rev" aria-hidden="true" />
        </div>
      </div>

      <div className="h5a-scene__foot">
        <span className="h5a-scene__tag">{t('home.previewDemoData')}</span>
      </div>
    </div>
  );
}

export default function HomePreview5A() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const isUk = i18n.language === 'uk';
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.title = 'Lehko — Concept A · Cinematic Product';
  }, []);

  return (
    <div className="h5a">
      {/* Nav */}
      <header className="h5a-nav">
        <div className="h5a-nav__inner">
          <Link to="/" className="h5a-nav__brand" aria-label="Lehko">
            <span className="h5a-nav__mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 16 L9 11 L13 14 L20 6" />
                <circle cx="20" cy="6" r="1.6" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <span className="h5a-nav__name">Lehko</span>
          </Link>
          <nav className="h5a-nav__links">
            <a href="#features" className="h5a-nav__link">{t('home.navFeatures')}</a>
            <a href="#pricing" className="h5a-nav__link">{t('home.navPricing')}</a>
            <Link to="/blog" className="h5a-nav__link">{t('common.blog')}</Link>
            <Link to="/guide" className="h5a-nav__link">{t('home.navGuide')}</Link>
          </nav>
          <div className="h5a-nav__actions">
            <button type="button" onClick={() => changeUserLanguage(isUk ? 'en' : 'uk')} className="h5a-lang">{isUk ? 'EN' : 'УКР'}</button>
            <button type="button" onClick={toggleTheme} className="h5a-icon" aria-label={theme === 'dark' ? t('common.lightTheme') : t('common.darkTheme')}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
            <Link to="/login" className="h5a-btn h5a-btn--ghost h5a-btn--sm h5a-nav__signin">{t('home.signIn')}</Link>
            <Link to="/login?register=true" className="h5a-btn h5a-btn--primary h5a-btn--sm h5a-nav__cta">{t('home.startFree')}</Link>
            <button type="button" className="h5a-icon h5a-nav__menu" onClick={() => setMenuOpen(v => !v)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="h5a-hero">
        <div className="h5a-hero__wrap">
          <span className="h5a-hero__eyebrow h5a-rise">LEHKO · TRACKING & ATTRIBUTION</span>
          <h1 className="h5a-hero__title h5a-rise h5a-rise--2">
            {t('home.heroLine1Before')}<span className="h5a-muted">{t('home.heroLine1Accent')}</span>{t('home.heroLine1After')}<br />
            {t('home.heroLine2Before')}<em>{t('home.heroLine2Accent')}</em>{t('home.heroLine2After')}
          </h1>
          <p className="h5a-hero__sub h5a-rise h5a-rise--3">{t('home.previewSubline')}</p>
          <div className="h5a-hero__actions h5a-rise h5a-rise--3">
            <Link to="/login?register=true" className="h5a-btn h5a-btn--primary h5a-btn--lg">{t('home.previewCtaPrimary')}<ArrowRight size={18} /></Link>
            <Link to="/guide" className="h5a-btn h5a-btn--ghost h5a-btn--lg">{t('home.previewCtaSecondary')}</Link>
          </div>

          <div className="h5a-hero__scene h5a-rise h5a-rise--4">
            <CinematicScene />
          </div>
        </div>
      </section>

      {/* Concept label */}
      <div className="h5a-label">
        <Link to="/home-preview/5">← All concepts</Link>
        <span>Concept A · Cinematic Product</span>
      </div>
    </div>
  );
}