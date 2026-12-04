import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, Trash2 } from 'lucide-react';
import PublicLayout from '../components/PublicLayout.jsx';

export default function DataDeletion() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const code = (searchParams.get('code') || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 32);

  useEffect(() => {
    document.title = `${t('dataDeletion.title')} — Lehko`;
  }, [t]);

  return (
    <PublicLayout>
      <div className="p6-simple">
        <div className="p6-simple__card p6-simple__card--wide" style={{ textAlign: 'left' }}>
          <div className={`p6-simple__icon${code ? ' p6-simple__icon--ok' : ''}`}>
            {code ? <ShieldCheck size={28} /> : <Trash2 size={28} />}
          </div>
          <h1 className="p6-simple__title">{t('dataDeletion.title')}</h1>

          {code && (
            <div className="p6-note p6-note--ok">
              <strong>{t('dataDeletion.doneTitle')}</strong>
              <div className="p6-note__sub">{t('dataDeletion.doneText')}</div>
              <div className="p6-note__sub">{t('dataDeletion.codeLabel')} <code>{code}</code></div>
            </div>
          )}

          <p className="p6-simple__text">{t('dataDeletion.intro')}</p>
          <p className="p6-simple__text">{t('dataDeletion.whatWeStore')}</p>

          <h2 className="p6-order__title" style={{ marginTop: 22 }}>{t('dataDeletion.howTitle')}</h2>
          <ol className="p6-simple__text" style={{ listStyle: 'decimal', paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <li>{t('dataDeletion.step1')}</li>
            <li>{t('dataDeletion.step2')}</li>
            <li>{t('dataDeletion.step3')}</li>
          </ol>

          <p className="p6-simple__text">{t('dataDeletion.timing')}</p>

          <div className="p6-simple__actions">
            <Link to="/privacy" className="p6-btn p6-btn--ghost p6-btn--block">{t('dataDeletion.privacyLink')}</Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
