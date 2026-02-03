#!/bin/bash

# ==========================================
# Script de Despliegue Automático via SSH
# ==========================================

# Configuración del Servidor
SERVER_IP="165.227.10.239"
USER="root"
PROJECT_DIR="~/erick-zam" # Ajusta esto a la ruta real en tu servidor (ej: ~/Portafolio-Servidor)

echo "🔄 Iniciando despliegue en $SERVER_IP..."

ssh -tt $USER@$SERVER_IP << 'EOF'
    # Función para manejar errores
    handle_error() {
        echo "❌ Error en la línea $1"
        exit 1
    }
    trap 'handle_error $LINENO' ERR

    echo "📂 Navegando al directorio del proyecto..."
    # Intenta encontrar el directorio correcto
    if [ -d "/var/www/GitHub/Portafolio-Servidor" ]; then
        cd /var/www/GitHub/Portafolio-Servidor
        echo "📂 Encontrado: /var/www/GitHub/Portafolio-Servidor"
    elif [ -d "~/Portafolio-Servidor" ]; then
        cd ~/Portafolio-Servidor
    elif [ -d "~/erick-zam" ]; then
        cd ~/erick-zam
    else
        echo "⚠️ No se encontró el directorio estándar. Usando directorio actual..."
        # pwd
    fi

    echo "⬇️ Realizando git pull..."
    # Descartar cambios locales accidentales en package-lock.json para evitar conflictos
    git checkout -- erick-zam/package-lock.json
    git pull origin main

    echo "📦 Instalando dependencias y construyendo..."
    
    # ---------------------------------------------------------
    # BACKEND
    # ---------------------------------------------------------
    if [ -d "backend" ]; then
        echo "🔹 Procesando Backend..."
        cd backend
        npm install
        
        echo "🌱 Ejecutando seed de proyectos..."
        node scripts/seed-projects.js
        
        npm run build
        
        echo "🔄 Reiniciando proceso PM2 del Backend..."
        pm2 restart backend-test --update-env || pm2 start dist/main.js --name backend-test
        
        cd ..
    fi

    # ---------------------------------------------------------
    # FRONTEND
    # ---------------------------------------------------------
    if [ -d "erick-zam" ]; then
        echo "🔹 Procesando Frontend..."
        cd erick-zam
        npm install
        npm run build
        
        echo "🔄 Reiniciando proceso PM2 del Frontend..."
        pm2 restart frontend-test --update-env || pm2 start npm --name frontend-test -- start
        
        cd ..
    fi

    echo "🧹 Limpiando imágenes antiguas..."
    docker image prune -f

    echo "✅ ¡Despliegue completado exitosamente!"
    exit
EOF

echo "🎉 Conexión cerrada. El despliegue ha terminado."
