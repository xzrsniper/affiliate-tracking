import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../config/api.js';
import PublicLayout from '../components/PublicLayout.jsx';
import SiteEditableText from '../components/SiteEditableText.jsx';
import { applyClientSeo } from '../utils/seo.js';
import { webPageSchema, breadcrumbSchema } from '../utils/structuredData.js';
import { MessageCircle, Eye, Clock, ArrowRight } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || '';

function formatDate(d, locale) {
  if (!d) return '';
  return new Date(d).toLocaleDateString(locale === 'uk' ? 'uk-UA' : 'en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function readingTime(text) {
  if (!text) return 0;
  const words = text.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export default function Blog() {
  const { t, i18n } = useTranslation();
  const isUk = i18n.language === 'uk';
  const [sort, setSort] = useState('latest');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pageContent, setPageContent] = useState({});

  const loadPageContent = useCallback(async () => {
    try {
      const res = await api.get('/api/page-content/blog');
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
      if (e.detail?.page === 'blog') loadPageContent();
    };
    window.addEventListener('lehko-page-content-refresh', handler);
    return () => window.removeEventListener('lehko-page-content-refresh', handler);
  }, [loadPageContent]);

  const contentText = (section, key, fallback) => pageContent?.[section]?.[key]?.content || fallback;

  useEffect(() => {
    const seoTitle = contentText('seo', 'title', t('blog.title'));
    const seoDescription = contentText('seo', 'description', t('blog.ctaText'));
    applyClientSeo({
      title: seoTitle,
      description: seoDescription,
      pathName: '/blog',
      jsonLd: [
        webPageSchema({ name: seoTitle, description: seoDescription, path: '/blog', type: 'CollectionPage' }),
        breadcrumbSchema([
          { name: 'Lehko', path: '/' },
          { name: seoTitle, path: '/blog' }
        ])
      ]
    });
  }, [pageContent, t]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/api/blog', { params: { sort: sort === 'popular' ? 'popular' : 'latest' } });
        if (!cancelled && res.data?.success) setPosts(res.data.posts || []);
      } catch (e) {
        if (!cancelled) setError(e.response?.data?.error || t('blog.errorLoad'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [sort, t]);

  const popularPosts = [...posts].sort((a, b) => (b.view_count || 0) - (a.view_count || 0)).slice(0, 5);
  const latestPosts = [...posts].slice(0, 5);

  const imageSrc = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `${API_BASE.replace(/\/$/, '')}${url.startsWith('/') ? url : '/' + url}`;
  };

  return (
    <PublicLayout>
      <section className="p6-page">
        <div className="p6-page__inner">
          <div className="p6-page__head">
            <span className="p6-eyebrow">{t('common.blog')}</span>
            <h1 className="p6-h1">
              <SiteEditableText page="blog" section="hero" fieldKey="title" value={contentText('hero', 'title', t('blog.title'))} as="span" />
            </h1>
          </div>

          {loading && <p className="p6-page__muted">{t('common.loading')}</p>}
          {error && <p className="p6-page__error">{error}</p>}

          {!loading && !error && (
            <div className="p6-blog-grid">
              {/* Main feed */}
              <div className="p6-blog-feed">
                {posts.length === 0 ? (
                  <p className="p6-page__muted">{t('blog.noPosts')}</p>
                ) : (
                  posts.map((post) => (
                    <article key={post.id} className="p6-blog-post">
                      {post.featured_image && (
                        <Link to={`/blog/${post.slug}`} className="p6-blog-post__thumb">
                          <img
                            src={imageSrc(post.featured_image)}
                            alt={post.title || ''}
                            loading="lazy"
                            decoding="async"
                          />
                        </Link>
                      )}
                      <div className="p6-blog-post__body">
                        <Link to={`/blog/${post.slug}`} className="p6-blog-post__title">
                          {post.title}
                        </Link>
                        <div className="p6-blog-post__meta">
                          {post.author_name && <span>{post.author_name}</span>}
                          <span>{formatDate(post.published_at || post.created_at, isUk ? 'uk' : 'en')}</span>
                          <span><MessageCircle size={13} /> 0</span>
                          <span><Eye size={13} /> {(post.view_count || 0).toLocaleString()}</span>
                          <span><Clock size={13} /> {readingTime(post.excerpt)} {isUk ? 'хв' : 'min'}</span>
                        </div>
                        {post.excerpt && (
                          <p className="p6-blog-post__excerpt">{post.excerpt}</p>
                        )}
                      </div>
                    </article>
                  ))
                )}
              </div>

              {/* Sidebar */}
              <aside className="p6-blog-side">
                <div className="p6-blog-side__card">
                  <div className="p6-blog-side__tabs">
                    <button
                      type="button"
                      onClick={() => setSort('popular')}
                      className={`p6-blog-side__tab${sort === 'popular' ? ' is-active' : ''}`}
                    >
                      {t('blog.popular')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSort('latest')}
                      className={`p6-blog-side__tab${sort === 'latest' ? ' is-active' : ''}`}
                    >
                      {t('blog.latest')}
                    </button>
                  </div>
                  <div className="p6-blog-side__list">
                    {(sort === 'popular' ? popularPosts : latestPosts).map((p) => (
                      <div key={p.id} className="p6-blog-side__item">
                        <Link to={`/blog/${p.slug}`} className="p6-blog-side__link">
                          {p.title}
                        </Link>
                        <div className="p6-blog-side__meta">
                          {formatDate(p.published_at || p.created_at, isUk ? 'uk' : 'en')} · {p.view_count || 0} {isUk ? 'переглядів' : 'views'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p6-blog-cta">
                  <p>
                    <SiteEditableText page="blog" section="sidebar" fieldKey="cta_text" value={contentText('sidebar', 'cta_text', t('blog.ctaText'))} multiline as="span" />
                  </p>
                  <Link to="/login">
                    <SiteEditableText page="blog" section="sidebar" fieldKey="cta_button" value={contentText('sidebar', 'cta_button', t('blog.ctaButton'))} as="span" />
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
