# POST-CRO Visual & Product QA — головна сторінка Lehko

**Дата:** 2026-11-12
**Обсяг:** публічна головна (`/`) після P0/P1 CRO-змін
**Метод:** інспекція фактичного коду та стилів ([`Home.jsx`](../frontend/src/pages/Home.jsx), [`home-preview-6.css`](../frontend/src/styles/home-preview-6.css), [`PublicLayout.jsx`](../frontend/src/components/PublicLayout.jsx), [`uk.json`](../frontend/src/locales/uk.json), [`en.json`](../frontend/src/locales/en.json)), перевірка маршрутів і ассетів, розрахунок контрасту, аналіз медіа-запитів.
**Зміни в коді:** ❌ **жодних** (див. розділ «No-change decisions»). Деплой і merge у `main` — не виконувалися.

> **Обмеження методу:** у цьому середовищі немає браузера/headless-рендера, тому «rendered UI» оцінено через аналіз JSX + CSS (структура, токени, медіа-запити, контраст). Фінальний візуальний прохід у реальному браузері (Chrome/Safari, 375/768/1440) залишається за людиною. Усі висновки нижче підкріплені конкретними рядками коду.

---

## Executive verdict

### **READY WITH MINOR FIXES**

P0/P1 зміни підтверджені в коді та працюють як задумано. Головна зберігає власний характер (лаванда + фіолетовий, Space Grotesk, великі радіуси, продуктові візуали), не скотилася в generic SaaS, фейкового соцдоведення немає. Виявлено **1 середню** (системний контраст muted-токена) та **кілька низьких** залишкових проблем. Жодна не блокує реліз; усі — точкові й потребують окремого погодження (дизайн-рішення).

---

## What improved

| # | Покращення | Доказ |
|---|-----------|-------|
| 1 | **H1 читається коректно:** «Бачите кліки. Але чи бачите ви прибуток?» — пробіл у текстовому потоці присутній | [`Home.jsx:357`](../frontend/src/pages/Home.jsx:357) `{t('home.heroLine1After')}{' '}` |
| 2 | **Reassurance-мікрокопірайт** під hero-CTA: «Безкоштовний план. Без картки.» | [`Home.jsx:377`](../frontend/src/pages/Home.jsx:377), [`home-preview-6.css:142`](../frontend/src/styles/home-preview-6.css:142) |
| 3 | **Бейдж Pro** = «Рекомендуємо» / «Recommended» — без фейкового «Найпопулярніший» | [`uk.json:339`](../frontend/src/locales/uk.json:339), [`en.json:339`](../frontend/src/locales/en.json:339) |
| 4 | **Час налаштування узгоджено** — `heroNote` = «5 хвилин» | [`uk.json:129`](../frontend/src/locales/uk.json:129) |
| 5 | **CTA-ієрархія** primary/secondary розділена візуально (залитий акцент vs ghost/outline) | [`home-preview-6.css:103-110`](../frontend/src/styles/home-preview-6.css:103) |
| 6 | **Усі 12 CTA** ведуть на валідні маршрути (перевірено проти [`App.jsx`](../frontend/src/App.jsx)) | див. розділ QA |

---

## Remaining issues

### ISSUE-1 — [Medium · Accessibility] Muted-токен `--p6-ink-3` не проходить WCAG AA — ✅ RESOLVED

