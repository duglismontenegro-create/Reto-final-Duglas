# Frontend temático del Estudio de Arte (React + Vite).
FROM node:22-alpine AS web
WORKDIR /web
COPY web/package.json web/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY web/ ./
RUN npm run build

# Imagen de tu sistema: la app de referencia + tu API de obras + tu frontend.
# Construir: docker compose build app
FROM reto-base:1

COPY migraciones/ ./migrations/
COPY api/main.py ./app/main.py
COPY --from=web /web/dist ./static

ARG APP_VERSION=dev
ENV APP_VERSION=${APP_VERSION}
