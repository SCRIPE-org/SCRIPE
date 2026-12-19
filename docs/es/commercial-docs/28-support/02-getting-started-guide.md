# Guía de Despliegue Empresarial

Desde la clonación hasta la producción. La clase magistral definitiva, paso a paso, para implementar la base arquitectónica de SCRIPE.

El tiempo de valor (time to value) es la única métrica que importa. Esta guía completa acelera a su equipo de ingeniería desde la extracción (pull) del repositorio hasta la ejecución exitosa de su primera invocación de API autenticada en una base de datos completamente poblada (seeded) en menos de 15 minutos.

## Requisitos del Sistema

| Herramienta | Versión | Propósito |
| --- | --- | --- |
| SDK de .NET | 10.0+ | Desarrollo Backend |
| Node.js | 20 LTS+ | Desarrollo Frontend |
| Git | 2.40+ | Control de versiones + submódulos |
| IDE | VS Code / Rider / VS 2022 | Edición y depuración de código |
| Docker (opcional) | 24+ | Desarrollo y despliegue contenedorizado |
| Base de Datos | SQL Server / PostgreSQL / Oracle | Persistencia de datos (SQLite para dev) |

## El Inicio Rápido de 15 Minutos

### Step 1: 1. Verificación del Conjunto de Herramientas (Toolchain)

Asegúrese de que el SDK de .NET 10, Node.js 20+ y su motor de Docker preferido estén instalados y sean accesibles a nivel global en su máquina de desarrollo.

### Step 2: 2. Arranque Automatizado (Bootstrapping)

Ejecute el script de inicialización propietario de SCRIPE. Esto proporciona automáticamente certificados de desarrollo local, ejecuta las migraciones iniciales de EF Core y siembra (seeds) al inquilino raíz SuperAdmin.

### Step 3: 3. Lanzamiento de Servicios Concurrentes

Inicie la API del backend y el frontend de Vite + TanStack Router simultáneamente utilizando la topología de Docker Compose proporcionada o los perfiles de inicio de su IDE nativo.

### Step 4: 4. Autenticación Criptográfica

Autentíquese contra la interfaz Swagger UI o la colección Postman utilizando las credenciales de SuperAdmin generadas para adquirir su primer JWT.

### Step 5: 5. Generación de Módulos

Utilice la CLI de SCRIPE para generar inmediatamente su primer módulo de negocio personalizado, ampliando la arquitectura base sin problemas.

## Generación de su Primer Contexto Delimitado

<!-- Create Your First Module -->
```bash
# 1. Use SCRIPE CLI to scaffold
scripe new-module --name "MyFirstModule"

# 2. Run both backend and frontend
scripe dev

# 3. Navigate to http://localhost:3000/my-first-module
# Your new module is ready with full CRUD!
```

## Topografía de la Solución

<!-- Repository Structure -->
```text
SCRIPE/
├── SCRIPE-Backend/          # .NET 10 backend
│   ├── src/
│   │   ├── Core/            # Domain + Application layers
│   │   ├── Infrastructure/  # EF Core, external services
│   │   └── Presentation/    # Controllers, middleware
│   └── appsettings.json     # Configuration
│
├── SCRIPE-Frontend/         # Vite + TanStack Router frontend
│   ├── src/
│   │   ├── core/            # Shared UI, providers, stores
│   │   ├── modules/         # Feature modules
│   │   └── app/             # TanStack Router
│   └── package.json
│
└── tools/scripe-cli/        # CLI scaffolding tool
```

## Inicialización del Entorno

| Campo | Valor |
| --- | --- |
| Email del Administrador | admin@scripe.com |
| Contraseña | Admin@123 |
| Inquilino por Defecto | Root Tenant (Inquilino Raíz) |
| URL de API | http://localhost:5000 |
| URL de Frontend | http://localhost:3000 |
| Swagger | http://localhost:5000/swagger |

> [!WARNING]
> Importante: Nunca confirme (commit) cadenas de conexión sensibles ni secretos JWT en el control de versiones. Utilice siempre Azure Key Vault, AWS Secrets Manager o HashiCorp Vault para los despliegues de producción.

## Próximos Pasos Arquitectónicos

1. Configure su proveedor de base de datos en appsettings.json
2. Configure los ajustes de correo electrónico para la entrega de notificaciones
3. Cree su primer inquilino a través del panel de administración
4. Añada roles y permisos personalizados
5. Construya su primer módulo de negocio con la CLI
6. Explore la documentación técnica completa para profundizar

---

## See Also

- [Documentación y Capacitación Técnica](../../commercial-docs/28-support)
- [Preguntas Frecuentes (FAQ)](../../commercial-docs/28-support)

