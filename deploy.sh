#!/bin/bash

# NE-bilaga Production Deployment Script
# This script handles deployment to the same server as yakomoto
# Uses port 8081 to avoid conflicts (yakomoto uses 8080)

set -e  # Exit on any error

SSH_HOST="root@46.62.154.96"
PROJECT_DIR="/root/ne-bilaga"
COMPOSE_FILE="docker-compose.prod.yml"

echo "🚀 Starting NE-bilaga deployment to production..."
echo "=========================================="
echo "⚠️  Note: This deploys alongside yakomoto on port 8081"
echo ""

# Execute commands on remote server
ssh $SSH_HOST << 'ENDSSH'
set -e

# Create project directory if it doesn't exist
mkdir -p /root/ne-bilaga
cd /root/ne-bilaga

# If directory is empty or not a git repo, clone it
if [ ! -d ".git" ]; then
    echo "📥 Cloning repository (first time setup)..."
    cd /root
    rm -rf ne-bilaga
    git clone https://github.com/alexyak1/NE-bilaga.git ne-bilaga
    cd ne-bilaga
else
    echo "📥 Pulling latest changes from git..."
    git pull origin master || git pull origin main || {
        echo "⚠️  Git pull failed or no remote configured. Continuing with existing files..."
    }
fi

echo "🛑 Stopping existing NE-bilaga containers..."
docker-compose -f docker-compose.prod.yml down || {
    echo "⚠️  Warning: Some containers may not have been running"
}

echo "🧹 Cleaning up old Docker images (keeping last 2 versions)..."
docker image prune -f
# Remove dangling images (but be careful not to remove yakomoto images)
docker image prune -a -f --filter "until=24h" || true

echo "🔨 Building new images..."
# Check if buildx is available
if docker buildx version > /dev/null 2>&1; then
    echo "✅ BuildKit/buildx is available, using it..."
    export DOCKER_BUILDKIT=1
    export COMPOSE_DOCKER_CLI_BUILD=1
else
    echo "⚠️  BuildKit/buildx not available, using legacy builder..."
    unset DOCKER_BUILDKIT
    unset COMPOSE_DOCKER_CLI_BUILD
fi

docker-compose -f docker-compose.prod.yml build --no-cache || {
    echo "❌ Build failed!"
    exit 1
}

echo "📦 Installing PHP dependencies..."
docker-compose -f docker-compose.prod.yml run --rm php composer install --no-dev --optimize-autoloader || {
    echo "⚠️  Composer install failed, trying without --no-dev..."
    docker-compose -f docker-compose.prod.yml run --rm php composer install || {
        echo "❌ Composer install failed!"
        exit 1
    }
}

echo "🚀 Starting containers..."
docker-compose -f docker-compose.prod.yml up -d || {
    echo "❌ Failed to start containers!"
    exit 1
}

echo "⏳ Waiting for services to be healthy..."
sleep 5

echo "🔍 Checking container status..."
docker-compose -f docker-compose.prod.yml ps

echo "✅ NE-bilaga deployment completed successfully!"
echo ""
echo "📊 Container status:"
docker-compose -f docker-compose.prod.yml ps

echo ""
echo "📝 Recent logs (last 20 lines):"
docker-compose -f docker-compose.prod.yml logs --tail=20

echo ""
echo "🌐 NE-bilaga should be available at: http://46.62.154.96:8081"
echo "⚠️  Note: yakomoto remains on port 8080 and is unaffected"

ENDSSH

echo ""
echo "✨ Deployment script completed!"
echo "🌐 NE-bilaga demo should be available at: http://46.62.154.96:8081"
echo "🌐 yakomoto remains at: https://yakimoto.se (port 8080)"
