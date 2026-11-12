# Accessibility Polish — ISSUE-1 + ISSUE-2

**Дата:** 2026-11-12
**Гілка:** поточна робоча
**Обсяг:** виключно ISSUE-1 (контраст `--p6-ink-3`) та ISSUE-2 (`:focus-visible` у p6-темі)
**Файл змін:** [`app/frontend/src/styles/home-preview-6.css`](../frontend/src/styles/home-preview-6.css) (3 рядки)

---

## Scope

ISSUE-1 + ISSUE-2 only. Це точковий accessibility polish, **не** редизайн і **не** нова CRO-ітерація. Не змінювалися: pricing, CTA copy, hero structure, hero visual, product visualizations, P2, SEO, analytics, backend, authentication.

---

## ISSUE-1

### Before

- **Token:** `--p6-ink-3: #8b8ba8` (light, [`home-preview-6.css:15`](../frontend/src/styles/home-preview-6.css:15)); `--p6-ink-3: #6b7690` (dark, [`:41`](../frontend/src/styles/home-preview-6.css:41)).
- **Contrast:** light ≈**2.83:1** на лавандовому фоні `#e9edfd` (нижче AA 4.5:1 для звичайного тексту і навіть нижче 3:1 для великого); dark ≈**4.12:1** на `#0b1220` (нижче AA).
- **Affected elements (light):** `.p6-hero__reassure` (новий рядок), `.p6-hero__muted` (слово «кліки» в H1), `.p6-marquee__item`, `.p6-dash__cols`, `.p6-proof__label`, `.p6-camp__head`, `.p6-steps__num`, `.p6-plan__price span`, `.p6-footer__meta`, `.p6-metrics__label`; а також muted-текст на login/blog/legal/guide через [`public-theme.css`](../frontend/src/styles/public-theme.css).
- **Decorative (не текст):** `.p6-utm__globe` (іконка), `.p6-input-wrap > svg` (іконка), `.p6-breadcrumbs__sep` (розділювач).

### After

- **Token:** `--p6-ink-3: #666680` (light); `--p6-ink-3: #7e8aa8` (dark).
- **Contrast:** light ≈**4.76:1** на `#e9edfd` (і ≈5.56:1 на білих картках); dark ≈**4.68:1** на `#16203a` / ≈5.05:1 на `#111a2b` / ≈5.43:1 на `#0b1220`. Усі ≥ AA 4.5:1.
- **Affected elements:** ті самі — усі успадковують виправлений токен (жоден селектор не переписувався).

### Чому обрано саме цей підхід (Option A, а не Option B)

- Токен використовується **майже виключно для muted-тексту**; декоративних використань лише 3 (2 іконки + 1 розділювач), і вони не мають текстових вимог контрасту.
- Нове значення **лишається світлішим за `--p6-ink-2`** (#4b4b6b), тож 3-рівнева ієрархія `ink > ink-2 > ink-3` збережена — muted-текст залишається muted, не стає primary.
- **Option B** (локальна заміна на `--p6-ink-2`) сплющив би ієрархію: muted-текст став би рівним body-тексту. Це гірше для visual hierarchy.
- Option A — мінімальна зміна (2 рядки) з максимальним покриттям (усі контексти, включно з іншими публічними сторінками).

---

## ISSUE-2

### Before

- У p6-темі **не було** явного `:focus-visible`. Інші теми мали: `.lehko-home :focus-visible` ([`home.css:101`](../frontend/src/styles/home.css:101)), `.hp4 :focus-visible` ([`home-preview-4.css:57`](../frontend/src/styles/home-preview-4.css:57)), `.lad :focus-visible` ([`art-direction.css:56`](../frontend/src/styles/art-direction.css:56)).

### After

- Додано ([`home-preview-6.css:73`](../frontend/src/styles/home-preview-6.css:73)):
  ```css
  .p6 :focus-visible { outline: 2px solid var(--p6-accent); outline-offset: 3px; }
  ```
- **Visual treatment:** 2px outline кольором `--p6-accent` (light `#3500cd` / dark `#8b7bff`), offset 3px. Без `border-radius` override → outline слідує наявному радіусу елемента (pill-кнопки лишаються pill), **без layout shift**.
- **Existing focus behavior preserved:** `.p6-input:focus` ([`public-theme.css:26`](../frontend/src/styles/public-theme.css:26)) має рівну специфічність (0,2,0) і йде **пізніше** в каскаді (public-theme.css імпортує home-preview-6.css першим, рядок 7) → інпути зберігають свій box-shadow-фокус, без конфлікту. Фокус-стилі інших тем не зачеплені.

---

## Regression

| Перевірка | Результат |
|-----------|-----------|
| `npm run build` | ✅ PASS — 2477 модулів, exit 0 |
| `npm run seo:check` | ✅ PASS — 20/20 |
| Dark theme | ✅ Не зламана — токен `--p6-ink-3` (dark) оновлено, структура overrides не змінювалася; усі `.dark .p6` правила чинні |
| Existing homepage structure | ✅ Без змін (markup не чіпався) |
| CTA | ✅ Без змін (текст/тип/destination) |
| Pricing | ✅ Без змін ($0/$24/$99) |
| Syntax | ✅ CSS валідний (білд пройшов) |
| Visual hierarchy | ✅ Збережена (ink-3 лишається світлішим за ink-2) |

**Limitation:** у середовищі немає браузера/headless-рендера, тому візуальний browser-QA (реальний рендер, клавіатурна навігація, скріншоти) **не виконувався**. Контраст розраховано за WCAG-формулою з фактичних hex-значень; focus-стан перевірено на рівні CSS-каскаду.

---

## Not changed

Свідомо **НЕ** змінено (залишаються в [`homepage-post-cro-qa.md`](./homepage-post-cro-qa.md)):

- **ISSUE-3** — дві поспіль 3-колонкові сітки (Capabilities → Who).
- **ISSUE-4** — hero-візуал без явної колонки «Конверсії».
- **ISSUE-5** — дубльований ключ `previewAttribution` у локалях.
- **ISSUE-6** — `<img>` логотипів без `width`/`height`.
- **ISSUE-7** — немає skip-to-content.
- **P2** — marquee «Працює з», H1 A/B, real case studies, analytics events.
- **SEO** — без змін.
- **Pricing** — без змін.
- **CTA** — без змін.
- **Hero structure** — без змін.

---

## Deployment

**Deployment was NOT performed.**

## Main

**Merge into `main` was NOT performed.**
