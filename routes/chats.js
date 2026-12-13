import express from 'express';
import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';
import { authenticate } from '../middleware/auth.js';
import { ChatAccount, ChatConversation, ChatMessage } from '../models/index.js';
import { getJwtSecret } from '../utils/secrets.js';
import { timingSafeEqualString } from '../utils/crypto.js';
import {
  GraphError,
  buildInstagramOAuthUrl,
  buildOAuthUrl,
  connectAccountsFromUserToken,
  connectInstagramAccountsFromUnifiedToken,
  connectInstagramFromOAuthCode,
  deletionConfirmationCode,
  exchangeCodeForUserToken,
  getMetaConfig,
  isInstagramConnectConfigured,
  isInstagramUnifiedConfigured,
  isMessagingWindowError,
  isMetaConfigured,
  isTokenError,
  parseSignedRequest,
  processWebhookPayload,
  purgeChatAccount,
  sendTextMessage,
  serializeAccount,
  serializeConversation,
  serializeMessage,
  startBackgroundSync,
  syncConversationMessages,
  verifyWebhookSignature
} from '../services/metaChats.js';

const router = express.Router();

const OAUTH_STATE_PURPOSE = 'meta_chats_oauth';
const IG_OAUTH_STATE_PURPOSE = 'instagram_chats_oauth';
const MESSAGE_RESYNC_MS = 20 * 1000;
const INSTAGRAM_MAX_BYTES = 1000;
const MESSENGER_MAX_CHARS = 2000;

function getRedirectUri(req) {
  if (process.env.META_OAUTH_REDIRECT_URI) return process.env.META_OAUTH_REDIRECT_URI;
  return `${req.protocol}://${req.get('host')}/api/chats/oauth/callback`;
}

function getInstagramRedirectUri(req) {
  // Unified Login runs through Facebook Login for Business. That product only
  // accepts redirect URIs registered under Facebook Login → Valid OAuth Redirect
  // URIs. Reuse the Facebook chats callback when Unified is configured so we do
  // not hit Meta's "URL blocked" for a separate Instagram-only callback.
  if (isInstagramUnifiedConfigured()) {
    if (process.env.META_OAUTH_REDIRECT_URI) return process.env.META_OAUTH_REDIRECT_URI;
    return getRedirectUri(req);
  }
  if (process.env.INSTAGRAM_OAUTH_REDIRECT_URI) return process.env.INSTAGRAM_OAUTH_REDIRECT_URI;
  return `${req.protocol}://${req.get('host')}/api/chats/oauth/instagram/callback`;
}

function getFrontendUrl(req) {
  if (process.env.FRONTEND_URL) return process.env.FRONTEND_URL.replace(/\/$/, '');
  return `${req.protocol}://${req.get('host')}`;
}

function parseId(value) {
  const id = Number.parseInt(String(value), 10);
  return Number.isFinite(id) && id > 0 ? id : null;
}

function graphErrorResponse(res, error, fallback = 'chats_error') {
  if (isTokenError(error)) return res.status(409).json({ error: 'token_expired' });
  if (isMessagingWindowError(error)) return res.status(422).json({ error: 'messaging_window_closed' });
  if (error instanceof GraphError) {
    return res.status(502).json({ error: fallback, detail: error.message });
  }
  console.error('[chats]', error);
  return res.status(500).json({ error: fallback });
}

// ── Webhook (public, called by Meta) ────────────────────────────────────────

router.get('/webhook', (req, res) => {
  const { verifyToken } = getMetaConfig();
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  if (mode === 'subscribe' && verifyToken && token && timingSafeEqualString(String(token), verifyToken)) {
    return res.status(200).type('text/plain').send(String(challenge || ''));
  }
  return res.sendStatus(403);
});

router.post('/webhook', async (req, res) => {
  if (!verifyWebhookSignature(req.rawBody, req.get('x-hub-signature-256'))) {
    return res.sendStatus(401);
  }
  // Meta retries unless it gets a fast 200, so acknowledge before processing.
  res.sendStatus(200);
  try {
    await processWebhookPayload(req.body);
  } catch (error) {
    console.error('[chats] webhook processing failed:', error.message);
  }
});

// ── Meta platform callbacks (deauthorize / data deletion) ──────────────────

router.post('/meta/deauthorize', async (req, res) => {
  const payload = parseSignedRequest(req.body?.signed_request);
  if (!payload?.user_id) return res.status(400).json({ error: 'invalid_signed_request' });
  await ChatAccount.update(
    { is_active: false, last_error: 'deauthorized' },
    { where: { fb_user_id: String(payload.user_id) } }
  );
  res.sendStatus(200);
});

