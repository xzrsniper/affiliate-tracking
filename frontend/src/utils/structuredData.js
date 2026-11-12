import { SITE_ORIGIN, SITE_NAME } from './seo.js';

const DEFAULT_IMAGE = '/logo.png';

function abs(maybeRelative) {
  if (!maybeRelative) return null;
  const raw = String(maybeRelative).trim();
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) return raw;
  return `${SITE_ORIGIN}${raw.startsWith('/') ? raw : `/${raw}`}`;
}

export function organizationSchema({ logo, sameAs } = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_ORIGIN,
    logo: abs(logo || DEFAULT_IMAGE),
    ...(Array.isArray(sameAs) && sameAs.length ? { sameAs } : {})
  };
}

export function websiteSchema({ name = SITE_NAME, description } = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    url: SITE_ORIGIN,
    ...(description ? { description } : {})
  };
}

export function softwareApplicationSchema({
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
    url: SITE_ORIGIN,
    applicationCategory,
    operatingSystem,
    ...(description ? { description } : {}),
    ...(offers ? { offers } : {})
  };
}

export function webPageSchema({ name, description, path, type = 'WebPage' } = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    name,
    description,
    url: `${SITE_ORIGIN}${path === '/' ? '' : path || ''}`
  };
}

export function articleSchema({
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
    mainEntityOfPage: `${SITE_ORIGIN}/blog/${slug}`,
    ...(image ? { image: abs(image) } : {})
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

export function breadcrumbSchema(items = []) {
  if (!Array.isArray(items) || items.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE_ORIGIN}${item.path === '/' ? '' : item.path}`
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
