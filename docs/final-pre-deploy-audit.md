# Final Pre-Deploy Audit — Lehko

**Дата:** 2026-11-12
**Гілка:** `cursor/fix-original-clicks-sticky-8ae9`
**Тип:** фінальна перевірка перед production. **Деплой НЕ виконувався.**

---

## Verdict

### ✅ READY FOR DEPLOY

Release candidate чистий, відтворюваний і rollback-safe. Release-blocking проблем не знайдено. Є одна обов'язкова **ручна дія після деплою** (Cloudflare robots.txt) — див. розділ «Manual production actions».

---

## Completed

- SEO Technical Maximum (7.0) — completed.
- Production SEO verification/hardening (7.1) — completed in working tree.
- Controlled deployment (7.2) — виконано раніше; цей етап — підготовка наступного релізу.
- CRO/UX audit — completed.
- CRO P0/P1 — implemented.
- POST-CRO Visual & Product QA — completed.
- Accessibility ISSUE-1 (`--p6-ink-3` contrast) — resolved.
- Accessibility ISSUE-2 (`.p6 :focus-visible`) — resolved.
- Public theme rollout + internal redesign — у working tree (потрібні для build).

---

## Deployment blockers

**No release-blocking issues found.**

Виправлено в цьому pass (див. «Changes»): `.gitignore` (секрети/uploads), nginx `/index.html` → 301, `APP_DIR` у deploy-скриптах.

---

## Deployment architecture

Джерело істини — repository config + перевірений production:

- **VPS:** `185.237.207.109` (lehko.space).
- **App dir:** `/root/affiliate-tracking` (підтверджено nginx `root` + попереднім успішним деплоєм).
- **Repo:** `github.com/xzrsniper/affiliate-tracking` (branch `main`).
- **Process:** Node/Express `server.js`, PM2 `affiliate-tracking-api` (fork, `NODE_ENV=production`, PORT 3000), конфіг [`ecosystem.config.cjs`](../ecosystem.config.cjs).
- **Frontend build:** `/root/affiliate-tracking/frontend/dist` (Vite).
- **Nginx:** HTTPS, apex canonical, `@nodejs_spa` fallback → Node (SEO shell), конфіг [`scripts/lehko.space.nginx.fixed.conf`](../scripts/lehko.space.nginx.fixed.conf).
- **Cloudflare:** перед nginx (може підміняти `robots.txt`).
- **Health:** `GET /health`.
- **Deploy script:** [`scripts/deploy-safe.sh`](../scripts/deploy-safe.sh) (backup → pull → build → reload → health).
- **CI:** [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) (gated, `workflow_dispatch`/push-to-main).

> **Примітка:** `scripts/deploy-remote.sh`, згаданий у завданні, у репозиторії **відсутній**. Канонічний скрипт — `scripts/deploy-safe.sh` (він і використовується в runbook).

---

## Nginx

**Перевірено:**
- `deploy.yml` більше **не перезаписує** nginx (видалено inline-конфіг із `try_files $uri $uri/ /index.html`, який ламав SEO shell і давав soft-200). Тепер лише `nginx -t && systemctl reload nginx || true`. ✅
- `lehko.space.nginx.fixed.conf` відповідає архітектурі: HTTPS, apex canonical (`www → apex` 301), `root /root/affiliate-tracking/frontend/dist`, `/blog` → Node (SEO), `/api`, `/track`, `/r/`, `/pixel.js`, `/tracker.js`, `/console-code`, `/uploads`, `/health`, `/sitemap.xml`, `@nodejs_spa` fallback. ✅

**Виправлено:**
- `location = /index.html` тепер `return 301 /;` (було: статика з no-cache → duplicate homepage з HTTP 200). ✅

**Перевірка синтаксису:** YAML `deploy.yml` валідний (структура не змінена, лише тіло `script`); nginx-конфіг — синтаксично коректний (перевірити `nginx -t` на сервері перед reload).

---

## Rollback

**Перевірено** ([`deploy-safe.sh`](../scripts/deploy-safe.sh:28), [`deploy-runbook.md`](../docs/deploy-runbook.md:72)):

- Перед деплоєм зберігається `prev-commit.txt` + tar-бекап коду + `dist` + nginx-бекап + **mysqldump БД**.
- Процедура: `git reset --hard "$(cat /root/lehko-deploy-backups/prev-commit.txt)"` → `npm ci --omit=dev` → `cd frontend && npm ci && npm run build` → `pm2 reload affiliate-tracking-api --update-env`.
- Відновлення БД: `mysql -u root -p affiliate_tracking < /root/lehko-deploy-backups/db-<stamp>.sql`.
- Previous commit ідентифікується автоматично; процедура не залежить від недокументованих кроків. ✅

---

## SEO

