#!/usr/bin/env node
/**
 * Production SEO smoke test for Lehko.
 *
 * Read-only: only issues GET/HEAD requests. Never mutates production data.
 *
 * Usage:
 *   SEO_BASE_URL=https://lehko.space node scripts/seo-smoke.mjs
 *   node scripts/seo-smoke.mjs --base=https://lehko.space
 *
 * If no base URL is provided the script SKIPS (exit 0) and prints a notice —
 * it never fabricates a result for an environment it cannot reach.
 */
import process from 'process';

const argBase = process.argv.find((a) => a.startsWith('--base='));
const BASE = (argBase ? argBase.slice('--base='.length) : process.env.SEO_BASE_URL || '').replace(/\/$/, '');

if (!BASE) {
  console.log('\n⏭  SEO smoke test skipped: no base URL provided.');
  console.log('   Set SEO_BASE_URL=https://your-domain or pass --base=https://your-domain\n');
  process.exit(0);
}

const PUBLIC_ROUTES = ['/', '/guide', '/blog', '/terms', '/privacy', '/refund'];
const NOINDEX_ROUTES = ['/login', '/verify-email', '/confirm-password-change', '/reset-password', '/success'];
const UNKNOWN_ROUTE = '/this-page-does-not-exist-xyz';
const UNKNOWN_BLOG = '/blog/missing-slug-xyz';

const failures = [];
const passes = [];
const notes = [];

function ok(name) { passes.push(name); }
function fail(name, detail) { failures.push(detail ? `${name} — ${detail}` : name); }
function note(msg) { notes.push(msg); }

async function head(path) {
  const res = await fetch(`${BASE}${path}`, { method: 'GET', redirect: 'manual' });
  return res;
}

function extract(html, re) {
  const m = html.match(re);
  return m ? m[1] : null;
}

async function checkStatus(path, expected) {
  try {
    const res = await head(path);
    if (res.status === expected) ok(`status ${path} = ${expected}`);
    else fail(`status ${path}`, `expected ${expected}, got ${res.status}`);
    return res;
  } catch (e) {
    fail(`status ${path}`, e.message);
    return null;
  }
}

