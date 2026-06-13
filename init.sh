#!/bin/bash
# ===========================================
# CorthubCRM — Bootstrap Script
# ===========================================
# Run this script to set up the project from scratch.
# Usage: bash init.sh

set -e

echo "============================================"
echo "  CorthubCRM — Project Bootstrap"
echo "============================================"
echo ""

# Step 1: Copy environment file
if [ ! -f .env ]; then
    echo "📋 Creating .env file from .env.example..."
    cp .env.example .env
    echo "   ✅ .env created"
else
    echo "   ⏭️  .env already exists, skipping"
fi

# Step 2: Build Docker containers
echo ""
echo "🐳 Building Docker containers..."
docker compose build --no-cache

# Step 3: Start services
echo ""
echo "🚀 Starting services..."
docker compose up -d postgres redis typesense minio mailpit

# Wait for PostgreSQL to be healthy
echo ""
echo "⏳ Waiting for PostgreSQL to be healthy..."
until docker compose exec postgres pg_isready -U corthub -d corthub > /dev/null 2>&1; do
    sleep 2
done
echo "   ✅ PostgreSQL is ready"

# Step 4: Install Composer dependencies
echo ""
echo "📦 Installing Composer dependencies..."
docker compose run --rm app composer install

# Step 5: Generate application key
echo ""
echo "🔑 Generating application key..."
docker compose run --rm app php artisan key:generate

# Step 6: Run migrations
echo ""
echo "🗄️  Running database migrations..."
docker compose run --rm app php artisan migrate --force

# Step 7: Seed default data
echo ""
echo "🌱 Seeding default data (roles, permissions)..."
docker compose run --rm app php artisan db:seed

# Step 8: Install NPM dependencies
echo ""
echo "📦 Installing NPM dependencies..."
docker compose run --rm app npm install

# Step 9: Create MinIO bucket
echo ""
echo "🪣 Creating MinIO storage bucket..."
docker compose exec minio mc alias set local http://localhost:9000 corthub secret123 2>/dev/null || true
docker compose exec minio mc mb local/corthub 2>/dev/null || true
docker compose exec minio mc anonymous set public local/corthub 2>/dev/null || true
echo "   ✅ MinIO bucket created"

# Step 10: Publish vendor assets
echo ""
echo "📝 Publishing vendor assets..."
docker compose run --rm app php artisan vendor:publish --provider="Spatie\Permission\PermissionServiceProvider"
docker compose run --rm app php artisan vendor:publish --provider="Spatie\Activitylog\ActivitylogServiceProvider" --tag="activitylog-migrations"

# Step 11: Create storage link
echo ""
echo "🔗 Creating storage symlink..."
docker compose run --rm app php artisan storage:link

# Step 12: Install Typesense collections
echo ""
echo "🔍 Setting up Typesense search indexes..."
docker compose run --rm app php artisan scout:sync-index-settings 2>/dev/null || echo "   ⚠️  Scout sync skipped (indexes will be created on first import)"

# Step 13: Start all services
echo ""
echo "🚀 Starting all services..."
docker compose up -d

echo ""
echo "============================================"
echo "  ✅ CorthubCRM is ready!"
echo "============================================"
echo ""
echo "  🌐 App:        http://app.corthub.localhost"
echo "  📧 Mailpit:    http://localhost:8025"
echo "  🪣 MinIO:      http://localhost:9001"
echo "  🔍 Typesense:  http://localhost:8108"
echo "  📊 Horizon:    http://app.corthub.localhost/horizon"
echo "  🔌 WebSocket:  ws://localhost:8080"
echo ""
echo "  📝 Don't forget to add to your hosts file:"
echo "     127.0.0.1  corthub.localhost"
echo "     127.0.0.1  app.corthub.localhost"
echo ""
echo "  💻 Start Vite dev server:"
echo "     npm run dev"
echo ""
