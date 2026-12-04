import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { changeUserLanguage } from '../i18n.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { isImpersonating, getAdminUser, restoreAdminSession } from '../utils/auth.js';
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
  MessagesSquare,
  BookOpen,
  ShieldAlert,
  Menu,
  X
} from 'lucide-react';
import Logo from './Logo.jsx';
import '../styles/app-theme.css';

export default function Layout({ children }) {
  const { t, i18n } = useTranslation();
  const { user, logout, login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const isUk = (i18n.language || '').startsWith('uk');
  const impersonating = isImpersonating();
  const adminUser = impersonating ? getAdminUser() : null;
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleExitImpersonation = () => {
    const adminData = restoreAdminSession();
    if (adminData) {
      const token = localStorage.getItem('token');
      login(token, adminData);
    }
    navigate('/admin');
  };

  const canAccessAdmin = user?.role === 'super_admin' || user?.role === 'admin';

  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: t('layout.dashboard') },
    ...(canAccessAdmin ? [{ path: '/admin', icon: Users, label: t('layout.admin') }] : []),
    { path: '/setup', icon: Code, label: t('layout.setup') },
    { path: '/utm-builder', icon: Tags, label: t('layout.utmBuilder') },
    { path: '/link-shortener', icon: Scissors, label: t('layout.linkShortener') },
    { path: '/chats', icon: MessagesSquare, label: t('layout.chats') },
    { path: '/settings', icon: Settings, label: t('layout.settings') }
  ];

  const resourceItems = [
    { path: '/blog', icon: BookOpen, label: t('common.blog'), matchPrefix: true },
    { path: '/guide', icon: FileText, label: t('common.documentation'), matchPrefix: false }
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
                const active = item.matchPrefix
                  ? location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)
                  : location.pathname === item.path;
                return (
                  <Link key={item.path} to={item.path} className={`app-nav__item ${active ? 'is-active' : ''}`} onClick={() => setMobileOpen(false)}>
                    <Icon />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <a href="https://t.me/hodunkooo" target="_blank" rel="noopener noreferrer" className="app-nav__item">
                <MessageCircle />
                <span>{t('home.navSupport')}</span>
              </a>
              <button type="button" onClick={() => changeUserLanguage(isUk ? 'en' : 'uk')} className="app-nav__item" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer' }} title={isUk ? 'English' : 'Ukrainian'}>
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
            {typeof __BUILD_ID__ !== 'undefined' && (
              <p style={{ margin: '10px 10px 0', fontSize: '0.66rem', color: 'var(--app-ink-3)' }}>Build: {__BUILD_ID__}</p>
            )}
          </div>
        </aside>

        <div className="app-main">
          {impersonating && (
            <div style={{ position: 'sticky', top: 0, zIndex: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, background: '#f59e0b', color: '#fff', padding: '10px 18px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', fontWeight: 600, minWidth: 0 }}>
                <ShieldAlert size={16} style={{ flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {t('layout.viewingAccount', { email: user?.email })}
                </span>
                {adminUser && <span style={{ opacity: 0.7, fontSize: '0.75rem' }}>({adminUser.email})</span>}
              </div>
              <button type="button" onClick={handleExitImpersonation} style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6, borderRadius: 10, background: 'rgba(255,255,255,0.2)', padding: '6px 12px', fontSize: '0.82rem', fontWeight: 700, border: 'none', color: '#fff', cursor: 'pointer' }}>
                <LogOut size={14} />
                {t('layout.exitViewMode')}
              </button>
            </div>
          )}

          <div className="app-mobile-bar">
            <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => setMobileOpen((v) => !v)} aria-label="Menu">
              {mobileOpen ? <X /> : <Menu />}
            </button>
            <Logo size="md" variant="auto" linkTo="/" />
          </div>

          <div className="app-content">{children}</div>
        </div>
      </div>
    </div>
  );
}
