import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  CheckCircle2,
  MessagesSquare,
  Paperclip,
  RefreshCw,
  Search,
  Send,
  Settings2,
  Info,
  Trash2,
  TriangleAlert,
  X
} from 'lucide-react';
import Layout from '../components/Layout.jsx';
import api from '../config/api.js';
import '../styles/chats.css';

const CONVERSATIONS_POLL_MS = 10000;
const MESSAGES_POLL_MS = 5000;
const AUTO_SYNC_MS = 60000;
const IG_ADVANCED_ACCESS_ERROR = 'instagram_advanced_access';
const DAY_MS = 24 * 60 * 60 * 1000;

function FacebookGlyph(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path fill="currentColor" d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07Z" />
    </svg>
  );
}

function InstagramGlyph(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path fill="currentColor" d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.13 1.38A5.88 5.88 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.13a5.88 5.88 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.88 5.88 0 0 0 2.13-1.38 5.88 5.88 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.38-2.13A5.88 5.88 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z" />
    </svg>
  );
}

function PlatformBadge({ platform, className = '' }) {
  const Glyph = platform === 'instagram' ? InstagramGlyph : FacebookGlyph;
  return (
    <span className={`chats-platform chats-platform--${platform} ${className}`}>
      <Glyph />
    </span>
  );
}

function Avatar({ src, name, platform, size = 44 }) {
  const [failed, setFailed] = useState(false);
  const initial = (name || '?').trim().slice(0, 1).toUpperCase() || '?';
  return (
    <span className="chats-avatar" style={{ width: size, height: size }}>
      {src && !failed ? (
        <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        <span className="chats-avatar__initial">{initial}</span>
      )}
      {platform && <PlatformBadge platform={platform} className="chats-avatar__platform" />}
    </span>
  );
}

function errorKey(err) {
  return err?.response?.data?.error || 'generic';
}

function errorText(err, t, fallback = 'generic') {
  const key = errorKey(err);
  const detail = err?.response?.data?.detail;
  const base = t(`chats.errors.${key}`, { defaultValue: t(`chats.errors.${fallback}`) });
  if (detail && key === 'callback_error') return `${base} (${detail})`;
  return base;
}

function useRelativeTime() {
  const { i18n } = useTranslation();
  const locale = (i18n.language || 'uk').startsWith('uk') ? 'uk-UA' : 'en-GB';
  return useCallback((value, { short = true } = {}) => {
    if (!value) return '';
    const date = new Date(value);
    const now = new Date();
    const sameDay = date.toDateString() === now.toDateString();
    if (sameDay) return date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
    const diffDays = Math.floor((now - date) / DAY_MS);
    if (short && diffDays < 7) return date.toLocaleDateString(locale, { weekday: 'short' });
    return date.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: diffDays > 300 ? '2-digit' : undefined });
  }, [locale]);
}

function AttachmentView({ attachment, t }) {
  const label = t(`chats.${attachment.type}`, { defaultValue: t('chats.attachment') });
  const isVisual = attachment.type === 'image'
    || attachment.type === 'sticker'
    || attachment.type === 'story_mention'
    || attachment.type === 'story_reply';
  if (isVisual) {
    if (!attachment.url) return <span className="chats-attachment chats-attachment--muted">{label}</span>;
    return (
      <a href={attachment.url} target="_blank" rel="noopener noreferrer" className="chats-attachment-img">
        <img src={attachment.url} alt={label} loading="lazy" referrerPolicy="no-referrer" />
        {(attachment.type === 'story_mention' || attachment.type === 'story_reply') && (
          <span className="chats-attachment-caption">{label}</span>
        )}
      </a>
    );
  }
  if (attachment.type === 'video' && attachment.url) {
    return <video className="chats-attachment-video" src={attachment.url} controls preload="metadata" />;
  }
  if (attachment.type === 'audio' && attachment.url) {
    return <audio className="chats-attachment-audio" src={attachment.url} controls preload="none" />;
  }
  if (attachment.type === 'unsupported') {
    return <span className="chats-attachment chats-attachment--muted">{label}</span>;
  }
  return attachment.url ? (
    <a href={attachment.url} target="_blank" rel="noopener noreferrer" className="chats-attachment">
      <Paperclip /> {attachment.name || label}
    </a>
  ) : (
    <span className="chats-attachment"><Paperclip /> {label}</span>
  );
}

