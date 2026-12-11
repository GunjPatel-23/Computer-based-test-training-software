# Computer Based Test Training Software

Computer-Based Testing (CBT) platform with Django backend and Next.js frontend.

## Environment Files

- **Environment Example**: `.env.example` - Copy and rename to `.env` for local setup
- Database files and real `.env` files are not included in this repository.

### Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/GunjPatel-23/Computer-based-test-training-software.git
   cd Computer-based-test-training-software
   ```

2. **Backend Setup:**
   ```bash
   cd backend
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   python manage.py runserver
   ```

3. **Frontend Setup:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Environment Configuration:**
   - Copy `.env.example` to `.env`
   - Update with your local settings
   - Run migrations to create your local database: `python manage.py migrate`

## 📁 Project Structure

```
├── backend/              # Django REST API
│   ├── config/          # Django settings
│   ├── apps/            # Django applications
│   └── manage.py        # Django entry point
├── frontend/            # Next.js application
│   ├── app/             # Next.js app directory
│   ├── components/      # React components
│   └── package.json
├── nginx/               # Nginx reverse proxy config
├── docker-compose.prod.yml  # Production deployment
└── PRODUCTION_DEPLOYMENT.md # Full deployment guide
```

## 🛠️ Tech Stack

- **Backend**: Django 4.x, Django REST Framework, PostgreSQL
- **Frontend**: Next.js 14, React 18, TypeScript, shadcn/ui
- **Deployment**: Docker, Docker Compose, Nginx
- **Database**: SQLite (development) / PostgreSQL (production)

## 🚀 Quick Start

### Development Mode

```bash
docker-compose up
```

Access at: `http://localhost:3000`

### Production Mode

**⚡ Production provides 10-100x faster performance than development mode!**

```bash
# Quick deployment
bash deploy.sh

# Or manual
docker-compose -f docker-compose.prod.yml up -d
```

Access at: `http://localhost`

**Why production mode is faster:**
- Next.js development has ~4-5s compilation overhead per route
- Production build is pre-compiled and optimized
- Gunicorn runs Django efficiently (vs dev server)
- Nginx reverse proxy caching and compression
- Database queries optimized with connection pooling

### Full Production Deployment

See [PRODUCTION_DEPLOYMENT.md](PRODUCTION_DEPLOYMENT.md) for:
- SSL/TLS Certificate setup
- Domain configuration
- Database backups
- Monitoring setup
- Security checklist

## 🔧 Environment Configuration

Create `.env` file (copy from `.env.example`):

```env
# Security
DEBUG=False
SECRET_KEY=<generate-new-secret>

# Database
DATABASE_NAME=cbt_ielts
DATABASE_USER=postgres
DATABASE_PASSWORD=<strong-password>
DATABASE_HOST=db
DATABASE_PORT=5432

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:8000
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

To generate SECRET_KEY:
```bash
python -c "import secrets; print(secrets.token_urlsafe(50))"
```

## 🐳 Docker Commands

```bash
# Build images
docker-compose -f docker-compose.prod.yml build

# Start services
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Stop services
docker-compose -f docker-compose.prod.yml down

# Database backup
docker-compose -f docker-compose.prod.yml exec db pg_dump -U postgres cbt_ielts > backup.sql
```

## 📊 Performance

| Metric | Development | Production |
|--------|-----------|-----------|
| Page Load | 8-20s | 200-500ms |
| Next.js Compilation | 4-5s per route | Pre-compiled |
| Django Requests | 1-2s | 100-300ms |
| Database Queries | Logged | Optimized |

## 🏗️ Architecture

```
┌─────────────────────────────────────┐
│         Nginx (Port 80/443)          │ ← Load Balancer & Security
├─────────────────────────────────────┤
│ Next.js Frontend (Port 3000)         │ ← React UI
└─────────────────────────────────────┘
│ Django REST API (Port 8000)          │ ← Backend Logic
├─────────────────────────────────────┤
│ PostgreSQL (Port 5432)               │ ← Data
└─────────────────────────────────────┘
```

## 📝 Repository Status

- **Privacy**: Public repository
- **Database**: Not included; run migrations for local setup
- **Dependencies**: Not included (.gitignore excludes node_modules, .venv, __pycache__)
- **Last Updated**: December 10, 2026

## 🔐 Security

Features included:
- ✓ Docker isolation
- ✓ Nginx security headers
- ✓ Rate limiting configured
- ✓ CORS protection
- ✓ SQL injection prevention (ORM)
- ✓ CSRF protection
- ✓ XSS protection

See [PRODUCTION_DEPLOYMENT.md](PRODUCTION_DEPLOYMENT.md) for SSL/TLS setup.

## 📚 Documentation

- [Backend API Docs](backend/README.md)
- [Frontend Docs](frontend/README.md)
- [Production Deployment Guide](PRODUCTION_DEPLOYMENT.md)
- [Docker Compose Configuration](docker-compose.prod.yml)

---

For questions or issues, please check the deployment guide or review Docker logs:
```bash
docker-compose -f docker-compose.prod.yml logs -f
```
