FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /code

RUN apt-get update && apt-get install -y build-essential libpq-dev && rm -rf /var/lib/apt/lists/*

# copy and install dependencies
COPY backend/requirements.txt /code/requirements.txt
RUN pip install --no-cache-dir -r /code/requirements.txt

# copy project
COPY backend/ /code/
RUN chmod +x /code/entrypoint.sh || true

EXPOSE 8000

CMD ["/code/entrypoint.sh"]