router.post('/meta/data-deletion', async (req, res) => {
  const payload = parseSignedRequest(req.body?.signed_request);
  if (!payload?.user_id) return res.status(400).json({ error: 'invalid_signed_request' });
  const fbUserId = String(payload.user_id);
  const accounts = await ChatAccount.findAll({ where: { fb_user_id: fbUserId } });
  for (const account of accounts) await purgeChatAccount(account);
  const code = deletionConfirmationCode(fbUserId, payload.issued_at || Date.now());
  console.log(`[chats] Meta data deletion for fb user ${fbUserId}: removed ${accounts.length} account(s), code ${code}`);
  res.json({ url: `${getFrontendUrl(req)}/data-deletion?code=${code}`, confirmation_code: code });
});

// ── OAuth ───────────────────────────────────────────────────────────────────

router.get('/status', authenticate, (req, res) => {
  res.json({
    configured: isMetaConfigured() || isInstagramConnectConfigured(),
    facebook: isMetaConfigured(),
    instagram: isInstagramConnectConfigured()
  });
});

router.get('/connect', authenticate, (req, res) => {
  if (!isMetaConfigured()) return res.status(503).json({ error: 'meta_not_configured' });
  const state = jwt.sign({ userId: req.user.id, purpose: OAUTH_STATE_PURPOSE }, getJwtSecret(), { expiresIn: '15m' });
  res.json({ url: buildOAuthUrl({ redirectUri: getRedirectUri(req), state }) });
});

router.get('/connect/instagram', authenticate, (req, res) => {
  if (!isInstagramConnectConfigured()) return res.status(503).json({ error: 'instagram_not_configured' });
  const state = jwt.sign({ userId: req.user.id, purpose: IG_OAUTH_STATE_PURPOSE }, getJwtSecret(), { expiresIn: '15m' });
  res.json({
    url: buildInstagramOAuthUrl({ redirectUri: getInstagramRedirectUri(req), state }),
    unified: isInstagramUnifiedConfigured()
  });
});

/** Paste a token from Meta App Dashboard → Generate access tokens (Unified Login). */
router.post('/connect/instagram/token', authenticate, async (req, res) => {
  if (!isInstagramUnifiedConfigured() && !isMetaConfigured()) {
    return res.status(503).json({ error: 'instagram_not_configured' });
  }
  const accessToken = String(req.body?.access_token || '').trim();
  if (!accessToken) return res.status(400).json({ error: 'missing_token' });
  try {
    const accounts = await connectInstagramAccountsFromUnifiedToken(req.user.id, accessToken);
    startBackgroundSync(accounts);
    res.json({
      connected: accounts.length,
      accounts: accounts.map((a) => serializeAccount(a))
    });
  } catch (error) {
    console.error('[chats] Instagram token connect error:', error.message);
    if (error?.code === 'no_instagram_accounts' || /no instagram accounts/i.test(error?.message || '')) {
      return res.status(400).json({ error: 'no_instagram_accounts' });
    }
    if (isTokenError(error)) return res.status(400).json({ error: 'invalid_token' });
    return graphErrorResponse(res, error, 'callback_error');
  }
});

