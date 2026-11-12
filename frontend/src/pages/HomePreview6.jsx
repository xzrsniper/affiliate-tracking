import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Sun,
  Moon,
  Menu,
  X,
  XCircle,
  Instagram,
  Facebook,
  Youtube,
  Linkedin,
  Send,
  Music2,
  Play,
  Zap,
  Target,
  ShieldCheck,
  Globe,
  Sparkles,
  Link2,
  Tag,
  Users,
  FileSpreadsheet,
  Code,
  ShoppingBag,
  Megaphone,
  Briefcase
} from 'lucide-react';
import { changeUserLanguage } from '../i18n.js';
import { useTheme } from '../context/ThemeContext.jsx';
import '../styles/home-preview-6.css';

/**
 * PHASE 6.0 — FULL PAGE (light)
 * Route: /home-preview/6
 * Style: inspired by kryga.ua — light lavender, purple accent, huge display type,
 *        floating words, large radii. Not a 1:1 copy.
 * Content: reused from the previous Lehko home design.
 */

/* ── Logo ──────────────────────────────────────────────────────────────── */
function Logo({ className }) {
  return (
    <>
      <img src="/logo-light.png" alt="Lehko" className={`${className} p6-logo--light`} />
      <img src="/logo-on-dark.png" alt="Lehko" className={`${className} p6-logo--dark`} />
    </>
  );
}

/* ── Hero dashboard visual ─────────────────────────────────────────────── */
const SOURCES = [
  { name: 'Meta Ads', Icon: Facebook, clicks: '1,240', revenue: '$3,420', romi: '340%', tone: 'blue' },
  { name: 'Google Ads', Icon: Globe, clicks: '980', revenue: '$2,180', romi: '280%', tone: 'green' },
  { name: 'TikTok Ads', Icon: Music2, clicks: '760', revenue: '$1,540', romi: '210%', tone: 'pink' },
  { name: 'Telegram Ads', Icon: Send, clicks: '420', revenue: '$860', romi: '-40%', tone: 'red' }
];

const FLOATING_WORDS = ['clicks', 'revenue', 'ROAS', 'attribution', 'traffic', 'profit'];

const MARQUEE = ['Google Ads', 'Meta', 'TikTok', 'Instagram', 'Telegram', 'Snapchat', 'YouTube', 'LinkedIn', 'Pinterest', 'Email'];

const CAPABILITIES = [
  { key: 1, Icon: Link2 },
  { key: 2, Icon: Tag },
  { key: 3, Icon: Target },
  { key: 4, Icon: Users },
  { key: 5, Icon: FileSpreadsheet },
  { key: 6, Icon: Code }
];

const WHO = [
  { key: 1, Icon: ShoppingBag },
  { key: 2, Icon: Megaphone },
  { key: 3, Icon: Briefcase }
];

function DashboardVisual() {
  const { t } = useTranslation();
  return (
    <div className="p6-dash" aria-hidden="true">
      <div className="p6-dash__glow" />
      <div className="p6-dash__card">
        <div className="p6-dash__head">
          <span className="p6-dash__title">{t('home.p6DashTitle')}</span>
          <span className="p6-dash__live">● {t('home.p6DashLive')}</span>
        </div>
        <div className="p6-dash__cols">
          <span>{t('home.p6DashSource')}</span>
          <span>{t('home.p6DashClicks')}</span>
          <span>{t('home.p6DashRevenue')}</span>
          <span>{t('home.p6DashRomi')}</span>
        </div>
        {SOURCES.map(({ name, Icon, clicks, revenue, romi, tone }, i) => (
          <div key={name} className="p6-dash__row" style={{ animationDelay: `${i * 0.12}s` }}>
            <span className="p6-dash__src">
              <span className={`p6-dash__icon p6-dash__icon--${tone}`}><Icon size={14} /></span>
              {name}
            </span>
            <span className="p6-dash__num">{clicks}</span>
            <span className="p6-dash__num">{revenue}</span>
            <span className={`p6-dash__romi p6-dash__romi--${tone}`}>{romi}</span>
          </div>
        ))}
        <div className="p6-dash__total">
          <span>{t('home.p6DashTotal')}</span>
          <span className="p6-dash__num">3,400</span>
          <span className="p6-dash__num">$8,000</span>
          <span className="p6-dash__romi p6-dash__romi--violet">258%</span>
        </div>
      </div>
      <div className="p6-dash__chip p6-dash__chip--1">{t('home.p6DashChipRoi')}</div>
      <div className="p6-dash__chip p6-dash__chip--2">{t('home.p6DashChipClicks')}</div>
    </div>
  );
}