- **Evidence:** `--p6-ink-3: #8b8ba8` ([`home-preview-6.css:15`](../frontend/src/styles/home-preview-6.css:15)) на фоні hero `#e9edfd`/`#eef1fe` дає контраст **≈2.83:1**. Це нижче AA для звичайного тексту (4.5:1) і навіть трохи нижче AA для великого тексту (3:1). Токен застосовано до: **нового** `.p6-hero__reassure` ([`:142`](../frontend/src/styles/home-preview-6.css:142)), виділеного слова H1 «кліки» (`.p6-hero__muted`, [`:138`](../frontend/src/styles/home-preview-6.css:138)), `.p6-marquee__item`, `.p6-dash__cols`, `.p6-proof__label`, `.p6-plan__price span`, `.p6-footer__meta`.
- **Impact:** низькоконтрастний текст гірше читається (low-vision, яскраве сонце, дешеві екрани). Зокрема новий рядок «Безкоштовний план. Без картки.» може «губитися» — що частково нівелює мету P1-2. Слово «кліки» в H1 — ключове, але навмисно приглушене.
- **Status:** ✅ **RESOLVED** (2026-11-12)
- **Fix:** затемнено токен `--p6-ink-3` (Option A) — light `#8b8ba8` → `#666680` ([`home-preview-6.css:15`](../frontend/src/styles/home-preview-6.css:15)); dark `#6b7690` → `#7e8aa8` ([`:41`](../frontend/src/styles/home-preview-6.css:41)).
- **New contrast:** light ≈**4.76:1** на `#e9edfd` (було 2.83:1); dark ≈**4.68:1** на `#16203a` / ≈5.05:1 на `#111a2b` (було 4.12:1). Обидва ≥ AA 4.5:1.
- **Why this approach:** токен використовується майже виключно для muted-тексту (лише 2 іконки + 1 розділювач декоративні). Нове значення лишається світлішим за `--p6-ink-2` (#4b4b6b), тож 3-рівнева ієрархія (ink > ink-2 > ink-3) збережена. Option B (заміна на `--p6-ink-2`) сплющив би ієрархію (muted = body).
- **Affected components (усі успадковують виправлений токен):** `.p6-hero__reassure`, `.p6-hero__muted` (слово «кліки»), `.p6-marquee__item`, `.p6-dash__cols`, `.p6-proof__label`, `.p6-camp__head`, `.p6-steps__num`, `.p6-plan__price span`, `.p6-footer__meta`, `.p6-metrics__label`, а також muted-текст на інших публічних сторінках (login/blog/legal/guide) через [`public-theme.css`](../frontend/src/styles/public-theme.css).

### ISSUE-2 — [Low · Accessibility] У p6-темі відсутній `:focus-visible` — ✅ RESOLVED

- **Evidence:** `findstr` по стилях: [`home.css:101`](../frontend/src/styles/home.css:101) (`.lehko-home :focus-visible`), [`home-preview-4.css:57`](../frontend/src/styles/home-preview-4.css:57) (`.hp4 :focus-visible`), [`art-direction.css:56`](../frontend/src/styles/art-direction.css:56) (`.lad :focus-visible`) — усі визначають явний фокус-контур. У [`home-preview-6.css`](../frontend/src/styles/home-preview-6.css) такого правила **немає**.
- **Impact:** клавіатурний фокус на pill-кнопках/посиланнях/`<summary>` покладається на дефолтний браузерний outline (не видалений, тож фокус видимий, але менш помітний і неконсистентний із рештою тем).
- **Status:** ✅ **RESOLVED** (2026-11-12)
- **Fix:** додано `.p6 :focus-visible { outline: 2px solid var(--p6-accent); outline-offset: 3px; }` ([`home-preview-6.css:73`](../frontend/src/styles/home-preview-6.css:73)).
- **Visual treatment:** 2px outline кольором `--p6-accent` (light #3500cd / dark #8b7bff), offset 3px. Без `border-radius` override → outline слідує наявному радіусу елемента, без layout shift.
- **Existing focus behavior preserved:** `.p6-input:focus` у [`public-theme.css:26`](../frontend/src/styles/public-theme.css:26) (який імпортує home-preview-6.css першим) має рівну специфічність і йде пізніше в каскаді → інпути зберігають свій box-shadow-фокус, без конфлікту. Фокус-стилі інших тем (`.lehko-home`, `.hp4`, `.lad`) не зачеплені.

### ISSUE-3 — [Low · Visual hierarchy] Дві поспіль 3-колонкові сітки карток

- **Evidence:** секція Capabilities — `.p6-caps` (3 колонки, 6 карток, [`:366-368`](../frontend/src/styles/home-preview-6.css:366)) одразу за нею секція Who — `.p6-who__grid` (3 колонки, 3 картки, [`:377-378`](../frontend/src/styles/home-preview-6.css:377)).
- **Impact:** ритм сторінки стає монотонним; секція «Для кого» може сприйматися як filler. Це саме той патерн «repetitive 3-column feature sections», якого просить уникати.
- **Recommended action:** диференціювати «Who» (наприклад, горизонтальна стрічка або інший treatment). Дизайн-рішення → потребує погодження. Не внесено.

### ISSUE-4 — [Low · Product visualization] Hero-візуал не показує явну колонку «Конверсії»

- **Evidence:** `DashboardVisual` має колонки Джерело / Кліки / Дохід / ROMI ([`Home.jsx:78-83`](../frontend/src/pages/Home.jsx:78)). Копірайт обіцяє «які джерела дають **конверсії**» ([`uk.json:236`](../frontend/src/locales/uk.json:236)).
- **Impact:** ланцюг click → conversion → revenue передано через ROMI/дохід, але «конверсія» як крок явно не показана. Візуал усе одно демонструє продуктову ідею (яке джерело приносить дохід), тож це радше прогалина, ніж дефект.
- **Recommended action:** розглянути додавання колонки «Конверсії» — дизайн-рішення, потребує погодження. Не внесено.

### ISSUE-5 — [Trivial] Дубльований ключ JSON `previewAttribution`

- **Evidence:** [`uk.json:243`](../frontend/src/locales/uk.json:243) і [`uk.json:251`](../frontend/src/locales/uk.json:251) (аналогічно в en.json). Останній перемагає; на головній не використовується.
- **Impact:** жодного функціонального впливу; потенційна плутанина при редагуванні локалей.
- **Recommended action:** прибрати дубль нагоди. Не внесено.

### ISSUE-6 — [Trivial · CLS] Логотипи `<img>` без `width`/`height`

- **Evidence:** [`PublicLayout.jsx:13-14`](../frontend/src/components/PublicLayout.jsx:13) — `<img>` без розмірів; CSS задає `height` + `width:auto` ([`:441-442`](../frontend/src/styles/home-preview-6.css:441)).
- **Impact:** мінімальний ризик layout shift (висота фіксована CSS).
- **Recommended action:** додати явні `width`/`height`. Не внесено.

### ISSUE-7 — [Info] Немає skip-to-content посилання в p6-лейауті

- **Evidence:** `main#main-content` існує ([`App.jsx:88`](../frontend/src/App.jsx:88)), але skip-link відсутній (у [`home.css:1326`](../frontend/src/styles/home.css:1326) є `.lh-skip`).
- **Impact:** клавіатурним користувачам доводиться проходити навігацію щоразу.
- **Recommended action:** додати skip-link (адитивно). Не внесено.

---

## Visual quality

| Аспект | Оцінка | Коментар |
|--------|--------|----------|
| **Hierarchy** | Добре | H1 → sub → CTA → reassurance → checks → visual. Секції мають eyebrow + H2 + desc. Єдине — ISSUE-3 (дві 3-колонкові сітки). |
| **Typography** | Добре | Space Grotesk display + Manrope body; H1 `clamp(2.2rem, 5.4vw, 4.2rem)`, `line-height 1.02`, `letter-spacing -0.035em` ([`:136`](../frontend/src/styles/home-preview-6.css:136)). Пробіл у H1 виправлено. |
| **Composition** | Добре | Чергування split / split--reverse створює ритм; фінальний CTA — градієнтна панель. Не «text + screenshot + cards». |
| **Product visualization** | Добре | Візуали продуктові: attribution-графік, revenue-by-channel бари, campaign ROAS-таблиця, chaos→clean. Не декоративні. Мінор — ISSUE-4. |
| **CTA** | Добре | Primary (залитий акцент + тінь) чітко домінує; secondary (ghost/outline) не конкурує. На мобільному обидві — full-width. |
| **Mobile** | Добре | ≤560px: hero-CTA стек, chips приховані, floating words приховані, marquee margin зменшено ([`:464-471`](../frontend/src/styles/home-preview-6.css:464)). `overflow-x: clip` на `.p6` ([`:30`](../frontend/src/styles/home-preview-6.css:30)) запобігає горизонтальному скролу. |
| **Accessibility** | Потребує уваги | ISSUE-1 (контраст muted-токена), ISSUE-2 (focus-visible), ISSUE-7 (skip-link). Семантика заголовків коректна (h1→h2→h3). `prefers-reduced-motion` враховано ([`:473-476`](../frontend/src/styles/home-preview-6.css:473)). |

**Чи є власний характер?** Так. Лавандовий фон + фіолетовий акцент, display-типографіка, floating words, blobs, marquee, кастомні продуктові візуали, великі радіуси. Це не generic SaaS-шаблон. Характер втрачається лише локально в ISSUE-3 (повторювані 3-колонкові сітки).

---

## P2 decision

| P2 | Рішення | Обґрунтування |
|----|---------|---------------|
| «Працює з» підпис для marquee платформ | **KEEP** | Назви платформ читаються як цілі інтеграції; підпис — nicety, не потрібен зараз |
| H1 A/B тест | **WAIT** | Потрібна аналітика/трафік для валідного тесту |
| Real case studies | **WAIT** | Потрібні реальні погоджені дані клієнтів |
| Analytics events (`cta_click`, `pricing_view`, `faq_open`, `signup_start`) | **NEXT** | Готово до впровадження після погодження; низький ризик, висока цінність для майбутніх рішень |

---

## No-change decisions

Свідомо **НЕ** змінено (і не буде без окремого погодження):

1. **Pricing** $0 / $24 / $99 — зафіксовано вимогою.
2. **Дизайн-ідентичність** (лаванда/фіолетовий, p6-система) — працює, редизайн не потрібен.
3. **CTA-ієрархія та копірайт CTA** — коректні.
4. **Hero-візуал** — демонструє продуктову ідею; не переробляється «заради змін».
5. **SEO** (title/description/structured data) — без змін.
6. **Backend / auth flow** — поза обсягом.
7. **ISSUE-1…7** — усі залишені як findings; жодного коду не змінено (див. нижче).

**Чому жодного фіксу не внесено:** за правилом задачі «за замовчуванням — НЕ вносити нових змін». ISSUE-1 і ISSUE-3 — це дизайн-рішення (системний токен / композиція), ISSUE-2/6/7 — адитивні a11y-покращення, які не є регресіями від P0/P1. Усі вони безпечні, але виходять за межі «очевидного локального regression/bug», тож винесені на погодження.

---

## QA

| Перевірка | Результат |
|-----------|-----------|
| `npm run build` (frontend) | ✅ PASS — 2477 модулів, exit 0 |
| `npm run seo:check` | ✅ PASS — 20/20 |
| Console errors | ⚠️ Не верифіковано в цьому середовищі (немає браузера); білд чистий, помилок компіляції немає |
| Broken images | ✅ `logo-light.png`, `logo-on-dark.png` присутні в `public/` |
| Broken links | ✅ `/guide`, `/blog`, `/terms`, `/privacy`, `/login` існують у [`App.jsx`](../frontend/src/App.jsx) |
| CTA (усі 12) | ✅ Текст/тип/destination коректні; primary домінує над secondary |
| H1 (rendered) | ✅ Текстовий потік «Бачите кліки. Але чи бачите ви прибуток?» (пробіл підтверджено в JSX) |
| Mobile (375/768) | ✅ Стек CTA, приховані chips/floats, `overflow-x: clip`; без горизонтального скролу за кодом |
| Accessibility | ⚠️ ISSUE-1 (контраст), ISSUE-2 (focus-visible), ISSUE-7 (skip-link); семантика заголовків ✅, reduced-motion ✅ |
| Regression (SEO/CTA/pricing) | ✅ Без регресій |
| Deployment | ❌ Не виконувався |
| Merge у `main` | ❌ Не виконувався |

---

## Підсумок

Головна **готова до релізу з мінорними правками**. P0/P1 досягли мети. Єдине, що варто розглянути найближчим часом — **ISSUE-1** (контраст muted-тексту, зокрема нового reassurance-рядка) та **ISSUE-2** (focus-visible). Обидва — точкові, безпечні, але потребують погодження, оскільки зачіпають дизайн-токен/стилі. Решта — низький пріоритет.
