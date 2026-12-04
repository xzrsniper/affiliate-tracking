import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Faithful Lehko dashboard representation built from real UI patterns
 * (stat tiles, clicks chart, links table). Demo values are illustrative and
 * explicitly marked as an example. Used only by the Hero preview concepts.
 */

const LINKS = [
  { url: '/r/ig-story-jul', source: 'Instagram', clicks: '1,204', cr: '6.4%', rev: '$640' },
  { url: '/r/fb-ads-jul', source: 'Facebook', clicks: '980', cr: '5.1%', rev: '$512' },
  { url: '/r/tg-channel', source: 'Telegram', clicks: '744', cr: '4.3%', rev: '$388' }
];

export default function ProductVisual({ signal = false, activeStage = 0, className = '' }) {
  const { t } = useTranslation();

  return (
    <div className={`lhp-product ${className}`}>
      <div className="lhp-product__bar">
        <span className="lhp-product__dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="lhp-product__url">app.lehko.space/dashboard</span>
        <span className="lhp-product__live"><i aria-hidden="true" />{t('home.live')}</span>
      </div>

      <div className="lhp-product__body">
        <div className="lhp-product__head">
          <span className="lhp-product__title">{t('home.previewProductTitle')}</span>
          <span className="lhp-product__meta">
            <span className="lhp-example">{t('home.example')}</span>
            <span className="lhp-product__range">{t('home.previewRange')}</span>
          </span>
        </div>

        {signal && <Flow activeStage={activeStage} t={t} />}

        <div className="lhp-tiles">
          <Tile k={t('home.clicks')} v="4,821" d="+18.4%" signal={signal} active={signal && activeStage === 1} />
          <Tile k={t('home.previewUnique')} v="3,204" d="+12.1%" />
          <Tile k={t('home.conversions')} v="312" d="+7.2%" variant="conv" signal={signal} active={signal && activeStage === 2} />
          <Tile k={t('home.revenue')} v="$2,140" d="+23.1%" variant="rev" signal={signal} active={signal && activeStage === 3} />
        </div>

        <div className="lhp-chart">
          <svg viewBox="0 0 600 120" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="lhpChartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--lh-signal)" stopOpacity="0.18" />
                <stop offset="100%" stopColor="var(--lh-signal)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              fill="url(#lhpChartGrad)"
              d="M0,96 C60,90 120,80 180,72 C240,64 300,58 360,46 C420,34 480,26 540,18 L600,12 L600,120 L0,120 Z"
            />
            <path
              fill="none"
              stroke="var(--lh-signal)"
              strokeWidth="2"
              strokeLinecap="round"
              d="M0,96 C60,90 120,80 180,72 C240,64 300,58 360,46 C420,34 480,26 540,18 L600,12"
            />
          </svg>
        </div>

        <div className="lhp-table">
          <div className="lhp-row lhp-row--head">
            <span>{t('home.previewLink')}</span>
            <span>{t('home.previewSource')}</span>
            <span>{t('home.clicks')}</span>
            <span>{t('home.previewCr')}</span>
            <span>{t('home.revenue')}</span>
          </div>
          {LINKS.map((l) => (
            <div key={l.url} className="lhp-row">
              <span className="lhp-row__link">{l.url}</span>
              <span>{l.source}</span>
              <span>{l.clicks}</span>
              <span>{l.cr}</span>
              <span className="lhp-row__rev">{l.rev}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Tile({ k, v, d, variant, signal, active }) {
  const cls = [
    'lhp-tile',
    variant ? `lhp-tile--${variant}` : '',
    signal ? 'lhp-tile--signal' : '',
    active ? 'is-active' : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={cls}>
      {signal && <span className="lhp-tile__pulse" aria-hidden="true" />}
      <div className="lhp-tile__k">{k}</div>
      <div className="lhp-tile__v lh-num">{v}</div>
      <div className="lhp-tile__d">{d}</div>
    </div>
  );
}

function Flow({ activeStage, t }) {
  const nodes = [
    t('home.previewSources'),
    t('home.previewStageClicks'),
    t('home.previewStageConv'),
    t('home.previewStageRev')
  ];

  return (
    <div className="lhp-flow" aria-hidden="true">
      {nodes.map((label, i) => (
        <Fragment key={label}>
          {i > 0 && <span className={`lhp-flow__link${activeStage >= i ? ' is-active' : ''}`} />}
          <span className={`lhp-flow__node${activeStage >= i ? ' is-active' : ''}`}>
            <i />{label}
          </span>
        </Fragment>
      ))}
    </div>
  );
}