/* ── Split visuals ─────────────────────────────────────────────────────── */
function ProofVisual() {
  return (
    <div className="p6-vis p6-vis--proof">
      <div className="p6-proof">
        <div className="p6-proof__head">
          <span className="p6-proof__title">Attribution</span>
          <span className="p6-proof__live">● Live</span>
        </div>
        <span className="p6-proof__label">Revenue attributed</span>
        <div className="p6-proof__value">
          $12,480
          <span className="p6-proof__trend">+38%</span>
        </div>
        <svg className="p6-proof__chart" viewBox="0 0 320 90" preserveAspectRatio="none">
          <defs>
            <linearGradient id="p6proof" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(53,0,205,0.32)" />
              <stop offset="100%" stopColor="rgba(53,0,205,0)" />
            </linearGradient>
          </defs>
          <path d="M0,74 L40,66 L80,70 L120,52 L160,56 L200,34 L240,38 L280,18 L320,22 L320,90 L0,90 Z" fill="url(#p6proof)" />
          <path d="M0,74 L40,66 L80,70 L120,52 L160,56 L200,34 L240,38 L280,18 L320,22" fill="none" stroke="#3500cd" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="p6-proof__sources">
          <span className="p6-proof__src"><i className="p6-proof__dot p6-proof__dot--blue" />Meta <b>$5,240</b></span>
          <span className="p6-proof__src"><i className="p6-proof__dot p6-proof__dot--green" />Google <b>$3,880</b></span>
          <span className="p6-proof__src"><i className="p6-proof__dot p6-proof__dot--pink" />TikTok <b>$2,240</b></span>
        </div>
      </div>
      <div className="p6-proof__chip">100% attributed</div>
    </div>
  );
}

