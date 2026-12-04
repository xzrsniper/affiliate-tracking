# SEO Production Verification & Hardening 7.1 — Lehko

Дата: 2026-11-12
Тип: незалежна верифікація Phase 7.0 + hardening
Пов'язані документи: [`seo-route-inventory.md`](./seo-route-inventory.md), [`seo-audit-7.0.md`](./seo-audit-7.0.md), [`soft-404-spa.md`](./soft-404-spa.md)

---

## 1. Executive Summary

Phase 7.0 реалізована в репозиторії **коректно**, але **не задеплоєна на production**. Це головний висновок.

Незалежна перевірка production (`https://lehko.space`, read-only) показала, що живий сервер віддає **старий** HTML без SEO shell:

- `<title>LehkoTrack</title>` замість SEO-заголовка;
- відсутні `meta robots`, `og:title`, JSON-LD на публічних сторінках;
- відсутній `X-Robots-Tag: noindex` на приватних/утилітарних маршрутах;
- `/index.html` повертає `200` замість `301`;
- `sitemap.xml` проставляє `lastmod` = час запиту (build-date faking);
- `robots.txt` відрізняється від репозиторію (керується Cloudflare + ручний блок).

Водночас у коді знайдено й виправлено реальні дефекти, які проявилися б одразу після деплою (дублювання JSON-LD, конфлікт robots/noindex, soft-404, canonical leak).

**Оцінка Technical SEO Readiness: 62/100** — код готовий, але результат у пошуковій системі залежить від деплою.

---

## 2. Audit Scope

Перевірено:

- серверний SEO: `server.js`, `utils/seoShell.js`, `utils/seoContent.js`, `utils/structuredData.js`;
- клієнтський SEO: `frontend/src/utils/seo.js`, `frontend/src/utils/structuredData.js`, `components/NoIndex.jsx`, `components/LegalPageShell.jsx`;
- розмітка: `frontend/index.html`, `frontend/public/robots.txt`, `public/robots.txt`;
- збірка: `frontend/vite.config.js`;
- тести: `scripts/seo-check.mjs` (+ новий `scripts/seo-smoke.mjs`);
- маршрутизація: `frontend/src/App.jsx`;
- i18n: `frontend/src/i18n.js`, `frontend/src/utils/language.js`;
- production: реальні HTTP-відповіді `https://lehko.space`.

---

## 3. Environment

| Середовище | Доступність | Примітка |
|---|---|---|
| Local (repo) | ✅ | Повний доступ до коду, build, статичні тести |
| Staging | ❌ | Не виявлено |
| Production (`https://lehko.space`) | ✅ (read-only) | Лише GET/HEAD, без мутацій |

Production перевірявся реальними запитами. Усі production-твердження нижче підкріплені фактичними відповідями.

---

## 4. Route Verification Matrix

Фактичні результати production (2026-11-12):

