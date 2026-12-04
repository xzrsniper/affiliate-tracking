import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle, ArrowLeft, DollarSign } from 'lucide-react';
import { getRefCode } from '../utils/tracking';
import PublicLayout from '../components/PublicLayout.jsx';

export default function Success() {
  const { t, i18n } = useTranslation();
  const [searchParams] = useSearchParams();
  const [orderValue, setOrderValue] = useState(0);
  const [orderId, setOrderId] = useState('');
  const [refCode, setRefCode] = useState('');

  useEffect(() => {
    // Отримуємо параметри з URL
    const value = searchParams.get('value') || searchParams.get('total') || '0';
    const id = searchParams.get('orderId') || searchParams.get('order_id') || `ORDER-${Date.now()}`;

    setOrderValue(parseFloat(value) || 0);
    setOrderId(id);

    // Hard 14-day attribution (getRefCode clears expired / immortal storage)
    const storedRefCode = getRefCode() || '';

    setRefCode(storedRefCode);

    // Встановлюємо ORDER_VALUE для tracker.js
    if (window.TRACKER_CONFIG) {
      window.TRACKER_CONFIG.ORDER_VALUE = parseFloat(value) || 0;
    }

    // Встановлюємо data-атрибут для витягування суми
    document.body.setAttribute('data-order-value', value);

    // Якщо tracker.js вже завантажений, викликаємо конверсію вручну ТІЛЬКИ якщо автоматичне не спрацювало
    // Використовуємо більшу затримку (2000ms), щоб автоматичне відстеження точно встигло завершитися
    // Автоматичне відстеження викликається через 500ms, тому 2000ms дає достатньо часу
    if (window.AffiliateTracker && storedRefCode) {
      setTimeout(() => {
        // Додаткова перевірка - чи не вже відстежено автоматично
        const normalizedId = id.replace(/^(ORDER[-_]?|INV[-_]?|INVOICE[-_]?|TRANS[-_]?|TXN[-_]?)/i, '').match(/\d+/)?.[0] || id;
        const rawId = id;

        // Перевіряємо всі варіанти order_id
        const checkIfAlreadyTracked = () => {
          try {
            const currentUrl = window.location.href.split('?')[0];
            const urlHash = currentUrl.length.toString(36).substring(0, 8);
            const keysToCheck = [
              'conv_' + urlHash + '_' + normalizedId,
              'conv_' + urlHash + '_' + rawId,
              'conv_' + urlHash + '_generic'
            ];

            for (const key of keysToCheck) {
              if (sessionStorage.getItem(key) || document.cookie.includes(key + '=')) {
                return true;
              }
            }
          } catch (e) {
            // Ignore errors
          }
          return false;
        };

        // Перевіряємо глобальний прапорець автоматичного відстеження
        const automaticCompleted = window.AffiliateTracker._automaticConversionCompleted || false;

        // Якщо вже відстежено автоматично, не викликаємо ручне відстеження
        if (automaticCompleted || checkIfAlreadyTracked()) {
          console.log('[Success Page] Conversion already tracked automatically, skipping manual call');
          return;
        }

        // Викликаємо ручне відстеження тільки якщо автоматичне не спрацювало
        const result = window.AffiliateTracker.trackConversionManually(parseFloat(value) || 0, id);
        // Handle both sync and async returns
        if (result && typeof result.then === 'function') {
          result.catch((err) => {
            console.warn('[Success Page] Manual conversion tracking error:', err);
          });
        }
      }, 2000); // Збільшена затримка до 2000ms для гарантії
    }
  }, [searchParams]);

  return (
    <PublicLayout hideFooter>
      <div className="p6-simple">
        <div className="p6-simple__card p6-simple__card--wide">
          <div className="p6-simple__icon p6-simple__icon--ok">
            <CheckCircle size={30} />
          </div>

          <h1 className="p6-simple__title">{t('success.title')}</h1>
          <p className="p6-simple__text">{t('success.subtitle')}</p>

          <div className="p6-order">
            <h2 className="p6-order__title">
              <DollarSign size={18} />
              {t('success.orderDetails')}
            </h2>
            <div className="p6-order__row">
              <span className="p6-order__label">{t('success.orderNumber')}</span>
              <code className="p6-order__code">{orderId}</code>
            </div>
            <div className="p6-order__row">
              <span className="p6-order__label">{t('success.orderAmount')}</span>
              <span className="p6-order__amount">${orderValue.toFixed(2)}</span>
            </div>
            <div className="p6-order__row">
              <span className="p6-order__label">{t('success.date')}</span>
              <span className="p6-order__value">
                {new Date().toLocaleString(i18n.language === 'uk' ? 'uk-UA' : 'en-US')}
              </span>
            </div>
          </div>

          {refCode ? (
            <div className="p6-note p6-note--ok">
              <p>
                <strong>{t('success.trackingActive')}</strong> {t('success.referralCode')}: <code>{refCode}</code>
              </p>
              <p className="p6-note__sub">{t('success.trackingActiveDesc')}</p>
            </div>
          ) : (
            <div className="p6-note p6-note--warn">
              <p>
                <strong>{t('success.testingTitle')}</strong> {t('success.testingDesc')} <code>?ref=YOUR_CODE</code>.
              </p>
              <p className="p6-note__sub">
                {t('success.example')}: <code>/success?ref=ABC123&value=99.99</code>
              </p>
            </div>
          )}

          <div className="p6-simple__actions">
            <Link to="/dashboard" className="p6-btn p6-btn--primary p6-btn--block">
              <ArrowLeft size={16} />
              {t('success.backToDashboard')}
            </Link>
          </div>

          {process.env.NODE_ENV === 'development' && (
            <details className="p6-debug">
              <summary>{t('success.debugInfo')}</summary>
              <div className="p6-debug__body">
                <div>Order ID: {orderId}</div>
                <div>Order Value: ${orderValue.toFixed(2)}</div>
                <div>Ref Code: {refCode || t('success.notFound')}</div>
                <div>URL: {window.location.href}</div>
                <div>Tracker Available: {window.AffiliateTracker ? t('success.yes') : t('success.no')}</div>
              </div>
            </details>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
