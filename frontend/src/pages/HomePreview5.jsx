import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import '../styles/home-preview-5.css';

/**
 * LEHKO — PHASE 5.0 · CONCEPT COMPARISON
 * Route: /home-preview/5
 * Shows three Hero concepts side by side for comparison.
 */

const CONCEPTS = [
  {
    id: 'a',
    title: 'A · Cinematic Product',
    desc: 'Тёмная глубокая сцена. Фиолетовый как источник света. Крупная продуктовая композиция в центре. Элементы появляются последовательно.',
    tags: ['Dark', 'Depth', 'Light', 'Product-first']
  },
  {
    id: 'b',
    title: 'B · Editorial Precision',
    desc: 'Светлая нейтральная основа. Смелая типографика. Асимметричная композиция. Продуктовые элементы интегрированы в editorial-макет.',
    tags: ['Light', 'Typography', 'Asymmetric', 'Editorial']
  },
  {
    id: 'c',
    title: 'C · Attribution Experience',
    desc: 'Визуальное переживание атрибуции. Путь от источника к доходу показан как продуктовая сцена. Сильный контраст и движение.',
    tags: ['Dark', 'Motion', 'Attribution', 'Flow']
  }
];

export default function HomePreview5() {
  const { t } = useTranslation();

  return (
    <div className="hp5-compare">
      <div className="hp5-compare__wrap">
        <div className="hp5-compare__head">
          <Link to="/" className="hp5-compare__back">← Lehko</Link>
          <span className="hp5-compare__label">Phase 5.0 · Hero Concepts</span>
        </div>

        <h1 className="hp5-compare__title">
          Three directions.<br />
          One <em>Lehko</em>.
        </h1>
        <p className="hp5-compare__sub">
          Три принципиально разных подхода к Hero. Выберите концепцию, которая лучше всего передаёт характер продукта.
        </p>

        <div className="hp5-compare__grid">
          {CONCEPTS.map((c) => (
            <Link key={c.id} to={`/home-preview/5/${c.id}`} className="hp5-compare__card">
              <div className="hp5-compare__card-preview">
                <span className="hp5-compare__card-letter">{c.id.toUpperCase()}</span>
              </div>
              <div className="hp5-compare__card-body">
                <h2 className="hp5-compare__card-title">{c.title}</h2>
                <p className="hp5-compare__card-desc">{c.desc}</p>
                <div className="hp5-compare__card-tags">
                  {c.tags.map((tag) => (
                    <span key={tag} className="hp5-compare__card-tag">{tag}</span>
                  ))}
                </div>
                <span className="hp5-compare__card-cta">
                  Open concept <ArrowRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="hp5-compare__note">
          <p>Все концепции используют одинаковый контент: заголовок «Бачите кліки. Але чи бачите ви прибуток?», подзаголовок, CTA и навигацию.</p>
          <p>Отличается только визуальная подача и композиция Hero.</p>
        </div>
      </div>
    </div>
  );
}