#!/bin/bash

# Configuración
CONTAINER_NAME="Erick-Zam"
DB_NAME="test"
BACKUP_DIR="./mongo_backup_$(date +%F_%H-%M-%S)"

# Credenciales (Extraídas de tu .env)
MONGO_USER="erickzam"
MONGO_PASS="Evimu997261"
AUTH_DB="admin"

echo "📦 Iniciando respaldo de la base de datos '$DB_NAME' del contenedor '$CONTAINER_NAME'..."

# 1. Crear el dump dentro del contenedor (Agregando autenticación)
echo "   - Generando dump con credenciales..."
docker exec $CONTAINER_NAME sh -c "mongodump --username $MONGO_USER --password $MONGO_PASS --authenticationDatabase $AUTH_DB --db $DB_NAME --out /tmp/dump_backup"

# Verificar si el comando anterior falló
if [ $? -ne 0 ]; then
    echo "❌ Error al generar el dump. Verifica las credenciales o el estado del contenedor."
    exit 1
fi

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
echo "⬇️  DESCARGA (Ejecuta en TU PC):"
echo "scp root@165.227.10.239:$(pwd)/${BACKUP_DIR}.tar.gz ."
