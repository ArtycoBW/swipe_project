#!/bin/sh
set -e

echo "Running database migrations..."
npx prisma db push --skip-generate

echo "Running database seed..."
node dist/prisma/seed.js || echo "Seed completed or already seeded"

echo "Starting application..."
exec node dist/src/main
