# Guion de sustentación — Actividad A1: API REST de Celulares

Duración sugerida: 12–15 minutos. Mantén la cámara encendida y explica con voz propia. Realiza toda la demostración contra la URL pública, no contra localhost.

## 0:00–1:00 — Presentación

Preséntate con nombre completo, código, grupo y asignatura. Explica que desarrollaste el ejercicio 11 (Celular) usando NestJS, TypeScript y MySQL. Indica que la actividad pide un backend REST con persistencia, arquitectura hexagonal, JWT, autorización, despliegue y pruebas.

## 1:00–2:00 — Arquitectura

Abre el repositorio y muestra `nestjs-api/src/modules`. Explica la separación por módulos `users`, `auth`, `roles` y `celulares`. Dentro del módulo Celular señala dominio, aplicación, infraestructura y presentación. Explica SOLID: el controlador coordina HTTP, el caso de uso implementa una operación, el puerto declara persistencia y TypeORM implementa el adaptador.

## 2:00–3:00 — Documentación y salud

Abre la URL pública `/api/docs`. Muestra los tags Authentication, Users, Roles y Celulares. Después prueba `/api/v1/health` y explica que consulta la base de datos, no solo el proceso Node.

## 3:00–4:30 — Login y JWT

En Postman inicia sesión como administrador usando las credenciales privadas preparadas para la entrega. Muestra que la respuesta contiene `accessToken`, tipo Bearer y perfil público. No muestres contraseñas en pantalla ni las pronuncies. En Swagger usa Authorize y explica que el token se envía en `Authorization: Bearer`.

## 4:30–6:00 — CRUD de usuarios

Como ADMIN crea un usuario común, lista usuarios, consulta por ID, actualiza nombre/estado y elimina el usuario de prueba. Muestra que las respuestas no incluyen `password` ni `passwordHash`. Explica que el almacenamiento usa bcrypt.

## 6:00–8:30 — CRUD de celulares

Como ADMIN crea un celular con los 20 atributos del ejercicio: `marca`, `imei`, `pulgadas`, `megapixeles`, `ram`, `almacenamientoPrincipal`, `almacenamientoSecundario`, `sistemaOperativo`, `operador`, `tecnologiaBanda`, `wifi`, `bluetooth`, `camaras`, `marcaCpu`, `velocidadCpu`, `nfc`, `huella`, `ir`, `resisteAgua` y `cantidadSim`. Lista registros, consulta por ID e IMEI, actualiza datos y elimina el registro.

Explica que el IMEI se representa como texto de 15 dígitos, pasa la validación de Luhn y tiene restricción UNIQUE en MySQL. Muestra el rechazo de un IMEI inválido o duplicado.

## 8:30–10:00 — Permisos

Inicia sesión como USER. Demuestra que puede consultar celulares. Luego intenta crear, editar o eliminar un celular y muestra la respuesta 403. Explica el orden de guardas: primero se valida JWT; después el guard de roles consulta los metadatos del endpoint y compara el rol vigente cargado desde la base de datos.

## 10:00–12:00 — Código de extremo a extremo

Sigue una creación de celular desde `celulares.controller.ts`, pasa por `CelularesService`, la entidad de dominio y el puerto `CelularRepositoryPort`, llega a `TypeOrmCelularRepository` y termina en MySQL. Señala la migración y el mapper. Repite brevemente el flujo de autenticación: AuthController, AuthService, UsersService, bcrypt y JwtService.

## 12:00–13:30 — Pruebas y Git

Muestra pruebas unitarias del IMEI/entidad y pruebas E2E. Explica la estrategia de commits progresivos Conventional Commits en la rama `feature/actividad-a1-nestjs`. No afirmes que una prueba está aprobada si no la ejecutaste.

## 13:30–15:00 — Cierre

Muestra el repositorio, la URL pública, Swagger y colección Postman. Resume que la API tiene autenticación, autorización por roles, persistencia MySQL y documentación. Cierra recordando dónde consultar los endpoints y que el PDF de Moodle contiene los enlaces y las credenciales privadas de evaluación.

## Lista de comprobación antes de grabar

- [ ] La URL pública responde desde una red externa.
- [ ] El health check muestra API y MySQL en UP.
- [ ] Swagger abre y permite Authorize.
- [ ] El login ADMIN funciona.
- [ ] El login USER funciona.
- [ ] Se ve un CRUD completo de usuarios y celulares.
- [ ] USER realiza una consulta permitida y una escritura rechazada (403).
- [ ] Se muestran las reglas del IMEI y el recorrido hexagonal en el código.
- [ ] La cámara permanece encendida durante toda la grabación.
- [ ] El video dura al menos 10 minutos y está alojado en YouTube o Drive institucional.
