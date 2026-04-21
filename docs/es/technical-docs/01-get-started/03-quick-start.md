# Inicio Rápido

Pon a funcionar NEXORA localmente en menos de 5 minutos con backend, frontend y validaciones.

Esta guía te llevará a través del inicio del servidor API del backend y del servidor de desarrollo del frontend, para luego verificar que todo funcione con pruebas de API.

## Iniciar el Backend

### Step 1: Restaurar Dependencias

Restaura todos los paquetes NuGet de la solución.

```bash
cd NEXORA-Backend
dotnet restore
```

### Step 2: Aplicar Migraciones

Ejecuta las migraciones de Entity Framework para actualizar el esquema de la base de datos.

<!-- Apply migrations -->
```bash
dotnet ef database update \
  -p src/Modules/Identity/Identity.Infrastructure \
  -s src/Host/API
```

### Step 3: Ejecutar el Servidor API

Inicia el servidor API backend en https://localhost:5001.

```bash
dotnet run --project src/Host/API
```

> [!TIP]
> El servidor API iniciará en https://localhost:5001 por defecto. La interfaz de Swagger está disponible en /swagger en modo de desarrollo.

## Iniciar el Frontend

### Step 1: Instalar Dependencias

Instala todas las dependencias de npm usando pnpm para una instalación más rápida y eficiente.

```bash
cd NEXORA-Frontend
pnpm install
```

### Step 2: Configurar Entorno

Crea un archivo .env.local con la URL de la API y el nombre de la app.

<!-- .env.local -->
```bash
# .env.local
NEXT_PUBLIC_API_URL=https://localhost:5001
NEXT_PUBLIC_APP_NAME=NEXORA
```

### Step 3: Iniciar Servidor de Desarrollo

Inicia el servidor de desarrollo de Next.js en http://localhost:3000.

```bash
pnpm dev
```

## Credenciales por Defecto

| Role | Email | Password | Permissions |
| --- | --- | --- | --- |
| Super Admin | admin@nexora.com | Admin@123 | Full system access, all modules |
| Tenant Admin | tenant@nexora.com | Tenant@123 | Scoped to tenant, manage users |
| Regular User | user@nexora.com | User@123 | Read-only, limited actions |

> [!CAUTION]
> ¡Cambia estas contraseñas inmediatamente en producción! Las credenciales predeterminadas se generan mediante la migración de la base de datos y solo deben usarse para desarrollo local.

## Verificar Instalación

Una vez que ambos servidores estén funcionando, verifica la instalación mediante estas comprobaciones.

#### Health Check

```bash
curl https://localhost:5001/health
# Expected: {"status":"Healthy","results":{...}}
```

#### Swagger

```bash
# Open in browser:
# https://localhost:5001/swagger

# All 18 controllers should appear with documented endpoints
```

#### Login Test

```bash
curl -X POST https://localhost:5001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@nexora.com","password":"Admin@123"}'

# Expected: { "accessToken": "...", "refreshToken": "..." }
```

## CLI de NEXORA

La herramienta CLI de NEXORA (nexora-cli) proporciona comandos de andamiaje (scaffolding) para generar módulos, entidades, comandos y consultas, siguiendo automáticamente las convenciones de la arquitectura.

<!-- NEXORA CLI Commands -->
```bash
# Automatically create a 3-project backend module and frontend route
nexora new-module Inventory

# Scaffold 26 full-stack files (Controllers, Handlers, ViewModels, Zod schemas, Views)
nexora new-feature Inventory Product -p "Name:string:required:max(100),Price:decimal:required,CategoryId:FK:Category:required"

# Generate EF migrations across 3 Databases (SqlServer, Oracle, PostgreSql) simultaneously
nexora db add-migration Initial -m Inventory

# Auto-detect your configured Database provider and update it
nexora db update -m Inventory

# Auto-generate TypeScript models and API clients from Swagger
nexora sync-api https://localhost:5001/swagger/v1/swagger.json -m inventory

# Build the entire platform
nexora build all
```

---

## See Also

- [Requisitos Previos](../../technical-docs/01-get-started)
- [Estructura del Proyecto](../../technical-docs/01-get-started)

