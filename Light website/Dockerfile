# Stage 1: Build Vite + React + Glisse + Tailwind frontend
FROM node:22-alpine AS frontend
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Production Flask + Gunicorn server
FROM python:3.12-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    FLASK_ENV=production

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py ./
COPY templates ./templates
COPY --from=frontend /app/static/dist ./static/dist

EXPOSE 10000
CMD ["sh", "-c", "python -m gunicorn -w 2 --threads 4 -b 0.0.0.0:${PORT:-10000} app:app"]