FROM node:20-alpine AS builder

WORKDIR /app

COPY backend/package*.json ./
RUN npm install
COPY backend/ .

RUN npm run build

FROM node:20-alpine AS runner

WORKDIR /app

# Copiamos desde el builder para asegurar que tenemos package.json y el lockfile generado
COPY --from=builder /app/package*.json ./

# Instalamos solo dependencias de produccion usando lo que ya generamos
RUN npm install --omit=dev

COPY --from=builder /app/dist ./dist

# Exponer el puerto configurado
EXPOSE 3000

CMD ["node", "dist/main"]
