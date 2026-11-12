import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import ProductVisual from './ProductVisual.jsx';
import AttributionScene from './AttributionScene.jsx';

/* ── Shared copy — identical content across all three concepts ───────────── */
export function HeroCopy({ align = 'left' }) {
  const { t } = useTranslation();
  return (
    <div className={`lhp-copy${align === 'center' ? ' lhp-copy--center' : ''}`}>
      <span className="lhp-eyebrow">{t('home.previewEyebrow')}</span>

      <h1 className="lhp-title">
        {t('home.heroLine1Before')}
        <span className="lhp-title__muted">{t('home.heroLine1Accent')}</span>
        {t('home.heroLine1After')}
        <br />
        {t('home.heroLine2Before')}
        <span className="lhp-title__accent">{t('home.heroLine2Accent')}</span>
        {t('home.heroLine2After')}
      </h1>

      <p className="lhp-sub">{t('home.previewSubline')}</p>

      <div className="lhp-actions">
        <Link to="/login?register=true" className="lh-btn lh-btn--signal lh-btn--lg">
          {t('home.previewCtaPrimary')}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
        <Link to="/guide" className="lh-btn lh-btn--ghost lh-btn--lg">
          {t('home.previewCtaSecondary')}
        </Link>
      </div>

      <span className="lhp-reassure">{t('home.previewReassurance')}</span>
    </div>
  );
}

/* ── Secondary sources panel (depth layer for Concept B) ─────────────────── */
function SourcesPanel() {
  const { t } = useTranslation();
  const rows = [
    [t('home.googleAds'), '2,344'],
    [t('home.facebook'), '1,590'],
    [t('home.telegram'), '744']
  ];
  return (
    <div className="lhp-sources">
      <div className="lhp-sources__title">{t('home.previewSources')}</div>
      {rows.map(([name, val]) => (
        <div key={name} className="lhp-sources__row">
          <span>{name}</span>
          <b className="lh-num">{val}</b>
        </div>
      ))}
    </div>
  );
}

/* ── CONCEPT A — PRODUCT HERO ────────────────────────────────────────────── */
export function ConceptA() {
  return (
    <section className="lhp-hero">
      <div className="lh-wrap">
        <div className="lhp-a">
          <HeroCopy />
          <ProductVisual />
        </div>
      </div>
    </section>
  );
}

/* ── CONCEPT B — PRODUCT STAGE ───────────────────────────────────────────── */
export function ConceptB() {
  return (
    <section className="lhp-hero">
      <div className="lh-wrap">
        <div className="lhp-b__head">
          <HeroCopy align="center" />
        </div>
        <div className="lhp-b__stage">
          <span className="lhp-b__glow" aria-hidden="true" />
          <ProductVisual />
          <div className="lhp-b__layer">
            <SourcesPanel />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── CONCEPT C — SPLIT SIGNAL ────────────────────────────────────────────── */
export function ConceptC() {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    let reduce = false;
    try {
      reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      reduce = false;
    }
    if (reduce) {
      setStage(3);
      return undefined;
    }
    let i = 0;
    const id = setInterval(() => {
      i = (i + 1) % 5; // 0,1,2,3 then hold at 3
      setStage(Math.min(i, 3));
    }, 1100);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="lhp-hero">
      <div className="lh-wrap">
        <div className="lhp-c">
          <HeroCopy />
          <ProductVisual signal activeStage={stage} />
        </div>
      </div>
    </section>
  );
}

/* ── CONCEPT D — ATTRIBUTION IN MOTION ───────────────────────────────────── */
export function ConceptD() {
  return (
    <section className="lhp-hero">
      <div className="lh-wrap">
        <div className="lhp-d">
          <div className="lhp-d__copy">
            <HeroCopy />
          </div>
          <div className="lhp-d__scene">
            <AttributionScene />
          </div>
        </div>
      </div>
    </section>
  );
}
