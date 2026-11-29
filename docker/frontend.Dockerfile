FROM node:22-bookworm-slim
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
EXPOSE 3000
# Vite dev server; proxy targets come from AUTH_URL / BACKEND_URL / NOTIFICATION_URL.
CMD ["npx", "vite", "dev", "--port", "3000", "--host", "0.0.0.0", "--strictPort"]
