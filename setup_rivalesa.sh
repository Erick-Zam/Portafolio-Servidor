#!/bin/bash

# ==========================================
# Script de Configuración de Rivalesa (Frontend)
# ==========================================

DOMAIN_MAIN="api-app.tech"
DOMAIN_RIVALESA="rivalesa.api-app.tech"
PORT_RIVALESA_FRONT=3002 # Usaremos el puerto 3002 para el frontend de Rivalesa

# 1. Configurar y Levantar Rivalesa Frontend con PM2
echo "🛠️ Configurando PM2 para Rivalesa Frontend..."
cd /var/www/GitHub/Proyecto-Rivalesa/frontend || exit

# Instalar dependencias si no existen
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias..."
    npm install
fi

# Construir el proyecto
echo "🏗️ Construyendo el proyecto Next.js..."
npm run build

# Detener proceso anterior si existe
pm2 delete rivalesa-frontend 2>/dev/null || true

# Iniciar proceso en puerto 3002 (pasando PORT como variable de entorno)
echo "🚀 Iniciando proceso PM2 en puerto $PORT_RIVALESA_FRONT..."
PORT=$PORT_RIVALESA_FRONT pm2 start npm --name "rivalesa-frontend" -- start

# Guardar lista de procesos PM2
pm2 save

# 2. Configurar Nginx para api-app.tech (Página "Hola") y rivalesa.api-app.tech
echo "📝 Creando configuración de Nginx..."

cat > /etc/nginx/sites-available/rivalesa_config << EOF
# ==========================================
# 1. DOMINIO PRINCIPAL (api-app.tech) -> Página Estática "Hola"
# ==========================================
server {
    server_name $DOMAIN_MAIN www.$DOMAIN_MAIN;

    root /var/www/html/api-app-tech; # Directorio para la página simple
    index index.html;

    location / {
        try_files \$uri \$uri/ =404;
    }
}

# ==========================================
# 2. SUBDOMINIO RIVALESA (rivalesa.api-app.tech) -> Proxy a Puerto 3002
# ==========================================
server {
    server_name $DOMAIN_RIVALESA;

    location / {
        proxy_pass http://localhost:$PORT_RIVALESA_FRONT;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

# 3. Crear página "Hola" simple
echo "🎨 Creando página de bienvenida..."
mkdir -p /var/www/html/api-app-tech
echo "<html><head><title>Bienvenido</title></head><body style='display:flex;justify-content:center;align-items:center;height:100vh;font-family:sans-serif;'><h1>👋 Hola</h1></body></html>" > /var/www/html/api-app-tech/index.html

# 4. Activar sitio en Nginx
echo "🔗 Activando sitio en Nginx..."
rm -f /etc/nginx/sites-enabled/rivalesa_config # Limpieza previa
ln -s /etc/nginx/sites-available/rivalesa_config /etc/nginx/sites-enabled/

# 5. Obtener Certificados SSL con Certbot
echo "🔒 Obteniendo certificados SSL..."
# Nota: --non-interactive para evitar preguntas, --nginx para autoconfigurar Nginx
certbot --nginx -d $DOMAIN_MAIN -d www.$DOMAIN_MAIN -d $DOMAIN_RIVALESA --non-interactive --agree-tos -m erick.villon@ug.edu.ec --redirect

# 6. Reiniciar Nginx
echo "🔄 Reiniciando Nginx..."
nginx -t && systemctl reload nginx

echo "✅ ¡Despliegue completado!"
echo "   - Principal: https://$DOMAIN_MAIN (Debe decir 'Hola')"
echo "   - Rivalesa:  https://$DOMAIN_RIVALESA (Next.js App)"
