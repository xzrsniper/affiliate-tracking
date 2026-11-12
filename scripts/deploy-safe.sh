#!/usr/bin/env bash
# =============================================================================
#  Lehko — SAFE deploy (backup → pull → build → reload → health)
#  Usage:  bash scripts/deploy-safe.sh
#  Env:    APP_DIR (default /var/www/affiliate-tracking)
#          BRANCH  (default main)
#          APP_NAME (default affiliate-tracking-api)
#
#  Does NOT touch nginx (nginx is managed separately via
#  scripts/lehko.space.nginx.fixed.conf). Rollback instructions printed at end.
# =============================================================================
set -euo pipefail

APP_DIR="${APP_DIR:-/root/affiliate-tracking}"
BRANCH="${BRANCH:-main}"
APP_NAME="${APP_NAME:-affiliate-tracking-api}"
STAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP_DIR="/root/lehko-deploy-backups"

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'
info()  { echo -e "${GREEN}[INFO]${NC}  $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC}  $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }

[[ -d "$APP_DIR/.git" ]] || error "Not a git repo: $APP_DIR"
mkdir -p "$BACKUP_DIR"

# ── 1. Backup ────────────────────────────────────────────────────────────────
info "1/6 Backup…"
PREV_COMMIT="$(git -C "$APP_DIR" rev-parse HEAD)"
echo "$PREV_COMMIT" > "$BACKUP_DIR/prev-commit.txt"
tar -czf "$BACKUP_DIR/code-$STAMP.tar.gz" \
  --exclude=node_modules --exclude=frontend/node_modules \
  -C "$(dirname "$APP_DIR")" "$(basename "$APP_DIR")"
if [[ -d "$APP_DIR/frontend/dist" ]]; then
  cp -r "$APP_DIR/frontend/dist" "$BACKUP_DIR/dist-$STAMP"
fi
if [[ -f /etc/nginx/sites-available/affiliate-tracking ]]; then
  cp /etc/nginx/sites-available/affiliate-tracking "$BACKUP_DIR/nginx-$STAMP.bak"
fi

# DB backup — users, links, conversions. Never lose data.
if command -v mysqldump >/dev/null 2>&1 && [[ -f "$APP_DIR/.env" ]]; then
  set -a; # shellcheck disable=SC1091
  source "$APP_DIR/.env"; set +a
  if mysqldump -u "${DB_USER:-root}" -p"${DB_PASSWORD:-}" "${DB_NAME:-affiliate_tracking}" \
      > "$BACKUP_DIR/db-$STAMP.sql" 2>/dev/null; then
    info "   db backup: $BACKUP_DIR/db-$STAMP.sql ($(du -h "$BACKUP_DIR/db-$STAMP.sql" | cut -f1))"
  else
    warn "   db backup skipped (mysqldump failed — check DB creds)"
  fi
else
  warn "   mysqldump not found — DB backup skipped"
fi

info "   prev commit: $PREV_COMMIT"
info "   backup: $BACKUP_DIR/code-$STAMP.tar.gz"

# ── 2. Pull ──────────────────────────────────────────────────────────────────
info "2/6 Pull origin/$BRANCH…"
git -C "$APP_DIR" fetch origin "$BRANCH"
git -C "$APP_DIR" reset --hard "origin/$BRANCH"
info "   now at: $(git -C "$APP_DIR" rev-parse --short HEAD)"

# ── 3. Backend deps ──────────────────────────────────────────────────────────
info "3/6 Backend deps…"
cd "$APP_DIR" && npm ci --omit=dev

# ── 4. Frontend build ────────────────────────────────────────────────────────
info "4/6 Frontend build…"
cd "$APP_DIR/frontend" && npm ci && npm run build

# ── 5. Reload ────────────────────────────────────────────────────────────────
info "5/6 PM2 reload…"
cd "$APP_DIR"
if pm2 describe "$APP_NAME" >/dev/null 2>&1; then
  pm2 reload "$APP_NAME" --update-env
else
  pm2 start ecosystem.config.cjs --env production
fi
pm2 save

# ── 6. Health ────────────────────────────────────────────────────────────────
info "6/6 Health…"
sleep 2
curl -sI http://127.0.0.1:3000/health | head -1 || warn "health check failed"

echo ""
info "=== DEPLOY DONE ==="
echo ""
echo "Rollback (if needed):"
echo "  cd $APP_DIR"
echo "  git reset --hard $PREV_COMMIT"
echo "  npm ci --omit=dev"
echo "  cd frontend && npm ci && npm run build && cd .."
echo "  pm2 reload $APP_NAME --update-env"
echo ""
echo "Post-deploy SEO smoke:"
echo "  cd $APP_DIR && SEO_BASE_URL=https://lehko.space node scripts/seo-smoke.mjs"
