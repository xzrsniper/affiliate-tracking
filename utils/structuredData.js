/**
 * Reusable JSON-LD builders for Lehko public pages.
 * All data must be truthful and derived from real site content.
 */

const SITE_NAME = 'Lehko';
const DEFAULT_IMAGE = '/logo.png';

function abs(siteUrl, maybeRelative) {
  if (!maybeRelative) return null;
  const raw = String(maybeRelative).trim();
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) return raw;
  return `${siteUrl}${raw.startsWith('/') ? raw : `/${raw}`}`;
}

export function organizationSchema(siteUrl, { logo, sameAs } = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: siteUrl,
    logo: abs(siteUrl, logo || DEFAULT_IMAGE),
    ...(Array.isArray(sameAs) && sameAs.length ? { sameAs } : {})
  };
}

export function websiteSchema(siteUrl, { name = SITE_NAME, description } = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    url: siteUrl,
    ...(description ? { description } : {})
  };
}

export function softwareApplicationSchema(siteUrl, {
  name = SITE_NAME,
  description,
  applicationCategory = 'BusinessApplication',
  operatingSystem = 'Web',
  offers
} = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name,
    url: siteUrl,
    applicationCategory,
    operatingSystem,
    ...(description ? { description } : {}),
    ...(offers ? { offers } : {})
  };
}

export function webPageSchema(siteUrl, { name, description, path, type = 'WebPage' } = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    name,
    description,
    url: `${siteUrl}${path === '/' ? '' : path || ''}`
  };
}

export function articleSchema(siteUrl, {
  headline,
  description,
  slug,
  image,
  publishedTime,
  modifiedTime,
  author
} = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    datePublished: publishedTime,
    dateModified: modifiedTime || publishedTime,
    author: {
      '@type': 'Person',
      name: author || SITE_NAME
    },
    mainEntityOfPage: `${siteUrl}/blog/${slug}`,
    ...(image ? { image: abs(siteUrl, image) } : {})
  };
}

export function faqPageSchema(items = []) {
  const valid = (items || []).filter((i) => i && i.question && i.answer);
  if (valid.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: valid.map((i) => ({
      '@type': 'Question',
      name: i.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: i.answer
      }
    }))
  };
}

export function breadcrumbSchema(siteUrl, items = []) {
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

export function offerSchema({ price, priceCurrency = 'USD', name, url } = {}) {
  if (price == null) return null;
  return {
    '@type': 'Offer',
    price: String(price),
    priceCurrency,
    ...(name ? { name } : {}),
    ...(url ? { url } : {})
  };
}
