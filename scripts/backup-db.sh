#!/usr/bin/env bash
set -euo pipefail

# Automated PostgreSQL / Supabase backup script with 14-day retention.
# Usage: DATABASE_URL=postgres://... ./scripts/backup-db.sh

BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "ERROR: DATABASE_URL environment variable is required." >&2
  exit 1
fi

mkdir -p "$BACKUP_DIR"
OUT_FILE="$BACKUP_DIR/milaava_${TIMESTAMP}.sql.gz"

echo "Starting backup to $OUT_FILE ..."
pg_dump "$DATABASE_URL" | gzip > "$OUT_FILE"
echo "Backup complete: $OUT_FILE"

find "$BACKUP_DIR" -name "milaava_*.sql.gz" -type f -mtime +"$RETENTION_DAYS" -delete
echo "Pruned backups older than ${RETENTION_DAYS} days."
