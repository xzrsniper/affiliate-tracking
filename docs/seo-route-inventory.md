# SEO Route Inventory — Lehko

Актуально на: 2026-11-12
Источник истины: [`app/frontend/src/App.jsx`](../frontend/src/App.jsx), [`app/server.js`](../server.js), [`app/utils/seoContent.js`](../utils/seoContent.js)

## 1. Публичные индексируемые страницы

| Route | Component | Title (uk) | Canonical | JSON-LD | In sitemap | Index |
|---|---|---|---|---|---|---|
| `/` | `Home.jsx` | Lehko — бачите кліки, бачите прибуток | `/` | Organization, WebSite, SoftwareApplication, FAQPage | ✅ priority 1.0 | index, follow |
| `/guide` | `Guide.jsx` | Гайд з налаштування трекінгу \| Lehko | `/guide` | WebPage, BreadcrumbList | ✅ 0.7 | index, follow |
| `/blog` | `Blog.jsx` | Блог \| Lehko | `/blog` | CollectionPage, BreadcrumbList | ✅ 0.8 | index, follow |
| `/blog/:slug` | `BlogPost.jsx` | {post.title} \| lehko.space | `/blog/{slug}` | Article, BreadcrumbList | ✅ 0.6 | index, follow |
| `/terms` | `Terms.jsx` | Умови використання \| Lehko | `/terms` | WebPage, BreadcrumbList | ✅ 0.4 | index, follow |
| `/privacy` | `Privacy.jsx` | Політика конфіденційності \| Lehko | `/privacy` | WebPage, BreadcrumbList | ✅ 0.4 | index, follow |
| `/refund` | `Refund.jsx` | Політика повернення коштів \| Lehko | `/refund` | WebPage, BreadcrumbList | ✅ 0.4 | index, follow |

## 2. Utility / private / preview — noindex

Все нижеперечисленные роуты обёрнуты в [`NoIndex`](../frontend/src/components/NoIndex.jsx) (client-side) и дополнительно получают `X-Robots-Tag: noindex, nofollow` на сервере через `NOINDEX_ROUTES` / `NOINDEX_PREFIXES` в [`server.js`](../server.js).

| Route | Причина noindex |
|---|---|
| `/login` | Форма входа |
| `/verify-email` | Транзакционный флоу |
| `/confirm-password-change` | Транзакционный флоу |
| `/reset-password` | Транзакционный флоу |
| `/success` | Post-payment страница |
| `/dashboard` | Приватный кабинет |
| `/admin` | Приватная админка |
| `/settings` | Приватные настройки |
| `/setup` | Приватный онбординг |
| `/utm-builder` | Приватный инструмент |
| `/link-shortener` | Приватный инструмент |
| `/console-code` | Приватный инструмент |
| `/report/:token` | Приватный публичный отчёт по токену |
| `/home-new` | Внутренний прототип |
| `/home-preview/*` | Внутренние прототипы |
| `/r/:code`, `/track/:code` | Редиректы трекинга |
| `/pixel.js` | Технический скрипт |
| `*` (404) | Страница не найдена |

## 3. Технические роуты (не HTML)

| Route | Назначение |
|---|---|
| `/sitemap.xml` | Динамический sitemap (статические + CMS + блог) |
| `/robots.txt` | Правила индексации |
| `/api/*` | REST API |
| `/track/*` | Трекинг-эндпоинты |

## 4. Источники SEO-данных

- **Клиент:** [`app/frontend/src/utils/seo.js`](../frontend/src/utils/seo.js) — `applyClientSeo()`, `SITE_ORIGIN`, `SITE_NAME`, `DEFAULT_OG_IMAGE`.
- **Клиент JSON-LD:** [`app/frontend/src/utils/structuredData.js`](../frontend/src/utils/structuredData.js) — `organizationSchema`, `websiteSchema`, `softwareApplicationSchema`, `webPageSchema`, `articleSchema`, `faqPageSchema`, `breadcrumbSchema`, `offerSchema`.
- **Сервер:** [`app/utils/seoShell.js`](../utils/seoShell.js) — `applySeoToHtml()`, `buildBreadcrumbList()`, `loadSpaIndexHtml()`.
- **Сервер JSON-LD:** [`app/utils/structuredData.js`](../utils/structuredData.js).
- **Серверный контент:** [`app/utils/seoContent.js`](../utils/seoContent.js) — `FAQ_ITEMS`, `PAGE_SEO`, `PRICING_OFFERS`.

## 5. Правила

1. Каждая публичная страница обязана вызывать `applyClientSeo()` с `title`, `description`, `pathName` и релевантным `jsonLd`.
2. Utility/private/preview-страницы обязаны быть обёрнуты в `<NoIndex>`.
3. Новые публичные страницы добавляются в `PAGE_SEO` (server) и в `staticPublicPages` sitemap.
4. Canonical всегда абсолютный, строится от `SITE_ORIGIN`.
5. `hreflang` пока не реализован — сайт одноязычный по URL (uk по умолчанию, en через i18n-переключатель без отдельного URL).
