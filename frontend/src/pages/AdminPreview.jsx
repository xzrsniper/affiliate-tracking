import { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Users,
  FileText,
  Handshake,
  Search,
  RefreshCw,
  Inbox,
  UserCheck,
  Ban,
  Link as LinkIcon,
  Eye,
  Share2,
  Edit,
  Trash2,
  X
} from 'lucide-react';
import AppShell from '../components/app-preview/AppShell.jsx';
import api from '../config/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const DEMO_USERS = [
  { id: 'u1', name: 'Павло Годунко', email: 'owner@lehko.space', role: 'super_admin', is_banned: false, email_verified: true, link_count: 12, link_limit: 999, affiliate_commission_percent: null, affiliate_balance: 0, created_at: '2025-11-02T10:00:00Z' },
  { id: 'u2', name: 'Магазин Shop.ua', email: 'marketing@shop.ua', role: 'user', is_banned: false, email_verified: true, link_count: 5, link_limit: 10, affiliate_commission_percent: null, affiliate_balance: 0, created_at: '2026-01-14T09:20:00Z' },
  { id: 'u3', name: 'Аліна Блогер', email: 'blogger.alina@gmail.com', role: 'affiliate', is_banned: false, email_verified: true, link_count: 3, link_limit: 5, affiliate_commission_percent: 12, affiliate_balance: 4820, created_at: '2026-02-03T14:45:00Z' },
  { id: 'u4', name: 'Test User', email: 'test@example.com', role: 'user', is_banned: true, email_verified: false, link_count: 0, link_limit: 3, affiliate_commission_percent: null, affiliate_balance: 0, created_at: '2026-03-21T18:10:00Z' },
  { id: 'u5', name: 'Agency Ads', email: 'agency@ads.com', role: 'user', is_banned: false, email_verified: true, link_count: 8, link_limit: 25, affiliate_commission_percent: null, affiliate_balance: 0, created_at: '2026-04-08T11:30:00Z' }
];

