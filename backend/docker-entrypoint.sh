#!/bin/sh
set -e

echo "==> Running database migrations..."
npx prisma migrate deploy || echo "Migration command completed or skipped"

echo "==> Seeding database..."
node dist/prisma/seed.js || npx tsx prisma/seed.ts || echo "Seed completed or skipped"

echo "==> Starting backend server..."
exec "$@"
