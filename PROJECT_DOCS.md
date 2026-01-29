# Documentación del Proyecto: Portafolio Erick Villon

## 1. Arquitectura General
El proyecto sigue una arquitectura **Full Stack** moderna, separando el Fron-end del Back-end, pero ambos escritos en TypeScript/JavaScript para mantener coherencia.

### Estructura
```
/ (Raíz)
├── backend/            # API REST (NestJS)
│   ├── src/
│   │   ├── auth/       # Login y seguridad (JWT)
│   │   ├── profile/    # Datos personales y CV
│   │   ├── projects/   # Portafolio de proyectos
│   │   └── ...
│   └── uploads/        # Carpeta pública imágenes/PDFs
│
└── erick-zam/          # Frontend (Next.js 16)
    ├── src/
    │   ├── app/        # Rutas (App Router)
    │   │   ├── login/      # Página de acceso
    │   │   ├── panel/      # CMS Privado (Protegido)
    │   │   └── page.js     # Landing Page Principal
    │   ├── components/ # UI Reutilizable (Dark mode, etc)
    │   └── ...
```

---

## 2. Backend (NestJS)
El cerebro de la aplicación. Se conecta a tu VPS Linux vía SSH Tunneling.

- **Tecnologías**: NestJS, Mongoose, Passport (JWT), Multer (Archivos).
- **Puerto**: `3001`
- **Base de Datos**: MongoDB (remota en tu VPS 165.227.10.239).

### Módulos Clave
1.  **AuthModule**: Maneja el login. Usa estrategia JWT.
    -   *Credencial por defecto*: `admin@erickvillon.dev` / `admin123`.
    -   Se crea sola si la DB está vacía al reiniciar el server.
2.  **ProfileModule**:
    -   Guarda tus datos: Foto, Bio, Profesión, CV.
    -   Permite subir archivos (`.jpg`, `.pdf`) a la carpeta `/uploads`.
3.  **ProjectsModule**:
    -   CRUD completo de tus proyectos (Título, Descripción, Imagen).

### Comandos Backend
```powershell
# Iniciar servidor en desarrollo
cd backend
npm run start:dev
```

---

## 3. Frontend (Next.js)
La cara visible. Diseñada con Tailwind CSS y Framer Motion.

- **Tecnologías**: Next.js 16 (App Router), Tailwind CSS v3, Axios, Lucide React (Iconos).
- **Puerto**: `3000`

### Rutas Importantes
1.  **`/` (Inicio)**:
    -   Muestra tu foto, nombre y bio traídos desde la base de datos.
    -   Lista tus proyectos dinámicamente.
    -   Tiene botón para descargar tu CV.
2.  **`/login`**:
    -   Pide credenciales. Si son correctas, guarda una cookie y te manda al panel.
3.  **`/panel` (Área Privada)**:
    -   Protegida por `ProtectedRoute` (te expulsa si no hay login).
    -   **`/panel/profile`**: Aquí editas tu bio y subes fotos/CV.
    -   **`/panel/projects`**: Aquí subes nuevos trabajos a tu portafolio.

### Comandos Frontend
```powershell
# Iniciar web
cd erick-zam
npm run dev
```

---

## 4. Infraestructura & Seguridad (VPS)
Tu servidor Linux está configurado "Blindado".

- **IP**: `165.227.10.239`
- **Base de Datos**: MongoDB corriendo en Docker.
- **Seguridad**:
    -   El puerto `27017` está **CERRADO** al internet público por Firewall (UFW) y configuración Docker (`127.0.0.1`).
    -   La única forma de conectar es mediante **SSH Tunneling**.

### Cómo conectar todo (El "Puente")
Para que tu laptop pueda guardar datos en el servidor, SIEMPRE debes tener esta terminal abierta:
```powershell
ssh -L 27017:127.0.0.1:27017 root@165.227.10.239
```

---

## 5. Próximos Pasos Sugeridos
1.  **Despliegue**: Subir el frontend a Vercel y el backend al mismo VPS (usando PM2).
2.  **Dominio**: Apuntar `erickvillon.dev` a tu servidor.
3.  **HTTPS**: Configurar certificados SSL con Nginx Proxy Manager en el VPS.