| URL | Type | Expected status | Actual status | Indexability (expected) | Actual robots | Result |
|---|---|---|---|---|---|---|
| `/` | public | 200 | 200 | index | ❌ немає meta robots | ⚠️ shell не задеплоєно |
| `/guide` | public | 200 | 200 | index | ❌ немає meta robots | ⚠️ shell не задеплоєно |
| `/blog` | public | 200 | 200 | index | ❌ немає meta robots | ⚠️ частковий shell |
| `/blog/:slug` | public | 200 | 200 | index | — | ⚠️ shell не задеплоєно |
| `/terms` | public | 200 | 200 | index | ❌ немає meta robots | ⚠️ shell не задеплоєно |
| `/privacy` | public | 200 | 200 | index | ❌ немає meta robots | ⚠️ shell не задеплоєно |
| `/refund` | public | 200 | 200 | index | ❌ немає meta robots | ⚠️ shell не задеплоєно |
| `/login` | noindex | 200 | 200 | noindex | ❌ немає X-Robots-Tag | ⚠️ noindex не задеплоєно |
| `/verify-email` | noindex | 200 | 200 | noindex | ❌ немає X-Robots-Tag | ⚠️ |
| `/confirm-password-change` | noindex | 200 | 200 | noindex | ❌ | ⚠️ |
| `/reset-password` | noindex | 200 | 200 | noindex | ❌ | ⚠️ |
| `/success` | noindex | 200 | 200 | noindex | ❌ | ⚠️ |
| `/dashboard` | private | 200 | 200 | noindex | ❌ | ⚠️ |
| `/admin` | private | 200 | 200 | noindex | ❌ | ⚠️ |
| `/settings` | private | 200 | 200 | noindex | ❌ | ⚠️ |
| `/setup` | private | 200 | 200 | noindex | ❌ | ⚠️ |
| `/utm-builder` | private | 200 | 200 | noindex | ❌ | ⚠️ |
| `/link-shortener` | private | 200 | 200 | noindex | ❌ | ⚠️ |
| `/console-code` | private | 200 | 200 | noindex | ❌ | ⚠️ |
| `/report/:token` | private | 200 | 200 | noindex | ❌ | ⚠️ |
| `/home-new` | redirect | 301 → `/` | 301 | noindex | — | ✅ |
| `/home-preview/*` | preview | 200 | 200 | noindex | ❌ | ⚠️ |
| `/r/:code`, `/track/:code` | redirect | 302 | 302 | noindex | — | ✅ |
| `/this-page-does-not-exist-xyz` | 404 | 404 | 404 | noindex | ✅ `X-Robots-Tag: noindex, nofollow` | ✅ |
| `/blog/missing-slug-xyz` | 404 | 404 | 404 | noindex | ✅ `X-Robots-Tag: noindex, nofollow` | ✅ |
| `/index.html` | redirect | 301 → `/` | **200** | — | — | ❌ |
| `/sitemap.xml` | technical | 200 | 200 | — | — | ✅ |
| `/robots.txt` | technical | 200 | 200 | — | — | ⚠️ інший вміст |

**Висновок:** 404-обробка та redirects трекінгу працюють у production. SEO shell, noindex-заголовки та `/index.html` redirect — **не задеплоєні**.

---

## 5. Robots & Noindex

### Конфлікти (перевірено)

- **Production robots.txt** (керується Cloudflare + ручний блок) містить `Disallow: /login`, `/register`, `/success` тощо. Це створює класичний конфлікт: сторінка має бути `noindex`, але robots.txt блокує сканування → Googlebot не бачить `noindex`.
- **Репозиторій** (виправлено в 7.1): розділено на категорії:
  - **Category A** (публічно доступні, не індексувати): `/login`, `/verify-email`, `/confirm-password-change`, `/reset-password`, `/success` — crawling **дозволено**, покладаємось на `noindex` (meta + `X-Robots-Tag`).
  - **Category B** (приватні/технічні): `/api/`, `/track/`, `/r/`, `/dashboard`, `/admin`, `/settings`, `/setup`, `/console-code`, `/utm-builder`, `/link-shortener`, `/report/`, `/home-new`, `/home-preview/`, `/pixel.js`, `/tracker.js` — `Disallow`.
- `/register` прибрано з `SPA_EXACT_ROUTES`/`NOINDEX_ROUTES` (немає такого маршруту в SPA) → тепер коректний `404` замість soft-200.

### Перевірка «noindex у шаблоні після клієнтського оновлення»

- `NoIndex` викликає `applyClientSeo({ noindex: true })`, який **видаляє canonical** і ставить `robots: noindex, nofollow`. Конфлікту з SEO shell немає (shell для цих маршрутів теж ставить noindex).

---

## 6. Canonical

