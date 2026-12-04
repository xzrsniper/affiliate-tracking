import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../config/api.js';
import PublicLayout from '../components/PublicLayout.jsx';
import { applyClientSeo } from '../utils/seo.js';
import { articleSchema, breadcrumbSchema } from '../utils/structuredData.js';
import { Eye, Clock, ArrowRight } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || '';
const TELEGRAM_SUPPORT = `https://t.me/${import.meta.env.VITE_TELEGRAM_USERNAME || 'hodunkooo'}`;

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

function decodeHtmlEntities(maybeEscapedHtml) {
  if (!maybeEscapedHtml) return '';
  if (!maybeEscapedHtml.includes('<') && !maybeEscapedHtml.includes('>')) return maybeEscapedHtml;
  const textarea = document.createElement('textarea');
  textarea.innerHTML = maybeEscapedHtml;
  return textarea.value || '';
}

/**
 * Page already renders post.title as the only <h1>. Demote any <h1> in the body
 * to <h2> so the outline is valid (one h1 per page) and headings get correct styles.
 */
function normalizeBlogBodyHtml(html) {
  if (!html) return '';
  return html
    .replace(/<h1(\s[^>]*)?>/gi, '<h2$1>')
    .replace(/<\/h1>/gi, '</h2>');
}

export default function BlogPost() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const isUk = i18n.language === 'uk';
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!slug) return;
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/api/blog/${encodeURIComponent(slug)}`);
        if (!cancelled && res.data?.success) setPost(res.data.post);
      } catch (e) {
        if (!cancelled) setError(e.response?.status === 404 ? t('blog.notFound') : (e.response?.data?.error || t('blog.errorLoad')));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [slug, t]);

  useEffect(() => {
    if (!post) return;
    const description = (post.excerpt || post.title || '').replace(/\s+/g, ' ').trim();
    applyClientSeo({
      title: `${post.title} | lehko.space`,
      description,
      pathName: `/blog/${post.slug}`,
      image: post.featured_image || null,
      type: 'article',
      publishedTime: post.published_at || post.created_at || undefined,
      modifiedTime: post.updated_at || post.published_at || undefined,
      author: post.author_name || undefined,
      jsonLd: [
        articleSchema({
          headline: post.title,
          description,
          slug: post.slug,
          image: post.featured_image || null,
          publishedTime: post.published_at || post.created_at || undefined,
          modifiedTime: post.updated_at || post.published_at || undefined,
          author: post.author_name || undefined
        }),
        breadcrumbSchema([
          { name: 'Lehko', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: post.title, path: `/blog/${post.slug}` }
        ])
      ]
    });
  }, [post]);

  useEffect(() => {
    if (loading) return;
    if (post && !error) return;
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex, nofollow');
  }, [error, post, loading]);

  const imageSrc = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `${API_BASE.replace(/\/$/, '')}${url.startsWith('/') ? url : '/' + url}`;
  };

  if (loading) {
    return (
      <PublicLayout>
        <div className="p6-simple">
          <p className="p6-page__muted">{t('common.loading')}</p>
        </div>
      </PublicLayout>
    );
  }

  if (error || !post) {
    return (
      <PublicLayout>
        <div className="p6-simple">
          <div className="p6-simple__card">
            <p className="p6-page__error">{error || t('blog.notFound')}</p>
            <div className="p6-simple__actions">
              <Link to="/blog" className="p6-btn p6-btn--primary p6-btn--block">
                {t('blog.backToBlog')}
              </Link>
            </div>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const decodedBody = normalizeBlogBodyHtml(decodeHtmlEntities(post.body));
  const readMin = readingTime(decodedBody);

  return (
    <PublicLayout>
      <article className="p6-article">
        <div className="p6-article__head">
          <Link to="/blog" className="p6-article__back">
            <ArrowRight size={14} style={{ transform: 'rotate(180deg)' }} />
            {t('blog.backToBlog')}
          </Link>
          <h1 className="p6-article__title">{post.title}</h1>
          <div className="p6-article__meta">
            {post.author_name && <span>{post.author_name}</span>}
            <span>{formatDate(post.published_at || post.created_at, isUk ? 'uk' : 'en')}</span>
            <span><Eye size={14} /> {(post.view_count || 0).toLocaleString()}</span>
            <span><Clock size={14} /> {readMin} {isUk ? 'хв читання' : 'min read'}</span>
          </div>
        </div>

        {post.featured_image && (
          <div className="p6-article__hero">
            <img
              src={imageSrc(post.featured_image)}
              alt={post.title || ''}
              loading="lazy"
              decoding="async"
            />
          </div>
        )}

        <div
          className="p6-content p6-article__body"
          dangerouslySetInnerHTML={{ __html: decodedBody || '' }}
        />

        <div className="p6-cta-band">
          <div className="p6-cta-band__inner">
            <div className="p6-cta-band__text">
              <h2>{t('home.readyScale')}</h2>
              <p>{t('home.register30secCardless')}</p>
            </div>
            <div className="p6-cta-band__actions">
              <Link to="/login?register=true" className="p6-btn p6-btn--light">
                {t('home.startFree')}
                <span className="p6-btn__dot"><ArrowRight size={14} /></span>
              </Link>
              <a href={TELEGRAM_SUPPORT} target="_blank" rel="noopener noreferrer" className="p6-btn p6-btn--outline-light">
                {t('blog.articleEndCtaContact')}
              </a>
            </div>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
