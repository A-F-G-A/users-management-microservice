# Users Management API — Actividad A1 (NestJS)

Backend REST para la actividad de Desarrollo Web. Gestiona usuarios, autenticación JWT, roles y la entidad asignada **Celular (ejercicio 11)** con persistencia MySQL.

> El proyecto Java que vive en el repositorio padre no forma parte de esta aplicación y no debe modificarse desde esta carpeta.

## Tecnologías

- Node.js 24.15 o superior.
- NestJS 12 y TypeScript 6.
- MySQL 8.x o compatible.
- TypeORM 1.1.
- JWT (`@nestjs/jwt`, Passport y `passport-jwt`).
- bcrypt para el hash de contraseñas.
- class-validator / class-transformer.
- Swagger/OpenAPI.
- Vitest y Supertest.

## Funcionalidades

### Autenticación y usuarios

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/v1/auth/register` | Público; solo crea `USER` |
| POST | `/api/v1/auth/login` | Público; devuelve JWT |
| GET | `/api/v1/auth/me` | JWT válido |
| POST | `/api/v1/users` | ADMIN |
| GET | `/api/v1/users` | ADMIN |
| GET | `/api/v1/users/:id` | ADMIN |
| PATCH | `/api/v1/users/:id` | ADMIN |
| DELETE | `/api/v1/users/:id` | ADMIN |
| GET | `/api/v1/roles` | ADMIN |

Las respuestas de usuario no incluyen contraseña ni hash. El rol se consulta en base de datos en cada petición autenticada; no se confía en un rol enviado por el cliente ni en una afirmación de rol dentro del JWT.

### Celulares — ejercicio 11

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/v1/celulares` | ADMIN |
| GET | `/api/v1/celulares` | ADMIN, USER |
| GET | `/api/v1/celulares/by-imei/:imei` | ADMIN, USER |
| GET | `/api/v1/celulares/:id` | ADMIN, USER |
| PATCH | `/api/v1/celulares/:id` | ADMIN |
| DELETE | `/api/v1/celulares/:id` | ADMIN |

El listado usa paginación: `?page=1&limit=20`, con máximo de 100 elementos por página.

El IMEI se conserva como texto de 15 dígitos, se valida mediante Luhn y tiene una restricción `UNIQUE` en MySQL. La restricción de base de datos es la garantía final frente a dos peticiones simultáneas con el mismo IMEI.

### Health check y Swagger

- Health: `/api/v1/health` (comprueba también `SELECT 1` en MySQL).
- Swagger UI: `/api/docs`.
- OpenAPI JSON: `/api/docs-json`.

En Swagger, usa **Authorize** y pega el JWT, sin escribir el prefijo `Bearer` manualmente.

## Diccionario de datos de Celular

La actividad entrega los nombres de los 20 atributos, pero el ZIP de NestJS no contenía la definición tipada de la entidad Java anterior. Por ello, los tipos y unidades de abajo son una **decisión técnica inferida por el significado de cada campo** y deben contrastarse con el modelo original si el docente exige conservar tipos distintos.

| Atributo | Tipo persistido | Regla / unidad asumida |
|---|---|---|
| `marca` | VARCHAR(100) | Texto obligatorio |
| `imei` | CHAR(15) | Texto numérico de 15 dígitos; Luhn y único |
| `pulgadas` | DOUBLE | Mayor que cero; pulgadas |
| `megapixeles` | DOUBLE | Mayor que cero; MP |
| `ram` | SMALLINT UNSIGNED | Entero mayor que cero; GB |
| `almacenamientoPrincipal` | SMALLINT UNSIGNED | Entero mayor que cero; GB |
| `almacenamientoSecundario` | SMALLINT UNSIGNED NULL | GB; `null` cuando no aplica |
| `sistemaOperativo` | VARCHAR(120) | Texto obligatorio |
| `operador` | VARCHAR(120) | Texto obligatorio; usar “Libre” si no aplica |
| `tecnologiaBanda` | VARCHAR(120) | Texto descriptivo, por ejemplo 2G/3G/4G/5G |
| `wifi` | BOOLEAN | Disponibilidad de Wi-Fi |
| `bluetooth` | BOOLEAN | Disponibilidad de Bluetooth |
| `camaras` | TINYINT UNSIGNED | Cantidad de cámaras; entero mayor que cero |
| `marcaCpu` | VARCHAR(100) | Texto obligatorio |
| `velocidadCpu` | DOUBLE | Mayor que cero; GHz |
| `nfc` | BOOLEAN | Disponibilidad de NFC |
| `huella` | BOOLEAN | Lector de huella |
| `ir` | BOOLEAN | Infrarrojo |
| `resisteAgua` | BOOLEAN | Resistencia al agua |
| `cantidadSim` | TINYINT UNSIGNED | Cantidad de SIM; entero mayor que cero |

