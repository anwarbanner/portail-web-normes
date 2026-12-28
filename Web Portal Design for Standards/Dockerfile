# ── Stage 1 : Build Vite ─────────────────────────────────────────────────────
FROM node:22-alpine AS builder
WORKDIR /app

# Installer les dépendances avec npm (évite les incompatibilités pnpm en CI)
COPY package.json ./
# react/react-dom sont en peerDependencies optionnels → les forcer
RUN npm install --legacy-peer-deps && npm install react@18.3.1 react-dom@18.3.1

# Builder l'application
COPY . .
RUN npm run build \
 && mkdir -p dist/src/assets \
 && cp -r src/assets/. dist/src/assets/ 2>/dev/null || true

# ── Stage 2 : Servir avec Nginx ──────────────────────────────────────────────
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
