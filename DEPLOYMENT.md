# NE-bilaga Deployment Guide

This guide explains how to deploy NE-bilaga alongside yakomoto on the same server without conflicts.

## Overview

- **yakomoto** (priority): Runs on port **8080** at `/root/yakimoto`
- **ne-bilaga** (demo): Runs on port **8081** at `/root/ne-bilaga`

Both applications can run simultaneously without interfering with each other.

## Prerequisites

1. SSH access to the server: `root@46.62.154.96`
2. Docker and Docker Compose installed on the server
3. Git repository access (or manual file transfer)

## First Time Setup

### Option 1: Using Git (Recommended)

1. SSH into the server:
   ```bash
   ssh root@46.62.154.96
   ```

2. Clone the repository:
   ```bash
   cd /root
   git clone <your-ne-bilaga-repo-url> ne-bilaga
   cd ne-bilaga
   ```

3. Make sure the deploy script is executable:
   ```bash
   chmod +x deploy.sh
   ```

### Option 2: Manual File Transfer

1. Copy the entire `ne-bilaga` directory to the server:
   ```bash
   scp -r /path/to/ne-bilaga root@46.62.154.96:/root/
   ```

2. SSH into the server and navigate to the directory:
   ```bash
   ssh root@46.62.154.96
   cd /root/ne-bilaga
   ```

## Deployment

### From Local Machine

Run the deployment script from your local machine:

```bash
cd /path/to/ne-bilaga
./deploy.sh
```

The script will:
1. Connect to the server via SSH
2. Pull latest changes (if using git)
3. Stop existing containers
4. Build new Docker images
5. Install PHP dependencies
6. Start containers
7. Show status and logs

### Manual Deployment (on server)

If you prefer to deploy manually:

```bash
ssh root@46.62.154.96
cd /root/ne-bilaga

# Pull latest changes (if using git)
git pull origin master

# Stop existing containers
docker-compose -f docker-compose.prod.yml down

# Build and start
docker-compose -f docker-compose.prod.yml build --no-cache
docker-compose -f docker-compose.prod.yml run --rm php composer install --no-dev --optimize-autoloader
docker-compose -f docker-compose.prod.yml up -d

# Check status
docker-compose -f docker-compose.prod.yml ps
```

## Accessing the Application

After deployment, NE-bilaga will be available at:
- **URL**: `http://46.62.154.96:8081`
- **Port**: 8081 (yakomoto uses 8080)

## Container Management

### View Logs
```bash
ssh root@46.62.154.96
cd /root/ne-bilaga
docker-compose -f docker-compose.prod.yml logs -f
```

### Stop NE-bilaga
```bash
ssh root@46.62.154.96
cd /root/ne-bilaga
docker-compose -f docker-compose.prod.yml down
```

### Restart NE-bilaga
```bash
ssh root@46.62.154.96
cd /root/ne-bilaga
docker-compose -f docker-compose.prod.yml restart
```

### Check Status
```bash
ssh root@46.62.154.96
cd /root/ne-bilaga
docker-compose -f docker-compose.prod.yml ps
```

## Important Notes

1. **Port Conflict Avoidance**: NE-bilaga uses port 8081, yakomoto uses 8080 - no conflicts!

2. **Container Names**: 
   - NE-bilaga containers: `ne-bilaga_nginx`, `ne-bilaga_php`
   - yakomoto containers: `yakimoto_backend`, `yakimoto_frontend`
   - All have unique names to avoid conflicts

3. **Network Isolation**: Each application uses its own Docker network

4. **yakomoto Priority**: If you need to restart the server or manage resources, yakomoto takes priority. NE-bilaga can be stopped without affecting yakomoto.

5. **Resource Usage**: Both applications run independently. Monitor server resources if needed:
   ```bash
   docker stats
   ```

## Troubleshooting

### Port Already in Use
If port 8081 is already in use:
```bash
# Check what's using the port
sudo lsof -i :8081
# Or
sudo netstat -tulpn | grep 8081
```

### Container Won't Start
```bash
# Check logs
docker-compose -f docker-compose.prod.yml logs

# Check container status
docker-compose -f docker-compose.prod.yml ps -a
```

### PHP Dependencies Issue
```bash
# Reinstall dependencies
docker-compose -f docker-compose.prod.yml run --rm php composer install
```

### Permission Issues
```bash
# Fix permissions
sudo chown -R $USER:$USER /root/ne-bilaga
```

## Updating the Application

To update NE-bilaga:

1. Make changes locally
2. Commit and push to git (if using git)
3. Run `./deploy.sh` from your local machine

Or manually:
```bash
ssh root@46.62.154.96
cd /root/ne-bilaga
git pull
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml build --no-cache
docker-compose -f docker-compose.prod.yml up -d
```

## Removing NE-bilaga (if needed)

If you need to completely remove NE-bilaga:

```bash
ssh root@46.62.154.96
cd /root/ne-bilaga
docker-compose -f docker-compose.prod.yml down -v
cd /root
rm -rf ne-bilaga
```

This will:
- Stop and remove containers
- Remove volumes
- Delete the project directory
- **yakomoto will remain unaffected**