router.get('/oauth/callback', async (req, res) => {
  const frontendUrl = getFrontendUrl(req);
  const fail = (reason) => res.redirect(`${frontendUrl}/chats?connected=0&err=${encodeURIComponent(reason)}`);
  try {
    const { code, state, error } = req.query;
    if (error) return fail(String(error));
    if (!code || !state) return fail('missing_params');

    let decoded;
    try {
      decoded = jwt.verify(String(state), getJwtSecret());
    } catch {
      return fail('invalid_state');
    }
    if (!decoded?.userId) return fail('invalid_state');

    // Instagram Unified Login reuses this redirect URI (Facebook Login whitelist).
    if (decoded.purpose === IG_OAUTH_STATE_PURPOSE) {
      if (!isInstagramConnectConfigured()) return fail('instagram_not_configured');
      const cleanCode = String(code).replace(/#_+$/, '');
      const accounts = await connectInstagramFromOAuthCode(decoded.userId, {
        code: cleanCode,
        redirectUri: getInstagramRedirectUri(req)
      });
      if (!accounts.length) return fail('no_instagram_accounts');
      startBackgroundSync(accounts);
      return res.redirect(`${frontendUrl}/chats?connected=${accounts.length}`);
    }

    if (decoded.purpose !== OAUTH_STATE_PURPOSE) return fail('invalid_state');
    if (!isMetaConfigured()) return fail('meta_not_configured');

    const userToken = await exchangeCodeForUserToken({ code: String(code), redirectUri: getRedirectUri(req) });
    const accounts = await connectAccountsFromUserToken(decoded.userId, userToken);
    if (!accounts.length) return fail('no_pages');

    // Backfill recent conversations in the background; the inbox polls for them.
    startBackgroundSync(accounts);

    return res.redirect(`${frontendUrl}/chats?connected=${accounts.length}`);
  } catch (error) {
    console.error('[chats] OAuth callback error:', error.message);
    if (error?.code === 'no_instagram_accounts' || /no instagram accounts/i.test(error?.message || '')) {
      return fail('no_instagram_accounts');
    }
    return fail('callback_error');
  }
});

router.get('/oauth/instagram/callback', async (req, res) => {
  const frontendUrl = getFrontendUrl(req);
  const fail = (reason) => res.redirect(`${frontendUrl}/chats?connected=0&err=${encodeURIComponent(reason)}`);
  try {
    const { code, state, error, error_reason: errorReason, error_description: errorDescription } = req.query;
    // Log keys only (never log code/state values — they are secrets).
    console.warn('[chats] Instagram OAuth callback', {
      keys: Object.keys(req.query || {}),
      hasCode: Boolean(code),
      hasState: Boolean(state),
      error: error ? String(error) : null,
      errorReason: errorReason ? String(errorReason) : null,
      errorDescription: errorDescription ? String(errorDescription).slice(0, 200) : null
    });
    if (error) return fail(String(error));
    if (!code || !state) return fail('missing_params');
    if (!isInstagramConnectConfigured()) return fail('instagram_not_configured');

    let decoded;
    try {
      decoded = jwt.verify(String(state), getJwtSecret());
    } catch {
      return fail('invalid_state');
    }
    if (decoded?.purpose !== IG_OAUTH_STATE_PURPOSE || !decoded?.userId) return fail('invalid_state');

    // Instagram appends "#_" to the code in some browsers — strip it.
    const cleanCode = String(code).replace(/#_+$/, '');
    const accounts = await connectInstagramFromOAuthCode(decoded.userId, {
      code: cleanCode,
      redirectUri: getInstagramRedirectUri(req)
    });
    if (!accounts.length) return fail('no_instagram_accounts');
    startBackgroundSync(accounts);
    return res.redirect(`${frontendUrl}/chats?connected=${accounts.length}`);
  } catch (error) {
    console.error('[chats] Instagram OAuth callback error:', error.message);
    if (error?.code === 'no_instagram_accounts' || /no instagram accounts/i.test(error?.message || '')) {
      return fail('no_instagram_accounts');
    }
    return fail('callback_error');
  }
});

// ── Accounts ────────────────────────────────────────────────────────────────

router.get('/accounts', authenticate, async (req, res) => {
  const accounts = await ChatAccount.findAll({
    where: { user_id: req.user.id },
    order: [['platform', 'ASC'], ['name', 'ASC']]
  });
  const unreadRows = await ChatConversation.findAll({
    where: { user_id: req.user.id, unread_count: { [Op.gt]: 0 } },
    attributes: ['account_id', 'unread_count'],
    raw: true
  });
  const unreadByAccount = {};
  for (const row of unreadRows) {
    unreadByAccount[row.account_id] = (unreadByAccount[row.account_id] || 0) + Number(row.unread_count || 0);
  }
  res.json({
    configured: isMetaConfigured() || isInstagramConnectConfigured(),
    facebook: isMetaConfigured(),
    instagram: isInstagramConnectConfigured(),
    accounts: accounts.map((a) => ({ ...serializeAccount(a), unread: unreadByAccount[a.id] || 0 }))
  });
});

router.patch('/accounts/:id', authenticate, async (req, res) => {
  const id = parseId(req.params.id);
  const account = id && await ChatAccount.findOne({ where: { id, user_id: req.user.id } });
  if (!account) return res.status(404).json({ error: 'not_found' });
  if (typeof req.body?.is_active === 'boolean') account.is_active = req.body.is_active;
  await account.save();
  res.json({ account: serializeAccount(account) });
});

router.delete('/accounts/:id', authenticate, async (req, res) => {
  const id = parseId(req.params.id);
  const account = id && await ChatAccount.findOne({ where: { id, user_id: req.user.id } });
  if (!account) return res.status(404).json({ error: 'not_found' });
  await purgeChatAccount(account);
  res.json({ success: true });
});

router.post('/sync', authenticate, async (req, res) => {
  const where = { user_id: req.user.id, is_active: true };
  const accountId = parseId(req.body?.account_id);
  if (accountId) where.id = accountId;
  const accounts = await ChatAccount.findAll({ where });
  const { started, inProgress } = startBackgroundSync(accounts);
  res.json({ started, in_progress: inProgress });
});

// ── Conversations ───────────────────────────────────────────────────────────

router.get('/conversations', authenticate, async (req, res) => {
  const activeAccounts = await ChatAccount.findAll({
    where: { user_id: req.user.id, is_active: true },
    attributes: ['id'],
    raw: true
  });
  let accountIds = activeAccounts.map((a) => a.id);
  const requested = String(req.query.account_ids || '')
    .split(',')
    .map(parseId)
    .filter(Boolean);
  if (requested.length) accountIds = accountIds.filter((id) => requested.includes(id));
  if (!accountIds.length) return res.json({ conversations: [] });

  const where = { user_id: req.user.id, account_id: accountIds };
  const q = String(req.query.q || '').trim().slice(0, 100);
  if (q) {
    const like = `%${q.replace(/[%_\\]/g, '\\$&')}%`;
    where[Op.or] = [
      { participant_name: { [Op.like]: like } },
      { participant_username: { [Op.like]: like } },
      { last_message_text: { [Op.like]: like } }
    ];
  }
  if (req.query.unread === '1') where.unread_count = { [Op.gt]: 0 };

  const limit = Math.min(Number.parseInt(String(req.query.limit || '100'), 10) || 100, 300);
  const conversations = await ChatConversation.findAll({
    where,
    order: [['last_message_at', 'DESC'], ['id', 'DESC']],
    limit
  });
  res.json({ conversations: conversations.map(serializeConversation) });
});

async function loadOwnedConversation(req) {
  const id = parseId(req.params.id);
  if (!id) return null;
  const convo = await ChatConversation.findOne({ where: { id, user_id: req.user.id } });
  if (!convo) return null;
  const account = await ChatAccount.findOne({ where: { id: convo.account_id, user_id: req.user.id } });
  if (!account) return null;
  return { convo, account };
}

router.get('/conversations/:id/messages', authenticate, async (req, res) => {
  const owned = await loadOwnedConversation(req);
  if (!owned) return res.status(404).json({ error: 'not_found' });
  const { convo, account } = owned;

  let syncError = null;
  const stale = !convo.messages_synced_at || Date.now() - new Date(convo.messages_synced_at).getTime() > MESSAGE_RESYNC_MS;
  if (stale && account.is_active && req.query.sync !== '0') {
    try {
      await syncConversationMessages(account, convo);
    } catch (error) {
      syncError = isTokenError(error) ? 'token_expired' : 'sync_failed';
    }
  }

  const messages = await ChatMessage.findAll({
    where: { conversation_id: convo.id },
    order: [['sent_at', 'DESC'], ['id', 'DESC']],
    limit: 200
  });
  res.json({
    conversation: serializeConversation(convo),
    account: serializeAccount(account),
    messages: messages.reverse().map(serializeMessage),
    sync_error: syncError
  });
});

router.post('/conversations/:id/read', authenticate, async (req, res) => {
  const owned = await loadOwnedConversation(req);
  if (!owned) return res.status(404).json({ error: 'not_found' });
  if (owned.convo.unread_count) await owned.convo.update({ unread_count: 0 });
  res.json({ success: true });
});

router.post('/conversations/:id/messages', authenticate, async (req, res) => {
  const owned = await loadOwnedConversation(req);
  if (!owned) return res.status(404).json({ error: 'not_found' });
  const text = String(req.body?.text || '').trim();
  if (!text) return res.status(400).json({ error: 'empty_message' });
  const tooLong = owned.account.platform === 'instagram'
    ? Buffer.byteLength(text, 'utf8') > INSTAGRAM_MAX_BYTES
    : text.length > MESSENGER_MAX_CHARS;
  if (tooLong) return res.status(400).json({ error: 'message_too_long' });
  if (!owned.account.is_active) return res.status(409).json({ error: 'account_disabled' });
  try {
    const message = await sendTextMessage(owned.account, owned.convo, text);
    res.json({ message: message ? serializeMessage(message) : null, conversation: serializeConversation(owned.convo) });
  } catch (error) {
    return graphErrorResponse(res, error, 'send_failed');
  }
});

export default router;
