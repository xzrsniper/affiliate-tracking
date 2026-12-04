import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { RefreshCw, MousePointerClick, Users, TrendingUp } from 'lucide-react';

function parseBucket(bucket) {
  const m = String(bucket || '').match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]));
}

function fmt(n, locale) {
  const v = Number(n) || 0;
  if (v >= 1000000) return `${(v / 1000000).toLocaleString(locale, { maximumFractionDigits: 1 })}m`;
  if (v >= 1000) return `${(v / 1000).toLocaleString(locale, { maximumFractionDigits: 1 })}k`;
  return v.toLocaleString(locale);
}

/**
 * Light-theme clicks chart for the Phase 8.0 internal preview.
 * Same data contract as ClicksBentoChart: data=[{time_bucket, clicks, unique}].
 */
export default function ClicksChartLight({ data = [], loading = false, onRefresh, timeRange = 'today' }) {
  const { t, i18n } = useTranslation();
  const isUk = (i18n.language || '').startsWith('uk');
  const locale = isUk ? 'uk-UA' : 'en-US';

  const { totalClicks, totalUnique, avgPerDay, chartRows } = useMemo(() => {
    const rows = (data || []).map((d) => {
      const dt = parseBucket(d.time_bucket);
      return {
        ...d,
        label: dt
          ? dt.toLocaleString(locale, { day: '2-digit', month: '2-digit', hour: '2-digit' })
          : String(d.time_bucket || '')
      };
    });
    const clicks = rows.reduce((s, r) => s + (r.clicks || 0), 0);
    const unique = rows.reduce((s, r) => s + (r.unique || 0), 0);
    const days = new Set(rows.map((r) => String(r.time_bucket || '').slice(0, 10))).size || 1;
    return { totalClicks: clicks, totalUnique: unique, avgPerDay: Math.round(clicks / days), chartRows: rows };
  }, [data, locale]);

  const rangeLabel = {
    all: t('dashboard.rangeAll'),
    today: t('dashboard.rangeToday'),
    '7d': t('dashboard.range7d'),
    '30d': t('dashboard.range30d')
  }[timeRange] || '';

  return (
    <div className="app-card">
      <div className="app-card__head">
        <h2 className="app-card__title">{isUk ? 'Огляд кліків' : 'Clicks overview'}</h2>
        <div className="app-row">
          {rangeLabel && <span className="app-badge app-badge--accent">{rangeLabel}</span>}
          {onRefresh && (
            <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={onRefresh} disabled={loading}>
              <RefreshCw className={loading ? 'animate-spin' : ''} />
            </button>
          )}
        </div>
      </div>
      <div className="app-card__body">
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 20 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
            <div>
              <div className="app-kpi__label">{isUk ? 'Всього кліків' : 'Total clicks'}</div>
              <div className="app-kpi__value" style={{ fontSize: '2.2rem' }}>{fmt(totalClicks, locale)}</div>
            </div>
            <div>
              <div className="app-kpi__label">{isUk ? 'Унікальні' : 'Unique'}</div>
              <div className="app-kpi__value" style={{ fontSize: '2.2rem' }}>{fmt(totalUnique, locale)}</div>
            </div>
            <div>
              <div className="app-kpi__label">{isUk ? 'Середнє / день' : 'Avg / day'}</div>
              <div className="app-kpi__value" style={{ fontSize: '2.2rem' }}>{fmt(avgPerDay, locale)}</div>
            </div>
          </div>

          <div style={{ height: 260, width: '100%' }}>
            {chartRows.length === 0 ? (
              <div className="app-empty" style={{ padding: 40 }}>
                <div className="app-empty__icon"><TrendingUp /></div>
                <p>{isUk ? 'Немає даних за період' : 'No data for the period'}</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartRows} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="appClicksFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3500cd" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#3500cd" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="appUniqueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6a4bff" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="#6a4bff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#8b8ba8' }} axisLine={false} tickLine={false} minTickGap={24} />
                  <YAxis tick={{ fontSize: 11, fill: '#8b8ba8' }} axisLine={false} tickLine={false} width={44} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: '1px solid rgba(11,11,31,0.1)', fontSize: 12, boxShadow: '0 12px 32px -18px rgba(11,11,31,0.3)' }}
                    labelStyle={{ color: '#0b0b1f', fontWeight: 700 }}
                  />
                  <Area type="monotone" dataKey="clicks" name={isUk ? 'Кліки' : 'Clicks'} stroke="#3500cd" strokeWidth={2.5} fill="url(#appClicksFill)" />
                  <Area type="monotone" dataKey="unique" name={isUk ? 'Унікальні' : 'Unique'} stroke="#6a4bff" strokeWidth={2} fill="url(#appUniqueFill)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="app-row" style={{ gap: 20, flexWrap: 'wrap' }}>
            <span className="app-row" style={{ gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: '#3500cd' }} />
              <span className="app-muted">{isUk ? 'Кліки' : 'Clicks'}</span>
            </span>
            <span className="app-row" style={{ gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: '#6a4bff' }} />
              <span className="app-muted">{isUk ? 'Унікальні' : 'Unique'}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
