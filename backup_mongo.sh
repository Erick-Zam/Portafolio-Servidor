#!/bin/bash

# Configuración
CONTAINER_NAME="Erick-Zam" # Nombre del contenedor MongoDB detectado en tu configuración
DB_NAME="test"             # Nombre de la base de datos que se ve en tu imagen
BACKUP_DIR="./mongo_backup_$(date +%F_%H-%M-%S)"

echo "📦 Iniciando respaldo de la base de datos '$DB_NAME' del contenedor '$CONTAINER_NAME'..."

# 1. Crear el dump dentro del contenedor
# Usamos mongodump para exportar la base de datos a una carpeta temporal dentro del contenedor
echo "   - Generando dump..."
docker exec $CONTAINER_NAME sh -c "mongodump --db $DB_NAME --out /tmp/dump_backup"

# 2. Copiar el dump del contenedor al servidor (host)
echo "   - Copiando archivos al servidor..."
docker cp $CONTAINER_NAME:/tmp/dump_backup $BACKUP_DIR

# 3. Limpiar dentro del contenedor
echo "   - Limpiando archivos temporales..."
docker exec $CONTAINER_NAME sh -c "rm -rf /tmp/dump_backup"

# 4. Comprimir el backup
echo "   - Comprimiendo..."
tar -czf "${BACKUP_DIR}.tar.gz" $BACKUP_DIR
rm -rf $BACKUP_DIR # Eliminar la carpeta descomprimida

echo "✅ ¡Respaldo completado!"
echo "📂 Archivo creado: ${BACKUP_DIR}.tar.gz"
echo ""
echo "Para descargar este archivo a tu computadora local, ejecuta esto EN TU PC (no en el servidor):"
echo "scp root@165.227.10.239:$(pwd)/${BACKUP_DIR}.tar.gz ."
