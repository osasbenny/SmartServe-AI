# SmartServe AI - Deployment Guide

Complete guide for deploying SmartServe AI to production.

## Table of Contents
1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Setup](#environment-setup)
3. [Database Setup](#database-setup)
4. [Deployment Options](#deployment-options)
5. [Post-Deployment](#post-deployment)
6. [Monitoring & Maintenance](#monitoring--maintenance)

## Pre-Deployment Checklist

Before deploying to production, ensure:

- [ ] All environment variables are configured
- [ ] Database is set up and tested
- [ ] OpenAI API key is valid and has sufficient credits
- [ ] SSL/TLS certificates are obtained
- [ ] Domain name is registered and configured
- [ ] Email service is configured (SendGrid/Mailgun)
- [ ] WhatsApp/Twilio credentials are set up
- [ ] Payment gateway (Stripe/Paystack) is configured
- [ ] Backups are configured
- [ ] Monitoring and logging are set up
- [ ] Security headers are configured
- [ ] CORS is properly configured

## Environment Setup

### Required Environment Variables

```env
# Database
DATABASE_URL=mysql://user:password@host:port/database

# Authentication
JWT_SECRET=your_super_secret_key_here
VITE_OAUTH_PORTAL_URL=https://oauth.yourdomain.com

# OpenAI
OPENAI_API_KEY=sk_live_xxxxx

# Email Service
SENDGRID_API_KEY=SG.xxxxx
SENDGRID_FROM_EMAIL=noreply@smartserve.ai

# WhatsApp/Twilio
TWILIO_ACCOUNT_SID=ACxxxxx
TWILIO_AUTH_TOKEN=xxxxx
TWILIO_PHONE_NUMBER=+1234567890

# Stripe (if using Stripe)
STRIPE_SECRET_KEY=sk_live_xxxxx
STRIPE_PUBLISHABLE_KEY=pk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx

# Paystack (if using Paystack)
PAYSTACK_SECRET_KEY=sk_live_xxxxx
PAYSTACK_PUBLIC_KEY=pk_live_xxxxx

# Application
NODE_ENV=production
VITE_APP_TITLE=SmartServe AI
VITE_APP_LOGO=https://cdn.smartserve.ai/logo.png
VITE_ANALYTICS_WEBSITE_ID=your_analytics_id
VITE_ANALYTICS_ENDPOINT=https://analytics.smartserve.ai

# AWS S3 (for file storage)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=xxxxx
AWS_SECRET_ACCESS_KEY=xxxxx
AWS_S3_BUCKET=smartserve-ai-prod
```

### Optional Environment Variables

```env
# Sentry (error tracking)
SENTRY_DSN=https://xxxxx@sentry.io/xxxxx

# LogRocket (session replay)
LOGROCKET_ID=xxxxx

# Datadog (monitoring)
DATADOG_API_KEY=xxxxx

# Custom Domain
CUSTOM_DOMAIN=smartserve.ai
```

## Database Setup

### MySQL/TiDB Setup

1. **Create Database**
```sql
CREATE DATABASE smartserve_ai;
CREATE USER 'smartserve'@'localhost' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON smartserve_ai.* TO 'smartserve'@'localhost';
FLUSH PRIVILEGES;
```

2. **Run Migrations**
```bash
pnpm db:push
```

3. **Verify Tables**
```sql
USE smartserve_ai;
SHOW TABLES;
```

### Backup Strategy

**Automated Daily Backups**
```bash
# Create backup script
cat > /usr/local/bin/backup-smartserve.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/backups/smartserve"
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u smartserve -p$DB_PASSWORD smartserve_ai > $BACKUP_DIR/backup_$DATE.sql
gzip $BACKUP_DIR/backup_$DATE.sql
# Upload to S3
aws s3 cp $BACKUP_DIR/backup_$DATE.sql.gz s3://smartserve-backups/
# Keep only last 30 days
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +30 -delete
EOF

chmod +x /usr/local/bin/backup-smartserve.sh

# Add to crontab
crontab -e
# Add: 0 2 * * * /usr/local/bin/backup-smartserve.sh
```

## Deployment Options

### Option 1: Manus Platform (Recommended)

1. **Create Checkpoint**
```bash
# This is done automatically in the Manus platform
# Or via CLI: webdev_save_checkpoint
```

2. **Publish via UI**
   - Open Management UI
   - Click "Publish" button
   - Configure custom domain
   - Enable SSL/TLS
   - Deploy

3. **Post-Deployment**
   - Test all features
   - Monitor logs
   - Set up alerts

### Option 2: Docker Deployment

1. **Build Docker Image**
```bash
docker build -t smartserve-ai:latest .
docker tag smartserve-ai:latest your-registry/smartserve-ai:latest
docker push your-registry/smartserve-ai:latest
```

2. **Create docker-compose.yml**
```yaml
version: '3.8'

services:
  app:
    image: your-registry/smartserve-ai:latest
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=mysql://smartserve:password@db:3306/smartserve_ai
      - NODE_ENV=production
      - JWT_SECRET=${JWT_SECRET}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    depends_on:
      - db
    restart: always
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  db:
    image: mysql:8.0
    environment:
      - MYSQL_DATABASE=smartserve_ai
      - MYSQL_USER=smartserve
      - MYSQL_PASSWORD=${DB_PASSWORD}
      - MYSQL_ROOT_PASSWORD=${DB_ROOT_PASSWORD}
    volumes:
      - db_data:/var/lib/mysql
    restart: always

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
    depends_on:
      - app
    restart: always

volumes:
  db_data:
```

3. **Deploy**
```bash
docker-compose up -d
```

### Option 3: Traditional Server (AWS EC2, DigitalOcean, etc.)

1. **Server Setup**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install pnpm
npm install -g pnpm

# Install PM2
npm install -g pm2

# Install Nginx
sudo apt install -y nginx

# Install MySQL
sudo apt install -y mysql-server
```

2. **Clone and Setup**
```bash
cd /opt
git clone https://github.com/osasbenny/SmartServe-AI.git
cd SmartServe-AI
pnpm install
pnpm build
```

3. **Configure PM2**
```bash
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'smartserve-api',
      script: './server/index.ts',
      interpreter: 'node',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
EOF

pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

4. **Configure Nginx**
```nginx
upstream smartserve {
    server localhost:3000;
}

server {
    listen 80;
    server_name smartserve.ai www.smartserve.ai;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name smartserve.ai www.smartserve.ai;

    ssl_certificate /etc/letsencrypt/live/smartserve.ai/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/smartserve.ai/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    client_max_body_size 100M;

    gzip on;
    gzip_types text/plain text/css text/javascript application/json;

    location / {
        proxy_pass http://smartserve;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

5. **Install SSL Certificate**
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot certonly --nginx -d smartserve.ai -d www.smartserve.ai
```

### Option 4: Vercel Deployment

1. **Push to GitHub**
```bash
git push origin main
```

2. **Connect to Vercel**
   - Go to https://vercel.com
   - Import repository
   - Set environment variables
   - Deploy

3. **Configure Database**
   - Use Vercel Postgres or external MySQL
   - Update DATABASE_URL

## Post-Deployment

### Health Checks

```bash
# Check application health
curl https://smartserve.ai/health

# Check database connection
curl https://smartserve.ai/api/health/db

# Check OpenAI API
curl https://smartserve.ai/api/health/openai
```

### Initial Configuration

1. **Create Admin Account**
```bash
# Via database
INSERT INTO users (openId, name, email, role) 
VALUES ('admin-001', 'Admin', 'admin@smartserve.ai', 'admin');
```

2. **Configure Payment Gateway**
   - Add Stripe/Paystack keys to environment
   - Set up webhook endpoints
   - Test payment flow

3. **Set Up Email Service**
   - Configure SendGrid/Mailgun
   - Test email delivery
   - Set up email templates

4. **Configure WhatsApp**
   - Connect WhatsApp Business Account
   - Verify phone numbers
   - Test message delivery

### Security Hardening

```bash
# Enable firewall
sudo ufw enable
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Configure fail2ban
sudo apt install -y fail2ban
sudo systemctl enable fail2ban

# Set up DDoS protection
# Use Cloudflare or similar service

# Configure security headers in Nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "no-referrer-when-downgrade" always;
add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
```

## Monitoring & Maintenance

### Logging

```bash
# View application logs
pm2 logs smartserve-api

# View Nginx logs
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# View system logs
journalctl -u smartserve-api -f
```

### Performance Monitoring

1. **Set Up Monitoring**
   - Use Datadog, New Relic, or similar
   - Monitor CPU, memory, disk usage
   - Track API response times
   - Monitor database performance

2. **Set Up Alerts**
   - High CPU usage (>80%)
   - High memory usage (>85%)
   - Database connection errors
   - API errors (>5% error rate)
   - Disk space (>90%)

### Regular Maintenance

**Weekly**
- Review error logs
- Check database size
- Monitor API performance

**Monthly**
- Update dependencies
- Review security logs
- Analyze user analytics

**Quarterly**
- Security audit
- Performance optimization
- Backup verification

### Scaling

**Vertical Scaling**
```bash
# Increase server resources
# Upgrade CPU, RAM, or storage
```

**Horizontal Scaling**
```bash
# Add load balancer
# Deploy multiple instances
# Use database replication
```

### Database Optimization

```sql
-- Analyze tables
ANALYZE TABLE users;
ANALYZE TABLE agents;
ANALYZE TABLE chats;

-- Optimize tables
OPTIMIZE TABLE users;
OPTIMIZE TABLE agents;
OPTIMIZE TABLE chats;

-- Create indexes
CREATE INDEX idx_agent_user ON agents(userId);
CREATE INDEX idx_chat_agent ON chats(agentId);
CREATE INDEX idx_chat_client ON chats(clientId);
```

## Troubleshooting

### Common Issues

**Database Connection Error**
```bash
# Check database status
mysql -u smartserve -p -h localhost smartserve_ai -e "SELECT 1"

# Check connection string
echo $DATABASE_URL

# Restart database
sudo systemctl restart mysql
```

**High Memory Usage**
```bash
# Check Node.js memory
pm2 monit

# Increase heap size
NODE_OPTIONS="--max-old-space-size=4096" pm2 start app.js

# Analyze memory leaks
node --inspect app.js
```

**SSL Certificate Issues**
```bash
# Check certificate expiration
openssl x509 -in /etc/letsencrypt/live/smartserve.ai/fullchain.pem -noout -dates

# Renew certificate
sudo certbot renew

# Auto-renewal
sudo systemctl enable certbot.timer
```

## Support

For deployment issues, contact:
- Email: deploy-support@smartserve.ai
- GitHub Issues: https://github.com/osasbenny/SmartServe-AI/issues
- Documentation: https://docs.smartserve.ai