`id`, `createdAt` y `updatedAt` son campos técnicos de persistencia, no atributos adicionales del ejercicio. No se añadió `modelo` ni `estado` porque no aparecen en la lista asignada. `cantidadSim` no genera IMEI adicionales: el ejercicio solo especifica un atributo `imei`.

## Arquitectura

La organización es modular por funcionalidad y hexagonal dentro de cada módulo. Los controladores consumen puertos de entrada (`*UseCases`); los servicios de aplicación los implementan y consumen puertos de salida (`*RepositoryPort`, `PasswordHasherPort`), implementados por adaptadores TypeORM/bcrypt:

```text
src/
├── common/                         # Guards, decoradores, filtros y excepciones comunes
├── infrastructure/
│   ├── config/                     # Validación de variables de entorno
│   ├── health/                     # Health check
│   └── persistence/migrations/     # Migraciones TypeORM
└── modules/
    ├── auth/                       # Login, registro y estrategia JWT
    ├── users/                      # Dominio, casos de aplicación y adaptadores de usuarios
    ├── roles/                      # Catálogo ADMIN / USER, puertos y adaptador TypeORM
    └── celulares/                  # Dominio, puertos, aplicación, TypeORM y REST
```

Recorrido de una petición de creación de celular:

```mermaid
flowchart LR
  A[HTTP Controller] --> B[DTO Validation]
  B --> C[CelularesService / caso de aplicación]
  C --> D[Celular Domain Entity + IMEI Value Object]
  C --> E[CelularRepositoryPort]
  E --> F[TypeOrmCelularRepository]
  F --> G[(MySQL)]
```

Autenticación y autorización:

```mermaid
sequenceDiagram
  participant Client
  participant Auth as AuthController
  participant Users as UsersService
  participant DB as MySQL
  participant JWT as JwtService
  Client->>Auth: POST /auth/login
  Auth->>Users: authenticate(email, password)
  Users->>DB: buscar usuario y hash
  DB-->>Users: usuario activo + hash
  Users-->>Auth: usuario validado
  Auth->>JWT: firmar { sub }
  JWT-->>Auth: accessToken
  Auth-->>Client: token + perfil público
  Client->>DB: petición protegida con Bearer JWT
  Note over Client,DB: JwtStrategy vuelve a cargar usuario y rol desde MySQL
```

Principios aplicados: responsabilidad única en controladores, servicios de aplicación y adaptadores; inversión de dependencias a través de puertos; segregación de DTO de request y response; y reglas del dominio sin dependencia directa de NestJS o TypeORM.

## Configuración local (Windows / PowerShell)

1. Usa Node.js 24.15 o superior.
2. Desde esta carpeta, instala dependencias:

```powershell
npm ci
```

3. Crea el archivo `.env` a partir de `.env.example` y configura MySQL, `JWT_SECRET` (mínimo 64 caracteres) y las credenciales privadas del administrador de prueba.
4. Crea la base de datos y el usuario de aplicación en MySQL si todavía no existen. El usuario debe tener permisos sobre `DB_DATABASE`.
5. Inicia la API:

```powershell
npm run start:dev
```

En el primer arranque TypeORM ejecuta la migración versionada (`synchronize: false`, `migrationsRun: true`), crea las tablas y se inicializan los roles. Si `ADMIN_EMAIL` y `ADMIN_PASSWORD` están configurados juntos y el correo no existe, se crea un ADMIN con contraseña bcrypt. El bootstrap no cambia la contraseña de una cuenta preexistente.

No compartas `.env`, contraseñas, JWT_SECRET ni tokens. `.env` está excluido de Git.

## Migraciones y persistencia

