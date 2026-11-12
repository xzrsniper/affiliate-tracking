# SEO Deployment Verification 7.2 — Lehko

Дата підготовки: 2026-11-12
Статус: **PRE-DEPLOYMENT — очікує підтвердження власника. Деплой НЕ виконано.**
Пов'язані документи: [`seo-production-verification-7.1.md`](./seo-production-verification-7.1.md), [`soft-404-spa.md`](./soft-404-spa.md)

> ⚠️ Цей документ описує **підготовку** релізу. Розділи 6–15 заповнюються **після** фактичного деплою. Зараз вони позначені `PENDING`.

---

## 1. Deployment Architecture

Визначено з репозиторію (не припущення):

| Компонент | Факт | Джерело |
|---|---|---|
| Хостинг | VPS (Ubuntu/Debian) | [`deploy.sh`](../deploy.sh:1) |
| App dir | `/var/www/affiliate-tracking` | [`deploy.yml`](../.github/workflows/deploy.yml:106) |
| Repo | `https://github.com/xzrsniper/affiliate-tracking.git`, branch `main` | [`deploy.yml`](../.github/workflows/deploy.yml:107) |
| Process manager | **PM2**, app `affiliate-tracking-api`, fork, 1 instance | [`ecosystem.config.js`](../ecosystem.config.js:1) |
| Backend | Node/Express `server.js`, `NODE_ENV=production`, PORT 3000 | [`server.js`](../server.js:1) |
| Frontend | Vite build → `frontend/dist` | [`vite.config.js`](../frontend/vite.config.js:1) |
| Reverse proxy | Nginx (HTTPS, apex canonical, `@nodejs_spa`) | [`lehko.space.nginx.fixed.conf`](../scripts/lehko.space.nginx.fixed.conf:1) |
| CDN | Cloudflare (керує `robots.txt`) | production headers |
| Health | `GET /health` | [`server.js`](../server.js:137) |
| CI/CD | GitHub Actions `Build & Deploy` (push to `main` / manual) | [`deploy.yml`](../.github/workflows/deploy.yml:1) |

**Два різні nginx-конфіги в репо:**
- [`scripts/lehko.space.nginx.fixed.conf`](../scripts/lehko.space.nginx.fixed.conf:1) — «правильний»: `location = /` → Node, `location /` → `try_files $uri @nodejs_spa` (Node), `/blog` → Node. **Саме він пояснює поточну production-поведінку** (shell для `/blog`, 404 для unknown).
- [`deploy.yml`](../.github/workflows/deploy.yml:187) — **перезаписує** nginx конфігом із `location / { try_files $uri $uri/ /index.html; }` (без `@nodejs_spa`, без `/blog` proxy). ⚠️ **Це регресія** — див. розділ 16.

---

## 2. Pre-deployment Audit

- **Git-стан:** поточна гілка — `cursor/fix-original-clicks-sticky-8ae9` (НЕ `main`). Усі зміни Phase 7.0/7.1 — **незакомічені** (modified + untracked). Останній коміт: `e276f1f`.
- **Висновок:** production (`git reset --hard origin/main`) **не містить** SEO-змін, бо вони не в `main`.
- **Доступ до сервера:** у цьому середовищі **відсутній** (немає SSH-ключів/пароля). Деплой має виконати власник або CI.
- **Health endpoint:** `/health` існує.
- **Rollback:** можливий через `git reset --hard <prev-commit>` + rebuild + `pm2 reload`.

---

## 3. Changeset

Файли, що входять у реліз (усі — у scope SEO/публічного фронту):

**Backend:**
- [`server.js`](../server.js:1) — SEO shell, sitemap, robots, noindex, 404, redirects.
- [`utils/seoShell.js`](../utils/seoShell.js:1), [`utils/seoContent.js`](../utils/seoContent.js:1), [`utils/structuredData.js`](../utils/structuredData.js:1).

**Frontend:**
- [`frontend/src/utils/seo.js`](../frontend/src/utils/seo.js:1), [`frontend/src/utils/structuredData.js`](../frontend/src/utils/structuredData.js:1).
- [`frontend/src/components/NoIndex.jsx`](../frontend/src/components/NoIndex.jsx:1), [`frontend/src/components/PublicLayout.jsx`](../frontend/src/components/PublicLayout.jsx:1), [`frontend/src/components/LegalPageShell.jsx`](../frontend/src/components/LegalPageShell.jsx:1).
- Публічні сторінки: `Home`, `Guide`, `Blog`, `BlogPost`, `Terms`, `Privacy`, `Refund`, `Login`, `Success`, `VerifyEmail`, `ResetPassword`, `ConfirmPasswordChange`, `NotFound`, `PublicReport`.
- [`frontend/index.html`](../frontend/index.html:1) — OG/Twitter defaults, preconnect; **прибрано закоментований localhost-трекер**.
- [`frontend/public/robots.txt`](../frontend/public/robots.txt:1), [`public/robots.txt`](../public/robots.txt:1).
- [`frontend/src/App.jsx`](../frontend/src/App.jsx:1) — lazy + NoIndex.
- Стилі: `frontend/src/styles/*` (public-theme, home-preview-6).

