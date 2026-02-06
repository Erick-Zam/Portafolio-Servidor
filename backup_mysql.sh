#!/bin/bash

# Configuración
CONTAINER_NAME="mysql-db"
DB_NAME="test" # Ajusta si tu BD tiene otro nombre
BACKUP_DIR="./mysql_backup_$(date +%F_%H-%M-%S)"
MYSQL_USER="root"
MYSQL_PASSWORD="Password123" # La contraseña que vimos en tu docker run anterior o .env

echo "📦 Iniciando respaldo de MySQL del contenedor '$CONTAINER_NAME'..."

mkdir -p $BACKUP_DIR

# 1. Dump
echo "   - Generando dump..."
docker exec $CONTAINER_NAME mysqldump -u$MYSQL_USER -p$MYSQL_PASSWORD --all-databases > $BACKUP_DIR/all_databases.sql

# 2. Comprimir
echo "   - Comprimiendo..."
tar -czf "${BACKUP_DIR}.tar.gz" $BACKUP_DIR
rm -rf $BACKUP_DIR

echo "✅ ¡Respaldo MySQL completado!"
echo "📂 Archivo: ${BACKUP_DIR}.tar.gz"
echo "⬇️  Descárgalo a tu PC antes de continuar."
