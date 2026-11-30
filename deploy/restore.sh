#!/usr/bin/env bash
# Restore a backup made by backup.sh.  ⚠ Replaces the current database and uploads.
#   ./restore.sh /var/backups/hpl/hpl-20261130-031700.tar.gpg
#   ./restore.sh b2:hpl-backups/hpl-20261130-031700.tar.gpg   (fetched with rclone)
set -euo pipefail
cd "$(dirname "$0")"
set -a; . ./.env; set +a
SRC=${1:?usage: ./restore.sh <backup file or rclone path>}
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

if [ ! -f "$SRC" ]; then rclone copyto "$SRC" "$TMP/backup.tar.gpg"; SRC="$TMP/backup.tar.gpg"; fi
gpg --batch --decrypt --passphrase-fd 3 3<<<"$BACKUP_PASSPHRASE" "$SRC" | tar -C "$TMP" -xf -

read -r -p "This replaces the live database and uploads. Type RESTORE to continue: " ok
[ "$ok" = "RESTORE" ] || { echo "cancelled"; exit 1; }

docker compose stop storefront backend
docker compose exec -T postgres pg_restore -U hpl -d hpl --clean --if-exists --no-owner < "$TMP/hpl.dump"
if [ -s "$TMP/uploads.tar" ]; then
  docker compose run --rm --no-deps -T --entrypoint sh backend -c "tar -C /app/static -xf -" < "$TMP/uploads.tar"
fi
docker compose start backend storefront
echo "restore complete"
