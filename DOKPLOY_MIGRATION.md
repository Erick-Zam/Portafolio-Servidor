# Plan Maestro de Migración a Dokploy

Este documento detalla paso a paso cómo transformar tu servidor actual (gestionado manualmente con Nginx/PM2) a un servidor automatizado con **Dokploy**.

## 1. ¿Qué se va a instalar?
Dokploy instalará en tu servidor los siguientes componentes en contenedores Docker:
*   **Dokploy Panel**: La interfaz gráfica para gestionar todo.
*   **Traefik**: Un "Proxy Inverso" moderno. Este **reemplazará a tu Nginx**. Se encargará de recibir las peticiones web (puertos 80 y 443) y dirigirlas al contenedor correcto (Frontend, Backend, Portainer, etc.) automáticamente y gestionará tus certificados SSL.
*   **Postgres & Redis**: Bases de datos internas que necesita Dokploy para funcionar.

## 2. Inventario y Estrategia
Así manejaremos tus servicios actuales:

| Servicio | Estado Actual | Acción en Dokploy |
| :--- | :--- | :--- |
| **Nginx (Host)** | Corre en el sistema (Systemd) | 🛑 **DETENER Y DESACTIVAR** (Conflicto con Traefik) |
| **Backend (NestJS)** | Corre con PM2 (Puerto 3001) | 🚀 **MIGRAR** a Servicio de Aplicación en Dokploy |
| **Frontend (Next.js)** | Corre con PM2 (Puerto 3000) | 🚀 **MIGRAR** a Servicio de Aplicación en Dokploy |
| **MySQL** | Docker (`mysql-db`) | 🔗 **CONECTAR** (Usar contenedor existente o migrar datos) |
| **MongoDB** | Docker (`Erick-Zam`) | 🔗 **CONECTAR** (Usar contenedor existente o migrar datos) |
| **Portainer** | Docker (`portainer`) | 👁️ **VISUALIZAR** (Crear proxy en Dokploy para verlo) |
| **Netdata** | Docker (`netdata`) | 👁️ **VISUALIZAR** (Crear proxy en Dokploy para verlo) |

---

## 3. Guía Paso a Paso (Ejecutar en SSH)

### Paso 1: Limpieza del Entorno "Manual"
Necesitamos liberar los puertos 80 y 443 (Nginx) y recursos (PM2) antes de instalar.

```bash
# 1. Detener procesos de Node.js (ya no los necesitaremos corriendo sueltos)
pm2 stop all
pm2 delete all
pm2 save

# 2. Detener y desactivar Nginx (Libera puertos 80 y 443)
sudo service nginx stop
sudo systemctl disable nginx
```
*Nota: Tus sitios web dejarán de funcionar temporalmente en este punto hasta que configuremos Dokploy.*

### Paso 2: Instalación de Dokploy
Ejecuta el script oficial de instalación.

```bash
curl -sSL https://dokploy.com/install.sh | sh
```
Espera a que termine. Te dará una URL, comúnmente `http://<TU_IP>:3000`.

### Paso 3: Configuración Inicial de Dokploy
1.  Abre el navegador en `http://165.227.10.239:3000`.
2.  Crea tu cuenta de administrador.
3.  Ve a **Settings** -> **Git**. Pega tu Token de GitHub o conecta tu cuenta para que Dokploy pueda leer tu repositorio `Portafolio-Servidor`.

### Paso 4: Migración de Aplicaciones (Automatización)

#### 🅰️ Backend (NestJS)
1.  Crea un proyecto llamado "Portafolio".
2.  Entra y dale a **"Create Service"** -> **"Application"**.
3.  Llámalo `backend`.
4.  **Source**: GitHub -> `Erick-Zam/Portafolio-Servidor`, Branch `main`.
5.  **Build Type**: `Dockerfile`.
6.  **Build Path**: `/backend` (Importante: ruta a la carpeta del backend).
7.  **Environment Variables**: Copia el contenido de tu `.env` actual.
    *   *Nota*: Para conectar a la BD MySQL existente desde este nuevo contenedor, usa la IP interna de docker o el nombre del contenedor si están en la misma red. Lo más fácil es usar la IP privada del host `172.17.0.1` (comprueba con `ip addr show docker0`) o mover todo a la red de dokploy.
8.  **Network** (Pestaña dentro del servicio):
    *   Domain: `backend.erickvillon.dev`
    *   Container Port: `3001`
    *   Certificate: `LetsEncrypt` (Se generará solo).
9.  Dale a **Deploy**.

#### 🅱️ Frontend (Next.js)
1.  **Create Service** -> **"Application"**.
2.  Llámalo `frontend`.
3.  **Source**: GitHub -> `Erick-Zam/Portafolio-Servidor`, Branch `main`.
4.  **Build Type**: `Dockerfile`.
5.  **Build Path**: `/erick-zam`.
6.  **Environment Variables**: `NEXT_PUBLIC_API_URL=https://backend.erickvillon.dev`
7.  **Network**:
    *   Domain: `erickvillon.dev`
    *   Container Port: `3000`
    *   Certificate: `LetsEncrypt`.
8.  Dale a **Deploy**.

### Paso 5: Recuperar Acceso a Herramientas (Portainer y Netdata)
Como ya tienes estos contenedores corriendo, solo necesitamos que Dokploy los exponga al mundo.

1.  En Dokploy, dentro del proyecto, **Create Service** -> **"Compose"**.
2.  Aquí podemos definir un pequeño `docker-compose` que simplemente actúe de proxy o, más fácil, si tus contenedores ya corren, podemos intentar enrutarlos.
    *   *Alternativa Mejor*: Reinstalar Portainer/Netdata DENTRO de Dokploy para tenerlos centralizados.
    *   *Alternativa Rápida*: Detener los contenedores viejos y lanzarlos desde Dokploy (Application -> Docker Image).

**Recomendación para Netdata/Portainer en Dokploy:**
Usa la opción **"Docker Image"** en Dokploy.
1.  Nombre: `portainer`.
2.  Image: `portainer/portainer-ce:latest`.
3.  Volumes: `/var/run/docker.sock:/var/run/docker.sock`, `portainer_data:/data`.
4.  Network: Dominio `docker.erickvillon.dev`, Puerto `9000`.

Haciendo esto, Dokploy tomará control de ellos de forma ordenada.

## Resultado Final
*   ✅ **Automatización**: Cada `git push` actualizará tu Frontend o Backend solo.
*   ✅ **SSL Automático**: Traefik renueva los certificados.
*   ✅ **Limpieza**: Todo corre en Docker, nada de instalaciones sueltas en el host.
