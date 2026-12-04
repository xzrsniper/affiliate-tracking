import { Link } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Settings, FileCode, MessageCircle, ExternalLink, Check } from 'lucide-react';
import PublicLayout from '../components/PublicLayout.jsx';
import SiteEditableText from '../components/SiteEditableText.jsx';
import api from '../config/api.js';
import { applyClientSeo } from '../utils/seo.js';
import { webPageSchema, breadcrumbSchema } from '../utils/structuredData.js';

const TELEGRAM_URL = import.meta.env.VITE_TELEGRAM_USERNAME
  ? `https://t.me/${import.meta.env.VITE_TELEGRAM_USERNAME}`
  : 'https://t.me/hodunkooo';

export default function Guide() {
  const { t } = useTranslation();
  const apiBase = typeof window !== 'undefined' ? window.location.origin : '';
  const [pageContent, setPageContent] = useState({});

  const loadPageContent = useCallback(async () => {
    try {
      const res = await api.get('/api/page-content/guide');
      if (res.data?.content) setPageContent(res.data.content);
    } catch {
      setPageContent({});
    }
  }, []);

  useEffect(() => {
    loadPageContent();
  }, [loadPageContent]);

  useEffect(() => {
    const handler = (e) => {
      if (e.detail?.page === 'guide') loadPageContent();
    };
    window.addEventListener('lehko-page-content-refresh', handler);
    return () => window.removeEventListener('lehko-page-content-refresh', handler);
  }, [loadPageContent]);

  const contentText = (section, key, fallback) => pageContent?.[section]?.[key]?.content || fallback;

  useEffect(() => {
    const seoTitle = contentText('seo', 'title', t('guide.guideTitle'));
    const seoDescription = contentText('seo', 'description', t('guide.heroDesc'));
    applyClientSeo({
      title: seoTitle,
      description: seoDescription,
      pathName: '/guide',
      jsonLd: [
        webPageSchema({ name: seoTitle, description: seoDescription, path: '/guide' }),
        breadcrumbSchema([
          { name: 'Lehko', path: '/' },
          { name: seoTitle, path: '/guide' }
        ])
      ]
    });
  }, [pageContent, t]);

  const cards = [
    {
      key: 'install',
      icon: Settings,
      title: t('guide.installTitle'),
      description: t('guide.installDesc'),
      to: '/setup',
      external: false
    },
    {
      key: 'api',
      icon: FileCode,
      title: t('guide.apiTitle'),
      description: t('guide.apiDesc'),
      to: `${apiBase}/api`,
      external: true
    },
    {
      key: 'telegram',
      icon: MessageCircle,
      title: t('guide.telegramTitle'),
      description: t('guide.telegramDesc'),
      to: TELEGRAM_URL,
      external: true
    }
  ];

  return (
    <PublicLayout>
      <div className="p6-page">
        <header className="p6-page__head" style={{ textAlign: 'center' }}>
          <span className="p6-eyebrow" style={{ justifyContent: 'center' }}>
            <SiteEditableText page="guide" section="hero" fieldKey="badge" value={contentText('hero', 'badge', t('guide.trackerBadge'))} as="span" />
          </span>
          <h1 className="p6-page__title" style={{ margin: '0 auto' }}>
            <SiteEditableText
              page="guide"
              section="hero"
              fieldKey="title"
              value={contentText('hero', 'title', `${t('guide.heroLine1Before')} ${t('guide.heroLine1Highlight')} ${t('guide.heroLine2')}`)}
              as="span"
            />
          </h1>
          <p className="p6-page__sub" style={{ margin: '18px auto 0' }}>
            <SiteEditableText page="guide" section="hero" fieldKey="description" value={contentText('hero', 'description', t('guide.heroDesc'))} multiline as="span" />
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 28, flexWrap: 'wrap' }}>
            <Link to="/setup" className="p6-btn p6-btn--primary p6-btn--lg">
              <SiteEditableText page="guide" section="hero" fieldKey="primary_cta" value={contentText('hero', 'primary_cta', t('guide.watchVideoTutorial'))} as="span" />
            </Link>
            <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="p6-btn p6-btn--ghost p6-btn--lg">
              <SiteEditableText page="guide" section="hero" fieldKey="secondary_cta" value={contentText('hero', 'secondary_cta', t('guide.readFullDocs'))} as="span" />
            </a>
          </div>
        </header>

        <div className="p6-section" style={{ paddingTop: 0 }}>
          {/* Progress */}
          <section style={{ maxWidth: 900, margin: '0 auto 40px', padding: '22px 26px', borderRadius: 22, background: 'var(--p6-surface)', border: '1px solid var(--p6-line)', boxShadow: '0 20px 50px -34px rgba(11,11,31,0.35)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--p6-ink)' }}>{t('guide.setupProgress')}</span>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--p6-accent)' }}>{t('guide.setupProgressValue')}</span>
            </div>
            <div style={{ height: 8, borderRadius: 999, background: 'var(--p6-surface-2)', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: '33%', borderRadius: 999, background: 'linear-gradient(90deg, #6a4bff, #3500cd)' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 12, textAlign: 'center', fontSize: '0.75rem', color: 'var(--p6-ink-3)' }}>
              <span style={{ color: 'var(--p6-accent)', fontWeight: 600 }}>{t('guide.progressPixelInstalled')}</span>
              <span>{t('guide.progressCreateLink')}</span>
              <span>{t('guide.progressFirstConversion')}</span>
            </div>
          </section>

          {/* Cards */}
          <section className="p6-caps" style={{ maxWidth: 1100, margin: '0 auto 40px' }}>
            {cards.map((card) => {
              const Icon = card.icon;
              const content = (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                    <span className="p6-cap__icon" style={{ marginBottom: 0 }}><Icon size={20} /></span>
                    <span style={{ borderRadius: 999, background: 'var(--p6-accent-soft)', color: 'var(--p6-accent)', padding: '4px 10px', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                      {card.key === 'install' ? `${t('guide.step')} 1` : card.key === 'api' ? `${t('guide.step')} 2` : `${t('guide.step')} 3`}
                    </span>
                  </div>
                  <h2 className="p6-cap__title" style={{ fontSize: '1.15rem' }}>{card.title}</h2>
                  <p className="p6-cap__desc" style={{ flex: 1 }}>{card.description}</p>
                  <ul style={{ display: 'flex', flexDirection: 'column', gap: 8, margin: '16px 0 20px', fontSize: '0.86rem', color: 'var(--p6-ink-2)' }}>
                    <li style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}><Check size={16} style={{ color: 'var(--p6-accent)', flexShrink: 0, marginTop: 2 }} />{t('guide.cardTip1')}</li>
                    <li style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}><Check size={16} style={{ color: 'var(--p6-accent)', flexShrink: 0, marginTop: 2 }} />{t('guide.cardTip2')}</li>
                  </ul>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--p6-accent)', fontWeight: 600, fontSize: '0.9rem' }}>
                    {card.key === 'install' && t('guide.installLink')}
                    {card.key === 'api' && t('guide.apiLink')}
                    {card.key === 'telegram' && t('guide.telegramLink')}
                    {card.external && <ExternalLink size={16} />}
                  </span>
                </>
              );

              if (card.external) {
                return (
                  <a key={card.key} href={card.to} target="_blank" rel="noopener noreferrer" className="p6-cap" style={{ display: 'flex', flexDirection: 'column' }}>
                    {content}
                  </a>
                );
              }

              return (
                <Link key={card.key} to={card.to} className="p6-cap" style={{ display: 'flex', flexDirection: 'column' }}>
                  {content}
                </Link>
              );
            })}
          </section>

          {/* FAQ */}
          <section style={{ maxWidth: 900, margin: '0 auto' }}>
            <h3 className="p6-h2" style={{ fontSize: 'clamp(1.4rem, 2.6vw, 2rem)', marginBottom: 20 }}>
              <SiteEditableText page="guide" section="faq" fieldKey="title" value={contentText('faq', 'title', t('guide.faqTitle'))} as="span" />
            </h3>
            <div className="p6-faq__list" style={{ margin: 0 }}>
              {[t('guide.faqQ1'), t('guide.faqQ2'), t('guide.faqQ3'), t('guide.faqQ4')].map((q) => (
                <div key={q} className="p6-faq__item" style={{ padding: '18px 22px' }}>
                  <p style={{ fontFamily: 'var(--p6-font-display)', fontSize: '1rem', fontWeight: 500 }}>{q}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}
