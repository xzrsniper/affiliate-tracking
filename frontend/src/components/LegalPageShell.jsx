import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { changeUserLanguage } from '../i18n.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { Moon, Sun } from 'lucide-react';
import { PublicLogo } from './PublicLayout.jsx';
import '../styles/public-theme.css';

export default function LegalPageShell({ title, updatedAt, breadcrumbs, children }) {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const isUk = i18n.language === 'uk';

  return (
    <div className="p6">
      <div className="p6-page">
        <nav className="p6-nav">
          <div className="p6-nav__inner">
            <nav className="p6-nav__links p6-nav__links--left">
              <Link to="/" className="p6-nav__link">{t('common.home')}</Link>
              <Link to="/guide" className="p6-nav__link">{t('home.navGuide')}</Link>
              <Link to="/blog" className="p6-nav__link">{t('common.blog')}</Link>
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
              </Link>
            </div>
          </div>
        </nav>

        <header className="p6-page__head">
          {Array.isArray(breadcrumbs) && breadcrumbs.length > 0 && (
            <nav className="p6-breadcrumbs" aria-label="Breadcrumb">
              {breadcrumbs.map((crumb, index) => (
                <span key={`${crumb.to || 'current'}-${index}`} className="p6-breadcrumbs__item">
                  {index > 0 && <span className="p6-breadcrumbs__sep" aria-hidden="true">/</span>}
                  {crumb.to ? (
                    <Link to={crumb.to} className="p6-breadcrumbs__link">{crumb.name}</Link>
                  ) : (
                    <span className="p6-breadcrumbs__current" aria-current="page">{crumb.name}</span>
                  )}
                </span>
              ))}
            </nav>
          )}
          <h1 className="p6-page__title">{title}</h1>
          <p className="p6-page__sub">{updatedAt}</p>
        </header>

        <article className="p6-content">
          {children}
        </article>

        <footer className="p6-footer">
          <div className="p6-footer__inner">
            <div className="p6-footer__brand">
              <PublicLogo className="p6-footer__logo" />
            </div>
            <nav className="p6-footer__links">
              <Link to="/terms">{t('common.terms')}</Link>
              <Link to="/privacy">{t('common.privacy')}</Link>
              <Link to="/refund">{t('common.refund')}</Link>
            </nav>
            <div className="p6-footer__meta">
              <span>© {new Date().getFullYear()} Lehko</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
