import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Sun, Moon, Menu, X } from 'lucide-react';
import { changeUserLanguage } from '../i18n.js';
import { useTheme } from '../context/ThemeContext.jsx';
import '../styles/home-preview-5b.css';

/**
 * CONCEPT B — EDITORIAL PRECISION
 * Light warm base. Bold typography. Asymmetric composition.
 * Product elements woven into editorial layout. Design-studio quality.
 */

function EditorialScene() {
  const { t } = useTranslation();
  const [on, setOn] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setOn(true); return; }
    const t0 = setTimeout(() => setOn(true), 500);
    return () => clearTimeout(t0);
  }, []);

  return (
    <div className={`h5b-edit${on ? ' is-on' : ''}`}>
      {/* Large revenue number — the hero of the scene */}
      <div className="h5b-edit__hero">
        <div className="h5b-edit__hero-label">{t('home.revenue')} · {t('home.previewRange')}</div>
        <div className="h5b-edit__hero-num">$2,140</div>
      </div>

      {/* Supporting data grid */}
      <div className="h5b-edit__grid">
        <div className="h5b-edit__cell">
          <div className="h5b-edit__cell-k">{t('home.clicks')}</div>
          <div className="h5b-edit__cell-v">4,821</div>
        </div>
        <div className="h5b-edit__cell">
          <div className="h5b-edit__cell-k">{t('home.conversions')}</div>
          <div className="h5b-edit__cell-v">312</div>
          <div className="h5b-edit__cell-meta">CR 6.5%</div>
        </div>
        <div className="h5b-edit__cell h5b-edit__cell--sources">
          <div className="h5b-edit__cell-k">{t('home.previewSourcesLabel')}</div>
          {[{ n: 'Instagram', v: '2,344' }, { n: 'Google Ads', v: '1,590' }, { n: 'Telegram', v: '887' }].map((s, i) => (
            <div key={i} className="h5b-edit__src"><i /><span>{s.n}</span><b>{s.v}</b></div>
          ))}
        </div>
      </div>

      {/* Flow indicator */}
      <div className="h5b-edit__flow">
        <span>{t('home.clicks')}</span>
        <span className="h5b-edit__flow-arr">→</span>
        <span>{t('home.conversions')}</span>
        <span className="h5b-edit__flow-arr">→</span>
        <span className="h5b-edit__flow-rev">{t('home.revenue')}</span>
      </div>

      <div className="h5b-edit__tag">{t('home.previewDemoData')}</div>
    </div>
  );
}

export default function HomePreview5B() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const isUk = i18n.language === 'uk';
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.title = 'Lehko — Concept B · Editorial Precision';
  }, []);

  return (
    <div className="h5b">
      {/* Nav */}
      <header className="h5b-nav">
        <div className="h5b-nav__inner">
          <Link to="/" className="h5b-nav__brand" aria-label="Lehko">
            <span className="h5b-nav__mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 16 L9 11 L13 14 L20 6" />
                <circle cx="20" cy="6" r="1.6" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <span className="h5b-nav__name">Lehko</span>
          </Link>
          <nav className="h5b-nav__links">
            <a href="#features" className="h5b-nav__link">{t('home.navFeatures')}</a>
            <a href="#pricing" className="h5b-nav__link">{t('home.navPricing')}</a>
            <Link to="/blog" className="h5b-nav__link">{t('common.blog')}</Link>
            <Link to="/guide" className="h5b-nav__link">{t('home.navGuide')}</Link>
          </nav>
          <div className="h5b-nav__actions">
            <button type="button" onClick={() => changeUserLanguage(isUk ? 'en' : 'uk')} className="h5b-lang">{isUk ? 'EN' : 'УКР'}</button>
            <button type="button" onClick={toggleTheme} className="h5b-icon" aria-label={theme === 'dark' ? t('common.lightTheme') : t('common.darkTheme')}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
            <Link to="/login" className="h5b-btn h5b-btn--ghost h5b-btn--sm h5b-nav__signin">{t('home.signIn')}</Link>
            <Link to="/login?register=true" className="h5b-btn h5b-btn--primary h5b-btn--sm h5b-nav__cta">{t('home.startFree')}</Link>
            <button type="button" className="h5b-icon h5b-nav__menu" onClick={() => setMenuOpen(v => !v)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="h5b-hero">
        <div className="h5b-hero__wrap">
          <div className="h5b-hero__grid">
            {/* Left: typography */}
            <div className="h5b-hero__text">
              <span className="h5b-hero__eyebrow h5b-rise">LEHKO · TRACKING & ATTRIBUTION</span>
              <h1 className="h5b-hero__title h5b-rise h5b-rise--2">
                {t('home.heroLine1Before')}<span className="h5b-muted">{t('home.heroLine1Accent')}</span>{t('home.heroLine1After')}
                <br />
                {t('home.heroLine2Before')}<em>{t('home.heroLine2Accent')}</em>{t('home.heroLine2After')}
              </h1>
              <p className="h5b-hero__sub h5b-rise h5b-rise--3">{t('home.previewSubline')}</p>
              <div className="h5b-hero__actions h5b-rise h5b-rise--3">
                <Link to="/login?register=true" className="h5b-btn h5b-btn--primary h5b-btn--lg">{t('home.previewCtaPrimary')}<ArrowRight size={18} /></Link>
                <Link to="/guide" className="h5b-btn h5b-btn--ghost h5b-btn--lg">{t('home.previewCtaSecondary')}</Link>
              </div>
            </div>

            {/* Right: editorial product scene */}
            <div className="h5b-hero__visual h5b-rise h5b-rise--2">
              <EditorialScene />
            </div>
          </div>
        </div>
      </section>

      <div className="h5b-label">
        <Link to="/home-preview/5">← All concepts</Link>
        <span>Concept B · Editorial Precision</span>
      </div>
    </div>
  );
}