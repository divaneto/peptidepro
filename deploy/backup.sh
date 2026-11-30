#!/usr/bin/env bash
# Daily off-site backup of the HPL Peptides database and uploaded files.
#   - pg_dump of the shop database + tar of uploaded files (COA PDFs, images)
#   - encrypted with BACKUP_PASSPHRASE (AES-256, gpg)
#   - uploaded with rclone to BACKUP_REMOTE (any S3/B2/SFTP/Storage Box remote)
#   - local copies kept 7 days, remote copies BACKUP_KEEP_DAYS days
# Installed as a daily cron job by setup-vps.sh. Run by hand any time: ./backup.sh
set -euo pipefail
cd "$(dirname "$0")"
set -a; . ./.env; set +a

: "${BACKUP_PASSPHRASE:?set BACKUP_PASSPHRASE in deploy/.env}"
STAMP=$(date -u +%Y%m%d-%H%M%S)
DIR=/var/backups/hpl
mkdir -p "$DIR"
chmod 700 "$DIR"
OUT="$DIR/hpl-$STAMP.tar.gpg"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

echo "[$(date -u +%FT%TZ)] dumping database…"
docker compose exec -T postgres pg_dump -U hpl -d hpl --format=custom --no-owner > "$TMP/hpl.dump"
[ -s "$TMP/hpl.dump" ] || { echo "database dump is empty — aborting" >&2; exit 1; }

echo "[$(date -u +%FT%TZ)] archiving uploads…"
docker compose exec -T backend tar -C /app/static -cf - . > "$TMP/uploads.tar" || echo "warning: no uploads to archive"

tar -C "$TMP" -cf - . | gpg --batch --yes --symmetric --cipher-algo AES256 \
  --passphrase-fd 3 3<<<"$BACKUP_PASSPHRASE" -o "$OUT"
echo "[$(date -u +%FT%TZ)] wrote $OUT ($(du -h "$OUT" | cut -f1))"

if [ -n "${BACKUP_REMOTE:-}" ]; then
  rclone copy "$OUT" "$BACKUP_REMOTE/" --quiet
  rclone delete "$BACKUP_REMOTE/" --min-age "${BACKUP_KEEP_DAYS:-30}d" --include "hpl-*.tar.gpg" --quiet || true
  echo "[$(date -u +%FT%TZ)] uploaded to $BACKUP_REMOTE"
else
  echo "warning: BACKUP_REMOTE is empty — backup kept on this server only" >&2
fi

find "$DIR" -name 'hpl-*.tar.gpg' -mtime +7 -delete
