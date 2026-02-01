
# 🚀 Ecosistema Digital Erick Villon - Documentación Técnica Maestra

**Manual de Ingeniería de Software: Gestión de Infraestructura, Portafolio y Administración Remota**

---

Bienvenido a la documentación técnica oficial del ecosistema digital de Erick Villon. Este repositorio es un *Monorepo* que orquesta tres pilares fundamentales de ingeniería:
1.  **Backend Core**: API de alto rendimiento basada en microservicios.
2.  **Interfaz Móvil Administrativa**: Panel de control nativo para gestión remota.
3.  **Frontend de Portafolio**: Vitrina digital profesional (integrada en el despliegue).

---

## 📑 Índice de Navegación

1.  [🏛️ Arquitectura y Flujo de Datos](#1-arquitectura-y-flujo-de-datos)
2.  [⚙️ Backend (NestJS): El Cerebro](#2-backend-nestjs-el-cerebro)
    *   [Módulos y Responsabilidades](#módulos-del-sistema)
    *   [Seguridad Implementada](#seguridad-de-grado-militar)
    *   [Endpoints Clave](#mapa-de-endpoints)
3.  [📱 App Móvil (Expo/React Native): El Control](#3-app-móvil-exporeact-native-el-control)
    *   [Stack Tecnológico Premium](#stack-tecnológico-móvil)
    *   [Sistema de Diseño y UX](#sistema-de-diseño-glassmorphism)
    *   [Gestión de Estado](#gestión-de-estado-y-caché)
4.  [🛠️ Guía de Infraestructura y Despliegue (DevOps)](#4-guía-de-infraestructura-y-despliegue-devops)
    *   [Preparación del Servidor (VPS)](#fase-1-preparación-del-servidor)
    *   [Configuración de Secretos (.env)](#fase-2-configuración-de-secretos-env)
    *   [Automatización (CI/CD)](#fase-3-automatización-cicd)
5.  [🚨 Solución de Problemas (Troubleshooting)](#5-solución-de-problemas-troubleshooting)

---

## 1. 🏛️ Arquitectura y Flujo de Datos

El sistema opera bajo una arquitectura de **N-Capas** diseñada para alta disponibilidad y seguridad por diseño.

```mermaid
graph UD
    subgraph "Cliente (Nivel Usuario)"
        Admin[📱 Admin App]
        WebUser[🌐 Usuario Web]
    end

    subgraph "Capa de Entrada (Seguridad)"
        Nginx[🛡️ Nginx Reverse Proxy & SSL]
        Firewall[🔥 UFW Firewall]
    end

    subgraph "Capa de Aplicación (Backend Node.js)"
        Auth[🔐 Auth Module]
        Dashboard[📊 Dashboard Logic]
        DockerAPI[🐳 Docker Service]
    end

    subgraph "Capa de Datos e Infraestructura"
        Mongo[(🍃 MongoDB)]
        Portainer[(📦 Portainer API)]
        Kernel[🐧 Linux Kernel Stats]
    end

    Admin -->|JWT Bearer Token| Nginx
    WebUser -->|HTTPS Request| Nginx
    Nginx --> Backend_Cluster
    Backend_Cluster --> Auth
    Backend_Cluster --> Dashboard
    
    Auth --> Mongo
    Dashboard --> Kernel
    DockerAPI --> Portainer
```

---

## 2. ⚙️ Backend (NestJS): El Cerebro

Ubicación: `/backend`

Una API RESTful construida sobre **NestJS**, aprovechando la inyección de dependencias y la modularidad de Angular.

### Módulos del Sistema
*   **AuthModule**: Maneja el ciclo de vida de usuarios. Usa `Passport` con la estrategia `jwt`. Genera tokens firmados con RS256/HS256.
*   **DashboardModule**: El módulo más complejo. Ejecuta comandos de sistema (`child_process`) para leer métricas reales del servidor (uso de RAM con `free -m`, CPU con `top`, espacio en disco).
*   **ProjectsModule**: CRUD completo para gestionar los proyectos mostrados en el portafolio web.
*   **ActivityLogsModule**: Sistema de auditoría. Cada acción crítica (login, reinicio de servidor) queda registrada en MongoDB inmutablemente.

### Seguridad de Grado Militar
1.  **JWT Dinámico**: La clave secreta de firma NO está en el código. Se inyecta al vuelo desde variables de entorno.
2.  **Rate Limiting**: Configurado para bloquear IPs que excedan 3000 peticiones/15mins (protección contra fuerza bruta y DoS).
3.  **Sanitización**: `ValidationPipe` global con `class-validator` filtra cualquier input malicioso (NoSQL Injection) antes de que toque el controlador.
4.  **Helmet**: Configura headers HTTP seguros (`X-Content-Type-Options`, `X-Frame-Options`) para prevenir XSS y Clickjacking.

### Mapa de Endpoints
*   `POST /auth/login`: Intercambia credenciales por Token acceso.
*   `GET /dashboard/stats`: (Protegido) Devuelve JSON con telemetría en tiempo real.
*   `GET /dashboard/containers`: Lista estado de contenedores Docker.
*   `POST /dashboard/containers/:id/:action`: (Protegido) Ejecuta `start|stop|restart` en un contenedor.

---

## 3. 📱 App Móvil (Expo/React Native): El Control

Ubicación: `/Erick-Zam-App`

No es una webview empaquetada. Es una aplicación nativa real compilada con el motor Hermès de alto rendimiento.

### Stack Tecnológico Móvil
*   **Core**: React Native 0.76 + Expo SDK 54.
*   **Estilado**: **NativeWind (v4)**. Nos permite usar clases de TailwindCSS (`className="bg-zinc-900 p-4"`) directamente en componentes nativos.
*   **Router**: **Expo Router (v3)**. Navegación basada en sistema de archivos (similar a Next.js), eliminando la complejidad de React Navigation.

### Sistema de Diseño "Glassmorphism"
La UI sigue principios de diseño "Cyberpunk/Glass":
*   Fondos oscuros profundos (`#09090b`).
*   Acentos en Verde Neón (`#16a34a`) para indicar estado saludable.
*   Tarjetas con transparencia y bordes de luz (`border-white/10`).
*   **Animaciones**: Cada pantalla usa `react-native-reanimated` para entrar con un efecto `FadeInDown`, dando una sensación de fluidez premium.

### Gestión de Estado y Caché
Utilizamos **TanStack Query (React Query)**.
*   **¿Por qué?**: Maneja automáticamente el estado de carga (`isLoading`), errores (`isError`) y, lo más importante, el **re-fetching en segundo plano**.
*   **Beneficio**: El Dashboard se actualiza solo cada 5 segundos sin que el usuario tenga que recargar, manteniendo los datos del servidor siempre frescos.

---

## 4. 🛠️ Guía de Infraestructura y Despliegue (DevOps)

### Fase 1: Preparación del Servidor
Para un VPS nuevo (DigitalOcean Droplet, AWS EC2):

1.  **Instalar Node.js LTS**:
    ```bash
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
    ```
2.  **Instalar PM2 (Process Manager)**:
    *   PM2 mantiene tu backend vivo 24/7. Si la app crashea, la reinicia en milisegundos.
    ```bash
    npm install -g pm2
    ```
3.  **Configurar MongoDB**:
    *   Asegúrate de que mongo corra en el puerto `27017` y tenga creado un usuario admin.

### Fase 2: Configuración de Secretos (.env)
Crea el archivo `/backend/.env`. **Este es el paso más crítico**.

| Variable | Descripción | Ejemplo Seguro |
| :--- | :--- | :--- |
| `MONGO_URI` | Conexión a DB | `mongodb://admin:XyZ99@localhost:27017` |
| `PORT` | Puerto interno | `3001` |
| `JWT_SECRET` | Llave maestra de firma | `f8a9d... (mínimo 64 caracteres aleatorios)` |
| `PORTAINER_TOKEN` | API Key de Docker | `ptr_... (desde panel Portainer)` |

> ⚠️ **ADVERTENCIA**: Si pierdes el `JWT_SECRET`, todos los usuarios tendrán que loguearse de nuevo. Si te lo roban, pueden falsificar sesiones.

### Fase 3: Automatización (CI/CD)
No despliegues subiendo archivos por FTP. Usa el script incluido `deploy_server.sh`.

El script realiza una operación "Zero-Downtime" (casi):
1.  Descarga código (`git pull`).
2.  Instala nuevas librerías (`npm install`).
3.  Transpila TypeScript a JavaScript (`npm run build`).
4.  Reinicia los procesos suavemente (`pm2 reload`).

---

## 5. � Solución de Problemas (Troubleshooting)

**Problema: "La App Móvil dice 'Network Error' al loguearse"**
*   **Causa 1**: El servidor no tiene HTTPS. React Native bloquea peticiones HTTP inseguras por defecto. Configura SSL con Certbot.
*   **Causa 2**: El firewall (UFW) del servidor bloquea el puerto 3001. Asegúrate de tener un proxy reverso (Nginx) que redirija del puerto 443 (público) al 3001 (interno).

**Problema: "El Dashboard muestra CPU 0% y RAM 0%"**
*   **Causa**: El usuario que corre Node.js no tiene permisos para ejecutar comandos de sistema (`top`, `free`).
*   **Solución**: Asegúrate de que el usuario de servicio tenga permisos estándar de lectura en `/proc`.

**Problema: "Error: JWT Secret not found"**
*   **Causa**: Olvidaste crear el archivo `.env` o no reiniciaste el servidor después de crearlo.
*   **Solución**: Revisa el .env y ejecuta `pm2 restart backend-test`.

---

**© 2024 Infraestructura Erick Villon**
*Documentación generada automáticamente para mantenimiento a largo plazo.*