function AccuracyVisual() {
  const rows = [
    ['Day 1', '356', '167', '47%', 'low'],
    ['Day 2', '340', '180', '53%', 'low'],
    ['Day 3', '236', '146', '62%', 'mid'],
    ['Day 4', '355', '355', '100%', 'high'],
    ['Day 5', '367', '364', '99%', 'high'],
    ['Day 6', '334', '334', '100%', 'high']
  ];
  return (
    <div className="p6-vis p6-vis--accuracy">
      <div className="p6-acc">
        <div className="p6-acc__head">
          <span className="p6-acc__dot p6-acc__dot--g" />
          <span className="p6-acc__dot p6-acc__dot--b" />
        </div>
        {rows.map(([d, a, b, pct, tone]) => (
          <div key={d} className="p6-acc__row">
            <span className="p6-acc__day">{d}</span>
            <span className="p6-acc__num">{a}</span>
            <span className="p6-acc__num">{b}</span>
            <span className={`p6-acc__pct p6-acc__pct--${tone}`}>{pct}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CampaignVisual() {
  const rows = [
    { name: 'Summer Sale', spend: '$1,240', revenue: '$5,208', roas: '4.2x', tone: 'high' },
    { name: 'Retargeting', spend: '$860', revenue: '$2,666', roas: '3.1x', tone: 'high' },
    { name: 'New Arrivals', spend: '$720', revenue: '$1,728', roas: '2.4x', tone: 'mid' },
    { name: 'Brand Awareness', spend: '$540', revenue: '$972', roas: '1.8x', tone: 'low' }
  ];
  return (
    <div className="p6-vis p6-vis--campaign">
      <div className="p6-camp">
        <div className="p6-camp__head">
          <span>Campaign</span>
          <span>Spend</span>
          <span>Revenue</span>
          <span>ROAS</span>
        </div>
        {rows.map(({ name, spend, revenue, roas, tone }) => (
          <div key={name} className={`p6-camp__row p6-camp__row--${tone}`}>
            <span className="p6-camp__name">{name}</span>
            <span className="p6-camp__num">{spend}</span>
            <span className="p6-camp__num">{revenue}</span>
            <span className={`p6-camp__roas p6-camp__roas--${tone}`}>{roas}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function RevenueVisual() {
  const channels = [
    { name: 'Meta Ads', value: 42, amount: '$5,240', tone: 'blue' },
    { name: 'Google Ads', value: 31, amount: '$3,880', tone: 'green' },
    { name: 'TikTok Ads', value: 18, amount: '$2,240', tone: 'pink' },
    { name: 'Telegram Ads', value: 9, amount: '$1,120', tone: 'red' }
  ];
  return (
    <div className="p6-vis p6-vis--revenue">
      <div className="p6-rev">
        <div className="p6-rev__head">
          <span className="p6-rev__title">Revenue by channel</span>
          <span className="p6-rev__total">$12,480</span>
        </div>
        {channels.map(({ name, value, amount, tone }) => (
          <div key={name} className="p6-rev__row">
            <div className="p6-rev__meta">
              <span className="p6-rev__name">{name}</span>
              <span className="p6-rev__amount">{amount}</span>
            </div>
            <div className="p6-rev__bar">
              <span className={`p6-rev__fill p6-rev__fill--${tone}`} style={{ width: `${value}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function UtmVisual() {
  return (
    <div className="p6-vis p6-vis--utm">
      <div className="p6-utm">
        <span className="p6-utm__globe"><Globe size={16} /></span>
        <span className="p6-utm__field">&utm_medium</span>
        <span className="p6-utm__block">
          <X size={16} />
        </span>
      </div>
    </div>
  );
}

function ReliefVisual() {
  const platforms = [Facebook, Globe, Music2, Send];
  return (
    <div className="p6-vis p6-vis--relief">
      <div className="p6-relief-vis">
        <div className="p6-relief-vis__chaos">
          {platforms.map((Icon, i) => (
            <span key={i} className={`p6-relief-vis__card p6-relief-vis__card--${i + 1}`}>
              <Icon size={16} />
            </span>
          ))}
        </div>
        <span className="p6-relief-vis__arrow">→</span>
        <div className="p6-relief-vis__clean">
          <span className="p6-relief-vis__check"><Check size={20} /></span>
          <span className="p6-relief-vis__label">One dashboard</span>
        </div>
      </div>
    </div>
  );
}

/* ── How-it-works steps ────────────────────────────────────────────────── */
function HowSteps() {
  const { t } = useTranslation();
  const [active, setActive] = useState(1);

  const steps = [
    { n: 1, label: t('home.p6Step1'), desc: t('home.p6Step1Desc') },
    { n: 2, label: t('home.p6Step2'), desc: t('home.p6Step2Desc') },
    { n: 3, label: t('home.p6Step3'), desc: t('home.p6Step3Desc') }
  ];

  return (
    <div className="p6-how__grid">
      <ol className="p6-steps">
        {steps.map((s) => (
          <li
            key={s.n}
            className={`p6-steps__item${active === s.n ? ' is-active' : ''}`}
            onMouseEnter={() => setActive(s.n)}
            onFocus={() => setActive(s.n)}
            tabIndex={0}
          >
            <span className="p6-steps__num">{s.n}.</span>
            <div className="p6-steps__body">
              <span className="p6-steps__label">{s.label}</span>
              {s.desc && active === s.n && (
                <p className="p6-steps__desc">{s.desc}</p>
              )}
            </div>
          </li>
        ))}
      </ol>

      <div className="p6-how__visual">
        <AccuracyVisual />
      </div>
    </div>
  );
}

/* ── Page ──────────────────────────────────────────────────────────────── */
export default function HomePreview6() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const isUk = i18n.language === 'uk';
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.title = 'Lehko — Phase 6 · Full Page';
  }, []);

  return (
    <div className="p6">
      {/* Nav */}
      <header className="p6-nav">
        <div className="p6-nav__inner">
          <nav className="p6-nav__links p6-nav__links--left">
            <a href="#features" className="p6-nav__link">{t('home.navFeatures')}</a>
            <a href="#how" className="p6-nav__link">{t('home.howTitle')}</a>
            <a href="#pricing" className="p6-nav__link">{t('home.navPricing')}</a>
          </nav>

          <Link to="/" className="p6-nav__brand" aria-label="Lehko">
            <Logo className="p6-nav__logo" />
          </Link>

          <div className="p6-nav__actions">
            <button type="button" onClick={() => changeUserLanguage(isUk ? 'en' : 'uk')} className="p6-lang">{isUk ? 'EN' : 'УКР'}</button>
            <button type="button" onClick={toggleTheme} className="p6-icon" aria-label={theme === 'dark' ? t('common.lightTheme') : t('common.darkTheme')}>
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <Link to="/login" className="p6-nav__signin">{t('home.signIn')}</Link>
            <Link to="/login?register=true" className="p6-btn p6-btn--primary p6-btn--sm p6-nav__cta">
              {t('home.startFree')}
              <span className="p6-btn__dot"><ArrowUpRight size={14} /></span>
            </Link>
            <button type="button" className="p6-icon p6-nav__menu" onClick={() => setMenuOpen((v) => !v)} aria-label="Menu">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="p6-mobile">
            <a href="#features" className="p6-mobile__link" onClick={() => setMenuOpen(false)}>{t('home.navFeatures')}</a>
            <a href="#how" className="p6-mobile__link" onClick={() => setMenuOpen(false)}>{t('home.howTitle')}</a>
            <a href="#pricing" className="p6-mobile__link" onClick={() => setMenuOpen(false)}>{t('home.navPricing')}</a>
            <a href="#faq" className="p6-mobile__link" onClick={() => setMenuOpen(false)}>FAQ</a>
            <Link to="/blog" className="p6-mobile__link" onClick={() => setMenuOpen(false)}>{t('common.blog')}</Link>
            <Link to="/guide" className="p6-mobile__link" onClick={() => setMenuOpen(false)}>{t('home.navGuide')}</Link>
            <div className="p6-mobile__actions">
              <Link to="/login" className="p6-btn p6-btn--ghost p6-btn--block" onClick={() => setMenuOpen(false)}>{t('home.signIn')}</Link>
              <Link to="/login?register=true" className="p6-btn p6-btn--primary p6-btn--block" onClick={() => setMenuOpen(false)}>{t('home.startFree')}</Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="p6-hero">
        <div className="p6-hero__bg" aria-hidden="true">
          <span className="p6-blob p6-blob--1" />
          <span className="p6-blob p6-blob--2" />
          <span className="p6-blob p6-blob--3" />
          {FLOATING_WORDS.map((w, i) => (
            <span key={w} className={`p6-float p6-float--${i + 1}`}>{w}</span>
          ))}
        </div>

        <div className="p6-hero__inner">
          <div className="p6-hero__copy">
            <span className="p6-badge p6-rise">
              <Sparkles size={13} />
              {t('home.p6Badge')}
            </span>

            <h1 className="p6-hero__title p6-rise p6-rise--2">
              {t('home.heroLine1Before')}
              <span className="p6-hero__muted">{t('home.heroLine1Accent')}</span>
              {t('home.heroLine1After')}
              <br />
              {t('home.heroLine2Before')}
              <em>{t('home.heroLine2Accent')}</em>
              {t('home.heroLine2After')}
            </h1>

            <p className="p6-hero__sub p6-rise p6-rise--3">{t('home.previewSubline')}</p>

            <div className="p6-hero__actions p6-rise p6-rise--4">
              <Link to="/login?register=true" className="p6-btn p6-btn--primary p6-btn--lg">
                {t('home.previewCtaPrimary')}
                <span className="p6-btn__dot"><ArrowUpRight size={16} /></span>
              </Link>
              <Link to="/guide" className="p6-btn p6-btn--ghost p6-btn--lg">
                <Play size={16} />
                {t('home.previewCtaSecondary')}
              </Link>
            </div>

            <ul className="p6-hero__checks p6-rise p6-rise--5">
              {[t('home.p6Check1'), t('home.p6Check2'), t('home.p6Check3')].map((c) => (
                <li key={c}>
                  <Check size={15} />
                  <span>{c}</span>
                </li>
              ))}
            </ul>

          </div>

          <div className="p6-hero__visual p6-rise p6-rise--3">
            <DashboardVisual />
          </div>
        </div>

        {/* Platform marquee */}
        <div className="p6-marquee" aria-hidden="true">
          <div className="p6-marquee__track">
            <div className="p6-marquee__group">
              {[...MARQUEE, ...MARQUEE].map((label, i) => (
                <span key={i} className="p6-marquee__item">{label}</span>
              ))}
            </div>
            <div className="p6-marquee__group">
              {[...MARQUEE, ...MARQUEE].map((label, i) => (
                <span key={`b${i}`} className="p6-marquee__item">{label}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Proof */}
      <section id="proof" className="p6-section p6-split">
        <div className="p6-split__copy">
          <span className="p6-eyebrow">{t('home.p6ProofEyebrow')}</span>
          <h2 className="p6-h2">{t('home.p6ProofTitle')}</h2>
          <p className="p6-split__desc">{t('home.p6ProofDesc')}</p>
        </div>
        <div className="p6-split__visual">
          <ProofVisual />
        </div>
      </section>

      {/* Revenue */}
      <section className="p6-section p6-split p6-split--reverse">
        <div className="p6-split__copy">
          <span className="p6-eyebrow">{t('home.p6RevenueEyebrow')}</span>
          <h2 className="p6-h2">{t('home.p6RevenueTitle')}</h2>
          <p className="p6-split__desc">{t('home.p6RevenueDesc')}</p>
        </div>
        <div className="p6-split__visual">
          <RevenueVisual />
        </div>
      </section>

      {/* Campaign */}
      <section className="p6-section p6-split">
        <div className="p6-split__copy">
          <span className="p6-eyebrow">{t('home.p6CampaignEyebrow')}</span>
          <h2 className="p6-h2">{t('home.p6CampaignTitle')}</h2>
          <p className="p6-split__desc">{t('home.p6CampaignDesc')}</p>
        </div>
        <div className="p6-split__visual">
          <CampaignVisual />
        </div>
      </section>

      {/* Relief */}
      <section className="p6-section p6-split p6-split--reverse">
        <div className="p6-split__copy">
          <span className="p6-eyebrow">{t('home.p6ReliefEyebrow')}</span>
          <h2 className="p6-h2">{t('home.p6ReliefTitle')}</h2>
          <p className="p6-split__desc">{t('home.p6ReliefDesc')}</p>
          <ul className="p6-relief">
            {[1, 2, 3, 4, 5].map((n) => (
              <li key={n}>
                <XCircle size={18} />
                <span>{t(`home.p6Relief${n}`)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="p6-split__visual">
          <ReliefVisual />
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="p6-section p6-how">
        <div className="p6-how__head">
          <div>
            <span className="p6-eyebrow">{t('home.p6HowEyebrow')}</span>
            <h2 className="p6-h2 p6-h2--wide">{t('home.p6HowTitle')}</h2>
          </div>
          <div className="p6-how__aside">
            <p className="p6-how__desc">{t('home.p6HowDesc')}</p>
            <Link to="/guide" className="p6-btn p6-btn--ghost">
              {t('home.p6HowLearnMore')}
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        <HowSteps />
      </section>

      {/* Capabilities */}
      <section id="features" className="p6-section">
        <div className="p6-section__head p6-section__head--center">
          <span className="p6-eyebrow">{t('home.p6CapabilitiesEyebrow')}</span>
          <h2 className="p6-h2">{t('home.p6CapabilitiesTitle')}</h2>
        </div>
        <div className="p6-caps">
          {CAPABILITIES.map(({ key, Icon }) => (
            <article key={key} className="p6-cap">
              <span className="p6-cap__icon"><Icon size={20} /></span>
              <h3 className="p6-cap__title">{t(`home.p6Cap${key}Title`)}</h3>
              <p className="p6-cap__desc">{t(`home.p6Cap${key}Desc`)}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Who it's for */}
      <section className="p6-section p6-who">
        <div className="p6-section__head">
          <span className="p6-eyebrow">{t('home.p6WhoEyebrow')}</span>
          <h2 className="p6-h2 p6-h2--wide">{t('home.p6WhoTitle')}</h2>
        </div>
        <div className="p6-who__grid">
          {WHO.map(({ key, Icon }) => (
            <article key={key} className="p6-who__card">
              <span className="p6-who__icon"><Icon size={22} /></span>
              <h3 className="p6-who__title">{t(`home.p6Who${key}Title`)}</h3>
              <p className="p6-who__desc">{t(`home.p6Who${key}Desc`)}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="p6-section p6-pricing">
        <div className="p6-section__head p6-section__head--center">
          <span className="p6-eyebrow">{t('home.p6PricingEyebrow')}</span>
          <h2 className="p6-h2">{t('home.p6PricingTitle')}</h2>
          <p className="p6-pricing__desc">{t('home.p6PricingDesc')}</p>
        </div>
        <div className="p6-plans">
          {[1, 2, 3].map((n) => {
            const features = t(`home.p6Plan${n}Features`).split('|');
            return (
              <article key={n} className={`p6-plan${n === 2 ? ' p6-plan--featured' : ''}`}>
                {n === 2 && <span className="p6-plan__badge">{t('home.p6Plan2Badge')}</span>}
                <h3 className="p6-plan__name">{t(`home.p6Plan${n}Name`)}</h3>
                <div className="p6-plan__price">
                  <strong>{t(`home.p6Plan${n}Price`)}</strong>
                  <span>{t(`home.p6Plan${n}Period`)}</span>
                </div>
                <p className="p6-plan__desc">{t(`home.p6Plan${n}Desc`)}</p>
                <ul className="p6-plan__features">
                  {features.map((f) => (
                    <li key={f}><Check size={15} /> {f}</li>
                  ))}
                </ul>
                <Link to="/login?register=true" className={`p6-btn ${n === 2 ? 'p6-btn--primary' : 'p6-btn--ghost'} p6-btn--block`}>
                  {t(`home.p6Plan${n}Cta`)}
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="p6-section p6-faq">
        <div className="p6-section__head p6-section__head--center">
          <span className="p6-eyebrow">{t('home.p6FaqEyebrow')}</span>
          <h2 className="p6-h2">{t('home.p6FaqTitle')}</h2>
        </div>
        <div className="p6-faq__list">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <details key={n} className="p6-faq__item">
              <summary className="p6-faq__q">
                <span>{t(`home.faqQ${n}`)}</span>
                <ChevronDown size={18} className="p6-faq__chev" />
              </summary>
              <p className="p6-faq__a">{t(`home.faqA${n}`)}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section id="cta" className="p6-cta">
        <div className="p6-cta__inner">
          <div className="p6-cta__glow" aria-hidden="true" />
          <div className="p6-cta__content">
            <div className="p6-cta__copy">
              <h2 className="p6-cta__title">{t('home.p6FinalTitle')}</h2>
              <p className="p6-cta__sub">{t('home.p6FinalSubtitle')}</p>
            </div>
            <div className="p6-cta__side">
              <div className="p6-cta__actions">
                <Link to="/login?register=true" className="p6-btn p6-btn--light p6-btn--lg">
                  {t('home.p6FinalButton')}
                  <span className="p6-btn__dot p6-btn__dot--dark"><ArrowUpRight size={16} /></span>
                </Link>
                <Link to="/guide" className="p6-btn p6-btn--outline-light p6-btn--lg">{t('home.previewCtaSecondary')}</Link>
              </div>
              <div className="p6-cta__trust">
                <span><ShieldCheck size={15} /> {t('home.p6Check2')}</span>
                <span><Zap size={15} /> {t('home.p6Check1')}</span>
                <span><Target size={15} /> {t('home.p6Check3')}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="p6-footer">
        <div className="p6-footer__inner">
          <div className="p6-footer__brand">
            <Logo className="p6-footer__logo" />
          </div>
          <nav className="p6-footer__links">
            <Link to="/blog">{t('common.blog')}</Link>
            <Link to="/guide">{t('home.navGuide')}</Link>
            <Link to="/terms">{t('common.terms')}</Link>
            <Link to="/privacy">{t('common.privacy')}</Link>
          </nav>
          <div className="p6-footer__meta">
            <Link to="/home-preview/5" className="p6-footer__back">← All concepts</Link>
            <span>Phase 6.0 · Full Page</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