| Перевірка | Результат |
|---|---|
| Абсолютний | ✅ (server + client) |
| HTTPS + production hostname | ✅ `https://lehko.space` |
| Без localhost/IP/staging | ✅ (перевірено статично) |
| Без query-параметрів | ✅ (виправлено: client більше не додає `window.location.search`) |
| Без hash | ✅ |
| Trailing slash | ✅ (Express non-strict: `/guide/` → `/guide`, canonical `/guide`) |
| Canonical → 200 | ✅ |
| Canonical → не redirect | ✅ |
| Canonical → не noindex | ✅ (для noindex canonical видаляється) |
| Цикли | ✅ відсутні |

**Production-проблема:** оскільки SEO shell не задеплоєно, початковий HTML для `/guide`, `/blog`, `/terms`, `/privacy`, `/refund` містить **дефолтний canonical `https://lehko.space/`** (з `data-default-canonical`). Клієнт виправляє його після JS, тому Google (який рендерить JS) бачить правильний canonical, але це крихко. Виправляється деплоєм.

---

## 7. HTTP Status & Redirects

| Перевірка | Результат |
|---|---|
| Публічні → 200 | ✅ |
| Невідомий URL → 404 | ✅ (реальний 404 + `X-Robots-Tag`) |
| Невідома стаття → 404 | ✅ |
| `/index.html` → 301 | ❌ production віддає 200 |
| Redirect loops | ✅ не виявлено |
| HTTP → HTTPS | ✅ (HSTS присутній) |
| www → non-www | ⚠️ не перевірено (поза кодом, nginx/Cloudflare) |
| SPA fallback | ✅ unknown → 404 (не soft-200) |

**Виправлено в коді:** глибокі `/blog/...` шляхи (напр. `/blog/a/b`) більше не повертають soft-200 — тепер `404`.

---

## 8. Sitemap

Production `/sitemap.xml`:

- ✅ валідний XML, `Content-Type: application/xml`;
- ✅ 16 URL, усі абсолютні, host = `https://lehko.space`;
- ✅ без дублікатів;
- ✅ без noindex/приватних URL;
- ✅ без tracking-параметрів;
- ❌ **`lastmod` = час запиту** для статичних сторінок (build-date faking) — підтверджено: усі 6 статичних URL мали `lastmod` = момент запиту.

**Виправлено в коді (7.1):**
- `lastmod` більше не вигадується: для статичних сторінок тег **не виводиться**; для CMS — реальний `updated_at`; для блогу — `updated_at || published_at`.
- CMS-сторінки обмежено whitelist'ом реально віддаваних SPA-сторінок (`servedCmsPages`), щоб sitemap не містив 404 URL.

---

## 9. Multilingual SEO

- Мова визначається: `?lang=` → `localStorage` → **дефолт `uk`** (browser language **не** використовується).
- Отже Googlebot (без localStorage/`?lang`) стабільно отримує **українську** версію — узгоджено з серверним HTML (`<html lang="uk">`).
- `title`/`description` змінюються після перемикання мови (клієнт), але серверний HTML завжди `uk`.
- Ризик: посилання з `?lang=en` дасть англомовний контент при українському серверному HTML. Мінімальний (не індексується окремо, canonical без `?lang`).
- `hreflang` **не додано** — немає окремих мовних URL (правильно).

**Рекомендація:** залишити одну URL-простір із перемикачем (поточний стан). Перехід на `/uk/` + `/en/` — окремий проєкт (потребує hreflang, canonical, sitemap-розгалуження).

---

## 10. Structured Data

| Тип | Валідність | Відповідність контенту | Примітка |
|---|---|---|---|
| Organization | ✅ | ✅ | без `sameAs` (немає підтверджених соцпрофілів) |
| WebSite | ✅ | ✅ | |
| SoftwareApplication | ✅ | ✅ | `offers` = реальні тарифи |
| WebPage | ✅ | ✅ | guide/terms/privacy/refund |
| Article | ✅ | ✅ | headline/author/datePublished/dateModified/image/mainEntityOfPage |
| BreadcrumbList | ✅ | ✅ | реальна структура |
| Offer | ✅ | ✅ | Старт $0 / Pro $24 / Agency $99 |
| FAQPage | ✅ | ✅ | 7 реальних питань |

