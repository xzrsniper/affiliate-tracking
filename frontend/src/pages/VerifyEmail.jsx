import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MailCheck, MailX, Loader2 } from 'lucide-react';
import api from '../config/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import PublicLayout from '../components/PublicLayout.jsx';

export default function VerifyEmail() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const token = searchParams.get('token');

  const [status, setStatus] = useState('verifying'); // verifying | success | invalid | expired
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('invalid');
      setErrorMessage(t('login.verifyEmailInvalid'));
      return;
    }

    let cancelled = false;
    api.get('/api/auth/verify-email', { params: { token } })
      .then((res) => {
        if (cancelled) return;
        const { token: jwt, user } = res.data;
        login(jwt, user);
        setStatus('success');
        setTimeout(() => navigate('/dashboard', { replace: true }), 1500);
      })
      .catch((err) => {
        if (cancelled) return;
        const code = err.response?.data?.code;
        const msg = err.response?.data?.error || t('login.verifyEmailInvalid');
        if (code === 'EXPIRED_TOKEN') {
          setStatus('expired');
          setErrorMessage(t('login.verifyEmailExpired'));
        } else {
          setStatus('invalid');
          setErrorMessage(msg);
        }
      });

    return () => { cancelled = true; };
  }, [token, login, navigate, t]);

  const isError = status === 'invalid' || status === 'expired';

  return (
    <PublicLayout hideFooter>
      <div className="p6-simple">
        <div className="p6-simple__card">
          <div className={`p6-simple__icon${status === 'success' ? ' p6-simple__icon--ok' : ''}${isError ? ' p6-simple__icon--err' : ''}`}>
            {status === 'verifying' && <Loader2 size={28} className="p6-spinner" />}
            {status === 'success' && <MailCheck size={28} />}
            {isError && <MailX size={28} />}
          </div>

          <h1 className="p6-simple__title">{t('login.verifyEmailTitle')}</h1>

          {status === 'verifying' && (
            <p className="p6-simple__text">{t('login.verifyEmailVerifying')}</p>
          )}
          {status === 'success' && (
            <p className="p6-simple__text">{t('login.verifyEmailSuccess')}</p>
          )}
          {isError && (
            <p className="p6-simple__text p6-simple__text--err">{errorMessage}</p>
          )}

          {isError && (
            <div className="p6-simple__actions">
              <Link to="/login" className="p6-btn p6-btn--primary p6-btn--block">
                {t('login.backToLogin')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
