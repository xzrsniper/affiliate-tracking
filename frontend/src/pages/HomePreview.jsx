import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { changeUserLanguage } from '../i18n.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { ConceptA, ConceptB, ConceptC, ConceptD } from '../components/home-preview/Concepts.jsx';
import '../styles/home.css';
import '../styles/home-preview.css';

const CONCEPTS = [
  { id: 'a', label: 'A · PRODUCT HERO' },
  { id: 'b', label: 'B · PRODUCT STAGE' },
  { id: 'c', label: 'C · SPLIT SIGNAL' },
  { id: 'd', label: 'D · ATTRIBUTION IN MOTION' }
];

/**
 * Isolated Hero preview harness (Phase 3.1).
 * Route: /home-preview/:variant (a | b | c). Does NOT touch the production
 * homepage — it only reuses the scoped `.lehko-home` tokens and nav styles.
 */
export default function HomePreview() {
  const { variant } = useParams();
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const isUk = i18n.language === 'uk';
  const [menuOpen, setMenuOpen] = useState(false);
  const active = ['a', 'b', 'c', 'd'].includes(variant) ? variant : 'a';

  useEffect(() => {
    document.title = `Lehko — Hero preview ${active.toUpperCase()}`;
  }, [active]);

  return (
    <div className="lehko-home">
      {/* ── Concept switcher ─────────────────────────────────────────────── */}
      <div className="lhp-bar">
        <div className="lh-wrap">
          <div className="lhp-bar__inner">
            <span className="lhp-bar__label">Hero preview · Phase 3.1</span>
            <nav className="lhp-bar__tabs" aria-label="Hero concepts">
              {CONCEPTS.map((c) => (
                <Link
                  key={c.id}
                  to={`/home-preview/${c.id}`}
                  className={`lhp-bar__tab${active === c.id ? ' is-active' : ''}`}
                >
                  {c.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* ── Navigation (same visual language as the homepage) ────────────── */}
      <header className="lh-nav">
        <div className="lh-wrap">
          <div className="lh-nav__inner">
            <Link to="/" aria-label="Lehko">
              <span className="lh-brand">
                <span className="lh-brand__mark" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 16 L9 11 L13 14 L20 6" />
                    <circle cx="20" cy="6" r="1.6" fill="currentColor" stroke="none" />
                  </svg>
                </span>
                <span className="lh-brand__text">Lehko</span>
              </span>
            </Link>

            <nav className="lh-nav__links" aria-label={t('home.navFeatures')}>
              <a href="/#features" className="lh-nav__link">{t('home.navFeatures')}</a>
              <a href="/#pricing" className="lh-nav__link">{t('home.navPricing')}</a>
              <Link to="/blog" className="lh-nav__link">{t('common.blog')}</Link>
              <Link to="/guide" className="lh-nav__link">{t('home.navGuide')}</Link>
            </nav>

            <div className="lh-nav__actions">
              <button
                type="button"
                onClick={() => changeUserLanguage(isUk ? 'en' : 'uk')}
                className="lh-lang-btn"
                aria-label={isUk ? 'English' : 'Українська'}
              >
                {isUk ? 'EN' : 'УКР'}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="lh-icon-btn"
                aria-label={theme === 'dark' ? t('common.lightTheme') : t('common.darkTheme')}
              >
                {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
              </button>
              <Link to="/login" className="lh-btn lh-btn--ghost lh-btn--sm lh-nav__signin">
                {t('home.signIn')}
              </Link>
              <Link to="/login?register=true" className="lh-btn lh-btn--primary lh-btn--sm lh-nav__cta">
                {t('home.startFree')}
              </Link>
              <button
                type="button"
                className="lh-icon-btn lh-nav__menu-btn"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-controls="lh-mobile-menu"
                aria-label={menuOpen ? t('common.close') : t('home.navFeatures')}
              >
                {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>

        {menuOpen && (
          <div className="lh-mobile" id="lh-mobile-menu">
            <div className="lh-wrap">
              <a href="/#features" className="lh-mobile__link" onClick={() => setMenuOpen(false)}>{t('home.navFeatures')}</a>
              <a href="/#pricing" className="lh-mobile__link" onClick={() => setMenuOpen(false)}>{t('home.navPricing')}</a>
              <Link to="/blog" className="lh-mobile__link" onClick={() => setMenuOpen(false)}>{t('common.blog')}</Link>
              <Link to="/guide" className="lh-mobile__link" onClick={() => setMenuOpen(false)}>{t('home.navGuide')}</Link>
              <div className="lh-mobile__actions">
                <Link to="/login" className="lh-btn lh-btn--ghost lh-btn--block" onClick={() => setMenuOpen(false)}>{t('home.signIn')}</Link>
                <Link to="/login?register=true" className="lh-btn lh-btn--primary lh-btn--block" onClick={() => setMenuOpen(false)}>{t('home.startFree')}</Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main>
        {active === 'a' && <ConceptA />}
        {active === 'b' && <ConceptB />}
        {active === 'c' && <ConceptC />}
        {active === 'd' && <ConceptD />}
      </main>
    </div>
  );
}