**Тести/доки:**
- [`scripts/seo-check.mjs`](../scripts/seo-check.mjs:1), [`scripts/seo-smoke.mjs`](../scripts/seo-smoke.mjs:1), `docs/seo-*.md`.

**Перевірка гігієни:**
- ✅ Немає секретів у tracked-файлах.
- ✅ Немає `debugger`/тимчасового debug-коду в SEO-файлах.
- ✅ Localhost-трекер прибрано з `index.html`.
- ⚠️ **НЕ включати в коміт:** `.env.bak.20260916171329` (бекап секретів), `public/uploads/` (користувацькі дані), `frontend/dist/` (gitignored).

---

## 4. Backup (план)

Перед деплоєм на сервері:

```bash
# 1. Зафіксувати поточний commit
git -C /var/www/affiliate-tracking rev-parse HEAD > /root/seo-deploy-prev-commit.txt

# 2. Бекап коду (без node_modules)
tar -czf /root/affiliate-tracking-backup-$(date +%Y%m%d-%H%M).tar.gz \
  --exclude=node_modules --exclude=frontend/node_modules \
  -C /var/www affiliate-tracking

# 3. Бекап поточного frontend/dist
cp -r /var/www/affiliate-tracking/frontend/dist /root/frontend-dist-backup-$(date +%Y%m%d-%H%M)

# 4. Бекап nginx-конфігу
cp /etc/nginx/sites-available/affiliate-tracking /root/nginx-affiliate-tracking.bak
```

**Перевірка бекапу:** `tar -tzf <backup>.tar.gz | head` + перевірити наявність `server.js` і `frontend/dist/index.html`.

---

## 5. Deployment Procedure (план)

**Порядок (backend + frontend разом, один реліз):**

```bash
# 0. (Локально) закомітити та змерджити SEO-зміни в main, запушити
#    → це тригерить GitHub Actions "Build & Deploy"

# 1. На сервері (або через CI):
cd /var/www/affiliate-tracking
git fetch origin main
git reset --hard origin/main

# 2. Backend deps
npm ci --omit=dev

# 3. Frontend build
cd frontend && npm ci && npm run build && cd ..

# 4. ⚠️ НЕ перезаписувати nginx конфігом із deploy.yml.
#    Переконатися, що застосовано scripts/lehko.space.nginx.fixed.conf
#    (location = / → Node; location / → try_files $uri @nodejs_spa; /blog → Node).

# 5. Restart
pm2 reload affiliate-tracking-api --update-env
pm2 save

# 6. Health
curl -sI https://lehko.space/health
```

**Downtime risk:** мінімальний. `pm2 reload` — graceful (zero-downtime для fork-режиму з 1 instance майже миттєвий). Frontend build не впливає на роботу API.

**Rollback:**
```bash
cd /var/www/affiliate-tracking
git reset --hard $(cat /root/seo-deploy-prev-commit.txt)
npm ci --omit=dev
cd frontend && npm ci && npm run build && cd ..
pm2 reload affiliate-tracking-api --update-env
```

**Post-deploy SEO checks:** `npm run seo:smoke -- --base=https://lehko.space` + ручні curl-перевірки (розділ 10).

---

## 6. Deployment Timestamp

`PENDING` — деплой не виконано (очікує підтвердження).

---

## 7. Backend Version

`PENDING` — поточний production commit: `e276f1f` (визначено локально; на сервері не підтверджено).

---

## 8. Frontend Build

Локальний pre-deploy build (2026-11-12): `index.html` 4.11 kB, `index-*.js` ~254 kB, `charts-*.js` ~364 kB. Хеші assets змінюються при кожному build.

`PENDING` — production build hash після деплою.

---

## 9. Cloudflare Robots Configuration

**Проблема:** production `/robots.txt` відрізняється від репозиторію — містить Cloudflare Managed Content (Content-Signal, AI-краулери) + ручний блок. Наш [`robots.txt`](../frontend/public/robots.txt:1) не віддається.

**Механізм (найімовірніше):** Cloudflare **Managed robots.txt** (Content Signals Policy) — Cloudflare генерує та віддає власний `robots.txt`, ігноруючи origin. Це не Worker/Transform Rule (ті б не додавали «BEGIN Cloudflare Managed content»).

