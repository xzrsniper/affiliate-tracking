# Deploy Runbook — Lehko (safe deploy)

Мета: безпечно задеплоїти зміни **без втрати даних, користувачів і без регресій**.

---

## 0. Архітектура (факт)

- VPS, app dir `/root/affiliate-tracking`, repo `github.com/xzrsniper/affiliate-tracking` (branch `main`).
- PM2 `affiliate-tracking-api` (fork, `NODE_ENV=production`, PORT 3000) → Express `server.js` віддає `frontend/dist`.
- Nginx (HTTPS, apex canonical, `@nodejs_spa`) + Cloudflare.
- Health: `GET /health`.

---

## 1. Передумови (перевірити ДО деплою)

- [ ] Зміни закомічені та в `main` (або готові до `git reset --hard origin/main`).
- [ ] `deploy.yml` більше **не перезаписує nginx** (виправлено — див. розділ 6).
- [ ] На сервері є `mysqldump` (для бекапу БД).
- [ ] Є доступ до PM2 (`pm2 status`).
- [ ] Відомо поточний commit (`git rev-parse HEAD`).

---

## 2. Бекап (обов'язково)

Скрипт [`scripts/deploy-safe.sh`](../scripts/deploy-safe.sh:1) робить усе автоматично:

- код → `/root/lehko-deploy-backups/code-<stamp>.tar.gz`
- `frontend/dist` → `/root/lehko-deploy-backups/dist-<stamp>`
- nginx-конфіг → `/root/lehko-deploy-backups/nginx-<stamp>.bak`
- **БД** → `/root/lehko-deploy-backups/db-<stamp>.sql` (users, links, conversions)
- поточний commit → `/root/lehko-deploy-backups/prev-commit.txt`

---

## 3. Деплой

```bash
cd /root/affiliate-tracking
bash scripts/deploy-safe.sh
```

Скрипт виконує: backup → `git fetch/reset --hard origin/main` → `npm ci --omit=dev` → `cd frontend && npm ci && npm run build` → `pm2 reload affiliate-tracking-api --update-env` → health.

**Nginx не чіпається** (керується окремо через `scripts/lehko.space.nginx.fixed.conf`).

---

## 4. Post-deploy перевірки

```bash
# Health
curl -sI http://127.0.0.1:3000/health | head -1

# SEO smoke (з production URL)
cd /root/affiliate-tracking
SEO_BASE_URL=https://lehko.space node scripts/seo-smoke.mjs

# Ключові маршрути
curl -sI https://lehko.space/ | head -1            # 200
curl -sI https://lehko.space/guide | head -1       # 200
curl -sI https://lehko.space/index.html | head -1  # 301
curl -sI https://lehko.space/this-does-not-exist | head -1  # 404
```

Перевірити вручну: головна, блог, стаття, логін, дашборд, адмінка, перемикач мови/теми.

---

## 5. Rollback (якщо щось не так)

```bash
cd /root/affiliate-tracking
git reset --hard "$(cat /root/lehko-deploy-backups/prev-commit.txt)"
npm ci --omit=dev
cd frontend && npm ci && npm run build && cd ..
pm2 reload affiliate-tracking-api --update-env
```

Відновлення БД (лише якщо потрібно):
```bash
mysql -u root -p affiliate_tracking < /root/lehko-deploy-backups/db-<stamp>.sql
```

---

## 6. Виправлено в цьому релізі

- `deploy.yml` більше **не перезаписує nginx** конфігом із `try_files $uri $uri/ /index.html` (це ламало SEO shell і повертало soft-200 для невідомих маршрутів). Тепер лише `nginx -t && systemctl reload nginx`.

---

## 7. Відомі ризики та ручні дії

- **Cloudflare `robots.txt`** — Cloudflare може підміняти origin-файл (Managed robots.txt / Content Signals). **Ручна дія після деплою:** у Cloudflare Dashboard → Caching вимкнути «Managed robots.txt» (або додати правило, що пропускає origin `/robots.txt`), інакше Google побачить CF-версію, а не нашу. Також переконатися, що CF не кешує HTML (Cache Rules: bypass для `text/html`).
- **`/index.html` → 301** — ✅ виправлено в [`scripts/lehko.space.nginx.fixed.conf`](../scripts/lehko.space.nginx.fixed.conf:54) (`location = /index.html { return 301 /; }`). На сервері переконатися, що застосовано саме цей конфіг.
- **Редизайн внутрішніх сторінок** — застосовується одразу всім користувачам. Деплоїти лише після затвердження.

---

## 8. Порядок релізів (рекомендовано)

1. **Спочатку SEO-фікси (7.0/7.1)** — низький ризик, високий ефект.
2. Перевірити smoke.
3. **Потім редизайн (8.0)** — після затвердження дизайну.
