#!/usr/bin/env node
/**
 * SEO automated checks for Lehko.
 * Run: node app/scripts/seo-check.mjs
 * Exit code 0 = all checks passed, 1 = failures.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const FRONTEND = path.join(ROOT, 'frontend');

const failures = [];
const passes = [];

function check(name, fn) {
  try {
    const result = fn();
    if (result === false) {
      failures.push(name);
    } else {
      passes.push(name);
    }
  } catch (error) {
    failures.push(`${name} — ${error.message}`);
  }
}

function readFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

// ── 1. robots.txt ────────────────────────────────────────────────────────────
check('robots.txt exists (frontend/public)', () => {
  const txt = readFile('frontend/public/robots.txt');
  if (!/Sitemap:\s*https:\/\/lehko\.space\/sitemap\.xml/i.test(txt)) {
    throw new Error('missing Sitemap directive');
  }
  if (!/Disallow:\s*\/api\//i.test(txt)) throw new Error('missing /api/ disallow');
  if (!/Disallow:\s*\/home-preview\//i.test(txt)) throw new Error('missing /home-preview/ disallow');
  return true;
});

check('robots.txt exists (public)', () => {
  const txt = readFile('public/robots.txt');
  if (!/Sitemap:\s*https:\/\/lehko\.space\/sitemap\.xml/i.test(txt)) {
    throw new Error('missing Sitemap directive');
  }
  return true;
});

// ── 2. index.html defaults ───────────────────────────────────────────────────
check('index.html has OG/Twitter defaults', () => {
  const html = readFile('frontend/index.html');
  const required = [
    'property="og:title"',
    'property="og:description"',
    'property="og:image"',
    'name="twitter:card"',
    'name="twitter:title"',
    'rel="canonical"',
    'name="theme-color"'
  ];
  const missing = required.filter((tag) => !html.includes(tag));
  if (missing.length) throw new Error(`missing: ${missing.join(', ')}`);
  return true;
});

check('index.html has font preconnect', () => {
  const html = readFile('frontend/index.html');
  if (!html.includes('https://fonts.googleapis.com')) throw new Error('missing preconnect');
  return true;
});

// ── 3. server SEO content coverage ───────────────────────────────────────────
check('PAGE_SEO covers all public routes', () => {
  const src = readFile('utils/seoContent.js');
  const routes = ['/', '/guide', '/blog', '/terms', '/privacy', '/refund'];
  const missing = routes.filter((r) => !src.includes(`'${r}':`));
  if (missing.length) throw new Error(`missing routes: ${missing.join(', ')}`);
  return true;
});

check('FAQ_ITEMS has 7 questions', () => {
  const src = readFile('utils/seoContent.js');
  const count = (src.match(/question:/g) || []).length;
  if (count < 7) throw new Error(`only ${count} questions`);
  return true;
});

check('PRICING_OFFERS defined', () => {
  const src = readFile('utils/seoContent.js');
  if (!/PRICING_OFFERS/.test(src)) throw new Error('missing PRICING_OFFERS');
  return true;
});

// ── 4. server SEO shell ──────────────────────────────────────────────────────
check('seoShell exports applySeoToHtml', () => {
  const src = readFile('utils/seoShell.js');
  if (!/export function applySeoToHtml/.test(src)) throw new Error('missing applySeoToHtml');
  if (!/export function buildBreadcrumbList/.test(src)) throw new Error('missing buildBreadcrumbList');
  return true;
});

check('server.js wires SEO handlers', () => {
  const src = readFile('server.js');
  const required = [
    'applySeoToHtml',
    'PAGE_SEO',
    'FAQ_ITEMS',
    'PRICING_OFFERS',
    'NOINDEX_ROUTES',
    'NOINDEX_PREFIXES',
    "app.get('/sitemap.xml'"
  ];
  const missing = required.filter((token) => !src.includes(token));
  if (missing.length) throw new Error(`missing: ${missing.join(', ')}`);
  return true;
});

// ── 5. client SEO utilities ──────────────────────────────────────────────────
check('client seo.js exports applyClientSeo', () => {
  const src = readFile('frontend/src/utils/seo.js');
  if (!/export function applyClientSeo/.test(src)) throw new Error('missing applyClientSeo');
  if (!/export \{ SITE_ORIGIN/.test(src)) throw new Error('missing SITE_ORIGIN export');
  return true;
});

check('client structuredData.js has all builders', () => {
  const src = readFile('frontend/src/utils/structuredData.js');
  const builders = [
    'organizationSchema',
    'websiteSchema',
    'softwareApplicationSchema',
    'webPageSchema',
    'articleSchema',
    'faqPageSchema',
    'breadcrumbSchema',
    'offerSchema'
  ];
  const missing = builders.filter((b) => !src.includes(`export function ${b}`));
  if (missing.length) throw new Error(`missing: ${missing.join(', ')}`);
  return true;
});

// ── 6. pages call applyClientSeo ─────────────────────────────────────────────
check('public pages call applyClientSeo', () => {
  const pages = [
    'Home.jsx',
    'Guide.jsx',
    'Blog.jsx',
    'BlogPost.jsx',
    'Terms.jsx',
    'Privacy.jsx',
    'Refund.jsx'
  ];
  const missing = pages.filter((p) => {
    const src = readFile(`frontend/src/pages/${p}`);
    return !src.includes('applyClientSeo');
  });
  if (missing.length) throw new Error(`missing in: ${missing.join(', ')}`);
  return true;
});

// ── 7. NoIndex component + usage ─────────────────────────────────────────────
check('NoIndex component exists and is used', () => {
  const comp = readFile('frontend/src/components/NoIndex.jsx');
  if (!comp.includes('applyClientSeo({ noindex: true })')) throw new Error('NoIndex does not set noindex');
  const app = readFile('frontend/src/App.jsx');
  if (!app.includes('<NoIndex>')) throw new Error('NoIndex not used in App.jsx');
  return true;
});

// ── 8. sitemap includes blog ─────────────────────────────────────────────────
check('sitemap includes blog posts', () => {
  const src = readFile('server.js');
  if (!/blog_posts|blogPosts|FROM blog/i.test(src)) throw new Error('sitemap does not query blog posts');
  return true;
});

// ── 9. code splitting ────────────────────────────────────────────────────────
check('App.jsx uses lazy + Suspense', () => {
  const src = readFile('frontend/src/App.jsx');
  if (!src.includes('lazy(')) throw new Error('missing lazy()');
  if (!src.includes('<Suspense')) throw new Error('missing Suspense');
  return true;
});

// ── 10. robots.txt vs noindex conflict ───────────────────────────────────────
check('robots.txt does not block noindex-only pages', () => {
  const txt = readFile('frontend/public/robots.txt');
  // Category A pages must stay crawlable so Googlebot can read their noindex.
  const mustNotDisallow = ['/login', '/verify-email', '/confirm-password-change', '/reset-password', '/success'];
  const bad = mustNotDisallow.filter((p) => new RegExp(`Disallow:\\s*${p}\\b`, 'i').test(txt));
  if (bad.length) throw new Error(`Disallowed but noindex-only: ${bad.join(', ')}`);
  return true;
});

// ── 11. sitemap lastmod must not be faked with a build date ──────────────────
check('sitemap does not fake lastmod with build date', () => {
  const src = readFile('server.js');
  if (/BUILD_DATE/.test(src)) throw new Error('server.js still references BUILD_DATE');
  return true;
});

// ── 12. JSON-LD single script id (no duplication) ────────────────────────────
check('client JSON-LD reuses server script id', () => {
  const src = readFile('frontend/src/utils/seo.js');
  if (!src.includes("'lehko-seo-jsonld'")) throw new Error('client does not reuse lehko-seo-jsonld');
  return true;
});

// ── 13. no localhost / staging URLs in SEO sources ───────────────────────────
check('no localhost/staging URLs in SEO sources', () => {
  const files = ['utils/seoContent.js', 'utils/seoShell.js', 'frontend/src/utils/seo.js'];
  const bad = files.filter((f) => /localhost|127\.0\.0\.1|staging\./i.test(readFile(f)));
  if (bad.length) throw new Error(`localhost/staging found in: ${bad.join(', ')}`);
  return true;
});

// ── 14. sitemap CMS whitelist (no 404 URLs) ──────────────────────────────────
check('sitemap whitelists served CMS pages', () => {
  const src = readFile('server.js');
  if (!/servedCmsPages/.test(src)) throw new Error('missing servedCmsPages guard');
  return true;
});

// ── Report ───────────────────────────────────────────────────────────────────
console.log(`\n✅ Passed: ${passes.length}`);
passes.forEach((p) => console.log(`   ✓ ${p}`));

if (failures.length) {
  console.log(`\n❌ Failed: ${failures.length}`);
  failures.forEach((f) => console.log(`   ✗ ${f}`));
  process.exit(1);
}

console.log('\nAll SEO checks passed.\n');
