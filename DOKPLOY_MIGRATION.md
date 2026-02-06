# Plan Maestro de Migración a Dokploy

Este documento detalla paso a paso cómo transformar tu servidor actual (gestionado manualmente con Nginx/PM2) a un servidor automatizado con **Dokploy**.

## 1. ¿Qué se va a instalar?
Dokploy instalará en tu servidor componentes en contenedores Docker (Panel, Traefik, Postgres, Redis). **Traefik reemplazará a tu Nginx**.

## 2. Inventario y Estrategia de Dominios
Según tu solicitud, usaremos el subdominio `docker.erickvillon.dev` para el propio panel de Dokploy.

| Servicio | Acción | Dominio Asignado |
| :--- | :--- | :--- |
| **Dokploy Panel** | Configurar en Ajustes | `docker.erickvillon.dev` |
| **Frontend** | Migrar App | `erickvillon.dev` |
| **Backend** | Migrar App | `backend.erickvillon.dev` |
| **Netdata** | Docker Proxy | `netdata.erickvillon.dev` |
| **Portainer** | *Opcional / Reemplazar* | *Usar otro subdominio (ej: `portainer.erickvillon.dev`) si aun lo necesitas* |

---

## 3. Guía Paso a Paso (Ejecutar en SSH)

### Paso 1: Limpieza del Entorno "Manual"
⚠️ **CRÍTICO**: Dokploy usa Traefik en puertos 80/443. Nginx debe morir antes de instalar.

```bash
# 1. Detener procesos viejos
pm2 stop all && pm2 delete all && pm2 save

# 2. Detener y desactivar Nginx
sudo service nginx stop
sudo systemctl disable nginx
```

### Paso 2: Instalación de Dokploy
```bash
curl -sSL https://dokploy.com/install.sh | sh
```
Al finalizar, entra por IP *una última vez*: `http://165.227.10.239:3000`.

### Paso 3: Configurar Dominio del Panel (Lo que pediste)
Para que entres como `https://docker.erickvillon.dev`:

1.  En el Dashboard de Dokploy, ve a **Settings** (Barra lateral) -> **Profile** (o **Server/Traefik** dependiendo de tu versión, busca "Dashboard Domain").
2.  En el campo **"Dashboard Domain"** (o similar), escribe: `docker.erickvillon.dev`.
3.  Dale a **Save**.
4.  Espera unos segundos. Dokploy configurará Traefik y pedirá el certificado SSL.
5.  Ahora podrás entrar por `https://docker.erickvillon.dev` y ver el candadito seguro 🔒.

### Paso 4: Migración de Aplicaciones

#### 🅰️ Backend (NestJS)
1.  Proyecto "Portafolio" -> **Create Service** -> **Application**.
2.  Nombre: `backend` | Repo: `Portafolio-Servidor` | Branch: `main` | Path: `/backend`.
3.  **Environment**: Pega tus variables del `.env`.
4.  **Network**:
    *   Domain: `backend.erickvillon.dev`
    *   Port: `3001`
5.  **Deploy**.

#### 🅱️ Frontend (Next.js)
1.  **Create Service** -> **Application**.
2.  Nombre: `frontend` | Repo: `Portafolio-Servidor` | Branch: `main` | Path: `/erick-zam`.
3.  **Environment**: `NEXT_PUBLIC_API_URL=https://backend.erickvillon.dev`
4.  **Network**:
    *   Domain: `erickvillon.dev`
    *   Port: `3000`
5.  **Deploy**.

### Paso 5: Otras Herramientas

#### � Netdata
1.  **Create Service** -> **Docker Image**.
2.  Image: `netdata/netdata`.
3.  **Network**: Domain `netdata.erickvillon.dev` -> Port `19999`.

#### 🐳 Portainer (Nota Importante)
Como usaste el dominio `docker.erickvillon.dev` para Dokploy, **ya no puedes usarlo para Portainer**.
Sugerencia: Si realmente necesitas Portainer (Dokploy hace casi lo mismo):
1.  Crea un subdominio `portainer.erickvillon.dev` en Digital Ocean.
2.  En Dokploy, crea un servicio tipo **Docker Image**.
3.  Usa la imagen `portainer/portainer-ce:latest` y asígnale ese nuevo dominio.
