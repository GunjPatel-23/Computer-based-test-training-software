#!/bin/sh

set -e

# Wait for database to be ready
echo "Waiting for database..."
python << 'EOF'
import os
import psycopg2
import time

db_host = os.getenv('DATABASE_HOST', 'db')
db_port = os.getenv('DATABASE_PORT', '5432')
db_name = os.getenv('DATABASE_NAME', 'cbt_db')
db_user = os.getenv('DATABASE_USER', 'cbt_user')
db_password = os.getenv('DATABASE_PASSWORD', 'cbt_password')

max_retries = 30
for attempt in range(max_retries):
    try:
        conn = psycopg2.connect(
            host=db_host,
            port=db_port,
            database=db_name,
            user=db_user,
            password=db_password
        )
        conn.close()
        print("Database is ready!")
        break
    except (psycopg2.OperationalError, psycopg2.DatabaseError):
        if attempt < max_retries - 1:
            print(f"Database not ready, retrying... ({attempt + 1}/{max_retries})")
            time.sleep(2)
        else:
            print("Failed to connect to database after 30 attempts")
            raise
EOF

# Apply migrations
echo "Applying migrations..."
python manage.py migrate

# Collect static files
echo "Collecting static files..."
python manage.py collectstatic --noinput

# Check if running in production
if [ "$DEBUG" = "False" ]; then
  echo "Starting production server with Gunicorn..."
  exec gunicorn config.wsgi:application \
    --bind 0.0.0.0:8000 \
    --workers 4 \
    --max-requests 1000 \
    --max-requests-jitter 50 \
    --timeout 60 \
    --access-logfile - \
    --error-logfile -
else
  echo "Starting development server..."
  exec python manage.py runserver 0.0.0.0:8000
fi
