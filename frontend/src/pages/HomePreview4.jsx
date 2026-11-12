import { useEffect, useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight, Check, ChevronDown, Menu, X, Sun, Moon
} from 'lucide-react';
import { changeUserLanguage } from '../i18n.js';
import { useTheme } from '../context/ThemeContext.jsx';
import '../styles/home-preview-4.css';

/* ═══════════════════════════════════════════════════════════════════════════
   LEHKO — PHASE 4.2 · RADICAL REDESIGN
   Each section has a UNIQUE composition. No repeated grid-card patterns.
   ═══════════════════════════════════════════════════════════════════════════ */

/* ── Brand mark ─────────────────────────────────────────────────────────── */
function BrandMark() {
  return (
    <span className="hp4-brand">
      <span className="hp4-brand__mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 16 L9 11 L13 14 L20 6" />
          <circle cx="20" cy="6" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      </span>
      <span className="hp4-brand__text">Lehko</span>
    </span>
  );
}

/* ── Section label ──────────────────────────────────────────────────────── */
function SecLabel({ num, label }) {
  return (
    <div className="hp4-sl">
      <span className="hp4-sl__num">{num}</span>
      <span className="hp4-sl__label">{label}</span>
      <span className="hp4-sl__rule" aria-hidden="true" />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   HERO PRODUCT SCENE — full-width visualization of click→conversion→revenue
   ═══════════════════════════════════════════════════════════════════════════ */
function HeroScene() {
  const { t } = useTranslation();
  const [on, setOn] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setOn(true); return; }
    const t0 = setTimeout(() => setOn(true), 400);
    return () => clearTimeout(t0);
  }, []);

  const sources = [
    { name: 'Instagram', pct: 100, val: '2,344', cr: '6.4%', rev: '$640' },
    { name: 'Google Ads', pct: 68, val: '1,590', cr: '5.1%', rev: '$512' },
    { name: 'Telegram', pct: 42, val: '887', cr: '4.3%', rev: '$388' }
  ];

  return (
    <div className={`hp4-hscene${on ? ' is-on' : ''}`}>
      <div className="hp4-hscene__top">
        <span className="hp4-hscene__label">{t('home.previewAttribution')}</span>
        <span className="hp4-hscene__tag">{t('home.previewDemoData')}</span>
      </div>

      <div className="hp4-hscene__body">
        {/* Sources column */}
        <div className="hp4-hscene__col hp4-hscene__col--src">
          <div className="hp4-hscene__colk">{t('home.previewSourcesLabel')}</div>
          {sources.map((s) => (
            <div key={s.name} className="hp4-hscene__src">
              <span className="hp4-hscene__dot" />
              <span className="hp4-hscene__name">{s.name}</span>
              <span className="hp4-hscene__bar"><i style={{ '--w': `${s.pct}%` }} /></span>
              <span className="hp4-hscene__val">{s.val}</span>
            </div>
          ))}
        </div>

        {/* Arrow connector */}
        <div className="hp4-hscene__arrow" aria-hidden="true">
          <svg viewBox="0 0 40 80" width="40" height="80">
            <path className="hp4-hscene__arrow-line" d="M20,0 L20,60 L12,50 M20,60 L28,50" />
          </svg>
        </div>

        {/* Conversion node */}
        <div className={`hp4-hscene__col hp4-hscene__col--conv${on ? ' is-on' : ''}`}>
          <div className="hp4-hscene__colk">{t('home.conversions')}</div>
          <div className="hp4-hscene__bignum">312</div>
          <div className="hp4-hscene__meta">+7.2%</div>
        </div>

        {/* Arrow connector */}
        <div className="hp4-hscene__arrow" aria-hidden="true">
          <svg viewBox="0 0 40 80" width="40" height="80">
            <path className="hp4-hscene__arrow-line" d="M20,0 L20,60 L12,50 M20,60 L28,50" />
          </svg>
        </div>

        {/* Revenue node */}
        <div className={`hp4-hscene__col hp4-hscene__col--rev${on ? ' is-on' : ''}`}>
          <div className="hp4-hscene__colk">{t('home.revenue')}</div>
          <div className="hp4-hscene__bignum hp4-hscene__bignum--purple">$2,140</div>
          <div className="hp4-hscene__meta">+23.1%</div>
        </div>
      </div>

      <div className="hp4-hscene__foot">
        <span className="hp4-hscene__mono">{t('home.clickConvRev')}</span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   PRODUCT DASHBOARD — large-scale interface fragment
   ═══════════════════════════════════════════════════════════════════════════ */
function ProductDashboard() {
  const { t } = useTranslation();
  return (
    <div className="hp4-dash">
      <div className="hp4-dash__bar">
        <span className="hp4-dash__dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="hp4-dash__url">app.lehko.space/dashboard</span>
        <span className="hp4-dash__live"><i aria-hidden="true" />{t('home.live')}</span>
      </div>
      <div className="hp4-dash__body">
        {/* Stat tiles */}
        <div className="hp4-dash__tiles">
          <div className="hp4-dash__tile">
            <div className="hp4-dash__tile-k">{t('home.clicks')}</div>
            <div className="hp4-dash__tile-v">4,821</div>
          </div>
          <div className="hp4-dash__tile">
            <div className="hp4-dash__tile-k">{t('home.uniqueClicks')}</div>
            <div className="hp4-dash__tile-v">3,204</div>
          </div>
          <div className="hp4-dash__tile hp4-dash__tile--conv">
            <div className="hp4-dash__tile-k">{t('home.conversions')}</div>
            <div className="hp4-dash__tile-v">312</div>
          </div>
          <div className="hp4-dash__tile hp4-dash__tile--rev">
            <div className="hp4-dash__tile-k">{t('home.revenue')}</div>
            <div className="hp4-dash__tile-v">$2,140</div>
          </div>
        </div>

        {/* Chart */}
        <div className="hp4-dash__chart">
          <svg viewBox="0 0 600 100" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="hp4DashGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--hp4-purple)" stopOpacity="0.22" />
                <stop offset="100%" stopColor="var(--hp4-purple)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path fill="url(#hp4DashGrad)" d="M0,80 C60,74 120,68 180,60 C240,52 300,48 360,38 C420,28 480,22 540,14 L600,8 L600,100 L0,100 Z" />
            <path className="hp4-dash__chart-line" d="M0,80 C60,74 120,68 180,60 C240,52 300,48 360,38 C420,28 480,22 540,14 L600,8" />
          </svg>
        </div>

        {/* Table */}
        <div className="hp4-dash__table">
          <div className="hp4-dash__row hp4-dash__row--head">
            <span>{t('home.trackingLink')}</span><span>{t('home.clicks')}</span><span>{t('home.cr')}</span><span>{t('home.revenue')}</span>
          </div>
          <div className="hp4-dash__row">
            <span className="hp4-dash__link">/r/ig-story-jul</span><span>1,204</span><span>6.4%</span><span className="hp4-dash__rev">$640</span>
          </div>
          <div className="hp4-dash__row">
            <span className="hp4-dash__link">/r/fb-ads-jul</span><span>980</span><span>5.1%</span><span className="hp4-dash__rev">$512</span>
          </div>
          <div className="hp4-dash__row">
            <span className="hp4-dash__link">/r/tg-channel</span><span>744</span><span>4.3%</span><span className="hp4-dash__rev">$388</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════════════════════════ */
export default function HomePreview4() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const isUk = i18n.language === 'uk';
  const [menuOpen, setMenuOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(-1);

  /* SEO */
  useEffect(() => {
    document.title = 'Lehko — бачите кліки, бачите прибуток';
    const meta = document.querySelector('meta[name="description"]');
    const desc = isUk
      ? 'Lehko перетворює хаотичний трафік на зрозумілі гроші: клік → конверсія → дохід в одному інструменті.'
      : 'Lehko turns chaotic traffic into understandable money: click → conversion → revenue in one instrument.';
    if (meta) meta.setAttribute('content', desc);
  }, [isUk]);

  /* Reveal on scroll */
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.hp4-reveal'));
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const faqItems = useMemo(() => [1, 2, 3, 4, 5, 6, 7].map((n) => ({
    q: t(`home.faqQ${n}`), a: t(`home.faqA${n}`)
  })), [t]);

  const pricing = useMemo(() => ({
    starter: { name: t('home.planStarter'), price: t('home.planStarterPrice'), desc: t('home.planStarterDesc'), items: [1,2,3,4].map(i => t(`home.planStarterItem${i}`)), cta: t('home.planStarterAction') },
    pro: { name: t('home.planPro'), price: t('home.planProPrice'), desc: t('home.planProDesc'), items: [1,2,3,4,5,6].map(i => t(`home.planProItem${i}`)), cta: t('home.planProAction') },
    agency: { name: t('home.planAgency'), price: t('home.planAgencyPrice'), desc: t('home.planAgencyDesc'), items: [1,2,3,4,5].map(i => t(`home.planAgencyItem${i}`)), cta: t('home.navContacts') }
  }), [t]);

  return (
    <div className="hp4">
      <a href="#hp4-content" className="hp4-skip">{t('home.skipToContent')}</a>

      {/* ═══════════════════════════════════════════════════════════════════
          HEADER
          ═══════════════════════════════════════════════════════════════════ */}
      <header className="hp4-nav">
        <div className="hp4-wrap">
          <div className="hp4-nav__inner">
            <Link to="/" aria-label="Lehko"><BrandMark /></Link>
            <nav className="hp4-nav__links">
              <a href="#hp4-features" className="hp4-nav__link">{t('home.navFeatures')}</a>
              <a href="#hp4-pricing" className="hp4-nav__link">{t('home.navPricing')}</a>
              <Link to="/blog" className="hp4-nav__link">{t('common.blog')}</Link>
              <Link to="/guide" className="hp4-nav__link">{t('home.navGuide')}</Link>
              <a href="https://t.me/hodunkooo" target="_blank" rel="noopener noreferrer" className="hp4-nav__link">{t('home.navSupport')}</a>
            </nav>
            <div className="hp4-nav__actions">
              <button type="button" onClick={() => changeUserLanguage(isUk ? 'en' : 'uk')} className="hp4-lang-btn" aria-label={isUk ? 'English' : 'Українська'}>{isUk ? 'EN' : 'УКР'}</button>
              <button type="button" onClick={toggleTheme} className="hp4-icon-btn" aria-label={theme === 'dark' ? t('common.lightTheme') : t('common.darkTheme')}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
              <Link to="/login" className="hp4-btn hp4-btn--ghost hp4-btn--sm hp4-nav__signin">{t('home.signIn')}</Link>
              <Link to="/login?register=true" className="hp4-btn hp4-btn--primary hp4-btn--sm hp4-nav__cta">{t('home.startFree')}</Link>
              <button type="button" className="hp4-icon-btn hp4-nav__menu" onClick={() => setMenuOpen(v => !v)} aria-expanded={menuOpen} aria-controls="hp4-mobile-menu" aria-label={menuOpen ? t('common.close') : t('home.navFeatures')}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
            </div>
          </div>
        </div>
        {menuOpen && (
          <div className="hp4-nav__panel" id="hp4-mobile-menu">
            <div className="hp4-wrap">
              <a href="#hp4-features" className="hp4-nav__panel-link" onClick={() => setMenuOpen(false)}>{t('home.navFeatures')}</a>
              <a href="#hp4-pricing" className="hp4-nav__panel-link" onClick={() => setMenuOpen(false)}>{t('home.navPricing')}</a>
              <Link to="/blog" className="hp4-nav__panel-link" onClick={() => setMenuOpen(false)}>{t('common.blog')}</Link>
              <Link to="/guide" className="hp4-nav__panel-link" onClick={() => setMenuOpen(false)}>{t('home.navGuide')}</Link>
              <a href="https://t.me/hodunkooo" target="_blank" rel="noopener noreferrer" className="hp4-nav__panel-link" onClick={() => setMenuOpen(false)}>{t('home.navSupport')}</a>
              <div className="hp4-nav__panel-actions">
                <Link to="/login" className="hp4-btn hp4-btn--ghost hp4-btn--block" onClick={() => setMenuOpen(false)}>{t('home.signIn')}</Link>
                <Link to="/login?register=true" className="hp4-btn hp4-btn--primary hp4-btn--block" onClick={() => setMenuOpen(false)}>{t('home.startFree')}</Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main id="hp4-content">

        {/* ═════════════════════════════════════════════════════════════════
            HERO — massive typography + full-width product scene
            ═════════════════════════════════════════════════════════════════ */}
        <section className="hp4-hero">
          <div className="hp4-wrap">
            <span className="hp4-hero__eyebrow hp4-rise">LEHKO · TRACKING & ATTRIBUTION</span>
            <h1 className="hp4-hero__title hp4-rise hp4-rise--2">
              {t('home.heroLine1Before')}<span className="hp4-muted">{t('home.heroLine1Accent')}</span>{t('home.heroLine1After')}<br />
              {t('home.heroLine2Before')}<em>{t('home.heroLine2Accent')}</em>{t('home.heroLine2After')}
            </h1>
            <div className="hp4-hero__row hp4-rise hp4-rise--3">
              <p className="hp4-hero__sub">{t('home.previewSubline')}</p>
              <div className="hp4-hero__actions">
                <Link to="/login?register=true" className="hp4-btn hp4-btn--primary hp4-btn--lg">{t('home.previewCtaPrimary')}<ArrowRight size={18} /></Link>
                <Link to="/guide" className="hp4-btn hp4-btn--ghost hp4-btn--lg">{t('home.previewCtaSecondary')}</Link>
              </div>
            </div>
            <div className="hp4-hero__scene hp4-rise hp4-rise--3">
              <HeroScene />
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════
            PROBLEM / SOLUTION — visual contrast: chaos vs clarity
            ═════════════════════════════════════════════════════════════════ */}
        <section className="hp4-sec hp4-sec--split">
          <div className="hp4-wrap">
            <SecLabel num="01" label={t('home.trafficNotMoney')} />
          </div>
          <div className="hp4-split">
            <div className="hp4-split__side hp4-split__side--chaos hp4-reveal">
              <div className="hp4-split__inner">
                <h2 className="hp4-h2" style={{ marginBottom: '24px' }}>{t('home.problemTitle')}</h2>
                <p className="hp4-lead" style={{ marginBottom: '32px' }}>{t('home.problemLead')}</p>
                <div className="hp4-chaos">
                  {[t('home.budget1'), t('home.budget2'), t('home.budget3'), t('home.budget4'), t('home.budget5')].map((p, i) => (
                    <div key={i} className="hp4-chaos__item"><i /><span>{p}</span></div>
                  ))}
                </div>
              </div>
            </div>
            <div className="hp4-split__side hp4-split__side--clarity hp4-reveal hp4-reveal--d1">
              <div className="hp4-split__inner">
                <h2 className="hp4-h2" style={{ marginBottom: '24px' }}>{t('home.solutionTitle')}</h2>
                <p className="hp4-lead">{t('home.solutionLead')}</p>
                <div className="hp4-clarity">
                  <div className="hp4-clarity__flow">
                    <span className="hp4-clarity__node">{t('home.clicks')}</span>
                    <span className="hp4-clarity__arrow">→</span>
                    <span className="hp4-clarity__node">{t('home.conversions')}</span>
                    <span className="hp4-clarity__arrow">→</span>
                    <span className="hp4-clarity__node hp4-clarity__node--rev">{t('home.revenue')}</span>
                  </div>
                  <p className="hp4-clarity__quote">{t('home.valueProp')}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════
            PRODUCT DEMO — full-bleed dark section, large-scale interface
            ═════════════════════════════════════════════════════════════════ */}
        <section className="hp4-sec hp4-sec--dark">
          <div className="hp4-wrap">
            <SecLabel num="02" label={t('home.howItWorks')} />
            <div className="hp4-reveal" style={{ marginBottom: '48px' }}>
              <h2 className="hp4-h2" style={{ color: 'var(--hp4-bg)' }}>{t('home.productSectionTitle')}</h2>
              <p className="hp4-lead" style={{ color: 'var(--hp4-ink-2)', marginTop: '16px' }}>{t('home.productSectionLead')}</p>
            </div>
            <div className="hp4-reveal">
              <ProductDashboard />
            </div>
            <div className="hp4-code hp4-reveal">
              <p className="hp4-code__c">{'<!-- '}{t('home.addToSite')}{' -->'}</p>
              <p><span className="hp4-code__t">{'<script'}</span> <span className="hp4-code__a">src</span>=<span className="hp4-code__s">"https://cdn.lehko.space/pixel.js"</span></p>
              <p>{'        '}<span className="hp4-code__a">data-site-id</span>=<span className="hp4-code__s">"your-id"</span><span className="hp4-code__t">{'></script>'}</span></p>
              <p className="hp4-code__c">{'<!-- '}{t('home.thatsAll')}{' -->'}</p>
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════
            FEATURES — alternating horizontal rows, each unique
            ═════════════════════════════════════════════════════════════════ */}
        <section className="hp4-sec" id="hp4-features">
          <div className="hp4-wrap">
            <SecLabel num="03" label={t('home.whatYouCanTrack')} />
            <div className="hp4-reveal" style={{ marginBottom: '56px' }}>
              <h2 className="hp4-h2">{t('home.featuresSectionTitle')}</h2>
            </div>

            {/* Feature 1 — Tracking Links (visual right) */}
            <div className="hp4-frow hp4-reveal">
              <div className="hp4-frow__text">
                <span className="hp4-frow__k">01 / LINKS</span>
                <h3 className="hp4-frow__title">{t('home.featLinksTitle')}</h3>
                <p className="hp4-frow__desc">{t('home.featLinksDesc')}</p>
              </div>
              <div className="hp4-frow__visual">
                <div className="hp4-url-demo">
                  <b>go.lehko.space</b>/<span className="hp4-url-demo__sig">r</span>/ig-story-jul<br />
                  <span className="hp4-url-demo__sig">→</span> shop.example.com?ref=<b>ig-story-jul</b>
                </div>
              </div>
            </div>

            {/* Feature 2 — UTM Builder (visual left) */}
            <div className="hp4-frow hp4-frow--rev hp4-reveal">
              <div className="hp4-frow__visual">
                <div className="hp4-utm-demo">
                  <span className="hp4-utm-demo__chip">utm_source=<b>instagram</b></span>
                  <span className="hp4-utm-demo__chip">utm_medium=<b>story</b></span>
                  <span className="hp4-utm-demo__chip">utm_campaign=<b>july_sale</b></span>
                </div>
              </div>
              <div className="hp4-frow__text">
                <span className="hp4-frow__k">02 / UTM</span>
                <h3 className="hp4-frow__title">{t('home.featUtmTitle')}</h3>
                <p className="hp4-frow__desc">{t('home.featUtmDesc')}</p>
              </div>
            </div>

            {/* Feature 3 — Sources (visual right, large) */}
            <div className="hp4-frow hp4-reveal">
              <div className="hp4-frow__text">
                <span className="hp4-frow__k">03 / SOURCES</span>
                <h3 className="hp4-frow__title">{t('home.featSourcesTitle')}</h3>
                <p className="hp4-frow__desc">{t('home.featSourcesDesc')}</p>
              </div>
              <div className="hp4-frow__visual">
                <div className="hp4-src-demo">
                  {[{ n: t('home.googleAds'), v: '2,344' }, { n: t('home.facebook'), v: '1,590' }, { n: t('home.telegram'), v: '744' }].map((s, i) => (
                    <div key={i} className="hp4-src-demo__row"><i /><span>{s.n}</span><b>{s.v}</b></div>
                  ))}
                </div>
              </div>
            </div>

            {/* Feature 4 — Partners + Export (two smaller side by side) */}
            <div className="hp4-fdual hp4-reveal">
              <div className="hp4-fdual__cell">
                <span className="hp4-frow__k">04 / PARTNERS</span>
                <h3 className="hp4-frow__title" style={{ fontSize: '1.1rem' }}>{t('home.featAffiliateTitle')}</h3>
                <p className="hp4-frow__desc">{t('home.featAffiliateDesc')}</p>
                <div className="hp4-rel">
                  <span className="hp4-rel__node hp4-rel__node--hub">L</span><span className="hp4-rel__line" /><span className="hp4-rel__node">A</span><span className="hp4-rel__node">B</span><span className="hp4-rel__node">C</span>
                </div>
              </div>
              <div className="hp4-fdual__cell">
                <span className="hp4-frow__k">05 / EXPORT</span>
                <h3 className="hp4-frow__title" style={{ fontSize: '1.1rem' }}>{t('home.featSheetsTitle')}</h3>
                <p className="hp4-frow__desc">{t('home.featSheetsDesc')}</p>
                <div className="hp4-sheets">
                  <div className="hp4-sheets__row hp4-sheets__row--head"><span>link</span><span>clicks</span><span>rev</span></div>
                  <div className="hp4-sheets__row"><span>/r/ig-story</span><span>1,204</span><span>$640</span></div>
                  <div className="hp4-sheets__row"><span>/r/fb-ads</span><span>980</span><span>$512</span></div>
                </div>
              </div>
            </div>

            {/* Feature 6 — Attribution (full width) */}
            <div className="hp4-fwide hp4-reveal">
              <span className="hp4-frow__k">06 / ATTRIBUTION</span>
              <h3 className="hp4-frow__title">{t('home.attribTitle')}</h3>
              <p className="hp4-frow__desc" style={{ maxWidth: '56ch' }}>{t('home.attribDesc')}</p>
              <div className="hp4-attrib">
                <span className="hp4-attrib__mono">{t('home.clicks')}</span>
                <span className="hp4-attrib__path" />
                <span className="hp4-attrib__mono">{t('home.conversions')}</span>
                <span className="hp4-attrib__path" />
                <span className="hp4-attrib__val">$2,140</span>
              </div>
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════
            HOW IT WORKS — horizontal timeline
            ═════════════════════════════════════════════════════════════════ */}
        <section className="hp4-sec hp4-sec--alt">
          <div className="hp4-wrap">
            <SecLabel num="04" label={t('home.howTitle')} />
            <div className="hp4-reveal" style={{ marginBottom: '48px' }}>
              <h2 className="hp4-h2">{t('home.transformTitle')}</h2>
              <p className="hp4-lead" style={{ marginTop: '16px' }}>{t('home.transformLead')}</p>
            </div>

            <div className="hp4-timeline hp4-reveal">
              {[
                { n: '01', t: t('home.howStep1Title'), d: t('home.howStep1Desc') },
                { n: '02', t: t('home.howStep2Title'), d: t('home.howStep2Desc') },
                { n: '03', t: t('home.howStep3Title'), d: t('home.howStep3Desc') }
              ].map((step, i) => (
                <div key={i} className="hp4-timeline__step">
                  <div className="hp4-timeline__node">
                    <span className="hp4-timeline__n">{step.n}</span>
                    {i < 2 && <span className="hp4-timeline__connector" aria-hidden="true" />}
                  </div>
                  <div className="hp4-timeline__content">
                    <h3 className="hp4-timeline__t">{step.t}</h3>
                    <p className="hp4-timeline__d">{step.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════
            PRICING — horizontal comparison
            ═════════════════════════════════════════════════════════════════ */}
        <section className="hp4-sec" id="hp4-pricing">
          <div className="hp4-wrap">
            <SecLabel num="05" label={t('home.navPricing')} />
            <div className="hp4-reveal" style={{ marginBottom: '48px' }}>
              <h2 className="hp4-h2">{t('home.pricingTitle')}</h2>
            </div>

            <div className="hp4-pricing2 hp4-reveal">
              {/* Header row */}
              <div className="hp4-pricing2__row hp4-pricing2__row--head">
                <span className="hp4-pricing2__plan"></span>
                <span className="hp4-pricing2__plan hp4-pricing2__plan--starter">{pricing.starter.name}</span>
                <span className="hp4-pricing2__plan hp4-pricing2__plan--pro">{pricing.pro.name}<i>{t('home.planPopular')}</i></span>
                <span className="hp4-pricing2__plan hp4-pricing2__plan--agency">{pricing.agency.name}</span>
              </div>
              {/* Price row */}
              <div className="hp4-pricing2__row hp4-pricing2__row--price">
                <span className="hp4-pricing2__label"></span>
                <span className="hp4-pricing2__price">{pricing.starter.price}</span>
                <span className="hp4-pricing2__price hp4-pricing2__price--pro">{pricing.pro.price}<em>{t('home.perMonth')}</em></span>
                <span className="hp4-pricing2__price">{pricing.agency.price}<em>{t('home.perMonth')}</em></span>
              </div>
              {/* Description row */}
              <div className="hp4-pricing2__row hp4-pricing2__row--desc">
                <span className="hp4-pricing2__label"></span>
                <span className="hp4-pricing2__desc">{pricing.starter.desc}</span>
                <span className="hp4-pricing2__desc">{pricing.pro.desc}</span>
                <span className="hp4-pricing2__desc">{pricing.agency.desc}</span>
              </div>
              {/* Feature rows */}
              {[0,1,2,3,4,5].map(i => (
                <div key={i} className="hp4-pricing2__row">
                  <span className="hp4-pricing2__label">{i === 0 ? t('home.navFeatures') : ''}</span>
                  <span className="hp4-pricing2__check">{pricing.starter.items[i] ? <><Check size={14} />{pricing.starter.items[i]}</> : '—'}</span>
                  <span className="hp4-pricing2__check hp4-pricing2__check--pro">{pricing.pro.items[i] ? <><Check size={14} />{pricing.pro.items[i]}</> : '—'}</span>
                  <span className="hp4-pricing2__check">{pricing.agency.items[i] ? <><Check size={14} />{pricing.agency.items[i]}</> : '—'}</span>
                </div>
              ))}
              {/* CTA row */}
              <div className="hp4-pricing2__row hp4-pricing2__row--cta">
                <span className="hp4-pricing2__label"></span>
                <span><Link to="/login?register=true" className="hp4-btn hp4-btn--ghost hp4-btn--block">{pricing.starter.cta}</Link></span>
                <span><Link to="/login?register=true" className="hp4-btn hp4-btn--primary hp4-btn--block">{pricing.pro.cta}</Link></span>
                <span><a href="https://t.me/hodunkooo" target="_blank" rel="noopener noreferrer" className="hp4-btn hp4-btn--ghost hp4-btn--block">{pricing.agency.cta}</a></span>
              </div>
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════
            FAQ — asymmetric two-column
            ═════════════════════════════════════════════════════════════════ */}
        <section className="hp4-sec hp4-sec--tight hp4-sec--alt">
          <div className="hp4-wrap">
            <SecLabel num="—" label={t('common.faq')} />
            <div className="hp4-faq2 hp4-reveal">
              <div className="hp4-faq2__list">
                {faqItems.map((item, idx) => {
                  const open = faqOpen === idx;
                  return (
                    <div key={idx} className={`hp4-faq2__item${open ? ' is-open' : ''}`}>
                      <button type="button" className="hp4-faq2__q" aria-expanded={open} onClick={() => setFaqOpen(open ? -1 : idx)}>
                        <span className="hp4-faq2__qn">{String(idx + 1).padStart(2, '0')}</span>
                        <span className="hp4-faq2__qt">{item.q}</span>
                        <ChevronDown className="hp4-faq2__chevron" size={18} />
                      </button>
                      {open && <div className="hp4-faq2__a">{item.a}</div>}
                    </div>
                  );
                })}
              </div>
              <div className="hp4-faq2__help">
                <p className="hp4-faq2__help-t">{t('home.faqHelpTitle')}</p>
                <p className="hp4-faq2__help-d">{t('home.faqHelpDesc')}</p>
                <a href="https://t.me/hodunkooo" target="_blank" rel="noopener noreferrer" className="hp4-btn hp4-btn--ghost">{t('home.faqHelpBtn')}</a>
              </div>
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════
            FINAL CTA — strong finish with integrated product
            ═════════════════════════════════════════════════════════════════ */}
        <section className="hp4-final">
          <div className="hp4-wrap">
            <div className="hp4-final__grid hp4-reveal">
              <div className="hp4-final__copy">
                <h2 className="hp4-final__title">
                  {t('home.heroLine1Before')}<em>{t('home.heroLine1Accent')}</em>{t('home.heroLine1After')}<br />
                  {t('home.heroLine2Before')}<em>{t('home.heroLine2Accent')}</em>{t('home.heroLine2After')}
                </h2>
                <div className="hp4-final__actions">
                  <Link to="/login?register=true" className="hp4-btn hp4-btn--primary hp4-btn--lg">{t('home.previewCtaPrimary')}<ArrowRight size={18} /></Link>
                  <a href="https://t.me/hodunkooo" target="_blank" rel="noopener noreferrer" className="hp4-btn hp4-btn--ghost hp4-btn--lg">{t('home.talkToUs')}</a>
                </div>
                <p className="hp4-final__note">{t('home.register30secCardless')}</p>
              </div>
              <div className="hp4-final__visual">
                <div className="hp4-final__rev">$2,140</div>
                <div className="hp4-final__flow">
                  <span>{t('home.clicks')}</span><span className="hp4-final__arr">→</span><span>{t('home.conversions')}</span><span className="hp4-final__arr">→</span><span className="hp4-final__revlabel">{t('home.revenue')}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* ═════════════════════════════════════════════════════════════════
          FOOTER
          ═════════════════════════════════════════════════════════════════ */}
      <footer className="hp4-footer">
        <div className="hp4-wrap">
          <div className="hp4-footer__inner">
            <Link to="/" aria-label="Lehko"><BrandMark /></Link>
            <nav className="hp4-footer__links">
              <a href="#hp4-features">{t('home.navFeatures')}</a>
              <a href="#hp4-pricing">{t('home.navPricing')}</a>
              <Link to="/guide">{t('common.documentation')}</Link>
              <Link to="/terms">Terms</Link>
              <Link to="/privacy">Privacy</Link>
              <Link to="/refund">Refund</Link>
              <a href="https://t.me/hodunkooo" target="_blank" rel="noopener noreferrer">{t('home.navSupport')}</a>
            </nav>
            <span className="hp4-footer__copy">© 2026 Lehko. {t('common.allRightsReserved')}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}