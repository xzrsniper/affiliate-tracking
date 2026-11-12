import { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MousePointerClick,
  Users,
  TrendingUp,
  DollarSign,
  Plus,
  RefreshCw,
  ShoppingCart,
  Target,
  X,
  ExternalLink,
  Copy,
  Check,
  Inbox,
  Search,
  Trash2,
  Edit,
  Share2,
  FileSpreadsheet,
  Shuffle,
  Mail,
  Link as LinkIcon
} from 'lucide-react';
import AppShell from '../components/app-preview/AppShell.jsx';
import ClicksChartLight from '../components/app-preview/ClicksChartLight.jsx';
import api from '../config/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const SOURCE_KEYS = [
  ['social_media', 'dashboard.sourceSocial'],
  ['email_marketing', 'dashboard.sourceEmail'],
  ['bloggers_influencers', 'dashboard.sourceBloggers'],
  ['search_ads', 'dashboard.sourceSearchAds'],
  ['seo_traffic', 'dashboard.sourceSeo'],
  ['messengers', 'dashboard.sourceMessengers'],
  ['own_website', 'dashboard.sourceOwnSite'],
  ['other', 'dashboard.sourceOther']
];

const EMPTY_NEW_LINK = { name: '', source_type: '', original_url: '', link_format: 'lehko' };

// Demo data — shown ONLY when the API is unreachable (e.g. local DB is down).
const DEMO_LINKS = [
  { id: 'd1', name: 'Instagram Stories — блогер Аліна', source_type: 'bloggers_influencers', unique_code: 'a1B2c3', tracking_url: 'https://lehko.space/r/a1B2c3', split_enabled: false, stats: { total_clicks: 3420, unique_clicks: 2810, carts: 214, leads: 96, sales: 41, sales_revenue: 38400, lead_revenue: 5200, avg_session_seconds: 96, bounce_rate: 38.4, traffic_quality_score: 82, traffic_quality_band: 'good', average_check: 936 } },
  { id: 'd2', name: 'Telegram-канал «Товарка»', source_type: 'messengers', unique_code: 't9K4m2', tracking_url: 'https://lehko.space/r/t9K4m2', split_enabled: true, split_phase: 'test', stats: { total_clicks: 1980, unique_clicks: 1640, carts: 132, leads: 58, sales: 27, sales_revenue: 24100, lead_revenue: 3100, avg_session_seconds: 74, bounce_rate: 44.1, traffic_quality_score: 61, traffic_quality_band: 'mixed', average_check: 892 } },
  { id: 'd3', name: 'Google Ads — пошук', source_type: 'search_ads', unique_code: 'g7P1x8', tracking_url: 'https://lehko.space/r/g7P1x8', split_enabled: false, stats: { total_clicks: 5210, unique_clicks: 4020, carts: 388, leads: 142, sales: 63, sales_revenue: 61200, lead_revenue: 8400, avg_session_seconds: 128, bounce_rate: 29.7, traffic_quality_score: 91, traffic_quality_band: 'good', average_check: 971 } },
  { id: 'd4', name: 'Email-розсилка (база)', source_type: 'email_marketing', unique_code: 'e3R6w1', tracking_url: 'https://lehko.space/r/e3R6w1', split_enabled: false, stats: { total_clicks: 860, unique_clicks: 720, carts: 64, leads: 31, sales: 18, sales_revenue: 15600, lead_revenue: 1900, avg_session_seconds: 142, bounce_rate: 22.3, traffic_quality_score: 88, traffic_quality_band: 'good', average_check: 866 } },
  { id: 'd5', name: 'TikTok — огляди', source_type: 'social_media', unique_code: 'k5N8v4', tracking_url: 'https://lehko.space/r/k5N8v4', split_enabled: false, stats: { total_clicks: 2740, unique_clicks: 2210, carts: 176, leads: 74, sales: 33, sales_revenue: 29800, lead_revenue: 4200, avg_session_seconds: 58, bounce_rate: 52.6, traffic_quality_score: 44, traffic_quality_band: 'bad', average_check: 903 } }
];

