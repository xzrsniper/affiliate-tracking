import crypto from 'crypto';
import { Op, UniqueConstraintError } from 'sequelize';
import { ChatAccount, ChatConversation, ChatMessage } from '../models/index.js';
import { encryptAtRest, decryptAtRest, timingSafeEqualString } from '../utils/crypto.js';

export const GRAPH_VERSION = (process.env.META_GRAPH_VERSION || 'v27.0').trim();
const GRAPH_BASE = `https://graph.facebook.com/${GRAPH_VERSION}`;
const IG_GRAPH_BASE = `https://graph.instagram.com/${GRAPH_VERSION}`;

export const OAUTH_SCOPES = [
  'pages_show_list',
  'pages_messaging',
  'pages_manage_metadata',
  'pages_read_engagement',
  'business_management'
];

export const IG_OAUTH_SCOPES = [
  'instagram_business_basic',
  'instagram_business_manage_messages'
];

const IG_MESSAGING_SUBSCRIBED_FIELDS = 'messages,messaging_postbacks,message_reactions,messaging_seen';

const MESSAGE_FIELDS = 'id,message,from,to,created_time,attachments{mime_type,name,image_data,video_data,file_url},sticker,shares{link,name},story,is_unsupported';

export function getMetaConfig() {
  return {
    appId: (process.env.META_APP_ID || '').trim(),
    appSecret: (process.env.META_APP_SECRET || '').trim(),
    loginConfigId: (process.env.META_LOGIN_CONFIG_ID || '').trim(),
    verifyToken: (process.env.META_WEBHOOK_VERIFY_TOKEN || '').trim(),
    igAppId: (process.env.INSTAGRAM_APP_ID || '').trim(),
    igAppSecret: (process.env.INSTAGRAM_APP_SECRET || '').trim(),
    // Facebook Login for Business configuration for Instagram API with Unified Login.
    igConfigId: (process.env.INSTAGRAM_CONFIG_ID || '').trim()
  };
}

export function isMetaConfigured() {
  const { appId, appSecret } = getMetaConfig();
  return Boolean(appId && appSecret);
}

/** Instagram API with Instagram Login (legacy Embed URL; unavailable for newer Meta apps). */
export function isInstagramLoginConfigured() {
  const { igAppId, igAppSecret } = getMetaConfig();
  return Boolean(igAppId && igAppSecret);
}

/** Instagram API with Unified Login (required for Meta apps created after ~Oct 2026). */
export function isInstagramUnifiedConfigured() {
  const { appId, appSecret, igConfigId } = getMetaConfig();
  return Boolean(appId && appSecret && igConfigId);
}

/** True when either Unified Login or legacy Instagram Login credentials are present. */
export function isInstagramConnectConfigured() {
  return isInstagramUnifiedConfigured() || isInstagramLoginConfigured();
}

export function isInstagramLoginAccount(account) {
  return account?.platform === 'instagram' && account?.auth_type === 'instagram_login';
}

export function isInstagramUnifiedAccount(account) {
  return account?.platform === 'instagram' && account?.auth_type === 'instagram_unified';
}

/** Instagram Direct accounts that use the IG user id as the Graph path owner. */
export function isInstagramDirectAccount(account) {
  return isInstagramLoginAccount(account) || isInstagramUnifiedAccount(account);
}

function graphHostForAccount(account) {
  return isInstagramLoginAccount(account) ? 'instagram' : 'facebook';
}

function conversationOwnerId(account) {
  return isInstagramDirectAccount(account) ? account.external_id : account.page_id;
}

/** Unified Login system-user tokens reject appsecret_proof (Graph code 100). */
function graphAuthForAccount(account) {
  return {
    host: graphHostForAccount(account),
    appsecretProof: isInstagramUnifiedAccount(account) ? false : 'auto'
  };
}

export class GraphError extends Error {
  constructor(message, { status, code, subcode, type } = {}) {
    super(message);
    this.name = 'GraphError';
    this.status = status;
    this.code = code;
    this.subcode = subcode;
    this.type = type;
  }
}

function appSecretProof(token) {
  const { appSecret } = getMetaConfig();
  if (!appSecret || !token) return null;
  return crypto.createHmac('sha256', appSecret).update(token).digest('hex');
}