La migración inicial está en `src/infrastructure/persistence/migrations`. La API conserva `synchronize: false`; no se debe activar para producción. Las migraciones se ejecutan al arrancar el servicio y se registran en `typeorm_migrations`.

No apuntes `NODE_ENV=test` a la base de datos de desarrollo. Para E2E crea una base independiente (por ejemplo, `actividad_a1_nestjs_test`), un usuario limitado a esa base y copia `.env.test.example` a `.env.test`.

Crea una base de datos y usuario exclusivos para pruebas en MySQL (no uses la base de desarrollo ni producción):

```sql
CREATE DATABASE actividad_a1_nestjs_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'actividad_a1_test'@'localhost' IDENTIFIED BY 'CAMBIA_ESTA_CLAVE_DE_PRUEBAS';
GRANT ALL PRIVILEGES ON actividad_a1_nestjs_test.* TO 'actividad_a1_test'@'localhost';
```

Después copia y edita `.env.test`:

```powershell
Copy-Item .env.test.example .env.test
# Edita .env.test con credenciales y un JWT_SECRET de prueba de al menos 64 caracteres
npm run test:e2e
```

El script E2E carga `.env.test` mediante el soporte `--env-file` de Node.js. La suite prepara registros de prueba y ejecuta operaciones de lectura, escritura, autenticación y autorización.

## Pruebas y calidad

```powershell
npm run build
npm test
npm run test:cov
npm run test:e2e
npm run lint
npm audit
```

El E2E requiere que `.env.test` apunte a una base MySQL separada. No ejecutes pruebas de integración contra la base de producción ni contra la base local que contenga datos que deban conservarse.

## Postman

Archivos:

- `postman/actividad-a1-nestjs.postman_collection.json`
- `postman/actividad-a1-nestjs.postman_environment.example.json`

Importa ambos en Postman, crea una copia privada del entorno, configura `baseUrl`, `adminEmail`, `adminPassword` y `userPassword`, y ejecuta la colección en orden. La variable `baseUrl` debe apuntar al backend publicado para que el docente pueda realizar las pruebas desde fuera de tu computador. Los scripts guardan tokens e identificadores automáticamente y generan un IMEI de prueba válido en cada ejecución.

No exportes ni compartas un entorno que contenga contraseñas, tokens o credenciales reales.

## Docker opcional

El desarrollo local no depende de Docker. El `compose.yaml` incluido levanta una instancia MySQL aislada para quien prefiera no usar un servidor instalado en Windows. No se debe reutilizar la contraseña de ejemplo fuera de desarrollo local.

## Despliegue

El proyecto incluye un `Dockerfile` multi-stage y configuración opcional de Docker Compose. La guía concreta de despliegue está en [`docs/DEPLOY-RAILWAY.md`](docs/DEPLOY-RAILWAY.md). No se incluye una URL pública ficticia: la URL solo se debe registrar después de desplegar y verificar `/api/v1/health` y `/api/docs` desde fuera de la red local.

En producción:

- `NODE_ENV=production`.
- Configura `DB_SSL=true` cuando el proveedor ofrezca TLS.
- Genera un `JWT_SECRET` aleatorio de al menos 64 caracteres.
- Configura `ADMIN_EMAIL` y `ADMIN_PASSWORD` de prueba para el bootstrap inicial.
- Configura `CORS_ORIGIN` con orígenes web autorizados; si solo se usa Postman no se necesita CORS para las peticiones.
- En producción prefiere TLS (`DB_SSL=true`) y mantén `DB_ALLOW_PUBLIC_KEY_RETRIEVAL=false`. Si el servicio MySQL no ofrece TLS y ambos servicios están aislados en la red privada del mismo proyecto, configura `DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true`; no lo uses en conexiones públicas sin TLS.
- La limitación de intentos de login incluida es por proceso; en una arquitectura con varias réplicas debe sustituirse por un almacén compartido.

## Cuentas y entrega académica

El administrador de prueba se crea desde variables de entorno y su contraseña no se almacena en el repositorio. La credencial final debe incluirse únicamente en el PDF privado que se entrega por Moodle, según las instrucciones del docente. No la publiques en README, Postman, Swagger, GitHub ni en el video.

La actividad también requiere una URL de backend públicamente operativa, video de sustentación de mínimo 10 minutos y PDF de una sola página. Estos elementos deben completarse y verificarse después del despliegue.