const DEMO_CHART = Array.from({ length: 24 }, (_, i) => {
  const base = 40 + Math.round(60 * Math.sin((i / 24) * Math.PI * 2) + 30);
  return {
    time_bucket: `2026-11-12 ${String(i).padStart(2, '0')}:00:00`,
    clicks: Math.max(8, base + ((i * 7) % 23)),
    unique: Math.max(5, Math.round(base * 0.78) + ((i * 5) % 17))
  };
});

function formatDuration(sec) {
  const s = Number(sec) || 0;
  if (s <= 0) return '—';
  const m = Math.floor(s / 60);
  const r = Math.round(s % 60);
  return m > 0 ? `${m}хв ${r}с` : `${r}с`;
}

function formatPercent(v) {
  return `${(Number(v) || 0).toFixed(1)}%`;
}

export default function DashboardPreview() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const isUk = (i18n.language || '').startsWith('uk');
  const locale = isUk ? 'uk-UA' : 'en-US';

  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('today');
  const [sourceFilter, setSourceFilter] = useState('');
  const [chartData, setChartData] = useState([]);
  const [chartLoading, setChartLoading] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [balance, setBalance] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortColumn, setSortColumn] = useState('');
  const [sortDirection, setSortDirection] = useState('desc');
  const [selectedIds, setSelectedIds] = useState([]);
  const [copiedId, setCopiedId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newLink, setNewLink] = useState({ ...EMPTY_NEW_LINK });
  const [creating, setCreating] = useState(false);
  const [editLink, setEditLink] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', source_type: '', original_url: '' });
  const [deleteIds, setDeleteIds] = useState([]);
  const [shareModal, setShareModal] = useState(null);
  const [purchasesLink, setPurchasesLink] = useState(null);
  const [splitLink, setSplitLink] = useState(null);
  const [toast, setToast] = useState('');

  const sourceLabel = (key) => {
    const found = SOURCE_KEYS.find(([k]) => k === key);
    return found ? t(found[1]) : (key || '—');
  };

  const sourceBadgeClass = (key) => {
    const map = {
      social_media: 'app-badge--accent',
      email_marketing: 'app-badge--good',
      bloggers_influencers: 'app-badge--warn',
      search_ads: 'app-badge--accent',
      seo_traffic: 'app-badge--good',
      messengers: 'app-badge--warn',
      own_website: '',
      other: ''
    };
    return map[key] || '';
  };

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const fetchLinks = useCallback(async (range = timeRange) => {
    setLoading(true);
    try {
      const params = range && range !== 'custom' ? { range } : {};
      const res = await api.get('/api/links/my-links', { params });
      setLinks(res.data.links || []);
      setBalance(res.data.summary?.affiliate?.balance ?? null);
      setDemoMode(false);
    } catch {
      setLinks(DEMO_LINKS);
      setBalance(4820);
      setDemoMode(true);
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  const fetchChart = useCallback(async (range = timeRange, source = sourceFilter) => {
    setChartLoading(true);
    try {
      const params = {};
      if (range && range !== 'custom') params.range = range;
      if (source) params.source_type = source;
      const res = await api.get('/api/links/clicks-chart', { params });
      const raw = res.data.data || [];
      setChartData(raw.map((row) => ({
        time_bucket: row.time_bucket,
        clicks: parseInt(row.clicks || 0, 10),
        unique: parseInt(row.unique_clicks || 0, 10)
      })));
    } catch {
      setChartData(DEMO_CHART);
    } finally {
      setChartLoading(false);
    }
  }, [timeRange, sourceFilter]);

  useEffect(() => {
    if (!user) {
      setLinks(DEMO_LINKS);
      setChartData(DEMO_CHART);
      setBalance(4820);
      setDemoMode(true);
      setLoading(false);
      return;
    }
    fetchLinks(timeRange);
    fetchChart(timeRange, sourceFilter);
  }, [user, timeRange, sourceFilter, fetchLinks, fetchChart]);

  const sourceFiltered = sourceFilter ? links.filter((l) => l.source_type === sourceFilter) : links;
  const filtered = sourceFiltered.filter((l) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (l.name || '').toLowerCase().includes(q)
      || (l.original_url || '').toLowerCase().includes(q)
      || (l.unique_code || '').toLowerCase().includes(q);
  });

  const getSortValue = (link, col) => {
    const s = link.stats || {};
    switch (col) {
      case 'name': return (link.name || link.unique_code || '').toLowerCase();
      case 'source': return sourceLabel(link.source_type).toLowerCase();
      case 'clicks': return s.total_clicks || 0;
      case 'unique': return s.unique_clicks || 0;
      case 'carts': return s.carts || 0;
      case 'avgTime': return s.avg_session_seconds || 0;
      case 'bounceRate': return s.bounce_rate || 0;
      case 'trafficQuality': return s.traffic_quality_score ?? -1;
      case 'avgCheck': return s.average_check || 0;
      case 'revenue': return (s.sales_revenue || 0) + (s.lead_revenue || 0);
      default: return '';
    }
  };

  const sorted = useMemo(() => {
    if (!sortColumn) return filtered;
    return [...filtered].sort((a, b) => {
      const va = getSortValue(a, sortColumn);
      const vb = getSortValue(b, sortColumn);
      if (typeof va === 'number' && typeof vb === 'number') return sortDirection === 'asc' ? va - vb : vb - va;
      if (va < vb) return sortDirection === 'asc' ? -1 : 1;
      if (va > vb) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filtered, sortColumn, sortDirection]);

  const handleSort = (col) => {
    if (sortColumn === col) { setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc')); return; }
    setSortColumn(col);
    setSortDirection('asc');
  };

  const sum = (key) => sourceFiltered.reduce((acc, l) => acc + (l.stats?.[key] || 0), 0);
  const totalClicks = sum('total_clicks');
  const uniqueClicks = sum('unique_clicks');
  const totalCarts = sum('carts');
  const totalLeads = sum('leads');
  const totalSales = sum('sales');
  const revenue = sum('sales_revenue') + sum('lead_revenue');

  const currentDate = new Date().toLocaleDateString(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const toggleSelect = (id) => setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  const allSelected = sorted.length > 0 && sorted.every((l) => selectedIds.includes(l.id));
  const toggleAll = () => setSelectedIds(allSelected ? [] : sorted.map((l) => l.id));

  const copyLink = async (link) => {
    const url = link.tracking_url || (link.unique_code ? `${window.location.origin}/r/${link.unique_code}` : link.original_url || '');
    try { await navigator.clipboard.writeText(url); setCopiedId(link.id); setTimeout(() => setCopiedId(null), 2000); } catch { /* ignore */ }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api.post('/api/links/create', {
        name: newLink.name,
        source_type: newLink.source_type,
        link_format: newLink.link_format,
        split_enabled: false,
        original_url: newLink.original_url
      });
      setLinks((prev) => [res.data.link, ...prev]);
      setNewLink({ ...EMPTY_NEW_LINK });
      setShowCreate(false);
      flash(isUk ? 'Посилання створено' : 'Link created');
    } catch {
      flash(isUk ? 'Не вдалося створити (демо-режим)' : 'Create failed (demo mode)');
      setShowCreate(false);
    } finally {
      setCreating(false);
    }
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/api/links/${editLink.id}`, editForm);
      setLinks((prev) => prev.map((l) => l.id === editLink.id ? { ...l, ...editForm } : l));
      flash(isUk ? 'Збережено' : 'Saved');
    } catch {
      setLinks((prev) => prev.map((l) => l.id === editLink.id ? { ...l, ...editForm } : l));
      flash(isUk ? 'Збережено (демо)' : 'Saved (demo)');
    } finally {
      setEditLink(null);
    }
  };

  const confirmDelete = async () => {
    const ids = deleteIds;
    try { await api.post('/api/links/bulk-delete', { ids }); } catch { /* demo */ }
    setLinks((prev) => prev.filter((l) => !ids.includes(l.id)));
    setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
    setDeleteIds([]);
    flash(isUk ? 'Видалено' : 'Deleted');
  };

  const handleShare = async (link) => {
    try {
      const res = await api.post('/api/reports/share', { type: 'link_single', link_id: link.id, currency: isUk ? '₴' : '$' });
      setShareModal({ link, url: res.data.url });
    } catch {
      setShareModal({ link, url: `${window.location.origin}/report/demo-token` });
    }
  };

  const kpis = [
    { icon: MousePointerClick, label: t('dashboard.totalClicks'), value: totalClicks },
    { icon: Users, label: t('dashboard.uniqueClicks'), value: uniqueClicks },
    { icon: ShoppingCart, label: t('dashboard.cart'), value: totalCarts },
    { icon: Target, label: t('dashboard.leads'), value: totalLeads },
    { icon: TrendingUp, label: t('dashboard.sales'), value: totalSales },
    { icon: DollarSign, label: t('dashboard.revenuePayments'), value: `${revenue.toLocaleString(locale)} ₴` }
  ];

  const ranges = [
    { key: 'all', label: t('dashboard.rangeAll') },
    { key: 'today', label: t('dashboard.rangeToday') },
    { key: '7d', label: t('dashboard.range7d') },
    { key: '30d', label: t('dashboard.range30d') }
  ];

  const SortTh = ({ col, label, hint }) => (
    <th>
      <button type="button" onClick={() => handleSort(col)} title={hint} style={{ background: 'none', border: 'none', cursor: 'pointer', font: 'inherit', color: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        {label}
        <span style={{ color: sortColumn === col ? 'var(--app-accent)' : 'var(--app-ink-3)' }}>
          {sortColumn === col ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}
        </span>
      </button>
    </th>
  );

  return (
    <AppShell
      title={t('dashboard.pageTitle')}
      subtitle={currentDate}
      actions={
        <>
          <button type="button" className="app-btn app-btn--ghost" onClick={() => { fetchLinks(timeRange); fetchChart(timeRange, sourceFilter); }} disabled={loading}>
            <RefreshCw className={loading ? 'animate-spin' : ''} />
            <span>{t('common.refresh')}</span>
          </button>
          <button type="button" className="app-btn app-btn--primary" onClick={() => setShowCreate(true)}>
            <Plus />
            <span>{t('dashboard.createLink')}</span>
          </button>
        </>
      }
    >
      {demoMode && (
        <div className="app-card" style={{ marginBottom: 20, borderColor: 'var(--app-warn)', background: 'var(--app-warn-soft)' }}>
          <div className="app-card__body" style={{ color: 'var(--app-warn)', fontWeight: 700, fontSize: '0.85rem' }}>
            {isUk ? 'Демо-дані: локальна БД недоступна. Дизайн показано на прикладі.' : 'Demo data: local DB unavailable. Design shown with sample data.'}
          </div>
        </div>
      )}

      {/* Balance card (affiliate / admin) */}
      {balance != null && (
        <div className="app-card" style={{ marginBottom: 20 }}>
          <div className="app-card__body" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="app-kpi__icon"><DollarSign /></div>
            <div>
              <div className="app-kpi__label">{isUk ? 'Баланс афіліатів' : 'Affiliates balance'}</div>
              <div className="app-kpi__value" style={{ fontSize: '1.5rem' }}>{Number(balance).toLocaleString(locale)} ₴</div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="app-card" style={{ marginBottom: 20 }}>
        <div className="app-card__body" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
          <div className="app-chips">
            {ranges.map((r) => (
              <button key={r.key} type="button" className={`app-chip ${timeRange === r.key ? 'is-active' : ''}`} onClick={() => setTimeRange(r.key)}>{r.label}</button>
            ))}
          </div>
          <select className="app-select" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} style={{ maxWidth: 240 }}>
            <option value="">{t('dashboard.allLinks')}</option>
            {SOURCE_KEYS.map(([k, key]) => <option key={k} value={k}>{t(key)}</option>)}
          </select>
        </div>
      </div>

      {/* KPIs */}
      <div className="app-kpi-grid">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="app-kpi">
              <div className="app-kpi__icon"><Icon /></div>
              <div>
                <div className="app-kpi__label">{k.label}</div>
                <div className="app-kpi__value">{typeof k.value === 'number' ? k.value.toLocaleString(locale) : k.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart */}
      <div style={{ marginBottom: 24 }}>
        <ClicksChartLight data={chartData} loading={chartLoading} timeRange={timeRange} onRefresh={() => fetchChart(timeRange, sourceFilter)} />
      </div>

      {/* Links table */}
      <div className="app-card">
        <div className="app-card__head" style={{ flexWrap: 'wrap', gap: 12 }}>
          <h2 className="app-card__title">{t('dashboard.linksSectionTitle')}</h2>
          <div className="app-row" style={{ flexWrap: 'wrap' }}>
            <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => flash(isUk ? 'Експорт у Google Sheets (демо)' : 'Export to Google Sheets (demo)')}>
              <FileSpreadsheet /> {t('dashboard.exportToSheets')}{selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}
            </button>
            <button type="button" className="app-btn app-btn--ghost app-btn--sm" disabled={selectedIds.length < 2} onClick={() => flash(isUk ? 'Порівняння (демо)' : 'Compare (demo)')}>
              {t('dashboard.compare')} ({selectedIds.length})
            </button>
            {selectedIds.length > 0 && (
              <button type="button" className="app-btn app-btn--ghost app-btn--sm" style={{ color: 'var(--app-bad)', borderColor: 'var(--app-bad)' }} onClick={() => setDeleteIds(selectedIds)}>
                <Trash2 /> {t('dashboard.deleteSelected')} ({selectedIds.length})
              </button>
            )}
            <div style={{ position: 'relative' }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--app-ink-3)' }} />
              <input className="app-input" style={{ paddingLeft: 34, minWidth: 200 }} placeholder={t('common.search')} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <button type="button" className="app-btn app-btn--primary app-btn--sm" onClick={() => setShowCreate(true)}><Plus /> {t('dashboard.newLinkShort')}</button>
          </div>
        </div>

        {loading ? (
          <div className="app-empty"><p>{t('common.loading')}</p></div>
        ) : sorted.length === 0 ? (
          <div className="app-empty">
            <div className="app-empty__icon"><Inbox /></div>
            <h3 className="app-empty__title">{t('dashboard.noLinks')}</h3>
          </div>
        ) : (
          <>
            <div className="app-table-wrap">
              <table className="app-table">
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>
                      <input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label={t('dashboard.selectAll')} />
                    </th>
                    <SortTh col="name" label={t('dashboard.tableLinkUrl')} />
                    <SortTh col="source" label={t('dashboard.tableSource')} />
                    <SortTh col="clicks" label={t('dashboard.tableClicks')} />
                    <SortTh col="unique" label={t('dashboard.tableUnique')} />
                    <SortTh col="carts" label={t('dashboard.tableCart')} />
                    <SortTh col="avgTime" label={t('dashboard.tableAvgTime')} />
                    <SortTh col="bounceRate" label={t('dashboard.tableBounceRate')} />
                    <SortTh col="trafficQuality" label={t('dashboard.tableTrafficQuality')} hint={t('dashboard.tableTrafficQualityHint')} />
                    <SortTh col="avgCheck" label={t('dashboard.tableAvgCheck')} />
                    <SortTh col="revenue" label={t('dashboard.tableConversions')} />
                    <th>{t('dashboard.tableActions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((link) => {
                    const s = link.stats || {};
                    const clicks = s.total_clicks || 0;
                    const unique = s.unique_clicks || 0;
                    const carts = s.carts || 0;
                    const avgTime = s.avg_session_seconds || 0;
                    const bounceRate = s.bounce_rate || 0;
                    const avgCheck = s.average_check || 0;
                    const saleEvents = s.sales || 0;
                    const leadEvents = s.leads || 0;
                    const saleRevenue = s.sales_revenue || 0;
                    const score = s.traffic_quality_score;
                    const band = s.traffic_quality_band || 'na';
                    const tqClass = band === 'good' ? 'app-badge--good' : band === 'mixed' ? 'app-badge--warn' : band === 'bad' ? 'app-badge--bad' : '';
                    return (
                      <tr key={link.id}>
                        <td>
                          <input type="checkbox" checked={selectedIds.includes(link.id)} onChange={() => toggleSelect(link.id)} aria-label={link.name || link.unique_code} />
                        </td>
                        <td>
                          <div className="app-table__name" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            {link.name || link.unique_code}
                            {link.split_enabled && (
                              <span className="app-badge app-badge--accent"><Shuffle size={11} /> A/B{link.split_phase === 'completed' ? ' · winner' : ' · test'}</span>
                            )}
                          </div>
                          <div className="app-table__mono">{link.tracking_url || (link.unique_code ? `/r/${link.unique_code}` : '')}</div>
                        </td>
                        <td><span className={`app-badge ${sourceBadgeClass(link.source_type)}`}>{sourceLabel(link.source_type)}</span></td>
                        <td className="app-num">{clicks.toLocaleString(locale)}</td>
                        <td className="app-num">{unique.toLocaleString(locale)}</td>
                        <td className="app-num">{carts.toLocaleString(locale)}</td>
                        <td className="app-num">{formatDuration(avgTime)}</td>
                        <td className="app-num">{formatPercent(bounceRate)}</td>
                        <td>
                          {score == null ? (
                            <span className="app-muted">{t('dashboard.trafficQualityNa')}</span>
                          ) : (
                            <span className={`app-badge ${tqClass}`}>{score}</span>
                          )}
                        </td>
                        <td className="app-num">{avgCheck.toLocaleString(locale)} ₴</td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            {saleEvents > 0 ? (
                              <span className="app-row" style={{ gap: 6 }}>
                                <span style={{ width: 6, height: 6, borderRadius: 999, background: 'var(--app-good)' }} />
                                <span className="app-num" style={{ color: 'var(--app-good)' }}>{saleEvents} · {saleRevenue.toLocaleString(locale)} ₴</span>
                              </span>
                            ) : <span className="app-muted">—</span>}
                            {leadEvents > 0 && (
                              <span className="app-row" style={{ gap: 6 }}>
                                <span style={{ width: 6, height: 6, borderRadius: 999, background: 'var(--app-warn)' }} />
                                <span className="app-muted">{leadEvents} {t('dashboard.leadsShort')}</span>
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="app-row" style={{ flexWrap: 'wrap', gap: 6 }}>
                            <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => copyLink(link)}>
                              {copiedId === link.id ? <Check /> : <Copy />} {copiedId === link.id ? t('common.copied') : t('common.copy')}
                            </button>
                            <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => handleShare(link)} title={t('dashboard.shareReport')}>
                              <Share2 /> {t('dashboard.shareShort')}
                            </button>
                            <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => setPurchasesLink(link)}>
                              {t('dashboard.purchasesBtn')}
                            </button>
                            {link.split_enabled && (
                              <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => setSplitLink(link)}>A/B</button>
                            )}
                            <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => { setEditLink(link); setEditForm({ name: link.name || '', source_type: link.source_type || '', original_url: link.original_url || '' }); }}>
                              <Edit /> {t('common.edit')}
                            </button>
                            <button type="button" className="app-btn app-btn--ghost app-btn--sm" style={{ color: 'var(--app-bad)', borderColor: 'var(--app-bad)' }} onClick={() => setDeleteIds([link.id])}>
                              <Trash2 /> {t('common.delete')}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="app-card__body" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, borderTop: '1px solid var(--app-line)' }}>
              <span className="app-muted">
                {isUk ? `Показано ${filtered.length} з ${sourceFiltered.length}` : `Showing ${filtered.length} of ${sourceFiltered.length}`}
                {selectedIds.length > 0 ? (isUk ? ` · обрано ${selectedIds.length}` : ` · selected ${selectedIds.length}`) : ''}
              </span>
              <div className="app-row" style={{ gap: 4 }}>
                <button type="button" className="app-btn app-btn--primary app-btn--sm">1</button>
                <button type="button" className="app-btn app-btn--ghost app-btn--sm">2</button>
                <button type="button" className="app-btn app-btn--ghost app-btn--sm">3</button>
                <button type="button" className="app-btn app-btn--ghost app-btn--sm">→</button>
              </div>
            </div>
          </>
        )}
      </div>

      {toast && (
        <div style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 80, background: 'var(--app-ink)', color: '#fff', padding: '10px 18px', borderRadius: 12, fontSize: '0.85rem', fontWeight: 600 }}>
          {toast}
        </div>
      )}

      {/* Create modal */}
      {showCreate && (
        <div className="app-modal" onClick={() => setShowCreate(false)}>
          <div className="app-modal__panel" onClick={(e) => e.stopPropagation()}>
            <div className="app-modal__head">
              <h2 className="app-modal__title">{t('dashboard.createLinkTitle')}</h2>
              <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => setShowCreate(false)}><X /></button>
            </div>
            <form className="app-modal__body" onSubmit={handleCreate}>
              <div className="app-field">
                <label className="app-label">{t('dashboard.linkNameLabel')}</label>
                <input className="app-input" value={newLink.name} onChange={(e) => setNewLink({ ...newLink, name: e.target.value })} placeholder={t('dashboard.linkNamePlaceholder')} />
              </div>
              <div className="app-field">
                <label className="app-label">{t('dashboard.sourceTypeLabel')}</label>
                <select className="app-select" value={newLink.source_type} onChange={(e) => setNewLink({ ...newLink, source_type: e.target.value })}>
                  <option value="">{t('dashboard.selectSourceType')}</option>
                  {SOURCE_KEYS.map(([k, key]) => <option key={k} value={k}>{t(key)}</option>)}
                </select>
              </div>
              <div className="app-field">
                <label className="app-label">{t('dashboard.targetUrlLabel')}</label>
                <input className="app-input" type="url" required value={newLink.original_url} onChange={(e) => setNewLink({ ...newLink, original_url: e.target.value })} placeholder={t('dashboard.targetUrlPlaceholder')} />
              </div>
              <div className="app-row" style={{ justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="app-btn app-btn--ghost" onClick={() => setShowCreate(false)}>{t('common.cancel')}</button>
                <button type="submit" className="app-btn app-btn--primary" disabled={creating}>{creating ? t('dashboard.creating') : t('dashboard.createLinkBtn')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editLink && (
        <div className="app-modal" onClick={() => setEditLink(null)}>
          <div className="app-modal__panel" onClick={(e) => e.stopPropagation()}>
            <div className="app-modal__head">
              <h2 className="app-modal__title">{t('common.edit')}</h2>
              <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => setEditLink(null)}><X /></button>
            </div>
            <form className="app-modal__body" onSubmit={handleEditSave}>
              <div className="app-field">
                <label className="app-label">{t('dashboard.linkNameLabel')}</label>
                <input className="app-input" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
              </div>
              <div className="app-field">
                <label className="app-label">{t('dashboard.sourceTypeLabel')}</label>
                <select className="app-select" value={editForm.source_type} onChange={(e) => setEditForm({ ...editForm, source_type: e.target.value })}>
                  <option value="">{t('dashboard.selectSourceType')}</option>
                  {SOURCE_KEYS.map(([k, key]) => <option key={k} value={k}>{t(key)}</option>)}
                </select>
              </div>
              <div className="app-field">
                <label className="app-label">{t('dashboard.targetUrlLabel')}</label>
                <input className="app-input" value={editForm.original_url} onChange={(e) => setEditForm({ ...editForm, original_url: e.target.value })} />
              </div>
              <div className="app-row" style={{ justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="app-btn app-btn--ghost" onClick={() => setEditLink(null)}>{t('common.cancel')}</button>
                <button type="submit" className="app-btn app-btn--primary">{t('common.save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteIds.length > 0 && (
        <div className="app-modal" onClick={() => setDeleteIds([])}>
          <div className="app-modal__panel" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div className="app-modal__head">
              <h2 className="app-modal__title">{t('common.delete')}</h2>
              <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => setDeleteIds([])}><X /></button>
            </div>
            <div className="app-modal__body">
              <p className="app-muted">{isUk ? `Видалити ${deleteIds.length} посилання? Дію не можна скасувати.` : `Delete ${deleteIds.length} link(s)? This cannot be undone.`}</p>
              <div className="app-row" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
                <button type="button" className="app-btn app-btn--ghost" onClick={() => setDeleteIds([])}>{t('common.cancel')}</button>
                <button type="button" className="app-btn app-btn--primary" style={{ background: 'var(--app-bad)' }} onClick={confirmDelete}>{t('common.delete')}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Share modal */}
      {shareModal && (
        <div className="app-modal" onClick={() => setShareModal(null)}>
          <div className="app-modal__panel" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="app-modal__head">
              <h2 className="app-modal__title">{t('dashboard.publicReport')}</h2>
              <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => setShareModal(null)}><X /></button>
            </div>
            <div className="app-modal__body">
              <div className="app-row" style={{ background: 'var(--app-surface-2)', padding: 12, borderRadius: 12, gap: 8 }}>
                <LinkIcon size={16} style={{ color: 'var(--app-accent)', flexShrink: 0 }} />
                <a href={shareModal.url} target="_blank" rel="noopener noreferrer" className="app-table__mono" style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{shareModal.url}</a>
              </div>
              <div className="app-row" style={{ marginTop: 14, gap: 8 }}>
                <button type="button" className="app-btn app-btn--primary" style={{ flex: 1 }} onClick={() => { navigator.clipboard.writeText(shareModal.url); flash(t('common.copied')); }}>
                  <Copy /> {t('dashboard.copyLink')}
                </button>
                <a href={shareModal.url} target="_blank" rel="noopener noreferrer" className="app-btn app-btn--ghost"><ExternalLink /> {t('dashboard.open')}</a>
              </div>
              <button type="button" className="app-btn app-btn--ghost" style={{ width: '100%', marginTop: 10 }} onClick={() => flash(isUk ? 'Звіт надіслано (демо)' : 'Report emailed (demo)')}>
                <Mail /> {t('dashboard.emailReport')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Purchases modal */}
      {purchasesLink && (
        <div className="app-modal" onClick={() => setPurchasesLink(null)}>
          <div className="app-modal__panel" onClick={(e) => e.stopPropagation()}>
            <div className="app-modal__head">
              <h2 className="app-modal__title">{t('dashboard.purchasesBtn')} — {purchasesLink.name || purchasesLink.unique_code}</h2>
              <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => setPurchasesLink(null)}><X /></button>
            </div>
            <div className="app-modal__body">
              <div className="app-empty" style={{ padding: 32 }}>
                <div className="app-empty__icon"><ShoppingCart /></div>
                <p>{isUk ? 'Список покупок завантажиться з реальними даними.' : 'Purchases list loads with real data.'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* A/B stats modal */}
      {splitLink && (
        <div className="app-modal" onClick={() => setSplitLink(null)}>
          <div className="app-modal__panel" onClick={(e) => e.stopPropagation()}>
            <div className="app-modal__head">
              <h2 className="app-modal__title">A/B — {splitLink.name || splitLink.unique_code}</h2>
              <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => setSplitLink(null)}><X /></button>
            </div>
            <div className="app-modal__body">
              <div className="app-empty" style={{ padding: 32 }}>
                <div className="app-empty__icon"><Shuffle /></div>
                <p>{isUk ? 'Статистика A/B завантажиться з реальними даними.' : 'A/B stats load with real data.'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
