FROM nginx:1.27-alpine

# Limpia configuraciones por defecto que requieren permisos de root
RUN rm -rf /usr/share/nginx/html/* /etc/nginx/conf.d/*

# Copia únicamente el portafolio estático y la plantilla de Nginx
COPY portfolio-static/ /usr/share/nginx/html/
COPY nginx/nginx.conf.template /etc/nginx/nginx.conf.template

# Permisos de lectura para cualquier UID no-root (Heroku Container Runtime)
RUN chmod -R a+rX /usr/share/nginx/html \
    && chmod a+r /etc/nginx/nginx.conf.template

ENV PORT=8080
EXPOSE 8080

# Genera la configuración en /tmp con el $PORT dinámico de Heroku y arranca Nginx
CMD ["sh", "-c", "envsubst '$PORT' < /etc/nginx/nginx.conf.template > /tmp/nginx.conf && exec nginx -e /dev/stderr -c /tmp/nginx.conf -g 'daemon off;'"]
