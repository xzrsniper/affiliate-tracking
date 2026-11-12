const SITE_ORIGIN = (typeof window !== 'undefined' && window.location?.origin)
  ? window.location.origin.replace(/\/$/, '')
  : 'https://lehko.space';

const SITE_NAME = 'Lehko';
const DEFAULT_OG_IMAGE = '/logo.png';

function ensureMetaByName(name) {
  let el = document.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  return el;
}

function ensureMetaByProperty(property) {
  let el = document.querySelector(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('property', property);
    document.head.appendChild(el);
  }
  return el;
}

function ensureCanonical() {
  let el = document.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  return el;
}

function removeCanonical() {
  document.querySelectorAll('link[rel="canonical"]').forEach((el) => el.remove());
}

function absoluteUrl(maybeRelative) {
  if (!maybeRelative) return null;
  const raw = String(maybeRelative).trim();
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) return raw;
  return `${SITE_ORIGIN}${raw.startsWith('/') ? raw : `/${raw}`}`;
}

function upsertJsonLd(jsonLd) {
  // Reuse the server-rendered script (id="lehko-seo-jsonld") so hydration never
  // leaves two JSON-LD blocks with duplicate entities. Drop any legacy client script.
  const id = 'lehko-seo-jsonld';
  document.querySelectorAll('script#lehko-client-jsonld').forEach((el) => el.remove());
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = id;
    document.head.appendChild(el);
  }
  const blocks = Array.isArray(jsonLd) ? jsonLd.filter(Boolean) : [jsonLd].filter(Boolean);
  if (blocks.length === 0) {
    el.remove();
    return;
  }
  const payload = blocks.length === 1 ? blocks[0] : { '@context': 'https://schema.org', '@graph': blocks };
  el.textContent = JSON.stringify(payload).replace(/</g, '\\u003c');
}

/**
 * Update document title / description / canonical / OG / Twitter / JSON-LD
 * for the current public page (client-side, after hydration).
 *
 * @param {object} opts
 * @param {string} [opts.title]
 * @param {string} [opts.description]
 * @param {string} [opts.pathName] - relative path, e.g. "/blog"
 * @param {string} [opts.image]
 * @param {object|object[]} [opts.jsonLd]
 * @param {boolean} [opts.noindex]
 * @param {string} [opts.type] - og:type, default "website"
 * @param {string} [opts.locale] - og:locale, default "uk_UA"
 * @param {string} [opts.publishedTime]
 * @param {string} [opts.modifiedTime]
 * @param {string} [opts.author]
 */
export function applyClientSeo({
  title,
  description,
  pathName,
  image,
  jsonLd,
  noindex = false,
  type = 'website',
  locale = 'uk_UA',
  publishedTime,
  modifiedTime,
  author
}) {
  if (title) document.title = title;

  if (description) {
    ensureMetaByName('description').setAttribute('content', description);
    ensureMetaByProperty('og:description').setAttribute('content', description);
    ensureMetaByName('twitter:description').setAttribute('content', description);
  }

  // Never fold query strings (utm_*, ref, …) into the canonical.
  const canonicalPath = pathName || window.location.pathname;
  const canonical = `${SITE_ORIGIN}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`;

  if (noindex) {
    removeCanonical();
    ensureMetaByName('robots').setAttribute('content', 'noindex, nofollow');
  } else {
    ensureCanonical().setAttribute('href', canonical);
    ensureMetaByName('robots').setAttribute('content', 'index, follow');
  }

  if (title) {
    ensureMetaByProperty('og:title').setAttribute('content', title);
    ensureMetaByName('twitter:title').setAttribute('content', title);
  }
  ensureMetaByProperty('og:type').setAttribute('content', type);
  ensureMetaByProperty('og:site_name').setAttribute('content', SITE_NAME);
  ensureMetaByProperty('og:locale').setAttribute('content', locale);
  if (!noindex) ensureMetaByProperty('og:url').setAttribute('content', canonical);

  const img = absoluteUrl(image || DEFAULT_OG_IMAGE);
  if (img) {
    ensureMetaByProperty('og:image').setAttribute('content', img);
    ensureMetaByProperty('og:image:width').setAttribute('content', '1200');
    ensureMetaByProperty('og:image:height').setAttribute('content', '630');
    ensureMetaByName('twitter:image').setAttribute('content', img);
    ensureMetaByName('twitter:card').setAttribute('content', 'summary_large_image');
  }

  if (type === 'article') {
    if (publishedTime) ensureMetaByProperty('article:published_time').setAttribute('content', publishedTime);
    if (modifiedTime) ensureMetaByProperty('article:modified_time').setAttribute('content', modifiedTime);
    if (author) ensureMetaByProperty('article:author').setAttribute('content', author);
  }

  if (jsonLd) upsertJsonLd(jsonLd);
}

export { SITE_ORIGIN, SITE_NAME, DEFAULT_OG_IMAGE };
