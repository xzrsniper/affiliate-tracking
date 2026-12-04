import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { changeUserLanguage } from '../../i18n.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import {
  LayoutDashboard,
  Users,
  LogOut,
  Settings,
  Code,
  Tags,
  Scissors,
  Sun,
  Moon,
  Globe,
  FileText,
  MessageCircle,
  BookOpen,
  Menu,
  X,
  Eye
} from 'lucide-react';
import Logo from '../Logo.jsx';
import '../../styles/app-theme.css';

/**
 * Preview-only shell for internal pages (dashboard / admin).
 * Mirrors Layout.jsx navigation but with the Phase 8.0 design.
 */
export default function AppShell({ title, subtitle, actions, children }) {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const isUk = (i18n.language || '').startsWith('uk');
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const canAccessAdmin = user?.role === 'super_admin' || user?.role === 'admin';

  const navItems = [
    { path: '/app-preview/dashboard', icon: LayoutDashboard, label: t('layout.dashboard') },
    ...(canAccessAdmin ? [{ path: '/app-preview/admin', icon: Users, label: t('layout.admin') }] : []),
    { path: '/setup', icon: Code, label: t('layout.setup') },
    { path: '/utm-builder', icon: Tags, label: t('layout.utmBuilder') },
    { path: '/link-shortener', icon: Scissors, label: t('layout.linkShortener') },
    { path: '/settings', icon: Settings, label: t('layout.settings') }
  ];

  const resourceItems = [
    { path: '/blog', icon: BookOpen, label: t('common.blog') },
    { path: '/guide', icon: FileText, label: t('common.documentation') }
  ];

  const roleLabel = user?.role === 'super_admin'
    ? t('layout.superAdmin')
    : user?.role === 'admin'
      ? t('layout.administrator')
      : user?.role === 'affiliate'
        ? t('layout.affiliate')
        : t('layout.user');

  const initials = (user?.email || '?').slice(0, 1).toUpperCase();

  return (
    <div className="app">
      <div className="app-shell">
        <aside className={`app-sidebar ${mobileOpen ? 'is-open' : ''}`}>
          <div className="app-sidebar__brand">
            <Logo size="lg" variant="auto" linkTo="/" />
          </div>

          <div className="app-sidebar__scroll">
            <p className="app-sidebar__label">{t('layout.menu')}</p>
            <nav className="app-nav">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`app-nav__item ${active ? 'is-active' : ''}`}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Icon />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <p className="app-sidebar__label" style={{ marginTop: 18 }}>{t('layout.resources')}</p>
            <nav className="app-nav">
              {resourceItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.path} to={item.path} className="app-nav__item" onClick={() => setMobileOpen(false)}>
                    <Icon />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <a href="https://t.me/hodunkooo" target="_blank" rel="noopener noreferrer" className="app-nav__item">
                <MessageCircle />
                <span>{t('home.navSupport')}</span>
              </a>
              <button type="button" onClick={() => changeUserLanguage(isUk ? 'en' : 'uk')} className="app-nav__item" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer' }}>
                <Globe />
                <span>{isUk ? 'EN' : 'UKR'}</span>
              </button>
              <button type="button" onClick={toggleTheme} className="app-nav__item" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer' }}>
                {theme === 'dark' ? <Sun /> : <Moon />}
                <span>{theme === 'dark' ? t('common.lightTheme') : t('common.darkTheme')}</span>
              </button>
            </nav>
          </div>

          <div className="app-sidebar__foot">
            <div className="app-user">
              <div className="app-user__avatar">{initials}</div>
              <div style={{ minWidth: 0 }}>
                <div className="app-user__email">{user?.email || '—'}</div>
                <div className="app-user__role">{roleLabel}</div>
              </div>
            </div>
            <button type="button" onClick={handleLogout} className="app-nav__item" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--app-bad)' }}>
              <LogOut />
              <span>{t('common.logout')}</span>
            </button>
          </div>
        </aside>

        <div className="app-main">
          <div className="app-preview-banner">
            <Eye size={15} />
            <span>{isUk ? 'Прев’ю нового дизайну (не застосовано)' : 'New design preview (not applied)'}</span>
            <Link to={location.pathname.replace('/app-preview', '') || '/dashboard'}>
              {isUk ? 'Відкрити поточну версію →' : 'Open current version →'}
            </Link>
          </div>

          <header className="app-topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
              <button
                type="button"
                className="app-btn app-btn--ghost app-btn--sm app-mobile-toggle"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Menu"
              >
                {mobileOpen ? <X /> : <Menu />}
              </button>
              <div style={{ minWidth: 0 }}>
                <h1 className="app-topbar__title">{title}</h1>
                {subtitle && <p className="app-topbar__sub">{subtitle}</p>}
              </div>
            </div>
            {actions && <div className="app-topbar__actions">{actions}</div>}
          </header>

          <div className="app-content">{children}</div>
        </div>
      </div>
    </div>
  );
}
