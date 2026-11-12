import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, ShieldX, Loader2 } from 'lucide-react';
import api from '../config/api.js';
import PublicLayout from '../components/PublicLayout.jsx';

export default function ConfirmPasswordChange() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [status, setStatus] = useState('verifying'); // verifying | success | invalid | expired
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('invalid');
      setErrorMessage(t('confirmPasswordChange.invalid'));
      return;
    }

    let cancelled = false;
    api.get('/api/auth/confirm-password-change', { params: { token } })
      .then(() => {
        if (cancelled) return;
        setStatus('success');
      })
      .catch((err) => {
        if (cancelled) return;
        const code = err.response?.data?.code;
        if (code === 'EXPIRED_TOKEN') {
          setStatus('expired');
          setErrorMessage(t('confirmPasswordChange.expired'));
        } else {
          setStatus('invalid');
          setErrorMessage(err.response?.data?.error || t('confirmPasswordChange.invalid'));
        }
      });

    return () => { cancelled = true; };
  }, [token, t]);

  const isError = status === 'invalid' || status === 'expired';

  return (
    <PublicLayout hideFooter>
      <div className="p6-simple">
        <div className="p6-simple__card">
          <div className={`p6-simple__icon${status === 'success' ? ' p6-simple__icon--ok' : ''}${isError ? ' p6-simple__icon--err' : ''}`}>
            {status === 'verifying' && <Loader2 size={28} className="p6-spinner" />}
            {status === 'success' && <ShieldCheck size={28} />}
            {isError && <ShieldX size={28} />}
          </div>

          <h1 className="p6-simple__title">{t('confirmPasswordChange.title')}</h1>

          {status === 'verifying' && (
            <p className="p6-simple__text">{t('confirmPasswordChange.verifying')}</p>
          )}
          {status === 'success' && (
            <p className="p6-simple__text">{t('confirmPasswordChange.success')}</p>
          )}
          {isError && (
            <p className="p6-simple__text p6-simple__text--err">{errorMessage}</p>
          )}

          <div className="p6-simple__actions">
            {status === 'success' ? (
              <Link to="/login" className="p6-btn p6-btn--primary p6-btn--block">
                {t('login.signIn')}
              </Link>
            ) : isError ? (
              <Link to="/settings" className="p6-btn p6-btn--primary p6-btn--block">
                {t('confirmPasswordChange.backToSettings')}
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
