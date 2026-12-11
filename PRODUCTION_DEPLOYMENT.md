# Production Deployment Guide

## Prerequisites

- Docker and Docker Compose installed
- A server with at least 2GB RAM
- Domain configured and pointing to server IP

## Step 1: Prepare Server

```bash
# Update system
sudo apt-get update && sudo apt-get upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

## Step 2: Clone Repository

```bash
cd /opt
sudo git clone https://github.com/GunjPatel-23/CBT-Software.git
cd CBT-Software
sudo chown -R $USER:$USER .
```

## Step 3: Configure Environment

```bash
# Copy .env.example to .env
cp .env.example .env

# Edit .env with your production settings
nano .env
```

**Important production settings to update:**

```env
DEBUG=False
SECRET_KEY=<generate-new-secret-key>
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
DATABASE_PASSWORD=<strong-password>
NEXT_PUBLIC_API_URL=https://yourdomain.com/api
CORS_ALLOWED_ORIGINS=https://yourdomain.com
SECURE_SSL_REDIRECT=True
SESSION_COOKIE_SECURE=True
CSRF_COOKIE_SECURE=True
```

**Generate SECRET_KEY:**
```bash
python -c "import secrets; print(secrets.token_urlsafe(50))"
```

## Step 4: SSL Certificate (Optional but Recommended)

### Using Let's Encrypt with Certbot:

```bash
sudo apt-get install certbot python3-certbot-nginx -y

# Generate certificate
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com

# Certificates will be in: /etc/letsencrypt/live/yourdomain.com/
```

### Copy certificates to nginx folder:
```bash
sudo mkdir -p nginx/ssl
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem nginx/ssl/cert.pem
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem nginx/ssl/key.pem
sudo chown -R $USER:$USER nginx/ssl
```

### Update nginx.conf to use SSL:

Uncomment the SSL sections in `nginx/nginx.conf` and update the configuration.

## Step 5: Build and Start Services

```bash
# Build images
docker-compose -f docker-compose.prod.yml build

# Start services in background
docker-compose -f docker-compose.prod.yml up -d

# Check status
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

## Step 6: Verify Setup

```bash
# Check if all services are running
docker-compose -f docker-compose.prod.yml ps

# Test backend API
curl http://localhost/api/

# Test frontend
curl http://localhost/

# Check health
curl http://localhost/health
```

## Monitoring & Maintenance

### View Logs

```bash
# All services
docker-compose -f docker-compose.prod.yml logs -f

# Specific service
docker-compose -f docker-compose.prod.yml logs -f backend

# Last 100 lines
docker-compose -f docker-compose.prod.yml logs --tail=100
```

### Database Backup

```bash
# Backup PostgreSQL
docker-compose -f docker-compose.prod.yml exec db pg_dump -U postgres cbt_ielts > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore from backup
docker-compose -f docker-compose.prod.yml exec -T db psql -U postgres cbt_ielts < backup.sql
```

### Update Application

```bash
# Pull latest changes
git pull origin master

# Rebuild images
docker-compose -f docker-compose.prod.yml build

# Restart services
docker-compose -f docker-compose.prod.yml up -d
```

### Cleanup & Restart

```bash
# Stop all services
docker-compose -f docker-compose.prod.yml down

# Remove volumes (WARNING: deletes data!)
# docker-compose -f docker-compose.prod.yml down -v

# Restart services
docker-compose -f docker-compose.prod.yml up -d
```

## Performance Tips

1. **Database**: Ensure automatic backups are enabled
2. **Nginx**: Caching headers are already configured
3. **Frontend**: Next.js production build is optimized
4. **Backend**: Gunicorn with 4 workers is configured
5. **Monitoring**: Enable CloudWatch or similar monitoring

## Troubleshooting

### Services won't start
```bash
# Check Docker daemon
sudo systemctl status docker

# Check logs
docker-compose -f docker-compose.prod.yml logs
```

### Database connection error
```bash
# Verify database is healthy
docker-compose -f docker-compose.prod.yml exec db pg_isready -U postgres

# Check database exists
docker-compose -f docker-compose.prod.yml exec db psql -U postgres -l
```

### High memory usage
```bash
# Check resource usage
docker stats

# Reduce Gunicorn workers in entrypoint.sh
```

## Security Checklist

- [ ] Changed SECRET_KEY in .env
- [ ] Strong DATABASE_PASSWORD
- [ ] SSL certificates configured
- [ ] SECURE_SSL_REDIRECT=True
- [ ] CORS properly restricted
- [ ] Firewall configured (only 80, 443 open)
- [ ] Automatic backups enabled
- [ ] Logs monitoring enabled
- [ ] Regular security updates scheduled

## Support

For issues, check:
1. Docker logs: `docker-compose -f docker-compose.prod.yml logs`
2. Browser console for frontend errors
3. Django admin `/admin/` for backend data
4. Health endpoints `/health` and `/api/health/`