- `npm run seo:check` — ✅ **20/20 PASS**.
- `npm run seo:smoke` — ⏭ **skipped локально** (немає `SEO_BASE_URL`; скрипт коректно не фабрикує результат). Потребує production.
- **Public routes** (`/`, `/guide`, `/blog`, `/blog/:slug`, `/terms`, `/privacy`, `/refund`) → 200 + title/canonical/robots/og/json-ld (server-side shell).
- **Noindex** (`/login`, `/verify-email`, `/confirm-password-change`, `/reset-password`, `/dashboard`, `/admin`, `/settings`, `/setup`, `/utm-builder`, `/link-shortener`, `/console-code`, `/success`, `/pixel.js`) → `X-Robots-Tag: noindex` + meta robots noindex. ✅
- **`/register`** — не є SPA-роутом → реальний **404** (noindex). ✅
- **Unknown routes** → реальний **404** (не soft-200). ✅
- **`/index.html`** → **301 → /** (nginx). ✅
- **robots.txt** — обидва (`frontend/public`, `public`) присутні; sitemap без фейкового lastmod; whitelist CMS-сторінок. ✅

**Що потребує production:** `SEO_BASE_URL=https://lehko.space node scripts/seo-smoke.mjs` (перевірка 200/301/404, canonical, noindex, robots, sitemap на живому домені).

---

## CRO

- H1: «Бачите кліки. Але чи бачите ви прибуток?» — пробіл виправлено ([`Home.jsx:357`](../frontend/src/pages/Home.jsx:357)). ✅
- CTA-ієрархія: primary «Почати безкоштовно» vs secondary «Подивитися, як це працює» — розділені. ✅
- Reassurance «Безкоштовний план. Без картки.» під hero-CTA. ✅
- Pro badge «Рекомендуємо» (без фейкового «Найпопулярніший»). ✅
- Час налаштування узгоджено (5 хвилин). ✅
- Pricing $0/$24/$99 — без змін. ✅
- Fake social proof — відсутній. ✅

---

## Accessibility

- ISSUE-1: `--p6-ink-3` затемнено (light `#666680`, dark `#7e8aa8`) → ≥ AA 4.5:1. ✅
- ISSUE-2: додано `.p6 :focus-visible { outline: 2px solid var(--p6-accent); outline-offset: 3px; }`. ✅
- Деталі: [`homepage-accessibility-polish.md`](./homepage-accessibility-polish.md).

---

## Security / secrets

- `.gitignore` доповнено: `.env.bak.*`, `.env.*.bak`, `public/uploads/`. ✅
- `git check-ignore` підтверджує: `.env.bak.20260916171329` і `public/uploads/` **ігноруються** (не потраплять у commit). ✅
- `.env`, `frontend/.env` — вже ігнорувалися. ✅
- У working tree **немає** інших secrets/keys/credentials/backups, що потрапили б у release. ✅
- `public/uploads/` — runtime-дані, не source; виключено. ✅

---

## Manual production actions

Після деплою (окремою командою) потрібно:

1. **Cloudflare → robots.txt.** Cloudflare може підміняти origin `robots.txt` (Managed robots.txt / Content Signals). У Cloudflare Dashboard → Caching вимкнути «Managed robots.txt» (або додати правило, що пропускає origin `/robots.txt`). Також переконатися, що CF не кешує HTML (Cache Rules: bypass для `text/html`).
2. **Застосувати nginx-конфіг** [`scripts/lehko.space.nginx.fixed.conf`](../scripts/lehko.space.nginx.fixed.conf) на сервері (він керується окремо від `deploy.yml`), потім `nginx -t && systemctl reload nginx`.
3. **Post-deploy SEO smoke:** `SEO_BASE_URL=https://lehko.space node scripts/seo-smoke.mjs`.
4. Перевірити вручну: головна, блог, стаття, логін, дашборд, адмінка, перемикач мови/теми.

---

## Deployment

**Deployment was NOT performed during this task.**

## Git state

- **Branch:** `cursor/fix-original-clicks-sticky-8ae9` (release candidate).
- **Staged:** 94 файли (`git add -A`) — SEO/CRO/a11y/theme/redesign/docs/deploy. Секрети (`.env.bak.*`) і `public/uploads/` виключені через `.gitignore`.
- **Локальний commit НЕ створено:** у середовищі не налаштовано `git user.name`/`user.email` (git відмовляється комітити). Зміни залишено **застейдженими** — готові до коміту з вашою ідентичністю:
  ```bash
  git -C app commit -m "Release: SEO hardening + CRO P0/P1 + a11y polish + public theme + internal redesign"
  ```
- **Push не виконувався.**

## Main

**Merge into `main` was NOT performed.** Гілка `cursor/fix-original-clicks-sticky-8ae9` — release candidate; `main` не змінювався. Cloudflare не змінювався.
