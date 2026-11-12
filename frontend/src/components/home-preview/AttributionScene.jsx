import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * ATTRIBUTION IN MOTION — a product scene, not a screenshot.
 * Four connected entities on one canvas: SOURCES → CLICKS → CONVERSIONS → REVENUE.
 * A purple thread travels left→right; the revenue is the visual climax.
 * Demo values are illustrative and marked as an example.
 */

const SOURCES = [
  { name: 'Instagram', clicks: 2344, pct: 100 },
  { name: 'Telegram', clicks: 1590, pct: 68 },
  { name: 'Google', clicks: 887, pct: 38 }
];

export default function AttributionScene() {
  const { t } = useTranslation();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    let reduce = false;
    try {
      reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      reduce = false;
    }
    if (reduce) {
      setStage(4);
      return undefined;
    }
    const timers = [
      window.setTimeout(() => setStage(1), 300),
      window.setTimeout(() => setStage(2), 1000),
      window.setTimeout(() => setStage(3), 1700),
      window.setTimeout(() => setStage(4), 2400)
    ];
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);

  return (
    <div className="lhd-scene">
      <div className="lhd-scene__head">
        <span className="lhd-scene__label">{t('home.previewAttribution')}</span>
        <span className="lhd-scene__range">{t('home.previewRange')}</span>
        <span className="lhd-scene__example">{t('home.example')}</span>
      </div>

      <div className="lhd-flow">
        <div className={`lhd-sources${stage >= 1 ? ' is-active' : ''}`}>
          <span className="lhd-sources__label">{t('home.previewSourcesLabel')}</span>
          {SOURCES.map((s) => (
            <div key={s.name} className="lhd-source">
              <span className="lhd-source__dot" aria-hidden="true" />
              <span className="lhd-source__name">{s.name}</span>
              <span className="lhd-source__bar"><i style={{ '--w': `${s.pct}%` }} /></span>
              <span className="lhd-source__val lh-num">{s.clicks.toLocaleString('en-US')}</span>
            </div>
          ))}
        </div>

        <span className={`lhd-link${stage >= 2 ? ' is-active' : ''}`} aria-hidden="true" />

        <div className={`lhd-node lhd-node--clicks${stage >= 2 ? ' is-active' : ''}`}>
          <span className="lhd-node__k">{t('home.previewStageClicks')}</span>
          <span className="lhd-node__v lh-num">4,821</span>
        </div>

        <span className={`lhd-link${stage >= 3 ? ' is-active' : ''}`} aria-hidden="true" />

        <div className={`lhd-node lhd-node--conv${stage >= 3 ? ' is-active' : ''}`}>
          <span className="lhd-node__k">{t('home.previewStageConv')}</span>
          <span className="lhd-node__v lh-num">312</span>
          <span className="lhd-node__meta">{t('home.previewCrLabel')} 6.5%</span>
        </div>

        <span className={`lhd-link${stage >= 4 ? ' is-active' : ''}`} aria-hidden="true" />

        <div className={`lhd-node lhd-node--rev${stage >= 4 ? ' is-active' : ''}`}>
          <span className="lhd-node__k">{t('home.previewStageRev')}</span>
          <span className="lhd-node__v lh-num">$2,140</span>
        </div>
      </div>

      <div className="lhd-scene__foot">
        <span className="lhd-scene__note">{t('home.previewDemoData')}</span>
      </div>
    </div>
  );
}
