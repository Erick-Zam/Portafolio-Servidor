FROM node:20-alpine AS builder

WORKDIR /app

# Copiamos package.json
COPY backend/package*.json ./
RUN npm install

# Copiamos el resto del código fuente del backend explícitamente
COPY backend/ .

# Verificamos qué se ha copiado (para log de build)
RUN ls -la

# Construimos la app
RUN npm run build

# Verificamos dónde quedó el build
RUN ls -la dist/

FROM node:20-alpine AS runner

WORKDIR /app

# Copiamos dependencias de producción
COPY --from=builder /app/package*.json ./
RUN npm install --omit=dev

# Copiamos el build
COPY --from=builder /app/dist ./dist

EXPOSE 3000

# Script de arranque robusto: muestra archivos si falla
CMD ["sh", "-c", "if [ -f dist/main.js ]; then node dist/main.js; else echo 'NO ENCUENTRO dist/main.js'; echo 'Contenido de dist:'; ls -R dist/; exit 1; fi"]
