# Despliegue del backend NestJS en Railway

Esta aplicación vive en `nestjs-api/` dentro de un repositorio que conserva un proyecto Java independiente. Railway debe compilar y ejecutar únicamente `nestjs-api`; no apuntes el servicio al `main` Java ni cambies su configuración.

## 1. Antes de desplegar

1. Sube la rama `feature/actividad-a1-nestjs` al repositorio GitHub después de ejecutar build y tests localmente.
2. Crea un proyecto Railway y conecta el repositorio `A-F-G-A/users-management-microservice`.
3. En el servicio de API, configura **Settings → Source → Root Directory** como `/nestjs-api`. Railway documenta este ajuste para aplicaciones aisladas dentro de monorepos: solo descarga y compila ese directorio.
4. Confirma en los logs de build que detecta el `Dockerfile` de NestJS y que utiliza el stage final `production`.
5. Selecciona la rama `feature/actividad-a1-nestjs` para las implementaciones de evaluación, no la rama `main` que corresponde al proyecto Java.

La documentación oficial de Railway explica el uso de Root Directory para monorepos aislados y la detección de Dockerfiles:

- https://docs.railway.com/deployments/monorepo
- https://docs.railway.com/builds/dockerfiles

## 2. Crear la base de datos MySQL

En el mismo proyecto Railway, añade un servicio **Database → MySQL**. Railway expone estas variables para conectar otros servicios del mismo proyecto:

- `MYSQLHOST`
- `MYSQLPORT`
- `MYSQLUSER`
- `MYSQLPASSWORD`
- `MYSQLDATABASE`

Conserva la base de datos en la red privada del proyecto. No habilites un TCP proxy público solo para conectar la API si ambos servicios están dentro del mismo proyecto.

Documentación oficial: https://docs.railway.com/databases/mysql

## 3. Variables privadas del servicio API

En **API Service → Variables**, configura estas variables. Reemplaza `MySQL` por el nombre real del servicio MySQL en las referencias entre servicios:

```env
NODE_ENV=production
PORT=3000
DB_HOST=${{MySQL.MYSQLHOST}}
DB_PORT=${{MySQL.MYSQLPORT}}
DB_USERNAME=${{MySQL.MYSQLUSER}}
DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
DB_DATABASE=${{MySQL.MYSQLDATABASE}}
DB_SSL=false
DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true
JWT_SECRET=<secreto aleatorio de al menos 64 caracteres>
JWT_EXPIRES_IN=15m
ADMIN_EMAIL=<correo privado de administrador de prueba>
ADMIN_PASSWORD=<contraseña privada de administrador de prueba>
CORS_ORIGIN=
```

No escribas los secretos en este archivo ni en GitHub. Crea un secreto aleatorio seguro con un gestor de contraseñas o una herramienta criptográfica local. La contraseña de administrador debe ser de uso exclusivo para la actividad. No la reutilices en otras cuentas.

El arranque ejecuta las migraciones versionadas automáticamente (`synchronize: false`, `migrationsRun: true`) y crea los roles. El administrador se crea solo si el correo configurado no existe; el bootstrap nunca eleva automáticamente a ADMIN una cuenta que ya exista con rol USER ni cambia la contraseña de una cuenta existente.

El valor `DB_SSL=false` está pensado para comunicación entre servicios por la red privada de Railway. En ese escenario el driver puede necesitar recuperar la clave pública de `caching_sha2_password`; por eso la guía configura `DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true`. Actívalo únicamente entre servicios dentro de la red privada del mismo proyecto. No expongas MySQL a Internet. Si el proveedor ofrece TLS verificable, prefiere `DB_SSL=true` y `DB_ALLOW_PUBLIC_KEY_RETRIEVAL=false`.

## 4. Health check y dominio público

En **API Service → Settings → Deploy**, establece el healthcheck path:

```text
/api/v1/health
```

Después de un despliegue satisfactorio, abre **Settings → Networking → Public Networking** y genera el dominio público del servicio.

Comprueba desde una ventana privada, otra conexión o un equipo externo:

- `https://<dominio>/api/v1/health` — debe responder `status: UP` y `database: UP`.
- `https://<dominio>/api/docs` — debe cargar Swagger UI.
- `https://<dominio>/api/docs-json` — debe devolver el documento OpenAPI.

Registra la URL solo después de completar estas comprobaciones. No uses una URL local o un dominio supuesto como evidencia.

## 5. Costos y persistencia

Consulta el precio vigente antes de crear servicios. Railway ofrece planes basados en suscripción y consumo; la documentación del plan Hobby muestra una base de USD 5/mes con USD 5 de uso incluido, mientras los recursos adicionales pueden incrementar el total. El precio y los créditos están sujetos a cambios: https://docs.railway.com/pricing/plans

La base de datos MySQL de Railway se despliega como un servicio MySQL de un nodo. Para uso real, revisa la configuración de backups y recuperación. La documentación recomienda considerar backups y point-in-time recovery: https://docs.railway.com/databases/mysql

## 6. Verificación final

- [ ] El servicio usa Root Directory `/nestjs-api`.
- [ ] La rama desplegada es `feature/actividad-a1-nestjs`.
- [ ] La base MySQL está en el mismo proyecto y conectada por variables privadas.
- [ ] `NODE_ENV=production` y todos los valores obligatorios están definidos.
- [ ] Las migraciones se ejecutaron sin errores.
- [ ] El bootstrap de administrador terminó sin mostrar credenciales.
- [ ] El healthcheck público muestra API y MySQL en UP.
- [ ] Swagger abre desde una red externa.
- [ ] Login ADMIN y USER fueron comprobados en el backend público.
- [ ] CRUD y restricciones 403 se comprobaron contra el dominio público.
- [ ] La URL publicada se copió al PDF y a la variable `baseUrl` de Postman.
