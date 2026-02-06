FROM node:20-alpine AS builder

WORKDIR /app

# Copiar todo el backend primero para asegurar contexto
COPY backend/package*.json ./
RUN npm install

COPY backend/ .

RUN npm run build
RUN ls -la dist/

FROM node:20-alpine AS runner

WORKDIR /app

COPY --from=builder /app/package*.json ./
RUN npm install --omit=dev

COPY --from=builder /app/dist ./dist

EXPOSE 3000

# Usamos node dist/main.js explícitamente y mostramos el contenido si falla (debug)
CMD ["node", "dist/main"]
