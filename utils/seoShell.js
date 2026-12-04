import fs from 'fs';
import path from 'path';

const DEFAULT_OG_IMAGE = '/logo.png';
const SITE_NAME = 'Lehko';

// Use unicode escapes so the source stays stable regardless of HTML entity decoding.
const HTML_ESCAPES = {
  '\u0026': '\u0026amp;',
  '<': '\u0026lt;',
  '>': '\u0026gt;',
  '"': '\u0026quot;',
  "'": '\u0026#39;'
};

function escapeHtml(value) {
  return String(value ?? '').replace(/[\u0026<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

function upsertMetaByName(html, name, content) {
  const safeName = escapeHtml(name);
  const safeContent = escapeHtml(content);
  const re = new RegExp(`<meta\\s+name=["']${safeName}["'][^>]*>`, 'i');
  const tag = `<meta name="${safeName}" content="${safeContent}" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace(/<\/head>/i, `    ${tag}\n  </head>`);
}

function upsertMetaByProperty(html, property, content) {
  const safeProperty = escapeHtml(property);
  const safeContent = escapeHtml(content);
  const re = new RegExp(`<meta\\s+property=["']${safeProperty}["'][^>]*>`, 'i');
  const tag = `<meta property="${safeProperty}" content="${safeContent}" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace(/<\/head>/i, `    ${tag}\n  </head>`);
}

function upsertCanonical(html, url) {
  const safeUrl = escapeHtml(url);
  const re = /<link\s+rel=["']canonical["'][^>]*>/i;
  const tag = `<link rel="canonical" href="${safeUrl}" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace(/<\/head>/i, `    ${tag}\n  </head>`);
}

function removeCanonical(html) {
  return html.replace(/<link\s+rel=["']canonical["'][^>]*>\s*/gi, '');
}

function upsertTitle(html, title) {
  const safeTitle = escapeHtml(title);
  if (/<title>[\s\S]*?<\/title>/i.test(html)) {
    return html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  }
  return html.replace(/<\/head>/i, `    <title>${safeTitle}</title>\n  </head>`);
}

function absoluteUrl(siteUrl, maybeRelative) {
  if (!maybeRelative) return null;
  const raw = String(maybeRelative).trim();
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) return raw;
  return `${siteUrl}${raw.startsWith('/') ? raw : `/${raw}`}`;
}

/**
 * Build a BreadcrumbList JSON-LD object from an array of { name, path }.
 * Paths are relative to the site root (e.g. "/blog").
 */
export function buildBreadcrumbList(siteUrl, items = []) {
  if (!Array.isArray(items) || items.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${siteUrl}${item.path === '/' ? '' : item.path}`
    }))
  };
}

/**
 * Inject SEO tags into the SPA index.html shell for crawlers.
 * @param {object} opts
 * @param {string} opts.siteUrl - production origin (no trailing slash)
 * @param {string} opts.title
 * @param {string} [opts.description]
 * @param {string} [opts.canonicalPath] - relative path, e.g. "/blog"
 * @param {string} [opts.image] - relative or absolute OG image
 * @param {object|object[]} [opts.jsonLd] - single object or array (rendered as @graph)
 * @param {Array<{name:string,path:string}>} [opts.breadcrumbs] - auto BreadcrumbList
 * @param {boolean} [opts.noindex]
 * @param {boolean} [opts.omitCanonical]
 * @param {string} [opts.type] - og:type, default "website"
 * @param {string} [opts.locale] - og:locale, default "uk_UA"
 * @param {string} [opts.publishedTime]
 * @param {string} [opts.modifiedTime]
 * @param {string} [opts.author]
 */
export function applySeoToHtml(html, {
  siteUrl,
  title,
  description,
  canonicalPath,
  image,
  jsonLd,
  breadcrumbs,
  noindex = false,
  omitCanonical = false,
  type = 'website',
  locale = 'uk_UA',
  publishedTime,
  modifiedTime,
  author
}) {
  let out = html;
  const pathPart = canonicalPath === '/' || !canonicalPath ? '' : canonicalPath;
  const canonical = `${siteUrl}${pathPart}`;
  const desc = (description || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  const img = absoluteUrl(siteUrl, image || DEFAULT_OG_IMAGE);

  out = upsertTitle(out, title);
  if (desc) out = upsertMetaByName(out, 'description', desc);
  if (omitCanonical) {
    out = removeCanonical(out);
  } else if (canonicalPath != null) {
    out = upsertCanonical(out, canonical);
  }
  if (noindex) {
    out = upsertMetaByName(out, 'robots', 'noindex, nofollow');
  } else {
    out = upsertMetaByName(out, 'robots', 'index, follow');
  }

  // Open Graph
  out = upsertMetaByProperty(out, 'og:type', type);
  out = upsertMetaByProperty(out, 'og:site_name', SITE_NAME);
  out = upsertMetaByProperty(out, 'og:locale', locale);
  out = upsertMetaByProperty(out, 'og:title', title);
  if (desc) out = upsertMetaByProperty(out, 'og:description', desc);
  if (!omitCanonical && canonicalPath != null) {
    out = upsertMetaByProperty(out, 'og:url', canonical);
  }
  if (img) {
    out = upsertMetaByProperty(out, 'og:image', img);
    out = upsertMetaByProperty(out, 'og:image:width', '1200');
    out = upsertMetaByProperty(out, 'og:image:height', '630');
  }

  // Article-specific Open Graph
  if (type === 'article') {
    if (publishedTime) out = upsertMetaByProperty(out, 'article:published_time', publishedTime);
    if (modifiedTime) out = upsertMetaByProperty(out, 'article:modified_time', modifiedTime);
    if (author) out = upsertMetaByProperty(out, 'article:author', author);
  }

  // Twitter / X
  out = upsertMetaByName(out, 'twitter:card', img ? 'summary_large_image' : 'summary');
  out = upsertMetaByName(out, 'twitter:title', title);
  if (desc) out = upsertMetaByName(out, 'twitter:description', desc);
  if (img) out = upsertMetaByName(out, 'twitter:image', img);

  // JSON-LD (single object or array → @graph)
  const blocks = [];
  if (Array.isArray(jsonLd)) {
    const valid = jsonLd.filter(Boolean);
    if (valid.length === 1) blocks.push(valid[0]);
    else if (valid.length > 1) blocks.push({ '@context': 'https://schema.org', '@graph': valid });
  } else if (jsonLd) {
    blocks.push(jsonLd);
  }
  const breadcrumbLd = buildBreadcrumbList(siteUrl, breadcrumbs);
  if (breadcrumbLd) blocks.push(breadcrumbLd);

  if (blocks.length > 0) {
    const json = JSON.stringify(blocks.length === 1 ? blocks[0] : { '@context': 'https://schema.org', '@graph': blocks })
      .replace(/</g, '\\u003c');
    const tag = `<script type="application/ld+json" id="lehko-seo-jsonld">${json}</script>`;
    if (/<script\s+type=["']application\/ld\+json["']\s+id=["']lehko-seo-jsonld["'][\s\S]*?<\/script>/i.test(out)) {
      out = out.replace(
        /<script\s+type=["']application\/ld\+json["']\s+id=["']lehko-seo-jsonld["'][\s\S]*?<\/script>/i,
        tag
      );
    } else {
      out = out.replace(/<\/head>/i, `    ${tag}\n  </head>`);
    }
  }

  // Helpful noscript snippet for non-JS crawlers
  if (title || desc) {
    const noscript = `<noscript><div style="max-width:720px;margin:24px auto;padding:16px;font-family:sans-serif"><h1>${escapeHtml(title)}</h1>${desc ? `<p>${escapeHtml(desc)}</p>` : ''}</div></noscript>`;
    if (/id=["']root["'][^>]*>/i.test(out)) {
      out = out.replace(/id=["']root["'][^>]*>/i, (m) => `${m}${noscript}`);
    }
  }

  return out;
}

export function loadSpaIndexHtml(frontendPath) {
  const indexPath = path.join(frontendPath, 'index.html');
  return fs.readFileSync(indexPath, 'utf8');
}
