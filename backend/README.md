CBT IELTS Practice Backend

Quick start (development):

1. Create and activate a Python virtualenv (Windows PowerShell):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

2. Create a PostgreSQL database and set environment variables (see `.env.example`).
3. Run migrations and start server:

```powershell
set -a; . .env  # or set env vars in Windows
python manage.py migrate
python manage.py runserver
```

Notes:
- JWT auth via `djangorestframework-simplejwt`.
- No self-registration: Admin creates users. First-login requires password change.
- See `users` and `exams` apps for models, serializers, and viewsets.

Seed initial roles and create admin user
-------------------------------------

After running migrations, seed the database with required `Role` entries and an initial admin user:

```powershell
python manage.py migrate
python manage.py loaddata  # if you have fixtures
python manage.py seed_initial
```

You can override the admin credentials with environment variables before running the command:

```powershell
setx DJANGO_SUPER_EMAIL "admin@yourdomain.com"
setx DJANGO_SUPER_PASSWORD "VerySecurePassword123"
```

The `seed_initial` command creates roles: `ADMIN`, `LEARNER`, `EVALUATOR`, `PARENT` and a default admin account (which will be forced to change password on first login).
