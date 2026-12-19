# Herramientas Deterministas Supercargadas

Aumente el rendimiento de ingeniería en un orden de magnitud. La CLI propietaria de SCRIPE erradica la fricción arquitectónica al generar de forma determinista topologías impecables de Arquitectura Limpia a pedido.

SCRIPE no es simplemente un framework de aplicaciones; es un multiplicador de desarrolladores a escala industrial. Nuestra CLI multiplataforma personalizada elimina el código repetitivo (boilerplate) de forma permanente. Al conectar instantáneamente dependencias complejas de múltiples capas, sus ingenieros pasan inmediatamente de la tediosa configuración inicial a la entrega agresiva de características del dominio.

## Léxico Generativo

| Sintaxis de Ejecución | Concepto Empresarial | Ejemplo de Comando |
| --- | --- | --- |
| Module | Genere un Contexto Delimitado (Bounded Context) completo de extremo a extremo instantáneamente. | pnpm run cli module new HR |
| Entity | Genere entidades DDD y configuraciones matemáticamente sólidas. | pnpm run cli entity new HR Employee |
| Command | Cree manejadores de mutación (Crear/Actualizar/Eliminar) de CQRS aislados. | pnpm run cli command new HR CreateEmployee |
| Query | Construya manejadores de búsqueda de CQRS optimizados para lectura de forma transparente. | pnpm run cli query new HR GetEmployees |
| Migration | Compile de forma autónoma migraciones de bases de datos abstractas entre proveedores. | pnpm run cli db migrations add HR Initial |
| Dev | Ejecute toda la microinfraestructura local contenedorizada. | pnpm run dev |

## El Motor de Scaffolding Determinista

Elimine la degradación arquitectónica desde su origen. La CLI de SCRIPE ejecuta de forma determinista operaciones complejas de generación de estructura (scaffolding) full-stack, compilando todo, desde agregados aislados de Entity Framework hasta tiendas Zustand de Vite + TanStack Router meticulosamente tipadas, en absoluta conformidad física con las primitivas de diseño de la Arquitectura Limpia.

### Step 1: 1. Definir el Objetivo del Dominio

Proporcione a la CLI estrictamente el nombre del Contexto Delimitado (Bounded Context). Calculará inmediatamente la topología estructural de múltiples capas necesaria para albergar la nueva característica.

### Step 2: 2. Fase de Ejecución de Handlebars

El motor evalúa secuencialmente 66 diseños de Handlebars integrados. Analiza dinámicamente espacios de nombres, asociaciones de entidades y estructuras de árboles de componentes de React sin intervención humana.

### Step 3: 3. Conexión Absoluta de Dependencias

Cada repositorio de C# y esquema de Zod en TypeScript generado se registra de forma autónoma dentro de los contenedores globales de Inyección de Dependencias, eliminando por completo la desviación de la configuración y las excepciones de tipo `NullReference` en tiempo de ejecución.

### Step 4: 4. Preparación Inmediata para el Despliegue

En 0.8 segundos, la CLI termina. Todo el Contexto Delimitado de extremo a extremo está completo, compilado y activamente asegurado. Sus ingenieros pueden comenzar inmediatamente a escribir la lógica de negocio pura.

<!-- Continuous Deterministic Delivery (CDD) -->
```bash
$ pnpm run cli module new EnterpriseBilling

[SYS] Booting Deterministic Scaffolding Engine...
[SYS] Compiling 111 Handlebars Execution Matrices (@scripe/codegen)...

✓ Created Domain Layer [EnterpriseBilling.Domain]
  → Aggregates/BillingAccount.cs
  → ValueObjects/Currency.cs
  → Events/InvoiceGeneratedDomainEvent.cs
  
✓ Created Application Layer [EnterpriseBilling.Application]
  → Commands/GenerateInvoice/GenerateInvoiceCommand.cs
  → Commands/GenerateInvoice/GenerateInvoiceValidator.cs (FluentValidation)
  → Queries/GetAccountLedger/GetAccountLedgerQuery.cs
  
✓ Created Infrastructure Layer [EnterpriseBilling.Infrastructure]
  → Persistence/BillingAccountConfiguration.cs (EF Core)
  → Persistence/BillingAccountRepository.cs
  → Security/BillingPermissionSeeder.cs (RBAC Injection)

✓ Created Presentation Layer [EnterpriseBilling.Presentation]
  → Controllers/BillingController.cs (JWT Secured)
  
✓ Created Vite + TanStack Router Frontend [EnterpriseBilling.UI]
  → domain/entities/BillingAccount.ts (Zod Schema)
  → presentation/viewmodels/useBillingViewModel.ts (TanStack Query)
  → presentation/views/BillingDashboardView.tsx (Tailwind UI)
  
[VERIFY] Mathematical Clean Architecture Conformance: PASSED
[READY] Successfully generated 18 immutable artifacts in 0.8s.
```

## Perfección Arquitectónica Demostrable

| Frontera Arquitectónica | Topología Generada | Artefactos Funcionales Incluidos |
| --- | --- | --- |
| Motor de Dominio | 2 Archivos Centrales | Clase de Entidad enriquecida, interfaz de especificación de Repositorio agnóstica. |
| Canalización de Aplicación | 4 Archivos de Canalización | Comando Crear + manejador, consulta de lista + manejador, Fluent Validation rigurosa. |
| Capa de Infraestructura | 4 Archivos Concretos | Implementación del repositorio, mapeo de EF Core, resolución DI, siembra de permisos. |
| Superficie de Presentación | 5 Archivos Modulares | Esquema Zod, integración con TanStack Query, Vista, orquestador ViewModel, registro DI. |
| Enrutamiento Conectivo | 1 Punto de Entrada | Diseño (Layout) del TanStack Router y conector dinámico de datos. |

## Extensibilidad de Plantillas Sin Restricciones

SCRIPE rechaza categóricamente las restricciones de generación rígidas. Todo el esquema interno está impulsado por 66 plantillas Handlebars profundamente configurables, lo que permite a sus arquitectos principales anular el comportamiento de renderizado a un nivel granular. Cada byte generado está completamente bajo su dominio.

- 66 archivos independientes de Handlebars dictan los diseños sintácticos exactos.
- Fuerza matemáticamente la Arquitectura Limpia, eliminando físicamente la desviación del desarrollador.
- Abole por completo la carga cognitiva de escribir código repetitivo (boilerplate).
- Los endpoints REST se inyectan inmediatamente con criptografía estricta enfocada en el inquilino.
- Control granular mediante esquemas rigurosos de scripe.config.json.

---

## See Also

- [Arquitectura Limpia](../../commercial-docs/25-developer)
- [Diseño y Arquitectura de la API](../../commercial-docs/25-developer)

