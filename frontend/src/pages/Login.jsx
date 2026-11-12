import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Lock, Check } from 'lucide-react';
import api from '../config/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { PublicLogo } from '../components/PublicLayout.jsx';

const ENV_GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export default function Login() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  // Спершу з env; якщо порожній — підтягуємо з /api/config/public (щоб продакшн працював без VITE_* при білді)
  const [resolvedGoogleClientId, setResolvedGoogleClientId] = useState(() => {
    const id = (ENV_GOOGLE_CLIENT_ID || '').trim();
    return id && id !== 'YOUR_GOOGLE_CLIENT_ID' ? id : '';
  });

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(searchParams.get('register') === 'true');
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleScriptLoaded, setGoogleScriptLoaded] = useState(false);
  const [publicConfigFetched, setPublicConfigFetched] = useState(false);
  const [showCheckEmail, setShowCheckEmail] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [emailNotVerifiedEmail, setEmailNotVerifiedEmail] = useState('');

  // Використовуємо ref для зберігання актуальних значень
  const loginRef = useRef(login);
  const navigateRef = useRef(navigate);

  // Оновлюємо ref при зміні
  useEffect(() => {
    loginRef.current = login;
    navigateRef.current = navigate;
  }, [login, navigate]);

  // Якщо в білді немає VITE_GOOGLE_CLIENT_ID — беремо з бекенду (GOOGLE_CLIENT_ID_PUBLIC на сервері)
  useEffect(() => {
    if (publicConfigFetched || resolvedGoogleClientId) return;
    let cancelled = false;
    if (import.meta.env.DEV) console.log('🔍 Fetching Google Client ID from /api/config/public...');
    api.get('/api/config/public')
      .then((res) => {
        if (cancelled) return;
        const id = (res.data?.googleClientId || '').trim();
        if (id) {
          setResolvedGoogleClientId(id);
          if (import.meta.env.DEV) console.log('✅ Google Client ID resolved');
        }
      })
      .catch((err) => {
        if (import.meta.env.DEV) console.error('❌ Failed to fetch Google Client ID:', err);
      })
      .finally(() => {
        if (!cancelled) setPublicConfigFetched(true);
      });
    return () => { cancelled = true; };
  }, [publicConfigFetched, resolvedGoogleClientId]);

  // ВИЗНАЧАЄМО handleGoogleSignIn ПЕРШИМ, щоб він був доступний в useEffect
  const handleGoogleSignIn = useCallback(async (response) => {
    setGoogleLoading(true);
    setError('');

    try {
      const result = await api.post('/api/auth/google', {
        idToken: response.credential
      });

      const { token, user } = result.data;

      // Використовуємо актуальні значення з ref
      if (loginRef.current && navigateRef.current) {
        loginRef.current(token, user);

        // Admin panel is only accessible via email login, not Google OAuth
        // Redirect all Google OAuth users to dashboard, even if they are super_admin
        navigateRef.current('/dashboard');
      } else {
        throw new Error('Login or navigate function not available');
      }
    } catch (err) {
      console.error('Google login error:', err);
      setError(err.response?.data?.error || t('login.googleSignInFailed'));
    } finally {
      setGoogleLoading(false);
    }
  }, []); // Порожній масив залежностей, використовуємо ref

  // Initialize Google Sign-In when script is loaded
  useEffect(() => {
    try {
      if (resolvedGoogleClientId) {
        // Просто перевіряємо, чи скрипт завантажений
        const checkGoogleLoaded = () => {
          if (window.google && window.google.accounts) {
            setGoogleScriptLoaded(true);
            if (import.meta.env.DEV) console.log('Google Sign-In script loaded');
            return true;
          }
          return false;
        };

        // Check if already loaded
        if (checkGoogleLoaded()) {
          return;
        }

        // Wait for script to load (it's in index.html)
        const checkInterval = setInterval(() => {
          if (checkGoogleLoaded()) {
            clearInterval(checkInterval);
          }
        }, 100);

        // Timeout after 10 seconds
        setTimeout(() => {
          clearInterval(checkInterval);
          if (!googleScriptLoaded) {
            console.warn('⚠️ Google Sign-In script took too long to load');
          }
        }, 10000);

        return () => {
          clearInterval(checkInterval);
        };
      }
    } catch (error) {
      console.error('Error in Google Sign-In useEffect:', error);
    }
  }, [resolvedGoogleClientId, googleScriptLoaded]);

  const handleGoogleButtonClick = () => {
    if (!resolvedGoogleClientId) {
      if (!publicConfigFetched) {
        setError(t('login.loadingSettings'));
        return;
      }
      setError(t('login.googleNotConfigured'));
      return;
    }

    if (!window.google || !window.google.accounts) {
      setError(t('login.googleLoading'));
      return;
    }

    try {
      setGoogleLoading(true);

      // Використовуємо OAuth2 redirect flow замість popup
      // Це працює навіть якщо popup заблокований
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: resolvedGoogleClientId,
        scope: 'email profile openid',
        callback: async (tokenResponse) => {
          try {
            if (tokenResponse.error) {
              throw new Error(tokenResponse.error);
            }

            const result = await api.post('/api/auth/google', {
              accessToken: tokenResponse.access_token
            });

            const { token, user } = result.data;

            if (loginRef.current && navigateRef.current) {
              loginRef.current(token, user);

              // Admin panel is only accessible via email login, not Google OAuth
              // Redirect all Google OAuth users to dashboard, even if they are super_admin
              navigateRef.current('/dashboard');
            }
          } catch (err) {
            console.error('Google login error:', err);
            console.error('Error response:', err.response);
            console.error('Error response data:', err.response?.data);
            const errorMessage = err.response?.data?.error || err.response?.data?.message || err.message || t('login.googleSignInFailed');
            setError(errorMessage);
            setGoogleLoading(false);
          }
        }
      });

      // Використовуємо requestAccessToken без popup
      client.requestAccessToken({ prompt: 'consent' });

    } catch (error) {
      console.error('Error with Google Sign-In:', error);
      setError(t('login.googleError'));
      setGoogleLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [errorShake, setErrorShake] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setEmailNotVerifiedEmail('');

    if (isRegister && formData.password && formData.password.length < 8) {
      setError(t('login.passwordTooShort'));
      return;
    }

    setLoading(true);

    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const response = await api.post(endpoint, {
        ...formData,
        lang: i18n.language || undefined
      });

      if (isRegister && response.data?.needVerification) {
        setRegisteredEmail(response.data.email || formData.email);
        setShowCheckEmail(true);
        setLoading(false);
        return;
      }

      const { token, user } = response.data;
      login(token, user);
      navigate('/dashboard');
    } catch (err) {
      let errorMsg = '';
      const code = err.response?.data?.code;
      if (code === 'EMAIL_NOT_VERIFIED') {
        errorMsg = t('login.emailNotVerified');
        setEmailNotVerifiedEmail(formData.email);
      } else if (code === 'INVALID_CREDENTIALS') {
        errorMsg = t('login.invalidCredentials');
      } else if (code === 'USE_GOOGLE_LOGIN') {
        errorMsg = t('login.useGoogleLogin');
      } else if (code === 'ACCOUNT_BANNED') {
        errorMsg = t('login.accountBanned');
      } else if (err.response) {
        errorMsg = err.response?.data?.error || (isRegister ? t('login.registerFailed') : t('login.signInFailed'));
      } else if (err.request) {
        errorMsg = t('login.serverConnectionError');
      } else {
        errorMsg = err.message || (isRegister ? t('login.registerFailed') : t('login.signInFailed'));
      }
      setError(errorMsg);
      // Trigger shake animation
      setErrorShake(true);
      setTimeout(() => setErrorShake(false), 600);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotSuccess(false);
    setForgotLoading(true);

    try {
      await api.post('/api/auth/forgot-password', {
        email: forgotEmail,
        lang: i18n.language || undefined
      });
      setForgotSuccess(true);
    } catch (err) {
      setForgotError(err.response?.data?.error || t('login.forgotPasswordError'));
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResendVerification = async () => {
    const email = registeredEmail || formData.email || emailNotVerifiedEmail;
    if (!email) return;
    setResendLoading(true);
    setResendSuccess(false);
    setError('');
    try {
      await api.post('/api/auth/resend-verification', {
        email,
        lang: i18n.language || undefined
      });
      setResendSuccess(true);
    } catch (err) {
      setError(err.response?.data?.error || t('login.resendError'));
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="p6">
      <div className="p6-auth">
        {/* Marketing aside */}
        <aside className="p6-auth__aside">
          <div className="p6-auth__aside-glow" />
          <div style={{ position: 'relative' }}>
            <div style={{ marginBottom: 40 }}>
              <PublicLogo className="p6-nav__logo" />
            </div>
            <h2>
              {t('login.marketingHeadlineLine1')}<br />{t('login.marketingHeadlineLine2')}
            </h2>
            <p>{t('login.marketingSubline')}</p>
            <ul className="p6-auth__bullets">
              {[1, 2, 3, 4, 5].map((n) => (
                <li key={n}><Check size={16} /> {t(`login.marketingBullet${n}`)}</li>
              ))}
            </ul>
            <div className="p6-auth__metrics">
              <div className="p6-auth__metric"><strong>2.4M</strong><span>{t('login.metricClicksTracked')}</span></div>
              <div className="p6-auth__metric"><strong>18K</strong><span>{t('login.metricConversions')}</span></div>
              <div className="p6-auth__metric"><strong>99.9%</strong><span>{t('login.metricUptime')}</span></div>
            </div>
          </div>
        </aside>

        {/* Form */}
        <section className="p6-auth__main">
          <div className="p6-auth__card">
            <div className="p6-auth__mobile-logo">
              <PublicLogo className="p6-nav__logo" />
            </div>

            {!showCheckEmail && !showForgotPassword && (
              <div>
                <h2 className="p6-auth__title">
                  {isRegister ? t('login.createYourAccount') : t('login.welcomeBack')}
                </h2>
                <p className="p6-auth__sub">
                  {isRegister ? t('login.signUpLehko') : t('login.signInTrackFlow')}
                </p>
                <div className="p6-auth__tabs">
                  <button
                    type="button"
                    onClick={() => { setIsRegister(false); setError(''); setEmailNotVerifiedEmail(''); }}
                    className={`p6-auth__tab${!isRegister ? ' is-active' : ''}`}
                  >
                    {t('login.signIn')}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setIsRegister(true); setError(''); setEmailNotVerifiedEmail(''); }}
                    className={`p6-auth__tab${isRegister ? ' is-active' : ''}`}
                  >
                    {t('login.createAccount')}
                  </button>
                </div>
              </div>
            )}

            {showCheckEmail ? (
              <div className="p6-form" style={{ marginTop: 22 }}>
                <h2 className="p6-auth__title">{t('login.checkEmailTitle')}</h2>
                <p className="p6-form-note">{t('login.checkEmailText', { email: registeredEmail })}</p>
                <p className="p6-form-note">{t('login.checkEmailSpam')}</p>
                {resendSuccess && (
                  <div className="p6-form-success">{t('login.resendSuccess')}</div>
                )}
                <button
                  type="button"
                  onClick={handleResendVerification}
                  disabled={resendLoading}
                  className="p6-btn p6-btn--ghost p6-btn--block"
                >
                  {resendLoading ? t('login.pleaseWait') : t('login.resendVerification')}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowCheckEmail(false); setError(''); setResendSuccess(false); }}
                  className="p6-auth__back"
                >
                  {t('login.backToLogin')}
                </button>
              </div>
            ) : showForgotPassword ? (
              <div className="p6-form" style={{ marginTop: 22 }}>
                <h2 className="p6-auth__title">{t('login.forgotPasswordTitle')}</h2>
                <p className="p6-form-note">{t('login.forgotPasswordDesc')}</p>
                {forgotSuccess ? (
                  <>
                    <div className="p6-form-success">{t('login.forgotPasswordSuccess')}</div>
                    <button
                      type="button"
                      onClick={() => { setShowForgotPassword(false); setForgotSuccess(false); setForgotEmail(''); setForgotError(''); }}
                      className="p6-auth__back"
                    >
                      {t('login.backToLogin')}
                    </button>
                  </>
                ) : (
                  <form onSubmit={handleForgotPassword} className="p6-form">
                    {forgotError && (
                      <div className="p6-form-error">{forgotError}</div>
                    )}
                    <div className="p6-field">
                      <label htmlFor="forgotEmail" className="p6-label">{t('login.emailAddress')}</label>
                      <input
                        id="forgotEmail"
                        type="email"
                        required
                        className="p6-input"
                        placeholder={t('login.emailExample')}
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={forgotLoading}
                      className="p6-btn p6-btn--primary p6-btn--block"
                    >
                      {forgotLoading ? t('login.pleaseWait') : t('login.forgotPasswordSend')}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowForgotPassword(false); setForgotError(''); setForgotEmail(''); }}
                      className="p6-auth__back"
                    >
                      {t('login.backToLogin')}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p6-form" style={{ marginTop: 22 }}>
                {error && (
                  <div className={errorShake ? 'animate-shake' : ''}>
                    <div className="p6-form-error">
                      <p style={{ fontWeight: 700 }}>{t('login.errorTitle')}</p>
                      <p style={{ marginTop: 4 }}>{error}</p>
                    </div>
                    {emailNotVerifiedEmail && (
                      <button
                        type="button"
                        onClick={handleResendVerification}
                        disabled={resendLoading}
                        className="p6-link"
                        style={{ marginTop: 8, background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.86rem' }}
                      >
                        {resendLoading ? t('login.pleaseWait') : t('login.resendVerification')}
                      </button>
                    )}
                  </div>
                )}

                <div className="p6-field">
                  <label htmlFor="email" className="p6-label">{t('login.emailAddress')}</label>
                  <div className="p6-input-wrap">
                    <Mail size={16} />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      className="p6-input p6-input--icon"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="p6-field">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <label htmlFor="password" className="p6-label">{t('login.password')}</label>
                    {!isRegister && (
                      <button
                        type="button"
                        onClick={() => { setShowForgotPassword(true); setForgotEmail(formData.email); setError(''); }}
                        className="p6-link"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem' }}
                      >
                        {t('login.forgotPassword')}
                      </button>
                    )}
                  </div>
                  <div className="p6-input-wrap">
                    <Lock size={16} />
                    <input
                      id="password"
                      name="password"
                      type="password"
                      autoComplete={isRegister ? 'new-password' : 'current-password'}
                      required
                      className="p6-input p6-input--icon"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {isRegister && (
                  <>
                    <div className="p6-field">
                      <label htmlFor="confirmPassword" className="p6-label">{t('login.confirmPasswordLabel')}</label>
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        required={isRegister}
                        className="p6-input"
                        placeholder="••••••••"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                      />
                    </div>
                    <label className="p6-checkbox">
                      <input
                        type="checkbox"
                        name="agree"
                        checked={formData.agree}
                        onChange={handleChange}
                        required={isRegister}
                      />
                      <span>
                        {t('login.agreePrefix')}{' '}
                        <a href="/terms" target="_blank" rel="noopener noreferrer" className="p6-link">{t('login.agreeTerms')}</a>,{' '}
                        <a href="/privacy" target="_blank" rel="noopener noreferrer" className="p6-link">{t('login.agreePrivacy')}</a>{' '}
                        {t('login.agreeAnd')}{' '}
                        <a href="/refund" target="_blank" rel="noopener noreferrer" className="p6-link">{t('login.agreeRefund')}</a>
                      </span>
                    </label>
                  </>
                )}

                <button
                  type="submit"
                  disabled={loading || (isRegister && !formData.agree)}
                  className="p6-btn p6-btn--primary p6-btn--block"
                >
                  {loading
                    ? t('login.pleaseWait')
                    : isRegister
                    ? t('login.createAccount')
                    : t('login.signIn')}
                </button>
              </form>
            )}

            {!showCheckEmail && !showForgotPassword && (
              <>
                <div className="p6-auth__divider">{t('login.or')}</div>

                {(resolvedGoogleClientId || !publicConfigFetched) && (
                  <button
                    onClick={handleGoogleButtonClick}
                    disabled={googleLoading || !resolvedGoogleClientId}
                    className="p6-auth__google"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" width="20" height="20">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    <span>
                      {googleLoading
                        ? t('login.signingIn')
                        : !resolvedGoogleClientId && !publicConfigFetched
                        ? t('common.loading')
                        : !resolvedGoogleClientId
                        ? t('login.googleNotConfigured')
                        : t('login.continueWithGoogle')}
                    </span>
                  </button>
                )}

                <div className="p6-auth__switch">
                  <span>{isRegister ? t('login.hasAccount') : t('login.noAccount')}{' '}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegister(!isRegister);
                      setError('');
                      setEmailNotVerifiedEmail('');
                    }}
                    className="p6-link"
                    style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    {isRegister ? t('login.signIn') : t('login.signUp')}
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
