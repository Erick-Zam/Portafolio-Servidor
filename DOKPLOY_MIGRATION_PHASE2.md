# Guía de Migración Total: Servicios y Datos

Esta guía se centra en **migrar tus bases de datos y herramientas** a Dokploy antes de desplegar las aplicaciones, tal como solicitaste.

## FASE 1: Seguridad (Backups)
Antes de eliminar nada, asegurémonos de tener los datos. ya tienes el de Mongo. Hagamos el de MySQL.

1.  Ejecuta el script de backup MySQL que he creado (en el servidor):
    ```bash
    chmod +x backup_mysql.sh
    ./backup_mysql.sh
    ```
2.  Descarga ambos backups a tu computadora local (`scp ...`).

## FASE 2: Limpieza de lo Viejo
Una vez tengas los backups seguros en tu PC, vamos a detener los contenedores viejos para liberar puertos y nombres.

En el servidor:
```bash
# Detener contenedores viejos
docker stop mysql-db Erick-Zam netdata portainer
docker rm mysql-db Erick-Zam netdata portainer
```

## FASE 3: Recrear Bases de Datos en Dokploy
Ahora crearemos las instancias "oficiales" dentro de Dokploy.

### 1. MongoDB
1.  En Dokploy -> Proyecto "Portafolio" -> **Create Service** -> **Database**.
2.  Selecciona **MongoDB**.
3.  Name: `mongo` (o `Erick-Zam` si prefieres).
4.  User/Pass: Pon los mismos de tu `.env` para facilitar (`erickzam` / `Evimu...`).
5.  **Create**.
6.  Una vez creado, entra al servicio. En la pestaña **General**, verás la "Internal Connection URL". Copia esto, lo necesitarás para el `.env` del Backend.
    *   *Nota*: Ahora tu Host ya no es `localhost`, será el nombre del servicio (ej. `mongo`).

#### Restaurar Datos Mongo
Desde tu PC (donde bajaste el backup), puedes usar MongoDB Compass para conectar a la nueva BD de Dokploy (necesitarás exponerla externamente temporalmente) o subir el archivo al servidor y restaurar.
*Método fácil*:
1.  En Dokploy -> Mongo Service -> **External Port**: Pon `27017`. Save.
2.  Desde tu PC, usa Compass con la IP `165.227.10.239:27017` y las credenciales nuevas.
3.  Usa Compass para importar los datos (Add Data -> Import File).

### 2. MySQL
1.  **Create Service** -> **Database** -> **MySQL**.
2.  Name: `mysql`.
3.  Root Password: `Password123` (o la que uses).
4.  **Create**.
5.  Igual que antes, anota el "Internal Host" para tu Backend.
6.  Para restaurar: Expon el puerto `3306`, conéctate con Workbench/DBeaver desde tu PC e importa el SQL.

---

## FASE 4: Herramientas (Netdata)
Netdata es fácil porque no guarda "datos" críticos.

1.  **Create Service** -> **Docker Image**.
2.  Name: `netdata`.
3.  Image: `netdata/netdata`.
4.  **Network**:
    *   Domain: `netdata.erickvillon.dev`
    *   Port: `19999`.
5.  **Capabilities** (Opcional): Si no arranca, en "Advanced" -> "Capabilities" añade `SYS_PTRACE`.

---

## FASE 5: Configuración del Proyecto (Backend)
Ahora que las BDs existen en Dokploy, debemos actualizar el Backend para que las encuentre.

1.  Ve a tu servicio **Backend** (Application).
2.  Pestaña **Environment**.
3.  Actualiza las variables:
    *   `MONGO_URI`: Cambia `localhost` por el nombre interno que te dio Dokploy (ej. `mongodb://erickzam:pass@mongo:27017/...`).
    *   `MYSQL_HOST`: (Si usas variable), pon `mysql` (el nombre del servicio).
4.  **Save** y **Redeploy**.

---

¡Listo! Con esto tendrás:
1.  Bases de datos gestionadas por Dokploy (con backups automáticos si los configuras).
2.  Netdata accesible por su dominio.
3.  Backend conectado a las nuevas bases de datos.
