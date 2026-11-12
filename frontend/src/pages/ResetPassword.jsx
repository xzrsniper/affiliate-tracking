import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, KeyRound } from 'lucide-react';
import api from '../config/api.js';
import PublicLayout from '../components/PublicLayout.jsx';

export default function ResetPassword() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();

  const token = searchParams.get('token');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      setError(t('resetPassword.missingToken'));
    }
  }, [token, t]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 8) {
      setError(t('settings.passwordMinLength'));
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(t('settings.passwordsMismatch'));
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/auth/reset-password', {
        token,
        new_password: newPassword
      });
      setSuccess(true);
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === 'EXPIRED_TOKEN') {
        setError(t('resetPassword.expired'));
      } else if (code === 'INVALID_TOKEN') {
        setError(t('resetPassword.invalid'));
      } else {
        setError(err.response?.data?.error || t('resetPassword.error'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout hideFooter>
      <div className="p6-simple">
        <div className="p6-simple__card">
          {success ? (
            <>
              <div className="p6-simple__icon p6-simple__icon--ok">
                <CheckCircle2 size={28} />
              </div>
              <h1 className="p6-simple__title">{t('resetPassword.successTitle')}</h1>
              <p className="p6-simple__text">{t('resetPassword.successDesc')}</p>
              <div className="p6-simple__actions">
                <Link to="/login" className="p6-btn p6-btn--primary p6-btn--block">
                  {t('login.signIn')}
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="p6-simple__icon">
                <KeyRound size={28} />
              </div>
              <h1 className="p6-simple__title">{t('resetPassword.newPasswordTitle')}</h1>
              <p className="p6-simple__text">{t('resetPassword.title')}</p>

              <form onSubmit={handleSubmit} className="p6-form" style={{ marginTop: 26, textAlign: 'left' }}>
                {error && <div className="p6-form-error">{error}</div>}

                <div className="p6-field">
                  <label htmlFor="newPassword" className="p6-label">{t('settings.newPassword')}</label>
                  <input
                    id="newPassword"
                    type="password"
                    required
                    minLength={8}
                    className="p6-input"
                    placeholder={t('settings.newPasswordPlaceholder')}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>

                <div className="p6-field">
                  <label htmlFor="confirmPassword" className="p6-label">{t('settings.confirmPassword')}</label>
                  <input
                    id="confirmPassword"
                    type="password"
                    required
                    minLength={8}
                    className="p6-input"
                    placeholder={t('settings.confirmPasswordPlaceholder')}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !token}
                  className="p6-btn p6-btn--primary p6-btn--block"
                >
                  {loading ? t('login.pleaseWait') : t('resetPassword.setPassword')}
                </button>

                <div style={{ textAlign: 'center' }}>
                  <Link to="/login" className="p6-link" style={{ fontSize: '0.86rem' }}>
                    {t('login.backToLogin')}
                  </Link>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
