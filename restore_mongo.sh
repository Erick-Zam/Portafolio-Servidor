#!/bin/bash

# ==========================================
# Script de Restauración Automática MongoDB
# ==========================================

# 1. Identificar automáticamente el nuevo contenedor de Mongo creado por Dokploy
# Busca un contenedor que tenga "mongo" en el nombre y NO sea el "dokploy-mongo" interno
CONTAINER_ID=$(docker ps --format "{{.Names}}" | grep -i "mongo" | grep -v "dokploy" | head -n 1)

if [ -z "$CONTAINER_ID" ]; then
    echo "❌ No se encontró el contenedor de Mongo de tu aplicación."
    echo "   Asegúrate de haber creado el servicio en Dokploy."
    exit 1
fi

echo "✅ Contenedor encontrado: $CONTAINER_ID"

# 2. Buscar el archivo de backup más reciente
BACKUP_FILE=$(ls -t mongo_backup_*.tar.gz 2>/dev/null | head -n 1)

if [ -z "$BACKUP_FILE" ]; then
    echo "❌ No se encontró ningún archivo .tar.gz de backup en esta carpeta."
    exit 1
fi

echo "📦 Usando backup: $BACKUP_FILE"

# 3. Descomprimir temporalmente
echo "📂 Descomprimiendo..."
tar -xzf $BACKUP_FILE
DIR_NAME=$(basename $BACKUP_FILE .tar.gz)

# 4. Copiar archivos al contenedor
echo "rocket: Copiando datos al contenedor..."
docker cp $DIR_NAME $CONTAINER_ID:/tmp/restore_data

# 5. Ejecutar mongorestore
echo "♻️ Restaurando base de datos..."
# Ajusta aquí si tu usuario/pass cambiaron, pero deberían ser los mismos del .env
docker exec $CONTAINER_ID mongorestore \
  --username erickzam \
  --password Evimu997261 \
  --authenticationDatabase admin \
  --db test \
  /tmp/restore_data/test

# 6. Limpieza
echo "🧹 Limpiando archivos temporales..."
docker exec $CONTAINER_ID rm -rf /tmp/restore_data
rm -rf $DIR_NAME

echo "✅¡Restauración completada con éxito!"