- Немає вигаданих рейтингів/відгуків/`aggregateRating`.
- Немає `undefined`/`null` у виводі (JSON.stringify їх відкидає).
- **Виправлено:** дублювання JSON-LD. Раніше сервер вставляв `#lehko-seo-jsonld`, а клієнт створював `#lehko-client-jsonld` → дві копії Organization/WebSite/SoftwareApplication/FAQPage. Тепер клієнт **перевикористовує** серверний скрипт і видаляє legacy.
- FAQPage залишено для семантики; rich results для FAQ у Google недоступні — не оптимізуємо під них.

---

## 11. Rendered HTML (що отримує crawler)

**Production (факт):** початковий HTML = сирий `index.html`:
- `<title>LehkoTrack</title>`, дефолтний `description`, дефолтний canonical, без OG/robots/JSON-LD.
- Метадані з'являються лише після виконання React (клієнтський `applyClientSeo`).

**Репозиторій (після деплою):** серверний SEO shell вставляє title/description/canonical/robots/OG/Twitter/JSON-LD/breadcrumbs + `<noscript>`-блок із H1 і описом — до виконання JS.

**Висновок:** поточна архітектура (SPA + server shell) достатня; повноцінний SSR не потрібен. Проблема — не в архітектурі, а в деплої.

---

## 12. Performance

Тип даних: **lab (статичний аналіз бандла)**, без польових CrUX.

- Code splitting: усі сторінки `React.lazy` + `Suspense`; `manualChunks` (react-vendor, charts, icons, dnd, i18n).
- Найбільші чанки: `charts` 364 КБ (108 КБ gzip), `index` 254 КБ (80 КБ gzip), `Dashboard` 94 КБ, `uk` 93 КБ.
- CSS відкладено (`media="print" onload`), є inline-shell проти білого флешу.
- Fonts: `preconnect` + `display=swap`.
- Зображення блогу: `loading="lazy"` + `decoding="async"` + змістовний `alt`.

**Не виміряно:** LCP/INP/CLS (потрібен Lighthouse/PSI на проді). Не заявляємо польових даних.

---

## 13. Mobile

- Viewport meta присутній.
- Публічні сторінки використовують адаптивні `clamp()`-типографіки та grid/flex.
- Горизонтальний overflow не виявлено в коді (контейнери з `max-width` + `padding`).
- **Не перевірено візуально** (немає браузерного рендерингу в цьому середовищі) — позначено як залишковий ризик.

---

## 14. Internal Linking

- Навігація/футер — звичайні `<a href>` (React Router `Link` → `<a>`).
- Breadcrumbs на legal-сторінках ведуть на `/` (коректно).
- Блог: сайдбар + перелінковка на `/blog`.
- 404: пропонує останні статті.
- Broken links: не виявлено статично.
- Orphaned public pages: немає (усі 7 доступні з навігації/футера).

---

## 15. Security & Indexation

- Приватні API (`/api/`) — `Disallow` + `no-store`.
- Admin/dashboard/settings — за `ProtectedRoute` (auth), додатково noindex.
- Preview-сторінки — noindex + `Disallow`.
- Секрети в HTML/JSON-LD: не виявлено.
- Dev-скрипти: у production HTML є **закоментований** `http://localhost:3000/tracker.js` (неактивний). Рекомендація: прибрати коментар при нагоді (Low).

---

## 16. Issues Found