**Інструкція (Manual, без зміни зараз):**
1. Cloudflare Dashboard → домен `lehko.space` → **Security → Settings** (або **Caching → Configuration**) → знайти **«Managed robots.txt»** / **Content Signals**.
2. Вимкнути керування `robots.txt` (або додати наші правила в Cloudflare-панель).
3. Альтернатива: Cloudflare → **Rules → Transform Rules → Modify Response Header** не підходить для тіла; використати **Configuration Rule** або **Worker** для віддачі origin `robots.txt`.
4. Перевірити: `curl -s https://lehko.space/robots.txt` має містити `Sitemap: https://lehko.space/sitemap.xml` і наші Disallow-правила.

**Вимоги до фінального robots.txt:** не блокувати Category A (crawl+noindex), не відкривати приватне, актуальний sitemap, без зайвих Disallow для публічних сторінок. ✅ Наш [`robots.txt`](../frontend/public/robots.txt:1) цим вимогам відповідає.

---

## 10. Production Smoke Tests

`PENDING` — виконується після деплою:

```bash
cd app && npm run seo:smoke -- --base=https://lehko.space
```

Очікування: усі public-сторінки мають title/description/canonical/OG/JSON-LD; noindex-маршрути мають `X-Robots-Tag`; `/index.html` → 3xx; unknown → 404.

---

## 11. Route Verification Matrix

`PENDING` — заповнюється після деплою. Pre-deploy baseline (2026-11-12) зафіксовано в [`seo-production-verification-7.1.md`](./seo-production-verification-7.1.md#4-route-verification-matrix).

---

## 12. SEO Metadata Verification

`PENDING` — після деплою перевірити серверний HTML (без JS) для `/`, `/guide`, `/blog`, `/blog/:slug`, `/terms`, `/privacy`, `/refund`.

---

## 13. Sitemap Verification

`PENDING` — після деплою: валідний XML, без `lastmod`-фейків, без noindex/404 URL, без дублікатів.

---

## 14. Redirect Verification

`PENDING` — після деплою: `/index.html` → 301, `www` → apex, `http` → `https`, без ланцюгів/циклів.

---

## 15. Regression Results

`PENDING` — після деплою: homepage, blog, статті, login, реєстрація, dashboard, auth, API, CMS, перемикач мови, legal-сторінки, assets.

---

## 16. Issues Found

| Issue | Severity | Root Cause | Fix | Status |
|---|---|---|---|---|
| SEO-зміни не в `main` (незакомічені, feature-гілка) | **Critical** | Немає коміту/мерджу | Закомітити + змерджити в `main` | ⚠️ Manual |
| Немає доступу до сервера з цього середовища | **Critical** | Немає SSH-креденшелів | Деплой виконує власник/CI | ⚠️ Manual |
| `deploy.yml` перезаписує nginx конфігом без `@nodejs_spa` | **High** | Застарілий nginx-блок у workflow | Оновити nginx-блок у `deploy.yml` до `fixed.conf` | ⚠️ Manual |
| Cloudflare підміняє `robots.txt` | **High** | Cloudflare Managed robots.txt | Вимкнути/синхронізувати в CF | ⚠️ Manual |
| `/index.html` → 200 (nginx віддає статику) | **Medium** | `location = /index.html` без proxy | Додати `return 301 /` у nginx | ⚠️ Manual |
| Закоментований localhost-трекер у `index.html` | **Low** | Dev-залишок | Прибрано | ✅ Fixed |
| `.env.bak.*` у робочій теці | **Low** | Ручний бекап | Не комітити; видалити | ⚠️ Manual |

---

## 17. Rollback Status

`N/A` — деплой не виконувався. Процедура rollback підготовлена (розділ 5).

---

## 18. Remaining Manual Actions

1. Закомітити SEO-зміни та змерджити в `main` (або запушити гілку + `workflow_dispatch`).
2. **Оновити nginx-блок у [`deploy.yml`](../.github/workflows/deploy.yml:187)** до [`fixed.conf`](../scripts/lehko.space.nginx.fixed.conf:1) — інакше деплой зламає SEO shell і 404.
3. Налаштувати Cloudflare robots.txt (розділ 9).
4. Додати nginx `return 301 /` для `/index.html`.
5. Виконати деплой (розділ 5) з бекапом (розділ 4).
6. Запустити post-deploy smoke + regression (розділи 10–15).
7. Видалити `.env.bak.*` з робочої теки.

---

## 19. Final Technical SEO Readiness

**Поточний стан: 62/100** (код готовий, production не оновлено).

**Після успішного деплою (прогноз): ~90/100** — за умови, що nginx збереже `@nodejs_spa` і Cloudflare віддасть коректний robots.txt.

**Блокери релізу:** (1) зміни не в `main`; (2) немає доступу до сервера; (3) nginx-регресія в `deploy.yml`; (4) Cloudflare robots.txt.

Реліз вважатиметься успішним лише коли реальний `https://lehko.space` віддаватиме те, що перевірено в коді.
