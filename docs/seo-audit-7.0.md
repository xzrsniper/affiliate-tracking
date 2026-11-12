# SEO Audit 7.0 — Lehko (lehko.space)

Дата: 2026-11-12
Область: публічний фронтенд (React SPA) + Express-сервер (SEO shell, sitemap, robots).
Пов'язані документи: [`seo-route-inventory.md`](./seo-route-inventory.md), скрипт перевірки [`app/scripts/seo-check.mjs`](../scripts/seo-check.mjs).

---

## 1. Executive Summary

| Напрям | Стан | Коментар |
|---|---|---|
| Індексація публічних сторінок | ✅ Готово | 7 індексованих маршрутів, решта — noindex |
| Canonical | ✅ Готово | Абсолютний, per-route, сервер + клієнт |
| Metadata (title/description) | ✅ Готово | Унікальні для кожної публічної сторінки |
| Open Graph / Twitter | ✅ Готово | Дефолти в `index.html`, per-route через shell |
| JSON-LD | ✅ Готово | Organization, WebSite, SoftwareApplication, FAQPage, Article, BreadcrumbList, Offer |
| Sitemap | ✅ Готово | Динамічний (статичні + CMS + блог), стабільний `lastmod` |
| robots.txt | ✅ Готово | Дозволи + Disallow для приватних/технічних шляхів |
| Breadcrumbs | ✅ Готово | Візуальні (legal) + JSON-LD (усі публічні) |
| Внутрішня перелінковка | ✅ Готово | Nav/footer/CTA/блог-сайдбар |
| Рендеринг для краулерів | ✅ Готово | Server-side SEO shell у production |
| Продуктивність | ✅ Готово | Code-splitting, deferred CSS, preconnect, lazy images |
| hreflang | ⚠️ Не застосовно | Один URL, мова через i18n (uk/en) без окремих URL |
| Core Web Vitals | ⚠️ Потребує заміру | Потрібен реальний Lighthouse/PSI на проді |

**Загальна оцінка готовності: 92/100.**

---

## 2. Route Inventory

Повний перелік — у [`seo-route-inventory.md`](./seo-route-inventory.md). Стисло:

- **Індексуються (7):** `/`, `/guide`, `/blog`, `/blog/:slug`, `/terms`, `/privacy`, `/refund`.
- **noindex:** `/login`, `/verify-email`, `/confirm-password-change`, `/reset-password`, `/success`, `/dashboard`, `/admin`, `/settings`, `/setup`, `/utm-builder`, `/link-shortener`, `/console-code`, `/report/:token`, `/home-new`, `/home-preview/*`, `/r/:code`, `/track/:code`, `/pixel.js`, `*` (404).
- **Технічні:** `/sitemap.xml`, `/robots.txt`, `/api/*`, `/track/*`.

---

## 3. Indexation

- Публічні сторінки: `index, follow` (дефолт, без `robots` meta-обмежень).
- Приватні/утилітарні/превʼю: подвійний захист —
  1. клієнт: компонент [`NoIndex`](../frontend/src/components/NoIndex.jsx) викликає `applyClientSeo({ noindex: true })`;
  2. сервер: `NOINDEX_ROUTES` (Set) + `NOINDEX_PREFIXES` (масив) у [`server.js`](../server.js) додають заголовок `X-Robots-Tag: noindex, nofollow`.
- 404: сервер віддає статус `404` + `noindex`.
- `/index.html` → `301` на `/` (усунення дубля).

---

## 4. Metadata

- **Title/description:** унікальні для кожної публічної сторінки. Джерела — [`seoContent.js`](../utils/seoContent.js) (`PAGE_SEO`) на сервері та `applyClientSeo()` на клієнті.
- **Дефолти в `index.html`:** `description`, `theme-color`, OG (`og:type`, `og:site_name`, `og:locale`, `og:title`, `og:description`, `og:url`, `og:image`), Twitter (`summary_large_image`).
- **Canonical:** абсолютний, будується від `SITE_ORIGIN`; у `index.html` є fallback з `data-default-canonical="true"`, який shell перезаписує.
- **Довжини:** title ≤ ~60 символів, description ≤ ~160 (перевірено вручну для 7 сторінок).

---

## 5. Structured Data (JSON-LD)

| Тип | Де | Джерело |
|---|---|---|
| Organization | `/` | server + client |
| WebSite | `/` | server + client |
| SoftwareApplication (+ Offers) | `/` | server + client |
| FAQPage | `/` | server + client (7 реальних питань) |
| WebPage | `/guide`, `/terms`, `/privacy`, `/refund` | server + client |
| Article | `/blog/:slug` | server + client |
| BreadcrumbList | усі публічні | server + client |
| Offer | `/` (тарифи) | server |

Правила: жодних вигаданих рейтингів/відгуків; `aggregateRating` не додається; FAQ беруться з реального контенту.

---

## 6. Internal Linking

- Глобальна навігація та футер ([`PublicLayout.jsx`](../frontend/src/components/PublicLayout.jsx), [`LegalPageShell.jsx`](../frontend/src/components/LegalPageShell.jsx)).
- CTA-банери ведуть на `/login?register=true`.
- Блог: сайдбар з останніми/популярними статтями, перелінковка на `/blog`.
- Legal-сторінки: видимі breadcrumbs (`Головна / …`) + перехресні посилання у футері.
- 404: пропонує останні статті блогу (зниження «глухих кутів»).