| Issue | Severity | Root Cause | Fix | Status |
|---|---|---|---|---|
| SEO shell не задеплоєно на production | **Critical** | Деплой не виконано | Потрібен деплой (Manual) | ⚠️ Manual |
| noindex-заголовки не задеплоєні | **High** | Деплой не виконано | Деплой | ⚠️ Manual |
| `/index.html` → 200 замість 301 | **High** | Деплой не виконано | Деплой | ⚠️ Manual |
| Дублювання JSON-LD (server + client) | **High** | Різні `id` скриптів | Клієнт перевикористовує `#lehko-seo-jsonld` | ✅ Fixed |
| robots.txt блокує noindex-сторінки | **High** | Надто широкий Disallow | Розділено Category A/B | ✅ Fixed |
| sitemap `lastmod` = час запиту | **Medium** | Build-date faking | `lastmod` лише за реальної дати | ✅ Fixed |
| SPA fallback canonical leak (`/blog/a/b`) | **Medium** | `/blog/` у `isKnownSpaRoute` | Прибрано → 404 | ✅ Fixed |
| CMS-сторінки в sitemap могли 404 | **Medium** | Немає whitelist | `servedCmsPages` | ✅ Fixed |
| `/register` soft-404 (200) | **Low** | Немає маршруту | Прибрано з SPA-роутів → 404 | ✅ Fixed |
| `/console-code` без X-Robots-Tag | **Low** | Пропущено | Додано заголовок | ✅ Fixed |
| Client canonical міг містити query | **Low** | `+ location.search` | Прибрано | ✅ Fixed |
| Client без `og:image:width/height` | **Low** | Пропущено | Додано | ✅ Fixed |
| Закоментований localhost у prod HTML | **Low** | Dev-залишок | Прибрати коментар | ⚠️ Manual |
| robots.txt керується Cloudflare | **Medium** | Cloudflare override | Налаштувати Cloudflare | ⚠️ Manual |

---

## 17. Automated Tests

### Static (репозиторій)

```bash
cd app && npm run seo:check
```

Результат: **20/20 passed** (додано 5 нових перевірок: robots/noindex конфлікт, lastmod, JSON-LD id, localhost, CMS whitelist).

### Production smoke (read-only)

```bash
cd app && npm run seo:smoke -- --base=https://lehko.space
# або: SEO_BASE_URL=https://lehko.space npm run seo:smoke
```

Результат на 2026-11-12: **28 passed / 33 failed** — саме ті 33 падіння підтверджують незадеплоєний SEO shell, відсутні noindex-заголовки та `/index.html` = 200. Це очікуваний результат для поточного production.

Без заданого base URL скрипт **пропускається** (не фабрикує результат).

---

## 18. Manual Actions

1. **Задеплоїти актуальний код** (server.js + frontend build) на production — це закриває Critical/High issues.
2. **Cloudflare robots.txt**: налаштувати, щоб віддавався origin-`robots.txt` (або вручну синхронізувати правила), інакше наш robots.txt не діє.
3. Перевірити `www` → `non-www` та `http` → `https` редіректи (nginx/Cloudflare).
4. Підтвердити домен у Google Search Console + Bing Webmaster Tools.
5. Надіслати `/sitemap.xml` у GSC.
6. Заміряти Core Web Vitals (PageSpeed Insights) на проді.
7. Rich Results Test для `/` (FAQ, SoftwareApplication) та `/blog/:slug` (Article).
8. Прибрати закоментований `localhost`-трекер з `index.html`.
9. Заповнити `seo.title`/`seo.description` для CMS-сторінок в адмінці.

---

## 19. Remaining Risks

- **Деплой** — головний ризик: без нього всі виправлення не мають ефекту.
- **Cloudflare robots.txt** — може перекривати origin-правила.
- **Core Web Vitals** — не виміряно (немає польових даних).
- **Mobile** — не перевірено візуально (немає браузерного рендерингу).
- **www/https** — не перевірено (поза кодом).
- **CMS-контент** — SEO-поля залежать від ручного заповнення.

---

## 20. Final Assessment

**Technical SEO Readiness: 62/100.**

- Код: **готовий** (усі підтверджені дефекти виправлено, 20/20 статичних тестів).
- Production: **не відповідає** коду (SEO shell, noindex, redirects не задеплоєні).
- Розрив між «SEO у коді» та «SEO у пошуковій системі» — це і є суть цієї фази.

Після деплою та налаштування Cloudflare очікувана оцінка — **~90/100** (мінус CWV-вимірювання та WebP/AVIF для зображень).
