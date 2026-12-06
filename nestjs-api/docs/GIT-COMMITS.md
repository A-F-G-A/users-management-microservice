# Secuencia de commits — Actividad A1 (NestJS)

Este proyecto está dentro de `nestjs-api`. Los comandos siguientes se ejecutan desde la raíz del repositorio Git (directorio que contiene `nestjs-api`). No agregues `.env`, `.env.test`, secretos ni carpetas compiladas.

## 0. Verificación previa

```powershell
git status --short
git branch --show-current
git log -5 --oneline
```

Confirma que la rama activa sea `feature/actividad-a1-nestjs`. Si ya existe localmente, cámbiate a ella; si no existe, créala:

```powershell
$branch = 'feature/actividad-a1-nestjs'
if (git branch --list $branch) {
    git switch $branch
} else {
    git switch -c $branch
}
```

Si existe solo en remoto, ejecuta `git fetch origin` y luego `git switch --track origin/feature/actividad-a1-nestjs`.

Antes de continuar, comprueba que el estado de Git no incluya cambios ajenos al backend NestJS.

## 1. Commits funcionales propuestos

Realiza cada bloque solo después de ejecutar `npm run build` y las pruebas pertinentes dentro de `nestjs-api`.

```powershell
# Dominio y reglas de Celular
git add nestjs-api/src/modules/celulares/domain nestjs-api/src/common/domain
git diff --cached --stat
git commit -m "feat(celulares): implement domain model and IMEI validation"

# Puertos y casos de uso de Celular
git add nestjs-api/src/modules/celulares/application
git diff --cached --stat
git commit -m "feat(celulares): add application use cases and repository port"

# Persistencia y migración
git add nestjs-api/src/modules/celulares/infrastructure nestjs-api/src/infrastructure/persistence/migrations
git diff --cached --stat
git commit -m "feat(persistence): add mysql adapters and initial migration"

# Endpoints y DTO de Celular
git add nestjs-api/src/modules/celulares/presentation nestjs-api/src/modules/celulares/celulares.module.ts
git diff --cached --stat
git commit -m "feat(celulares): expose protected REST CRUD endpoints"

# Usuarios y roles
git add nestjs-api/src/modules/users nestjs-api/src/modules/roles nestjs-api/src/common/guards nestjs-api/src/common/decorators
git diff --cached --stat
git commit -m "feat(users): implement user management and role authorization"

# Auth JWT
git add nestjs-api/src/modules/auth
git diff --cached --stat
git commit -m "feat(auth): add registration login and JWT strategy"

# Configuración común y arranque
git add nestjs-api/src/app.module.ts nestjs-api/src/main.ts nestjs-api/src/infrastructure/config nestjs-api/src/infrastructure/health nestjs-api/src/common/filters nestjs-api/.env.example nestjs-api/.env.test.example nestjs-api/package.json nestjs-api/package-lock.json
git diff --cached --stat
git commit -m "feat(api): configure validation security and health endpoint"

# Tests y herramientas de desarrollo
git add nestjs-api/src/app.controller.spec.ts nestjs-api/src/modules/celulares/domain/entities/celular.entity.spec.ts nestjs-api/src/modules/celulares/domain/value-objects/imei.vo.spec.ts nestjs-api/src/modules/celulares/application/services/celulares.service.spec.ts nestjs-api/src/modules/users/domain/entities/user.entity.spec.ts
git add nestjs-api/test nestjs-api/vitest.config.ts nestjs-api/vitest.config.e2e.ts
git diff --cached --stat
git commit -m "test: add domain and API end-to-end coverage"

# Documentación, Docker y Postman
git add nestjs-api/README.md nestjs-api/docs nestjs-api/postman nestjs-api/Dockerfile nestjs-api/.dockerignore nestjs-api/compose.yaml
git diff --cached --stat
git commit -m "docs: document architecture API Postman and deployment"
```

**Nota:** PowerShell admite comentarios `#`. Si un comando `git add` con pathspec no coincide con tu versión de Git, agrega los archivos explícitos que muestre `git status`; no uses `git add .` a ciegas. Omite cualquier commit cuyo conjunto de archivos no coincida con el bloque que representa.

## 2. Verificación y publicación

```powershell
git status --short
git log --oneline --decorate -12
git push -u origin feature/actividad-a1-nestjs
```

No uses `git push --force`, no hagas commits en `main` y no incluyas `.env` ni credenciales. Revisa cada diff antes de hacer commit.