async function main() {
  console.log(`\n🔎 SEO smoke test against ${BASE}\n`);

  // ── 1. Public routes: 200 + metadata ───────────────────────────────────────
  for (const route of PUBLIC_ROUTES) {
    const res = await checkStatus(route, 200);
    if (!res) continue;
    const html = await res.text();
    const title = extract(html, /<title>([\s\S]*?)<\/title>/i);
    const canonical = extract(html, /<link\s+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i);
    const robots = extract(html, /<meta\s+name=["']robots["'][^>]*content=["']([^"']+)["']/i);
    const ogTitle = extract(html, /<meta\s+property=["']og:title["'][^>]*content=["']([^"']*)["']/i);
    const jsonLd = /application\/ld\+json/i.test(html);

    if (title && title !== 'LehkoTrack') ok(`title ${route}`); else fail(`title ${route}`, `got "${title}"`);
    if (canonical && canonical.startsWith(BASE)) ok(`canonical ${route}`); else fail(`canonical ${route}`, `got "${canonical}"`);
    if (robots && /index/i.test(robots)) ok(`robots ${route}`); else fail(`robots ${route}`, `got "${robots}"`);
    if (ogTitle) ok(`og:title ${route}`); else fail(`og:title ${route}`, 'missing');
    if (jsonLd) ok(`json-ld ${route}`); else fail(`json-ld ${route}`, 'missing');

    // Ignore HTML comments (dev-only snippets are often left commented out).
    const htmlNoComments = html.replace(/<!--[\s\S]*?-->/g, '');
    if (/localhost|127\.0\.0\.1|staging\./i.test(htmlNoComments)) fail(`no localhost/staging ${route}`, 'found in HTML');
  }

  // ── 2. Noindex routes: 200 + noindex ───────────────────────────────────────
  for (const route of NOINDEX_ROUTES) {
    const res = await checkStatus(route, 200);
    if (!res) continue;
    const xrt = res.headers.get('x-robots-tag') || '';
    const html = await res.text();
    const robots = extract(html, /<meta\s+name=["']robots["'][^>]*content=["']([^"']+)["']/i) || '';
    if (/noindex/i.test(xrt) || /noindex/i.test(robots)) ok(`noindex ${route}`);
    else fail(`noindex ${route}`, `x-robots-tag="${xrt}" meta="${robots}"`);
  }

  // ── 3. 404 handling ────────────────────────────────────────────────────────
  await checkStatus(UNKNOWN_ROUTE, 404);
  await checkStatus(UNKNOWN_BLOG, 404);

  // ── 4. /index.html redirect ────────────────────────────────────────────────
  try {
    const res = await head('/index.html');
    if ([301, 302, 308].includes(res.status)) ok('/index.html redirects');
    else fail('/index.html redirect', `expected 3xx, got ${res.status}`);
  } catch (e) { fail('/index.html redirect', e.message); }

  // ── 5. robots.txt ──────────────────────────────────────────────────────────
  try {
    const res = await head('/robots.txt');
    if (res.status === 200) {
      const txt = await res.text();
      if (/Sitemap:\s*https?:\/\//i.test(txt)) ok('robots.txt has Sitemap');
      else fail('robots.txt Sitemap', 'missing');
      if (/Disallow:\s*\/api\//i.test(txt)) ok('robots.txt blocks /api/');
      else fail('robots.txt /api/', 'missing');
    } else fail('robots.txt', `status ${res.status}`);
  } catch (e) { fail('robots.txt', e.message); }

  // ── 6. sitemap.xml ─────────────────────────────────────────────────────────
  try {
    const res = await head('/sitemap.xml');
    if (res.status !== 200) {
      fail('sitemap.xml', `status ${res.status}`);
    } else {
      const xml = await res.text();
      const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
      if (locs.length === 0) fail('sitemap.xml', 'no <loc> entries');
      else ok(`sitemap.xml has ${locs.length} URLs`);

      const badHost = locs.filter((u) => !u.startsWith(BASE));
      if (badHost.length) fail('sitemap host', `non-base URLs: ${badHost.slice(0, 3).join(', ')}`);
      else ok('sitemap URLs use base host');

      const dupes = locs.filter((u, i) => locs.indexOf(u) !== i);
      if (dupes.length) fail('sitemap duplicates', dupes.slice(0, 3).join(', '));
      else ok('sitemap has no duplicates');

      const noindexInSitemap = locs.filter((u) => /\/(login|dashboard|admin|settings|setup|success|report|utm-builder|link-shortener|console-code)(\/|$)/.test(u));
      if (noindexInSitemap.length) fail('sitemap eligibility', `noindex URLs: ${noindexInSitemap.slice(0, 3).join(', ')}`);
      else ok('sitemap excludes noindex URLs');

      const lastmods = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
      const now = Date.now();
      const tooFresh = lastmods.filter((d) => {
        const t = Date.parse(d);
        return Number.isFinite(t) && Math.abs(now - t) < 60 * 1000; // within 1 min of request time
      });
      if (tooFresh.length > 3) note(`sitemap: ${tooFresh.length} lastmod values look like request time (possible build-date faking)`);
      else ok('sitemap lastmod not request-time');
    }
  } catch (e) { fail('sitemap.xml', e.message); }

  // ── Report ─────────────────────────────────────────────────────────────────
  console.log(`✅ Passed: ${passes.length}`);
  passes.forEach((p) => console.log(`   ✓ ${p}`));
  if (notes.length) {
    console.log(`\nℹ️  Notes: ${notes.length}`);
    notes.forEach((n) => console.log(`   • ${n}`));
  }
  if (failures.length) {
    console.log(`\n❌ Failed: ${failures.length}`);
    failures.forEach((f) => console.log(`   ✗ ${f}`));
    process.exit(1);
  }
  console.log('\nAll production SEO smoke checks passed.\n');
}

main().catch((e) => {
  console.error('Smoke test crashed:', e);
  process.exit(1);
});
