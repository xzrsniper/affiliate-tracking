import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Sun, Moon, Menu, X, ArrowUpRight } from 'lucide-react';
import { changeUserLanguage } from '../i18n.js';
import { useTheme } from '../context/ThemeContext.jsx';
import '../styles/public-theme.css';

/* ── Logo (light / dark versions) ───────────────────────────────────────── */
export function PublicLogo({ className = '' }) {
  return (
    <>
      <img src="/logo-light.png" alt="Lehko" className={`${className} p6-logo--light`} />
      <img src="/logo-on-dark.png" alt="Lehko" className={`${className} p6-logo--dark`} />
    </>
  );
}

/**
 * PublicLayout — shared nav + footer for all public pages.
 * Wraps children in the `.p6` theme container.
 *
 * Props:
 *  - children: page content
 *  - navLinks: optional array of { href, label } (defaults to home sections)
 *  - hideFooter: optional boolean
 */
export default function PublicLayout({ children, navLinks, hideFooter = false }) {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const isUk = i18n.language === 'uk';
  const [menuOpen, setMenuOpen] = useState(false);

  const links = navLinks || [
    { href: '/#proof', label: t('home.navFeatures') },
    { href: '/#how', label: t('home.howTitle') },
    { href: '/#pricing', label: t('home.navPricing') }
  ];

  return (
    <div className="p6">
      <header className="p6-nav">
        <div className="p6-nav__inner">
          <nav className="p6-nav__links p6-nav__links--left">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="p6-nav__link">{l.label}</a>
            ))}
          </nav>

          <Link to="/" className="p6-nav__brand" aria-label="Lehko">
            <PublicLogo className="p6-nav__logo" />
          </Link>

          <div className="p6-nav__actions">
            <button
              type="button"
              onClick={() => changeUserLanguage(isUk ? 'en' : 'uk')}
              className="p6-lang"
            >
              {isUk ? 'EN' : 'УКР'}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="p6-icon"
              aria-label={theme === 'dark' ? t('common.lightTheme') : t('common.darkTheme')}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <Link to="/login" className="p6-nav__signin">{t('home.signIn')}</Link>
            <Link to="/login?register=true" className="p6-btn p6-btn--primary p6-btn--sm p6-nav__cta">
              {t('home.startFree')}
              <span className="p6-btn__dot"><ArrowUpRight size={14} /></span>
            </Link>
            <button
              type="button"
              className="p6-icon p6-nav__menu"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Menu"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="p6-mobile">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="p6-mobile__link" onClick={() => setMenuOpen(false)}>{l.label}</a>
            ))}
            <Link to="/blog" className="p6-mobile__link" onClick={() => setMenuOpen(false)}>{t('common.blog')}</Link>
            <Link to="/guide" className="p6-mobile__link" onClick={() => setMenuOpen(false)}>{t('home.navGuide')}</Link>
            <div className="p6-mobile__actions">
              <Link to="/login" className="p6-btn p6-btn--ghost p6-btn--block" onClick={() => setMenuOpen(false)}>{t('home.signIn')}</Link>
              <Link to="/login?register=true" className="p6-btn p6-btn--primary p6-btn--block" onClick={() => setMenuOpen(false)}>{t('home.startFree')}</Link>
            </div>
          </div>
        )}
      </header>

      <main>{children}</main>

      {!hideFooter && (
        <footer className="p6-footer">
          <div className="p6-footer__inner">
            <div className="p6-footer__brand">
              <PublicLogo className="p6-footer__logo" />
            </div>
            <nav className="p6-footer__links">
              <Link to="/blog">{t('common.blog')}</Link>
              <Link to="/guide">{t('home.navGuide')}</Link>
              <Link to="/terms">{t('common.terms')}</Link>
              <Link to="/privacy">{t('common.privacy')}</Link>
            </nav>
            <div className="p6-footer__meta">
              <span>© {new Date().getFullYear()} Lehko</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