export default function AdminPreview() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const isUk = (i18n.language || '').startsWith('uk');
  const isSuperAdmin = user?.role === 'super_admin' || !user;

  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState({ total: 0, active: 0, banned: 0, total_links: 0 });
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewUser, setViewUser] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', email: '' });
  const [deleteUser, setDeleteUser] = useState(null);
  const [toast, setToast] = useState('');

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/admin/users', { params: { search, limit: 'all' } });
      const list = res.data.users || [];
      setUsers(list);
      if (res.data.summary) {
        setSummary({
          total: Number(res.data.summary.total || 0),
          active: Number(res.data.summary.active || 0),
          banned: Number(res.data.summary.banned || 0),
          total_links: Number(res.data.summary.total_links || 0)
        });
      } else {
        setSummary({
          total: list.length,
          active: list.filter((u) => !u.is_banned && u.email_verified).length,
          banned: list.filter((u) => u.is_banned).length,
          total_links: list.reduce((s, u) => s + (u.link_count || 0), 0)
        });
      }
      setDemoMode(false);
    } catch {
      setUsers(DEMO_USERS);
      setSummary({ total: 5, active: 4, banned: 1, total_links: 28 });
      setDemoMode(true);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    if (!user) {
      setUsers(DEMO_USERS);
      setSummary({ total: 5, active: 4, banned: 1, total_links: 28 });
      setDemoMode(true);
      setLoading(false);
      return;
    }
    fetchUsers();
  }, [user, fetchUsers]);

  const roleLabel = (role) => {
    if (role === 'super_admin') return t('layout.superAdmin');
    if (role === 'admin') return t('layout.administrator');
    if (role === 'affiliate') return t('layout.affiliate');
    return t('layout.user');
  };

  const roleBadge = (role) => {
    if (role === 'super_admin') return 'app-badge--accent';
    if (role === 'admin') return 'app-badge--accent';
    if (role === 'affiliate') return 'app-badge--good';
    return '';
  };

  const statusOf = (u) => (u.is_banned ? 'banned' : u.email_verified ? 'active' : 'unverified');

  const initials = (u) => (u.name || u.email || '?').trim().slice(0, 1).toUpperCase();

  const filtered = useMemo(() => users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (statusFilter !== 'all' && statusOf(u) !== statusFilter) return false;
    return true;
  }), [users, roleFilter, statusFilter]);

  const tabs = [
    ...(isSuperAdmin ? [
      { key: 'users', icon: Users, label: t('admin.users') },
      { key: 'blog', icon: FileText, label: t('adminBlog.tab') },
      { key: 'content', icon: FileText, label: t('admin.siteContentTab') }
    ] : []),
    { key: 'affiliates', icon: Handshake, label: t('layout.affiliates') }
  ];

  const kpis = [
    { icon: Users, label: t('admin.totalUsers'), value: summary.total },
    { icon: UserCheck, label: t('admin.active'), value: summary.active },
    { icon: LinkIcon, label: t('admin.totalLinks'), value: summary.total_links },
    { icon: Ban, label: t('admin.banned'), value: summary.banned }
  ];

  const handleBan = async (u) => {
    try { await api.post(`/api/admin/users/${u.id}/ban`, { banned: !u.is_banned }); } catch { /* demo */ }
    setUsers((prev) => prev.map((x) => x.id === u.id ? { ...x, is_banned: !x.is_banned } : x));
    flash(u.is_banned ? (isUk ? 'Розблоковано' : 'Unbanned') : (isUk ? 'Заблоковано' : 'Banned'));
  };

  const handleDelete = async () => {
    const u = deleteUser;
    try { await api.delete(`/api/admin/users/${u.id}`); } catch { /* demo */ }
    setUsers((prev) => prev.filter((x) => x.id !== u.id));
    setDeleteUser(null);
    flash(isUk ? 'Користувача видалено' : 'User deleted');
  };

  const handleEditSave = (e) => {
    e.preventDefault();
    setUsers((prev) => prev.map((x) => x.id === editUser.id ? { ...x, ...editForm } : x));
    setEditUser(null);
    flash(isUk ? 'Збережено' : 'Saved');
  };

  return (
    <AppShell
      title={t('admin.title')}
      subtitle={t('admin.subtitle')}
      actions={
        <button type="button" className="app-btn app-btn--ghost" onClick={fetchUsers} disabled={loading}>
          <RefreshCw className={loading ? 'animate-spin' : ''} />
          <span>{t('common.refresh')}</span>
        </button>
      }
    >
      {demoMode && (
        <div className="app-card" style={{ marginBottom: 20, borderColor: 'var(--app-warn)', background: 'var(--app-warn-soft)' }}>
          <div className="app-card__body" style={{ color: 'var(--app-warn)', fontWeight: 700, fontSize: '0.85rem' }}>
            {isUk ? 'Демо-дані: локальна БД недоступна. Дизайн показано на прикладі.' : 'Demo data: local DB unavailable. Design shown with sample data.'}
          </div>
        </div>
      )}

      <div className="app-kpi-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="app-kpi">
              <div className="app-kpi__icon"><Icon /></div>
              <div>
                <div className="app-kpi__label">{k.label}</div>
                <div className="app-kpi__value">{k.value.toLocaleString(isUk ? 'uk-UA' : 'en-US')}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="app-tabs">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button key={tab.key} type="button" className={`app-tab ${activeTab === tab.key ? 'is-active' : ''}`} onClick={() => setActiveTab(tab.key)}>
              <Icon size={15} style={{ marginRight: 6, verticalAlign: '-2px' }} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'users' && (
        <div className="app-card">
          <div className="app-card__head" style={{ flexWrap: 'wrap', gap: 12 }}>
            <h2 className="app-card__title">{t('admin.users')}</h2>
            <div className="app-row" style={{ flexWrap: 'wrap' }}>
              <div style={{ position: 'relative' }}>
                <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--app-ink-3)' }} />
                <input className="app-input" style={{ paddingLeft: 34, minWidth: 200 }} placeholder={t('admin.searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <select className="app-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                <option value="all">{t('admin.allRoles')}</option>
                <option value="super_admin">{t('layout.superAdmin')}</option>
                <option value="admin">{t('layout.administrator')}</option>
                <option value="user">{t('layout.user')}</option>
                <option value="affiliate">{t('layout.affiliate')}</option>
              </select>
              <select className="app-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">{t('admin.allStatuses')}</option>
                <option value="active">{t('admin.active')}</option>
                <option value="unverified">{t('admin.unverified')}</option>
                <option value="banned">{t('admin.banned')}</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="app-empty"><p>{t('admin.loadingUsers')}</p></div>
          ) : filtered.length === 0 ? (
            <div className="app-empty">
              <div className="app-empty__icon"><Inbox /></div>
              <h3 className="app-empty__title">{isUk ? 'Користувачів не знайдено' : 'No users found'}</h3>
            </div>
          ) : (
            <>
              <div className="app-table-wrap">
                <table className="app-table">
                  <thead>
                    <tr>
                      <th>{t('admin.user')}</th>
                      <th>{t('admin.role')}</th>
                      <th>{t('admin.status')}</th>
                      <th>{t('admin.links')}</th>
                      <th>{t('admin.limit')}</th>
                      <th>{isUk ? 'Афілейт %' : 'Affiliate %'}</th>
                      <th>{isUk ? 'Баланс' : 'Balance'}</th>
                      <th>{t('admin.joined')}</th>
                      <th>{t('admin.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((u) => {
                      const st = statusOf(u);
                      return (
                        <tr key={u.id}>
                          <td>
                            <div className="app-row" style={{ gap: 10 }}>
                              <div className="app-user__avatar" style={{ width: 32, height: 32, fontSize: '0.78rem' }}>{initials(u)}</div>
                              <div style={{ minWidth: 0 }}>
                                <div className="app-table__name">{u.name || u.email}</div>
                                <div className="app-table__mono">{u.email}</div>
                              </div>
                            </div>
                          </td>
                          <td><span className={`app-badge ${roleBadge(u.role)}`}>{roleLabel(u.role)}</span></td>
                          <td>
                            {st === 'banned' && <span className="app-badge app-badge--bad">{t('admin.banned')}</span>}
                            {st === 'unverified' && <span className="app-badge app-badge--warn">{t('admin.unverified')}</span>}
                            {st === 'active' && <span className="app-badge app-badge--good">{t('admin.active')}</span>}
                          </td>
                          <td className="app-num">{(u.link_count || 0).toLocaleString()}</td>
                          <td className="app-num">{u.link_limit ?? '—'}</td>
                          <td className="app-num">{u.role === 'affiliate' ? `${u.affiliate_commission_percent ?? 0}%` : '—'}</td>
                          <td className="app-num">{u.role === 'affiliate' ? `${(u.affiliate_balance || 0).toLocaleString()} ₴` : '—'}</td>
                          <td className="app-muted">{u.created_at ? new Date(u.created_at).toLocaleDateString(isUk ? 'uk-UA' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}</td>
                          <td>
                            <div className="app-row" style={{ flexWrap: 'wrap', gap: 6 }}>
                              <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => setViewUser(u)} title={t('admin.viewStats')}><Eye /> {t('admin.view')}</button>
                              <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => flash(isUk ? 'Звіт створено (демо)' : 'Report created (demo)')} title={t('admin.userReport')}><Share2 /> {t('admin.userReport')}</button>
                              <button type="button" className="app-btn app-btn--ghost app-btn--sm" disabled={u.role === 'super_admin'} onClick={() => { setEditUser(u); setEditForm({ name: u.name || '', email: u.email || '' }); }}><Edit /> {t('common.edit')}</button>
                              <button type="button" className="app-btn app-btn--ghost app-btn--sm" disabled={u.role === 'super_admin'} style={{ color: u.is_banned ? 'var(--app-good)' : 'var(--app-bad)', borderColor: u.is_banned ? 'var(--app-good)' : 'var(--app-bad)' }} onClick={() => handleBan(u)}>
                                {u.is_banned ? t('admin.unban') : t('admin.ban')}
                              </button>
                              <button type="button" className="app-btn app-btn--ghost app-btn--sm" disabled={u.role === 'super_admin'} style={{ color: 'var(--app-bad)', borderColor: 'var(--app-bad)' }} onClick={() => setDeleteUser(u)}><Trash2 /> {t('common.delete')}</button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="app-card__body" style={{ borderTop: '1px solid var(--app-line)' }}>
                <span className="app-muted">{t('admin.showingUsers', { shown: filtered.length, total: summary.total || users.length })}</span>
              </div>
            </>
          )}
        </div>
      )}

      {activeTab !== 'users' && (
        <div className="app-card">
          <div className="app-empty">
            <div className="app-empty__icon"><FileText /></div>
            <h3 className="app-empty__title">{isUk ? 'Розділ у наступній ітерації' : 'Section in next iteration'}</h3>
            <p>{isUk ? 'Цей розділ буде заредизайнено після затвердження напрямку.' : 'This section will be redesigned after the direction is approved.'}</p>
          </div>
        </div>
      )}

      {toast && (
        <div style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 80, background: 'var(--app-ink)', color: '#fff', padding: '10px 18px', borderRadius: 12, fontSize: '0.85rem', fontWeight: 600 }}>
          {toast}
        </div>
      )}

      {/* View user modal */}
      {viewUser && (
        <div className="app-modal" onClick={() => setViewUser(null)}>
          <div className="app-modal__panel" onClick={(e) => e.stopPropagation()}>
            <div className="app-modal__head">
              <h2 className="app-modal__title">{viewUser.name || viewUser.email}</h2>
              <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => setViewUser(null)}><X /></button>
            </div>
            <div className="app-modal__body">
              <div className="app-kpi-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginBottom: 0 }}>
                <div className="app-kpi"><div className="app-kpi__label">{t('admin.links')}</div><div className="app-kpi__value">{viewUser.link_count || 0}</div></div>
                <div className="app-kpi"><div className="app-kpi__label">{t('admin.limit')}</div><div className="app-kpi__value">{viewUser.link_limit ?? '—'}</div></div>
              </div>
              <p className="app-muted" style={{ marginTop: 14 }}>{isUk ? 'Детальна статистика завантажиться з реальними даними.' : 'Detailed stats load with real data.'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Edit user modal */}
      {editUser && (
        <div className="app-modal" onClick={() => setEditUser(null)}>
          <div className="app-modal__panel" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="app-modal__head">
              <h2 className="app-modal__title">{t('common.edit')}</h2>
              <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => setEditUser(null)}><X /></button>
            </div>
            <form className="app-modal__body" onSubmit={handleEditSave}>
              <div className="app-field">
                <label className="app-label">{isUk ? "Ім'я" : 'Name'}</label>
                <input className="app-input" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
              </div>
              <div className="app-field">
                <label className="app-label">Email</label>
                <input className="app-input" type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
              </div>
              <div className="app-row" style={{ justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="app-btn app-btn--ghost" onClick={() => setEditUser(null)}>{t('common.cancel')}</button>
                <button type="submit" className="app-btn app-btn--primary">{t('common.save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete user confirmation */}
      {deleteUser && (
        <div className="app-modal" onClick={() => setDeleteUser(null)}>
          <div className="app-modal__panel" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div className="app-modal__head">
              <h2 className="app-modal__title">{t('admin.deleteUser')}</h2>
              <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => setDeleteUser(null)}><X /></button>
            </div>
            <div className="app-modal__body">
              <p className="app-muted">{isUk ? `Видалити користувача ${deleteUser.email}? Дію не можна скасувати.` : `Delete user ${deleteUser.email}? This cannot be undone.`}</p>
              <div className="app-row" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
                <button type="button" className="app-btn app-btn--ghost" onClick={() => setDeleteUser(null)}>{t('common.cancel')}</button>
                <button type="button" className="app-btn app-btn--primary" style={{ background: 'var(--app-bad)' }} onClick={handleDelete}>{t('common.delete')}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