async function graph(pathName, { method = 'GET', token, params = {}, body, host = 'facebook', appsecretProof = 'auto' } = {}) {
  const base = host === 'instagram' ? IG_GRAPH_BASE : GRAPH_BASE;
  const url = new URL(pathName.startsWith('http') ? pathName : `${base}${pathName}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
  }
  if (token) {
    url.searchParams.set('access_token', token);
    // appsecret_proof is for Facebook Graph with Page/User tokens, not Instagram Login tokens.
    // Business Integration System User tokens from Unified Login / Generate token often reject
    // an appsecret_proof signed with the app secret (Meta returns code 100), so callers can
    // pass appsecretProof: false.
    const wantProof = appsecretProof === true || (appsecretProof === 'auto' && host !== 'instagram');
    if (wantProof) {
      const proof = appSecretProof(token);
      if (proof) url.searchParams.set('appsecret_proof', proof);
    }
  }
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20000)
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok || data?.error) {
    const err = data?.error || {};
    throw new GraphError(err.message || `Graph API HTTP ${res.status}`, {
      status: res.status,
      code: err.code,
      subcode: err.error_subcode,
      type: err.type
    });
  }
  return data;
}

export function isTokenError(error) {
  return error instanceof GraphError && (error.code === 190 || error.code === 102);
}

export function isMessagingWindowError(error) {
  if (!(error instanceof GraphError)) return false;
  return (
    error.subcode === 2018278 ||
    error.subcode === 2534022 ||
    (error.code === 10 && /window|outside|allowed/i.test(error.message || ''))
  );
}

// ── OAuth ───────────────────────────────────────────────────────────────────

export function buildOAuthUrl({ redirectUri, state }) {
  const { appId, loginConfigId } = getMetaConfig();
  const url = new URL(`https://www.facebook.com/${GRAPH_VERSION}/dialog/oauth`);
  url.searchParams.set('client_id', appId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('state', state);
  url.searchParams.set('response_type', 'code');
  if (loginConfigId) {
    url.searchParams.set('config_id', loginConfigId);
  } else {
    url.searchParams.set('scope', OAUTH_SCOPES.join(','));
  }
  return url.toString();
}

export async function exchangeCodeForUserToken({ code, redirectUri }) {
  const { appId, appSecret } = getMetaConfig();
  const shortLived = await graph('/oauth/access_token', {
    params: { client_id: appId, client_secret: appSecret, redirect_uri: redirectUri, code }
  });
  const longLived = await graph('/oauth/access_token', {
    params: {
      grant_type: 'fb_exchange_token',
      client_id: appId,
      client_secret: appSecret,
      fb_exchange_token: shortLived.access_token
    }
  });
  return longLived.access_token || shortLived.access_token;
}

async function fetchManagedPages(userToken) {
  const pages = [];
  let next = null;
  let guard = 0;
  do {
    const data = next
      ? await graph(next)
      : await graph('/me/accounts', {
          token: userToken,
          params: {
            fields: 'id,name,access_token,picture{url},instagram_business_account{id,username,name,profile_picture_url}',
            limit: 100
          }
        });
    pages.push(...(data?.data || []));
    next = data?.paging?.next || null;
    guard += 1;
  } while (next && guard < 10);
  return pages;
}

async function subscribePageToWebhooks(pageId, pageToken) {
  try {
    await graph(`/${pageId}/subscribed_apps`, {
      method: 'POST',
      token: pageToken,
      params: { subscribed_fields: 'messages,message_echoes' }
    });
    return true;
  } catch (error) {
    console.warn(`[chats] subscribe page ${pageId} failed:`, error.message);
    return false;
  }
}

async function upsertAccount(userId, attrs) {
  const where = { user_id: userId, platform: attrs.platform, external_id: attrs.external_id };
  const existing = await ChatAccount.findOne({ where });
  const values = {
    ...attrs,
    access_token: encryptAtRest(attrs.access_token),
    is_active: true,
    last_error: null,
    auth_type: attrs.auth_type || (attrs.platform === 'instagram' ? 'instagram_login' : 'facebook_page')
  };
  if (attrs.token_expires_at === undefined) delete values.token_expires_at;
  if (existing) {
    await existing.update(values);
    return existing;
  }
  return ChatAccount.create({ ...where, ...values });
}

/** Saves every Page (and its linked Instagram account) the person manages. */
export async function connectAccountsFromUserToken(userId, userToken) {
  const me = await graph('/me', { token: userToken, params: { fields: 'id' } }).catch(() => null);
  const fbUserId = me?.id ? String(me.id) : null;
  const pages = await fetchManagedPages(userToken);
  const accounts = [];
  for (const page of pages) {
    if (!page?.id || !page?.access_token) continue;
    await subscribePageToWebhooks(page.id, page.access_token);
    accounts.push(await upsertAccount(userId, {
      platform: 'facebook',
      external_id: page.id,
      page_id: page.id,
      auth_type: 'facebook_page',
      fb_user_id: fbUserId,
      name: page.name || null,
      username: null,
      picture_url: page.picture?.data?.url || null,
      access_token: page.access_token,
      token_expires_at: null
    }));
    // Linked Instagram accounts are connected separately via Instagram Business Login
    // (Standard Access). The Facebook Login + Page path cannot read their DMs without
    // Advanced Access to instagram_manage_messages.
  }
  return accounts;
}

export function buildInstagramOAuthUrl({ redirectUri, state }) {
  // Newer Meta apps only support Unified Login (Facebook Login for Business + config_id).
  // Use Meta's documented host (www.facebook.com). business.facebook.com often lands on a
  // Facebook-Business-only login page; www + prompt=login shows Instagram and Facebook options.
  if (isInstagramUnifiedConfigured()) {
    const { appId, igConfigId } = getMetaConfig();
    const url = new URL(`https://www.facebook.com/${GRAPH_VERSION}/dialog/oauth`);
    url.searchParams.set('client_id', appId);
    url.searchParams.set('config_id', igConfigId);
    url.searchParams.set('redirect_uri', redirectUri);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('override_default_response_type', 'true');
    url.searchParams.set('display', 'page');
    url.searchParams.set('auth_type', 'rerequest');
    url.searchParams.set('prompt', 'login');
    url.searchParams.set('default_business_login_option', 'IG');
    url.searchParams.set('state', state);
    return url.toString();
  }
  const { igAppId } = getMetaConfig();
  const url = new URL('https://www.instagram.com/oauth/authorize');
  url.searchParams.set('client_id', igAppId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', IG_OAUTH_SCOPES.join(','));
  url.searchParams.set('state', state);
  // Prefer Instagram credentials so the business account logs in as itself.
  // Do not set force_reauth — Instagram 429s the login page when reauth is forced
  // and the same browser/IP retries the OAuth flow too often.
  url.searchParams.set('enable_fb_login', '0');
  return url.toString();
}

async function exchangeInstagramCode({ code, redirectUri }) {
  const { igAppId, igAppSecret } = getMetaConfig();
  const form = new URLSearchParams({
    client_id: igAppId,
    client_secret: igAppSecret,
    grant_type: 'authorization_code',
    redirect_uri: redirectUri,
    code
  });
  const res = await fetch('https://api.instagram.com/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
    signal: AbortSignal.timeout(20000)
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || data?.error_type || data?.error) {
    const msg = data?.error_message || data?.error?.message || `Instagram token HTTP ${res.status}`;
    throw new GraphError(msg, { status: res.status, code: data?.code || data?.error?.code, type: data?.error_type || data?.error?.type });
  }
  // Meta has returned both a flat object and { data: [ {...} ] }.
  const row = Array.isArray(data?.data) ? data.data[0] : data;
  if (!row?.access_token) throw new GraphError('Instagram token missing in response', { status: 502 });
  return { accessToken: row.access_token, userId: row.user_id ? String(row.user_id) : null, permissions: row.permissions || null };
}

async function exchangeInstagramLongLived(shortLivedToken) {
  const { igAppSecret } = getMetaConfig();
  return graph('/access_token', {
    host: 'instagram',
    params: {
      grant_type: 'ig_exchange_token',
      client_secret: igAppSecret,
      access_token: shortLivedToken
    }
  });
}

async function subscribeInstagramAccount(igUserId, token, { host = 'instagram', appsecretProof = 'auto' } = {}) {
  try {
    await graph(`/${igUserId}/subscribed_apps`, {
      method: 'POST',
      host,
      token,
      appsecretProof,
      params: { subscribed_fields: IG_MESSAGING_SUBSCRIBED_FIELDS }
    });
    return true;
  } catch (error) {
    console.warn(`[chats] subscribe Instagram ${igUserId} (${host}) failed:`, error.message);
    return false;
  }
}

async function exchangeUnifiedInstagramCode({ code, redirectUri }) {
  const { appId, appSecret } = getMetaConfig();
  // Business Integration System User Access Token — do not fb_exchange_token this.
  return graph('/oauth/access_token', {
    params: {
      client_id: appId,
      client_secret: appSecret,
      redirect_uri: redirectUri,
      code
    }
  });
}

/** Saves Instagram accounts covered by a Unified Login / Generate-token access token. */
export async function connectInstagramAccountsFromUnifiedToken(userId, accessToken) {
  const token = String(accessToken || '').trim();
  if (!token) throw new GraphError('Unified Instagram token missing', { status: 400 });

  // Generate-token / Unified SUAT: never send appsecret_proof.
  const auth = { token, appsecretProof: false };
  const me = await graph('/me', { ...auth, params: { fields: 'client_business_id' } }).catch(() => null);
  const clientBusinessId = me?.client_business_id ? String(me.client_business_id) : null;

  const accounts = [];
  let next = null;
  let guard = 0;
  do {
    const data = next
      ? await graph(next, { appsecretProof: false })
      : await graph('/me/assigned_instagram_accounts', {
          ...auth,
          params: { fields: 'id,username,name,profile_picture_url', limit: 50 }
        });
    for (const ig of data?.data || []) {
      if (!ig?.id) continue;
      const igId = String(ig.id);
      await subscribeInstagramAccount(igId, token, { host: 'facebook', appsecretProof: false });
      accounts.push(await upsertAccount(userId, {
        platform: 'instagram',
        external_id: igId,
        page_id: igId,
        auth_type: 'instagram_unified',
        fb_user_id: clientBusinessId,
        name: ig.name || ig.username || null,
        username: ig.username || null,
        picture_url: ig.profile_picture_url || null,
        access_token: token,
        token_expires_at: null
      }));
    }
    next = data?.paging?.next || null;
    guard += 1;
  } while (next && guard < 10);

  if (!accounts.length) {
    throw new GraphError('No Instagram accounts were shared during login', { status: 400, code: 'no_instagram_accounts' });
  }
  return accounts;
}

/** Connects Instagram professional accounts via Instagram API with Unified Login OAuth. */
export async function connectInstagramAccountsFromUnifiedCode(userId, { code, redirectUri }) {
  const tokenRes = await exchangeUnifiedInstagramCode({ code, redirectUri });
  const token = tokenRes?.access_token;
  if (!token) throw new GraphError('Unified Instagram token missing', { status: 502 });
  return connectInstagramAccountsFromUnifiedToken(userId, token);
}

/** Connects one Instagram professional account via Instagram Business Login (legacy). */
export async function connectInstagramAccountFromCode(userId, { code, redirectUri }) {
  const short = await exchangeInstagramCode({ code, redirectUri });
  const longLived = await exchangeInstagramLongLived(short.accessToken);
  const token = longLived.access_token || short.accessToken;
  const expiresIn = Number(longLived.expires_in);
  const tokenExpiresAt = Number.isFinite(expiresIn) && expiresIn > 0
    ? new Date(Date.now() + expiresIn * 1000)
    : new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);

  const me = await graph('/me', {
    host: 'instagram',
    token,
    params: { fields: 'user_id,username,name,profile_picture_url' }
  });
  const igId = String(me.user_id || me.id || short.userId || '');
  if (!igId) throw new GraphError('Instagram account id missing', { status: 502 });

  await subscribeInstagramAccount(igId, token, { host: 'instagram' });
  const account = await upsertAccount(userId, {
    platform: 'instagram',
    external_id: igId,
    page_id: igId,
    auth_type: 'instagram_login',
    fb_user_id: short.userId || igId,
    name: me.name || me.username || null,
    username: me.username || null,
    picture_url: me.profile_picture_url || null,
    access_token: token,
    token_expires_at: tokenExpiresAt
  });
  return account;
}

/** Dispatches to Unified Login or legacy Instagram Login based on server config. */
export async function connectInstagramFromOAuthCode(userId, { code, redirectUri }) {
  if (isInstagramUnifiedConfigured()) {
    return connectInstagramAccountsFromUnifiedCode(userId, { code, redirectUri });
  }
  const account = await connectInstagramAccountFromCode(userId, { code, redirectUri });
  return [account];
}

/** Refreshes Instagram Login long-lived tokens that expire within `withinDays`. */
export async function refreshExpiringInstagramTokens({ withinDays = 14 } = {}) {
  const cutoff = new Date(Date.now() + withinDays * 24 * 60 * 60 * 1000);
  const accounts = await ChatAccount.findAll({
    where: {
      platform: 'instagram',
      auth_type: 'instagram_login',
      is_active: true,
      token_expires_at: { [Op.lt]: cutoff }
    }
  });
  let refreshed = 0;
  for (const account of accounts) {
    try {
      const token = accountToken(account);
      if (!token) continue;
      // Long-lived tokens must be at least 24h old before Meta allows a refresh.
      const ageMs = Date.now() - new Date(account.updated_at || account.created_at).getTime();
      if (ageMs < 24 * 60 * 60 * 1000) continue;
      const data = await graph('/refresh_access_token', {
        host: 'instagram',
        params: { grant_type: 'ig_refresh_token', access_token: token }
      });
      if (!data?.access_token) continue;
      const expiresIn = Number(data.expires_in);
      await account.update({
        access_token: encryptAtRest(data.access_token),
        token_expires_at: Number.isFinite(expiresIn) && expiresIn > 0
          ? new Date(Date.now() + expiresIn * 1000)
          : account.token_expires_at,
        last_error: account.last_error === 'token_expired' ? null : account.last_error
      });
      refreshed += 1;
    } catch (error) {
      console.warn(`[chats] refresh Instagram token ${account.id} failed:`, error.message);
      if (isTokenError(error)) {
        await account.update({ last_error: 'token_expired' }).catch(() => {});
      }
    }
  }
  return refreshed;
}

/** Removes an account together with all its stored conversations and messages. */
export async function purgeChatAccount(account) {
  const convoIds = (await ChatConversation.findAll({ where: { account_id: account.id }, attributes: ['id'], raw: true })).map((c) => c.id);
  if (convoIds.length) await ChatMessage.destroy({ where: { conversation_id: convoIds } });
  await ChatConversation.destroy({ where: { account_id: account.id } });
  await account.destroy();
}

function base64UrlDecode(input) {
  return Buffer.from(String(input).replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

/**
 * Verifies a Meta `signed_request` (deauthorize / data deletion callbacks)
 * and returns its payload, or null when the signature does not match.
 */
export function parseSignedRequest(signedRequest) {
  const { appSecret } = getMetaConfig();
  if (!appSecret || typeof signedRequest !== 'string') return null;
  const [encodedSig, encodedPayload] = signedRequest.split('.', 2);
  if (!encodedSig || !encodedPayload) return null;
  const expected = crypto.createHmac('sha256', appSecret).update(encodedPayload).digest();
  const actual = base64UrlDecode(encodedSig);
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
  try {
    const payload = JSON.parse(base64UrlDecode(encodedPayload).toString('utf8'));
    return payload?.algorithm && String(payload.algorithm).toUpperCase() !== 'HMAC-SHA256' ? null : payload;
  } catch {
    return null;
  }
}

export function deletionConfirmationCode(fbUserId, issuedAt) {
  const { appSecret } = getMetaConfig();
  return crypto.createHmac('sha256', appSecret || 'lehko').update(`delete:${fbUserId}:${issuedAt}`).digest('hex').slice(0, 16);
}

export function accountToken(account) {
  return decryptAtRest(account.access_token);
}

// ── Persistence helpers ─────────────────────────────────────────────────────

function truncate(text, max) {
  if (!text) return text;
  const s = String(text);
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

const ATTACHMENT_PREVIEW_LABELS = {
  image: 'Фото',
  video: 'Відео',
  audio: 'Аудіо',
  file: 'Файл',
  sticker: 'Стікер',
  share: 'Посилання',
  story_mention: 'Згадка в Stories',
  story_reply: 'Відповідь на Stories',
  unsupported: 'Непідтримуване повідомлення'
};

function previewText(text, attachments) {
  if (text) return truncate(text.replace(/\s+/g, ' ').trim(), 500);
  if (attachments?.length) {
    const type = attachments[0].type || 'file';
    return ATTACHMENT_PREVIEW_LABELS[type] || `[${type}]`;
  }
  return null;
}

async function findOrCreateConversation(account, participantId, defaults = {}) {
  const where = { account_id: account.id, participant_id: String(participantId) };
  let convo = await ChatConversation.findOne({ where });
  if (convo) return { convo, created: false };
  try {
    convo = await ChatConversation.create({ ...where, user_id: account.user_id, ...defaults });
    return { convo, created: true };
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return { convo: await ChatConversation.findOne({ where }), created: false };
    }
    throw error;
  }
}

async function fetchParticipantProfile(account, participantId) {
  const token = accountToken(account);
  if (!token) return null;
  const auth = graphAuthForAccount(account);
  try {
    if (account.platform === 'instagram') {
      const p = await graph(`/${participantId}`, { token, ...auth, params: { fields: 'name,username,profile_pic' } });
      return { name: p.name || p.username || null, username: p.username || null, picture: p.profile_pic || null };
    }
    const p = await graph(`/${participantId}`, { token, ...auth, params: { fields: 'first_name,last_name,profile_pic' } });
    const name = [p.first_name, p.last_name].filter(Boolean).join(' ') || null;
    return { name, username: null, picture: p.profile_pic || null };
  } catch {
    return null;
  }
}

async function enrichConversationProfile(account, convo) {
  if (convo.participant_name && convo.participant_picture) return;
  const profile = await fetchParticipantProfile(account, convo.participant_id);
  if (!profile) return;
  await convo.update({
    participant_name: convo.participant_name || profile.name,
    participant_username: convo.participant_username || profile.username,
    participant_picture: convo.participant_picture || profile.picture
  });
}

/** Inserts a message once (deduped by Meta mid) and refreshes the conversation summary.
 *  Re-sync may fill in text/attachments for rows that were stored empty (e.g. story mentions). */
async function storeMessage(convo, { mid, direction, text, attachments, sentAt }) {
  if (!mid) return null;
  const payload = {
    conversation_id: convo.id,
    external_id: String(mid),
    direction,
    text: text || null,
    attachments: attachments?.length ? JSON.stringify(attachments) : null,
    sent_at: sentAt
  };
  let message;
  try {
    message = await ChatMessage.create(payload);
  } catch (error) {
    if (!(error instanceof UniqueConstraintError)) throw error;
    const existing = await ChatMessage.findOne({
      where: { conversation_id: convo.id, external_id: String(mid) }
    });
    if (!existing) return null;
    const needsFill =
      ((!existing.text || !String(existing.text).trim()) && payload.text) ||
      (!existing.attachments && payload.attachments);
    if (!needsFill) return null;
    await existing.update({
      text: existing.text || payload.text,
      attachments: existing.attachments || payload.attachments,
      direction: existing.direction || direction,
      sent_at: existing.sent_at || sentAt
    });
    message = existing;
  }
  if (!convo.last_message_at || sentAt >= new Date(convo.last_message_at)) {
    convo.last_message_text = previewText(text, attachments) || convo.last_message_text;
    convo.last_message_at = sentAt;
    convo.last_message_direction = direction;
  }
  if (direction === 'in') {
    if (!convo.last_inbound_at || sentAt > new Date(convo.last_inbound_at)) convo.last_inbound_at = sentAt;
  }
  return message;
}

function parseWebhookAttachments(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((a) => ({ type: a?.type || 'file', url: a?.payload?.url || null }))
    .filter((a) => a.type);
}

function parseGraphAttachments(msg) {
  const out = [];
  for (const a of msg?.attachments?.data || []) {
    if (a.image_data?.url) out.push({ type: 'image', url: a.image_data.url });
    else if (a.video_data?.url) out.push({ type: 'video', url: a.video_data.url });
    else if (a.file_url) out.push({ type: (a.mime_type || '').startsWith('audio') ? 'audio' : 'file', url: a.file_url, name: a.name || null });
  }
  if (msg?.sticker) out.push({ type: 'sticker', url: msg.sticker });
  for (const s of msg?.shares?.data || []) {
    if (s.link) out.push({ type: 'share', url: s.link, name: s.name || null });
  }
  // Instagram story mentions / replies arrive with empty `message` and a `story` object.
  const mention = msg?.story?.mention;
  if (mention) {
    out.push({
      type: 'story_mention',
      url: mention.link || null,
      id: mention.id ? String(mention.id) : null
    });
  }
  const replyTo = msg?.story?.reply_to;
  if (replyTo) {
    out.push({
      type: 'story_reply',
      url: replyTo.link || null,
      id: replyTo.id ? String(replyTo.id) : null
    });
  }
  if (!out.length && msg?.is_unsupported) {
    out.push({ type: 'unsupported', url: null });
  }
  return out;
}

/** Prefer Graph `message` text; fall back to null for empty strings. */
function graphMessageText(msg) {
  const text = typeof msg?.message === 'string' ? msg.message.trim() : '';
  return text || null;
}

// ── Webhooks ────────────────────────────────────────────────────────────────

function signatureMatches(rawBody, signatureHeader, secret) {
  if (!secret || !rawBody || !signatureHeader) return false;
  const expected = `sha256=${crypto.createHmac('sha256', secret).update(rawBody).digest('hex')}`;
  return timingSafeEqualString(expected, String(signatureHeader));
}

/** Accepts either the Facebook App Secret or the Instagram App Secret. */
export function verifyWebhookSignature(rawBody, signatureHeader) {
  const { appSecret, igAppSecret } = getMetaConfig();
  return signatureMatches(rawBody, signatureHeader, appSecret)
    || signatureMatches(rawBody, signatureHeader, igAppSecret);
}

async function handleMessagingEvent(platform, ownerId, event) {
  const message = event?.message;
  if (!message?.mid || message.is_deleted) return;
  const isEcho = Boolean(message.is_echo);
  const participantId = isEcho ? event.recipient?.id : event.sender?.id;
  if (!participantId || String(participantId) === String(ownerId)) return;

  const accounts = await ChatAccount.findAll({
    where: { platform, external_id: String(ownerId), is_active: true }
  });
  const attachments = parseWebhookAttachments(message.attachments);
  const sentAt = event.timestamp ? new Date(Number(event.timestamp)) : new Date();

  for (const account of accounts) {
    const { convo, created } = await findOrCreateConversation(account, participantId);
    const stored = await storeMessage(convo, {
      mid: message.mid,
      direction: isEcho ? 'out' : 'in',
      text: message.text || null,
      attachments,
      sentAt
    });
    if (stored && !isEcho) convo.unread_count = (convo.unread_count || 0) + 1;
    if (stored) await convo.save();
    if (created) await enrichConversationProfile(account, convo);
  }
}

export async function processWebhookPayload(payload) {
  const object = payload?.object;
  const platform = object === 'instagram' ? 'instagram' : object === 'page' ? 'facebook' : null;
  if (!platform) return;
  for (const entry of payload.entry || []) {
    for (const event of entry.messaging || []) {
      try {
        await handleMessagingEvent(platform, entry.id, event);
      } catch (error) {
        console.error('[chats] webhook event failed:', error.message);
      }
    }
  }
}

// ── Pull sync (works without webhooks; also backfills history) ──────────────

function pickParticipant(account, participants) {
  const list = participants?.data || [];
  return list.find((p) => String(p.id) !== String(account.external_id) && String(p.id) !== String(account.page_id)) || null;
}

export const IG_ADVANCED_ACCESS_ERROR = 'instagram_advanced_access';
const IG_ADVANCED_ACCESS_RETRY_MS = 6 * 60 * 60 * 1000;

/**
 * Without Advanced Access to instagram_manage_messages, Meta only returns Instagram
 * threads with people who have a role in the app; on busy inboxes the Conversations
 * API times out instead (subcode 2534084, or "reduce the amount of data").
 */
function isInstagramAccessLimit(account, error) {
  // Direct Instagram Login / Unified Login do not hit the Page-linked Conversations-API limit.
  if (account.platform !== 'instagram' || isInstagramDirectAccount(account)) return false;
  if (error?.subcode === 2534084) return true;
  if (error instanceof GraphError && (error.code === 1 || error.code === -2)) return true;
  return error?.name === 'TimeoutError' || /aborted due to timeout/i.test(error?.message || '');
}

export async function syncAccountConversations(account, { maxPages = 2 } = {}) {
  if (
    account.platform === 'instagram' &&
    account.last_error === IG_ADVANCED_ACCESS_ERROR &&
    account.updated_at &&
    Date.now() - new Date(account.updated_at).getTime() < IG_ADVANCED_ACCESS_RETRY_MS
  ) {
    return;
  }
  const token = accountToken(account);
  if (!token) throw new GraphError('Token unavailable', { code: 190 });
  const auth = graphAuthForAccount(account);
  const ownerId = conversationOwnerId(account);
  let next = null;
  let page = 0;
  let enriched = 0;
  try {
    do {
      const data = next
        ? await graph(next, auth)
        : await graph(`/${ownerId}/conversations`, {
            token,
            ...auth,
            params: {
              platform: account.platform === 'instagram' ? 'instagram' : 'messenger',
                  fields: `id,updated_time,unread_count,participants,messages.limit(1){${MESSAGE_FIELDS}}`,
              limit: 50
            }
          });
      for (const thread of data?.data || []) {
        const participant = pickParticipant(account, thread.participants);
        if (!participant?.id) continue;
        const { convo, created } = await findOrCreateConversation(account, participant.id);
        const last = thread.messages?.data?.[0];
        const lastAt = last?.created_time ? new Date(last.created_time) : (thread.updated_time ? new Date(thread.updated_time) : null);
        const updates = {
          external_id: thread.id,
          participant_name: convo.participant_name || participant.name || null,
          participant_username: convo.participant_username || participant.username || null
        };
        // Meta's unread_count tracks the Meta inbox, not reads made here, so it only seeds new threads.
        if (created && Number.isFinite(thread.unread_count)) updates.unread_count = thread.unread_count;
        if (last && lastAt && (!convo.last_message_at || lastAt >= new Date(convo.last_message_at))) {
          const direction = String(last.from?.id) === String(participant.id) ? 'in' : 'out';
          const isNewInbound = !created && direction === 'in' && convo.last_message_at && lastAt > new Date(convo.last_message_at);
          if (isNewInbound) updates.unread_count = (convo.unread_count || 0) + 1;
          updates.last_message_text = previewText(graphMessageText(last), parseGraphAttachments(last));
          updates.last_message_at = lastAt;
          updates.last_message_direction = direction;
          if (direction === 'in' && (!convo.last_inbound_at || lastAt > new Date(convo.last_inbound_at))) {
            updates.last_inbound_at = lastAt;
          }
        }
        await convo.update(updates);
        if ((created || !convo.participant_picture) && enriched < 30) {
          enriched += 1;
          await enrichConversationProfile(account, convo);
        }
      }
      next = data?.paging?.next || null;
      page += 1;
    } while (next && page < maxPages);
    await account.update({ last_synced_at: new Date(), last_error: null });
  } catch (error) {
    if (isInstagramAccessLimit(account, error)) {
      account.changed('updated_at', true);
      await account.update({ last_error: IG_ADVANCED_ACCESS_ERROR });
      return;
    }
    await account.update({ last_error: truncate(isTokenError(error) ? 'token_expired' : error.message, 500) });
    throw error;
  }
}

const syncsInFlight = new Map();

/** Starts a background sync per account, skipping accounts whose previous sync is still running. */
export function startBackgroundSync(accounts) {
  let started = 0;
  for (const account of accounts) {
    if (syncsInFlight.has(account.id)) continue;
    started += 1;
    const job = syncAccountConversations(account)
      .catch((error) => console.warn(`[chats] sync account ${account.id} failed:`, error.message))
      .finally(() => syncsInFlight.delete(account.id));
    syncsInFlight.set(account.id, job);
  }
  return { started, inProgress: accounts.length - started };
}

export async function syncConversationMessages(account, convo, { limit = 50 } = {}) {
  if (!convo.external_id) return;
  const token = accountToken(account);
  if (!token) return;
  const data = await graph(`/${convo.external_id}`, {
    token,
    ...graphAuthForAccount(account),
    params: { fields: `messages.limit(${limit}){${MESSAGE_FIELDS}}` }
  });
  const messages = data?.messages?.data || [];
  for (const msg of messages.slice().reverse()) {
    const sentAt = msg.created_time ? new Date(msg.created_time) : new Date();
    await storeMessage(convo, {
      mid: msg.id,
      direction: String(msg.from?.id) === String(convo.participant_id) ? 'in' : 'out',
      text: graphMessageText(msg),
      attachments: parseGraphAttachments(msg),
      sentAt
    });
  }
  convo.messages_synced_at = new Date();
  await convo.save();
}

// ── Sending ─────────────────────────────────────────────────────────────────

export async function sendTextMessage(account, convo, text) {
  const token = accountToken(account);
  if (!token) throw new GraphError('Token unavailable', { code: 190 });
  const auth = graphAuthForAccount(account);
  const ownerId = conversationOwnerId(account);
  const payload = {
    recipient: { id: convo.participant_id },
    message: { text },
    messaging_type: 'RESPONSE'
  };
  let result;
  try {
    result = await graph(`/${ownerId}/messages`, { method: 'POST', token, ...auth, body: payload });
  } catch (error) {
    if (!isMessagingWindowError(error)) throw error;
    // Outside the 24h window only the HUMAN_AGENT tag (7 days) is allowed, and only
    // when the app has that permission; otherwise Meta rejects it again.
    // Instagram Login has a smaller set of message tags — retry may still fail.
    result = await graph(`/${ownerId}/messages`, {
      method: 'POST',
      token,
      ...auth,
      body: { ...payload, messaging_type: 'MESSAGE_TAG', tag: 'HUMAN_AGENT' }
    });
  }
  const sentAt = new Date();
  const mid = result?.message_id || `local-${crypto.randomUUID()}`;
  const stored = await storeMessage(convo, { mid, direction: 'out', text, attachments: [], sentAt });
  convo.unread_count = 0;
  await convo.save();
  return stored || (await ChatMessage.findOne({ where: { external_id: String(mid) } }));
}

export function serializeAccount(account) {
  return {
    id: account.id,
    platform: account.platform,
    auth_type: account.auth_type || 'facebook_page',
    name: account.name,
    username: account.username,
    picture_url: account.picture_url,
    is_active: account.is_active,
    last_synced_at: account.last_synced_at,
    token_expires_at: account.token_expires_at || null,
    needs_reconnect: account.last_error === 'token_expired',
    last_error: account.last_error && account.last_error !== 'token_expired' ? account.last_error : null
  };
}

export function serializeConversation(convo) {
  return {
    id: convo.id,
    account_id: convo.account_id,
    participant_id: convo.participant_id,
    participant_name: convo.participant_name,
    participant_username: convo.participant_username,
    participant_picture: convo.participant_picture,
    last_message_text: convo.last_message_text,
    last_message_at: convo.last_message_at,
    last_message_direction: convo.last_message_direction,
    last_inbound_at: convo.last_inbound_at,
    unread_count: convo.unread_count
  };
}

export function serializeMessage(message) {
  let attachments = [];
  if (message.attachments) {
    try {
      attachments = JSON.parse(message.attachments);
    } catch {
      attachments = [];
    }
  }
  return {
    id: message.id,
    direction: message.direction,
    text: message.text,
    attachments,
    sent_at: message.sent_at
  };
}
