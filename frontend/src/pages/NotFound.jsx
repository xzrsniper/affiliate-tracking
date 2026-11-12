import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../config/api.js';
import PublicLayout from '../components/PublicLayout.jsx';
import { ArrowRight, BookOpen, Home } from 'lucide-react';

export default function NotFound() {
  const { t } = useTranslation();
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);

  useEffect(() => {
    document.title = t('notFound.documentTitle');
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex, nofollow');
    return () => {
      robots.setAttribute('content', 'index, follow');
    };
  }, [t]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadingPosts(true);
      try {
        const res = await api.get('/api/blog', { params: { sort: 'popular' } });
        const list = res.data?.posts || [];
        const sorted = [...list].sort((a, b) => (b.view_count || 0) - (a.view_count || 0));
        if (!cancelled) setPosts(sorted.slice(0, 5));
      } catch {
        if (!cancelled) setPosts([]);
      } finally {
        if (!cancelled) setLoadingPosts(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <PublicLayout>
      <section className="p6-page">
        <div className="p6-nf">
          <span className="p6-eyebrow">Lehko</span>
          <p className="p6-nf__code">404</p>
          <h1 className="p6-nf__title">{t('notFound.title')}</h1>
          <p className="p6-nf__sub">{t('notFound.subtitle')}</p>

          <div className="p6-nf__actions">
            <Link to="/login?register=true" className="p6-btn p6-btn--primary">
              {t('notFound.ctaTryFree')}
              <span className="p6-btn__dot"><ArrowRight size={14} /></span>
            </Link>
            <Link to="/" className="p6-btn p6-btn--ghost">
              <Home size={16} />
              {t('notFound.backHome')}
            </Link>
          </div>

          <div className="p6-nf__articles">
            <div className="p6-nf__articles-head">
              <BookOpen size={18} />
              <h2>{t('notFound.bestArticles')}</h2>
            </div>
            {loadingPosts && <p className="p6-page__muted">{t('common.loading')}</p>}
            {!loadingPosts && posts.length === 0 && (
              <p className="p6-page__muted">
                {t('notFound.noArticlesYet')}{' '}
                <Link to="/blog" className="p6-link">{t('notFound.allArticles')}</Link>
              </p>
            )}
            {!loadingPosts && posts.length > 0 && (
              <ul className="p6-nf__list">
                {posts.map((post) => (
                  <li key={post.id}>
                    <Link to={`/blog/${post.slug}`} className="p6-nf__link">
                      <span>{post.title}</span>
                      <ArrowRight size={15} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {!loadingPosts && posts.length > 0 && (
              <Link to="/blog" className="p6-nf__all">
                {t('notFound.allArticles')}
                <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
