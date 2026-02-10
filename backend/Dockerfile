FROM node:20-alpine AS builder

WORKDIR /app

# Copiamos package.json
COPY backend/package*.json ./
RUN npm install

# Copiamos el código fuente
COPY backend/ .

# Build
RUN npm run build

# (Debug) Verificar estructura
RUN ls -la dist/

FROM node:20-alpine AS runner

WORKDIR /app

# Dependencias prod
COPY --from=builder /app/package*.json ./
RUN npm install --omit=dev

# Copiamos dist (OJO: Copiamos todo el dist para mantener estructura)
COPY --from=builder /app/dist ./dist

ENV PORT=3000
EXPOSE 3000

# Ruta corregida: dist/src/main
CMD ["node", "dist/src/main"]