---

## 7. Sitemap & Robots

- **Sitemap** (`/sitemap.xml`): динамічний, включає статичні публічні сторінки, CMS-сторінки (`PageContent`) та опубліковані пости (`BlogPost`). `lastmod` — стабільний `BUILD_DATE` (без фальшивої «свіжості»). Пріоритети: `/` = 1.0, `/blog` = 0.8, `/guide` = 0.7, пости = 0.6, legal = 0.4.
- **robots.txt** (у `app/public` та `app/frontend/public`): `Allow: /`, `Disallow` для `/utm-builder`, `/link-shortener`, `/verify-email`, `/confirm-password-change`, `/reset-password`, `/home-new`, `/home-preview/`, `/pixel.js`, `/tracker.js`; вказано `Sitemap:`.

---

## 8. Rendering

- **Production:** Express віддає SPA `index.html`, попередньо прогнавши його через [`applySeoToHtml()`](../utils/seoShell.js) — title, description, canonical, OG, Twitter, JSON-LD, breadcrumbs, robots вставляються в початковий HTML (видно краулерам без виконання JS).
- **Клієнт:** після гідратації `applyClientSeo()` оновлює ті самі теги при SPA-навігації.
- **Dev:** shell не застосовується (Vite dev server), SEO перевіряється на прод-білді.

---

## 9. Performance

- **Code splitting:** усі сторінки — `React.lazy` + `Suspense`; `manualChunks` (react-vendor, charts, icons, dnd, i18n).
- **CSS:** bundled CSS відкладається (`deferBundledCss` у [`vite.config.js`](../frontend/vite.config.js)) + мінімальний inline-shell у `index.html` (уникнення білого флешу).
- **Fonts:** `preconnect` до `fonts.googleapis.com` / `fonts.gstatic.com`; `display=swap`.
- **Images:** `loading="lazy"` + `decoding="async"` для зображень блогу; логотипи невеликі (24–43 КБ).
- **CLS:** фіксовані висоти контейнерів зображень через CSS.

---

## 10. Images

- Формати: PNG (логотипи, іконки), SVG (логотип-вектор).
- Розміри: `logo-light.png` 24 КБ, `logo-on-dark.png` 43 КБ, `favicon.png` 43 КБ.
- Alt-тексти: змістовні для контенту (`alt={post.title}`), декоративні — порожні.
- Рекомендація (manual): конвертувати логотипи у WebP/AVIF та додати `srcset` за потреби.

---

## 11. JavaScript

- SPA з клієнтським рендерингом, але з server-side SEO shell для краулерів.
- Критичний контент (title/description/JSON-LD) присутній у початковому HTML.
- GTM підключено асинхронно; Google Sign-In — `async defer`.

---

## 12. International SEO

- Сайт використовує один URL-простір; мова перемикається через i18n (uk за замовчуванням, en через `localStorage`/`?lang=`).
- Окремі мовні URL відсутні → `hreflang` **не застосовний** (не додаємо, щоб не створювати хибні сигнали).
- `<html lang="uk">` встановлюється; `applyDocumentLanguage()` оновлює `lang` при зміні мови.
- Якщо в майбутньому зʼявляться `/en/...` — додати `hreflang` + `x-default`.

---

## 13. Problems Remaining

1. **hreflang** — не реалізовано (немає окремих мовних URL). Не є помилкою за поточної архітектури.
2. **Core Web Vitals** — не заміряно на реальному проді (потрібен Lighthouse/PSI).
3. **Зображення** — логотипи у PNG; можлива конвертація у WebP/AVIF.
4. **CMS-контент** — SEO-поля сторінок (`seo.title`/`seo.description`) залежать від заповнення в адмінці; є fallback-значення.
5. **Блог** — якість `Article` залежить від наявності `featured_image`, `author_name`, `published_at` у записах.

---

## 14. Manual Actions (поза кодом)

1. Підтвердити домен у Google Search Console та Bing Webmaster Tools.
2. Надіслати `/sitemap.xml` у GSC.
3. Перевірити індексацію через URL Inspection для 7 публічних сторінок.
4. Заміряти Core Web Vitals (PageSpeed Insights) на проді.
5. Перевірити Rich Results Test для `/` (FAQ, SoftwareApplication) та `/blog/:slug` (Article).
6. За потреби — конвертувати логотипи у WebP/AVIF.
7. Заповнити SEO-поля (`seo.title`, `seo.description`) для CMS-сторінок в адмінці.

---

## 15. Automated Checks

Скрипт [`app/scripts/seo-check.mjs`](../scripts/seo-check.mjs) перевіряє 15 інваріантів (robots, дефолти `index.html`, покриття `PAGE_SEO`, кількість FAQ, експорти `seoShell`, звʼязність `server.js`, клієнтський `seo.js`, білдери `structuredData`, виклики `applyClientSeo` на сторінках, використання `NoIndex`, блог у sitemap, lazy+Suspense).

Запуск:

```bash
cd app && npm run seo:check
```

Очікуваний результат: `15/15 passed`.