function ConnectButtons({ onConnectFacebook, onConnectInstagram, facebookEnabled, instagramEnabled, connecting, t }) {
  return (
    <div className="chats-connect-stack">
      {facebookEnabled && (
        <button type="button" className="app-btn chats-fb-btn" onClick={onConnectFacebook} disabled={connecting}>
          <FacebookGlyph /> {t('chats.connectFacebook')}
        </button>
      )}
      {instagramEnabled && (
        <button type="button" className="app-btn chats-ig-btn" onClick={onConnectInstagram} disabled={connecting}>
          <InstagramGlyph /> {t('chats.connectInstagram')}
        </button>
      )}
    </div>
  );
}

function IgTokenModal({ open, onClose, onSubmit, connecting, t }) {
  const [token, setToken] = useState('');
  if (!open) return null;
  return (
    <div className="app-modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="app-modal__panel" onClick={(e) => e.stopPropagation()}>
        <div className="app-modal__head">
          <h2 className="app-modal__title">{t('chats.connectInstagramTokenTitle')}</h2>
          <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={onClose} aria-label="Close"><X /></button>
        </div>
        <div className="app-modal__body">
          <ol className="chats-token-steps">
            <li>{t('chats.connectInstagramTokenStep1')}</li>
            <li>{t('chats.connectInstagramTokenStep2')}</li>
            <li>{t('chats.connectInstagramTokenStep3')}</li>
          </ol>
          <label className="chats-token-label" htmlFor="ig-access-token">{t('chats.connectInstagramTokenLabel')}</label>
          <textarea
            id="ig-access-token"
            className="chats-token-input"
            rows={4}
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="EAAG..."
            autoComplete="off"
            spellCheck={false}
          />
          <div className="chats-token-actions">
            <button
              type="button"
              className="app-btn chats-ig-btn"
              disabled={connecting || !token.trim()}
              onClick={() => onSubmit(token.trim())}
            >
              <InstagramGlyph /> {t('chats.connectInstagramTokenSubmit')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AccountsModal({ accounts, onClose, onToggle, onDisconnect, onConnectFacebook, onConnectInstagram, facebookEnabled, instagramEnabled, connecting, t, formatTime }) {
  return (
    <div className="app-modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="app-modal__panel" onClick={(e) => e.stopPropagation()}>
        <div className="app-modal__head">
          <h2 className="app-modal__title">{t('chats.accountsTitle')}</h2>
          <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={onClose} aria-label="Close"><X /></button>
        </div>
        <div className="app-modal__body">
          <p className="app-muted" style={{ marginTop: 0 }}>{t('chats.accountsHint')}</p>
          <div className="chats-accounts-list">
            {accounts.map((account) => (
              <div key={account.id} className="chats-account-row">
                <Avatar src={account.picture_url} name={account.name} platform={account.platform} size={40} />
                <div className="chats-account-row__info">
                  <div className="chats-account-row__name">{account.name || account.username}</div>
                  <div className="chats-account-row__meta">
                    {account.username ? `@${account.username} · ` : ''}
                    {account.needs_reconnect
                      ? <span className="chats-text-bad">{t('chats.needsReconnect')}</span>
                      : account.last_error === IG_ADVANCED_ACCESS_ERROR
                      ? <span className="chats-text-warn">{t('chats.igAdvancedAccessShort')}</span>
                      : account.last_synced_at ? t('chats.lastSynced', { time: formatTime(account.last_synced_at, { short: false }) }) : ''}
                  </div>
                </div>
                <label className="chats-switch" title={t('chats.active')}>
                  <input type="checkbox" checked={account.is_active} onChange={(e) => onToggle(account, e.target.checked)} />
                  <span />
                </label>
                <button type="button" className="app-btn app-btn--ghost app-btn--sm chats-danger" onClick={() => onDisconnect(account)} title={t('chats.disconnect')}>
                  <Trash2 />
                </button>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 18 }}>
            <ConnectButtons
              onConnectFacebook={onConnectFacebook}
              onConnectInstagram={onConnectInstagram}
              facebookEnabled={facebookEnabled}
              instagramEnabled={instagramEnabled}
              connecting={connecting}
              t={t}
            />
          </div>
          <p className="chats-note">{t('chats.igNote')}</p>
        </div>
      </div>
    </div>
  );
}

export default function Chats() {
  const { t } = useTranslation();
  const formatTime = useRelativeTime();
  const [searchParams, setSearchParams] = useSearchParams();

  const [configured, setConfigured] = useState(true);
  const [facebookEnabled, setFacebookEnabled] = useState(true);
  const [instagramEnabled, setInstagramEnabled] = useState(false);
  const [accounts, setAccounts] = useState([]);
  const [accountsLoaded, setAccountsLoaded] = useState(false);
  const [filterIds, setFilterIds] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [conversationsLoaded, setConversationsLoaded] = useState(false);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [thread, setThread] = useState(null);
  const [threadLoading, setThreadLoading] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [showAccounts, setShowAccounts] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [showIgToken, setShowIgToken] = useState(false);
  const [igNoticeHidden, setIgNoticeHidden] = useState(false);

  const messagesEndRef = useRef(null);
  const lastMessageIdRef = useRef(null);
  const selectedIdRef = useRef(null);
  selectedIdRef.current = selectedId;

  const accountsById = useMemo(() => Object.fromEntries(accounts.map((a) => [a.id, a])), [accounts]);
  const activeAccounts = useMemo(() => accounts.filter((a) => a.is_active), [accounts]);
  const igLimited = useMemo(
    () => activeAccounts.some((a) => a.platform === 'instagram' && a.auth_type !== 'instagram_login' && a.auth_type !== 'instagram_unified' && a.last_error === IG_ADVANCED_ACCESS_ERROR),
    [activeAccounts]
  );

  const loadAccounts = useCallback(async () => {
    try {
      const res = await api.get('/api/chats/accounts');
      setConfigured(res.data?.configured !== false);
      setFacebookEnabled(res.data?.facebook !== false);
      setInstagramEnabled(Boolean(res.data?.instagram));
      setAccounts(res.data?.accounts || []);
    } catch (err) {
      setNotice({ type: 'bad', text: t(`chats.errors.${errorKey(err)}`, { defaultValue: t('chats.errors.generic') }) });
    } finally {
      setAccountsLoaded(true);
    }
  }, [t]);

  const loadConversations = useCallback(async () => {
    try {
      const params = {};
      if (filterIds.length) params.account_ids = filterIds.join(',');
      if (debouncedQuery) params.q = debouncedQuery;
      if (unreadOnly) params.unread = '1';
      const res = await api.get('/api/chats/conversations', { params });
      setConversations(res.data?.conversations || []);
    } catch {
      // keep the previous list on transient polling errors
    } finally {
      setConversationsLoaded(true);
    }
  }, [filterIds, debouncedQuery, unreadOnly]);

  const loadThread = useCallback(async (id, { silent = false } = {}) => {
    if (!id) return;
    if (!silent) setThreadLoading(true);
    try {
      const res = await api.get(`/api/chats/conversations/${id}/messages`);
      if (selectedIdRef.current !== id) return;
      setThread(res.data);
      const msgs = res.data?.messages || [];
      const lastId = msgs.length ? msgs[msgs.length - 1].id : null;
      if (lastId !== lastMessageIdRef.current) {
        lastMessageIdRef.current = lastId;
        requestAnimationFrame(() => messagesEndRef.current?.scrollIntoView({ block: 'end' }));
      }
      const unread = res.data?.conversation?.unread_count || 0;
      if (unread) {
        api.post(`/api/chats/conversations/${id}/read`).catch(() => {});
        const accountId = res.data.conversation.account_id;
        setConversations((list) => list.map((c) => (c.id === id ? { ...c, unread_count: 0 } : c)));
        setAccounts((list) => list.map((a) => (a.id === accountId ? { ...a, unread: Math.max(0, (a.unread || 0) - unread) } : a)));
      }
    } catch (err) {
      if (!silent) setNotice({ type: 'bad', text: t(`chats.errors.${errorKey(err)}`, { defaultValue: t('chats.errors.generic') }) });
    } finally {
      if (!silent) setThreadLoading(false);
    }
  }, [t]);

  const runSync = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setSyncing(true);
    try {
      await api.post('/api/chats/sync', {});
      await Promise.all([loadConversations(), loadAccounts()]);
    } catch (err) {
      if (!silent) setNotice({ type: 'bad', text: t(`chats.errors.${errorKey(err)}`, { defaultValue: t('chats.errors.generic') }) });
    } finally {
      if (!silent) setSyncing(false);
    }
  }, [loadAccounts, loadConversations, t]);

  const startConnect = useCallback(async (provider = 'facebook') => {
    setConnecting(true);
    try {
      const path = provider === 'instagram' ? '/api/chats/connect/instagram' : '/api/chats/connect';
      const res = await api.get(path);
      if (res.data?.url) window.location.assign(res.data.url);
      else setConnecting(false);
    } catch (err) {
      setNotice({ type: 'bad', text: t(`chats.errors.${errorKey(err)}`, { defaultValue: t('chats.errors.generic') }) });
      setConnecting(false);
    }
  }, [t]);
  const startConnectFacebook = useCallback(() => startConnect('facebook'), [startConnect]);
  // Unified Login often only offers Facebook in the dialog; paste a Meta Generate-token instead.
  const startConnectInstagram = useCallback(() => {
    setShowIgToken(true);
  }, []);

  const submitIgToken = useCallback(async (accessToken) => {
    setConnecting(true);
    try {
      const res = await api.post('/api/chats/connect/instagram/token', { access_token: accessToken });
      const count = Number(res.data?.connected) || 0;
      setShowIgToken(false);
      setNotice({ type: 'good', text: t('chats.connectedOk', { count }) });
      await Promise.all([loadAccounts(), loadConversations()]);
      // Server already started sync; nudge UI refresh shortly.
      setTimeout(() => {
        loadAccounts();
        loadConversations();
      }, 1500);
    } catch (err) {
      setNotice({ type: 'bad', text: errorText(err, t, 'callback_error') });
    } finally {
      setConnecting(false);
    }
  }, [loadAccounts, loadConversations, t]);

  useEffect(() => {
    const connected = searchParams.get('connected');
    if (connected === null) return;
    if (connected !== '0') {
      setNotice({ type: 'good', text: t('chats.connectedOk', { count: Number(connected) || 0 }) });
    } else {
      const err = searchParams.get('err') || 'callback_error';
      setNotice({ type: 'bad', text: t(`chats.errors.${err}`, { defaultValue: t('chats.errors.callback_error') }) });
    }
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams, t]);

  useEffect(() => { loadAccounts(); }, [loadAccounts]);

  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(id);
  }, [query]);

  useEffect(() => {
    if (!accountsLoaded || !activeAccounts.length) return undefined;
    loadConversations();
    const id = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      loadConversations();
      loadAccounts();
    }, CONVERSATIONS_POLL_MS);
    return () => clearInterval(id);
  }, [accountsLoaded, activeAccounts.length, loadConversations, loadAccounts]);

  useEffect(() => {
    if (!activeAccounts.length) return undefined;
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') runSync({ silent: true });
    }, AUTO_SYNC_MS);
    return () => clearInterval(id);
  }, [activeAccounts.length, runSync]);

  useEffect(() => {
    lastMessageIdRef.current = null;
    setThread(null);
    setDraft('');
    if (!selectedId) return undefined;
    loadThread(selectedId);
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') loadThread(selectedId, { silent: true });
    }, MESSAGES_POLL_MS);
    return () => clearInterval(id);
  }, [selectedId, loadThread]);

  const toggleFilter = (accountId) => {
    setFilterIds((ids) => (ids.includes(accountId) ? ids.filter((x) => x !== accountId) : [...ids, accountId]));
  };

  const handleToggleAccount = async (account, isActive) => {
    setAccounts((list) => list.map((a) => (a.id === account.id ? { ...a, is_active: isActive } : a)));
    try {
      await api.patch(`/api/chats/accounts/${account.id}`, { is_active: isActive });
      if (!isActive) setFilterIds((ids) => ids.filter((x) => x !== account.id));
      loadConversations();
    } catch {
      loadAccounts();
    }
  };

  const handleDisconnect = async (account) => {
    if (!window.confirm(t('chats.disconnectConfirm'))) return;
    try {
      await api.delete(`/api/chats/accounts/${account.id}`);
      setFilterIds((ids) => ids.filter((x) => x !== account.id));
      if (thread?.account?.id === account.id) setSelectedId(null);
      await loadAccounts();
      loadConversations();
    } catch (err) {
      setNotice({ type: 'bad', text: t(`chats.errors.${errorKey(err)}`, { defaultValue: t('chats.errors.generic') }) });
    }
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || !selectedId || sending) return;
    setSending(true);
    try {
      const res = await api.post(`/api/chats/conversations/${selectedId}/messages`, { text });
      setDraft('');
      const message = res.data?.message;
      if (message) {
        setThread((prev) => (prev ? { ...prev, messages: [...prev.messages.filter((m) => m.id !== message.id), message] } : prev));
        lastMessageIdRef.current = message.id;
        requestAnimationFrame(() => messagesEndRef.current?.scrollIntoView({ block: 'end' }));
      }
      if (res.data?.conversation) {
        setConversations((list) => {
          const updated = res.data.conversation;
          return [updated, ...list.filter((c) => c.id !== updated.id)];
        });
      }
    } catch (err) {
      setNotice({ type: 'bad', text: t(`chats.errors.${errorKey(err)}`, { defaultValue: t('chats.errors.send_failed') }) });
    } finally {
      setSending(false);
    }
  };

  const handleComposerKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia('(min-width: 768px)').matches) {
      handleSend(e);
    }
  };

  const selectedConversation = thread?.conversation || conversations.find((c) => c.id === selectedId) || null;
  const selectedAccount = selectedConversation ? accountsById[selectedConversation.account_id] : null;
  const windowClosed = selectedConversation?.last_inbound_at
    ? Date.now() - new Date(selectedConversation.last_inbound_at).getTime() > DAY_MS
    : false;
  const profileUrl = selectedAccount?.platform === 'instagram' && selectedConversation?.participant_username
    ? `https://instagram.com/${selectedConversation.participant_username}`
    : null;

  const topbar = (
    <div className="chats-head">
      <div>
        <h1 className="app-topbar__title">{t('chats.title')}</h1>
        <p className="app-topbar__sub chats-hide-sm">{t('chats.subtitle')}</p>
      </div>
      {configured && accounts.length > 0 && (
        <div className="app-topbar__actions">
          <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => runSync()} disabled={syncing}>
            <RefreshCw className={syncing ? 'chats-spin' : ''} />
            <span className="chats-hide-sm">{t('chats.refresh')}</span>
          </button>
          <button type="button" className="app-btn app-btn--ghost app-btn--sm" onClick={() => setShowAccounts(true)}>
            <Settings2 />
            <span className="chats-hide-sm">{t('chats.manage')}</span>
          </button>
        </div>
      )}
    </div>
  );

  const noticeBar = notice && (
    <div className={`chats-notice chats-notice--${notice.type}`} role="status">
      {notice.type === 'good' ? <CheckCircle2 /> : <TriangleAlert />}
      <span>{notice.text}</span>
      <button type="button" onClick={() => setNotice(null)} aria-label="Close"><X /></button>
    </div>
  );

  if (!accountsLoaded) {
    return (
      <Layout>
        {topbar}
        <div className="app-card"><div className="app-empty">{t('chats.loading')}</div></div>
      </Layout>
    );
  }

  if (!configured) {
    return (
      <Layout>
        {topbar}
        {noticeBar}
        <div className="app-card">
          <div className="app-empty">
            <div className="app-empty__icon"><TriangleAlert /></div>
            <p className="app-empty__title">{t('chats.notConfiguredTitle')}</p>
            <p style={{ maxWidth: 520, margin: '0 auto' }}>{t('chats.notConfiguredText')}</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!accounts.length) {
    return (
      <Layout>
        {topbar}
        {noticeBar}
        <div className="app-card chats-onboard">
          <div className="chats-onboard__icons">
            <PlatformBadge platform="facebook" />
            <PlatformBadge platform="instagram" />
          </div>
          <h2 className="chats-onboard__title">{t('chats.emptyTitle')}</h2>
          <p className="chats-onboard__text">{t('chats.emptyText')}</p>
          <ul className="chats-onboard__list">
            <li><CheckCircle2 /> {t('chats.emptyBullet1')}</li>
            <li><CheckCircle2 /> {t('chats.emptyBullet2')}</li>
            <li><CheckCircle2 /> {t('chats.emptyBullet3')}</li>
          </ul>
          <ConnectButtons
            onConnectFacebook={startConnectFacebook}
            onConnectInstagram={startConnectInstagram}
            facebookEnabled={facebookEnabled}
            instagramEnabled={instagramEnabled}
            connecting={connecting}
            t={t}
          />
          <p className="chats-note">{t('chats.igNote')}</p>
        </div>
        <IgTokenModal
          open={showIgToken}
          onClose={() => !connecting && setShowIgToken(false)}
          onSubmit={submitIgToken}
          connecting={connecting}
          t={t}
        />
      </Layout>
    );
  }

  return (
    <Layout>
      {topbar}
      {noticeBar}
      {igLimited && !igNoticeHidden && (
        <div className="chats-notice chats-notice--info" role="status">
          <Info />
          <span>{t('chats.igAdvancedAccess')}</span>
          <button type="button" onClick={() => setIgNoticeHidden(true)} aria-label="Close"><X /></button>
        </div>
      )}

      <div className="chats-filters" role="group" aria-label={t('chats.manage')}>
        <button type="button" className={`chats-filter ${filterIds.length === 0 ? 'is-active' : ''}`} onClick={() => setFilterIds([])}>
          {t('chats.all')}
        </button>
        {activeAccounts.map((account) => (
          <button
            key={account.id}
            type="button"
            className={`chats-filter ${filterIds.includes(account.id) ? 'is-active' : ''}`}
            onClick={() => toggleFilter(account.id)}
            title={account.username ? `@${account.username}` : account.name}
          >
            <PlatformBadge platform={account.platform} />
            <span className="chats-filter__name">{account.username ? `@${account.username}` : account.name}</span>
            {account.needs_reconnect && <TriangleAlert className="chats-filter__warn" />}
            {account.unread > 0 && <span className="chats-unread">{account.unread}</span>}
          </button>
        ))}
      </div>

      <div className={`chats-inbox ${selectedId ? 'has-selection' : ''}`}>
        <aside className="chats-list">
          <div className="chats-list__tools">
            <label className="chats-search">
              <Search />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('chats.searchPlaceholder')} />
            </label>
            <button type="button" className={`app-chip chats-chip-sm ${unreadOnly ? 'is-active' : ''}`} onClick={() => setUnreadOnly((v) => !v)}>
              {t('chats.unreadOnly')}
            </button>
          </div>
          <div className="chats-list__scroll">
            {conversationsLoaded && conversations.length === 0 && (
              <div className="app-empty chats-list__empty">
                <div className="app-empty__icon"><MessagesSquare /></div>
                <p className="app-empty__title">{t('chats.noConversations')}</p>
                <p>{t('chats.noConversationsHint')}</p>
              </div>
            )}
            {conversations.map((convo) => {
              const account = accountsById[convo.account_id];
              const name = convo.participant_name || convo.participant_username || convo.participant_id;
              return (
                <button
                  key={convo.id}
                  type="button"
                  className={`chats-item ${convo.id === selectedId ? 'is-active' : ''} ${convo.unread_count ? 'is-unread' : ''}`}
                  onClick={() => setSelectedId(convo.id)}
                >
                  <Avatar src={convo.participant_picture} name={name} platform={account?.platform} />
                  <span className="chats-item__body">
                    <span className="chats-item__top">
                      <span className="chats-item__name">{name}</span>
                      <span className="chats-item__time">{formatTime(convo.last_message_at)}</span>
                    </span>
                    <span className="chats-item__bottom">
                      <span className="chats-item__preview">
                        {convo.last_message_direction === 'out' && <span className="chats-item__you">{t('chats.you')}: </span>}
                        {convo.last_message_text || '—'}
                      </span>
                      {convo.unread_count > 0 && <span className="chats-unread">{convo.unread_count}</span>}
                    </span>
                    {account && (
                      <span className="chats-item__account">{account.username ? `@${account.username}` : account.name}</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="chats-thread">
          {!selectedId ? (
            <div className="app-empty chats-thread__placeholder">
              <div className="app-empty__icon"><MessagesSquare /></div>
              <p className="app-empty__title">{t('chats.selectConversation')}</p>
              <p>{t('chats.selectConversationHint')}</p>
            </div>
          ) : (
            <>
              <header className="chats-thread__head">
                <button type="button" className="app-btn app-btn--ghost app-btn--sm chats-back" onClick={() => setSelectedId(null)} aria-label={t('chats.back')}>
                  <ArrowLeft />
                </button>
                {selectedConversation && (
                  <>
                    <Avatar
                      src={selectedConversation.participant_picture}
                      name={selectedConversation.participant_name || selectedConversation.participant_username}
                      platform={selectedAccount?.platform}
                      size={40}
                    />
                    <div className="chats-thread__who">
                      <div className="chats-thread__name">
                        {selectedConversation.participant_name || selectedConversation.participant_username || selectedConversation.participant_id}
                      </div>
                      <div className="chats-thread__meta">
                        {profileUrl ? (
                          <a href={profileUrl} target="_blank" rel="noopener noreferrer">@{selectedConversation.participant_username}</a>
                        ) : selectedConversation.participant_username ? `@${selectedConversation.participant_username}` : null}
                        {selectedAccount && (
                          <span>→ {selectedAccount.username ? `@${selectedAccount.username}` : selectedAccount.name}</span>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </header>

              <div className="chats-messages">
                {threadLoading && !thread && <div className="app-empty">{t('chats.loading')}</div>}
                {(thread?.messages || []).map((message, index, list) => {
                  const prev = list[index - 1];
                  const showDay = !prev || new Date(prev.sent_at).toDateString() !== new Date(message.sent_at).toDateString();
                  return (
                    <div key={message.id} className="chats-msg-wrap">
                      {showDay && (
                        <div className="chats-day">{new Date(message.sent_at).toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}</div>
                      )}
                      <div className={`chats-msg chats-msg--${message.direction}`}>
                        {(message.attachments || []).map((attachment, i) => (
                          <AttachmentView key={`${message.id}-${i}`} attachment={attachment} t={t} />
                        ))}
                        {message.text && <div className="chats-msg__text">{message.text}</div>}
                        {!message.text && !(message.attachments || []).length && (
                          <div className="chats-msg__text chats-msg__text--muted">{t('chats.emptyMessage')}</div>
                        )}
                        <div className="chats-msg__time">
                          {new Date(message.sent_at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {windowClosed && (
                <div className="chats-window-warn"><TriangleAlert /> {t('chats.windowClosed')}</div>
              )}

              <form className="chats-composer" onSubmit={handleSend}>
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={handleComposerKey}
                  placeholder={t('chats.composerPlaceholder')}
                  rows={1}
                  maxLength={2000}
                />
                <button type="submit" className="app-btn app-btn--primary" disabled={!draft.trim() || sending} aria-label={t('chats.send')}>
                  <Send />
                  <span className="chats-hide-sm">{sending ? t('chats.sending') : t('chats.send')}</span>
                </button>
              </form>
            </>
          )}
        </section>
      </div>

      {showAccounts && (
        <AccountsModal
          accounts={accounts}
          onClose={() => setShowAccounts(false)}
          onToggle={handleToggleAccount}
          onDisconnect={handleDisconnect}
          onConnectFacebook={startConnectFacebook}
          onConnectInstagram={startConnectInstagram}
          facebookEnabled={facebookEnabled}
          instagramEnabled={instagramEnabled}
          connecting={connecting}
          t={t}
          formatTime={formatTime}
        />
      )}
      <IgTokenModal
        open={showIgToken}
        onClose={() => !connecting && setShowIgToken(false)}
        onSubmit={submitIgToken}
        connecting={connecting}
        t={t}
      />
    </Layout>
  );
}
