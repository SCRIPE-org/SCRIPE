# Gestión del consentimiento

Descripción

La gestión del consentimiento proporciona un registro inmutable de los estados de consentimiento del usuario. Para admitir búsquedas de alto rendimiento junto con un registro de auditoría legalmente defendible, SCRIPE utiliza una arquitectura de doble tabla dividida entre un registro de transacciones de solo adición y una vista materializada almacenada en caché.

> [!NOTE]
> **Gobernanza del Consentimiento**
> 
> Otorgamientos y revocaciones se registran en modo append-only con huella digital del dispositivo, finalidad y versión de directiva.

## Flujo de registro y verificación del consentimiento

Coordina la autorización expresa, actualizaciones de políticas y revocación en cascada en los subsistemas integrados.

```mermaid
graph TD
    submit(["Envío de consentimiento"])
    %% submit: El usuario actualiza sus preferencias o envía un formulario de consentimiento.
    validate{{"Control FluentValidation"}}
    %% validate: Valida las restricciones regulatorias y la sintaxis de la clave del fin.
    ledger(["Agregar al registro"])
    %% ledger: Escribe una transacción ConsentRecord inmutable que contiene la dirección IP, el agente de usuario, la versión y la acción.
    upsert(["Actualizar instantánea"])
    %% upsert: Materializa el estado actual en la caché ConsentSnapshot para verificaciones de permisos de alto rendimiento.
    events["Eventos de dominio"]
    %% events: Publica ConsentGrantedEvent o ConsentWithdrawnEvent a través de MediatR.
    expiry["Tarea de expiración de consentimiento"]
    %% expiry: La tarea semanal en segundo plano analiza los desfases de versión y marca los registros obsoletos para el re-consentimiento.
    submit -->|"envía los detalles a"| validate
    validate -->|"agrega la transacción si es válida"| ledger
    ledger -->|"actualiza el estado de la caché desde"| upsert
    upsert -->|"distribuye los eventos en caso de éxito"| events
    expiry -->|"marca RequiresReConsent = true en"| upsert
```

## Fines de consentimiento y configuración

El seguimiento del consentimiento está regulado por perfiles globales y fines de consentimiento estructurales sembrados al iniciar la aplicación:

| Clave del fin | Base legal | Obligatorio | Orden de clasificación | Activo |
| --- | --- | --- | --- | --- |
| essential | Contrato | True | 1 | True |
| marketing | Consentimiento | False | 2 | True |
| analytics | Consentimiento | False | 3 | True |

<!-- AddConsentPurposeCommandValidator.cs -->
```csharp
RuleFor(x => x.RegulationProfileId).NotEmpty().WithMessage("Regulation profile ID is required.");
RuleFor(x => x.Key)
    .NotEmpty().WithMessage("Purpose key is required.")
    .MaximumLength(100).WithMessage("Purpose key must not exceed 100 characters.")
    .Matches(@"^[a-z0-9_\.\-]+$").WithMessage("Purpose key must use lowercase letters, digits, underscores, dots or hyphens.");
RuleFor(x => x.Name)
    .NotEmpty().WithMessage("Purpose name is required.")
    .MaximumLength(200).WithMessage("Purpose name must not exceed 200 characters.");
RuleFor(x => x.LegalBasis)
    .NotEmpty().WithMessage("Legal basis is required.")
    .MaximumLength(100).WithMessage("Legal basis must not exceed 100 characters.");
RuleFor(x => x.SortOrder)
    .GreaterThanOrEqualTo(0).WithMessage("Sort order cannot be negative.");
```

## Arquitectura de base de datos de doble tabla

Para garantizar tanto el rendimiento de la base de datos como la integridad de la auditoría de cumplimiento, el seguimiento del consentimiento separa las transacciones de escritura intensa de las verificaciones de permisos de lectura intensa:

<!-- ConsentSnapshotRepository.cs -->
```csharp
public async Task UpsertAsync(ConsentSnapshot snapshot, CancellationToken ct = default)
{
    var existing = await context.Set<ConsentSnapshot>()
        .FirstOrDefaultAsync(s => s.SubjectId == snapshot.SubjectId
                               && s.PurposeId == snapshot.PurposeId
                               && s.TenantId == snapshot.TenantId, ct);
    if (existing is null)
        await context.Set<ConsentSnapshot>().AddAsync(snapshot, ct);
    else
    {
        existing.CurrentAction = snapshot.CurrentAction;
        existing.ConsentVersion = snapshot.ConsentVersion;
        existing.RequiresReConsent = snapshot.RequiresReConsent;
        existing.LastUpdatedAt = snapshot.LastUpdatedAt;
    }
}
```

## Referencia de entidades

Las siguientes tablas definen las propiedades del esquema tanto para el registro de solo adición como para las instantáneas de caché de estado actuales:

### ConsentRecord (Registro de solo adición)

| Campo | Type | Descripción |
| --- | --- | --- |
| Id | Guid | Identificador único del registro. |
| TenantId | Guid | Clave externa que hace referencia al contexto del inquilino. |
| SubjectId | Guid | Clave externa que hace referencia al interesado (usuario). |
| PurposeId | Guid | Clave externa que hace referencia a la configuración de ConsentPurpose. |
| Action | Enum (Granted/Withdrawn) | Acción de consentimiento registrada (Concedido o Retirado). |
| RecordedAt | DateTime | Marca de tiempo que representa cuándo ocurrió la transacción del registro. |
| ConsentVersion | String | Versión del documento de política de consentimiento activa durante el envío. |
| IpAddress | String | Dirección IP del cliente capturada en el momento del registro. |
| UserAgent | String | Agente de usuario del navegador capturado en el momento del registro. |
| RegulationBasis | String | Contexto regulatorio (GDPR, CCPA) activo durante el envío. |
| CollectionMethod | String | Método utilizado para recopilar el consentimiento (Formulario web, App móvil, API). |

### ConsentSnapshot (Instantánea de caché materializada)

| Campo | Type | Descripción |
| --- | --- | --- |
| Id | Guid | Identificador único del registro. |
| TenantId | Guid | Clave externa que hace referencia al contexto del inquilino. |
| SubjectId | Guid | Clave externa que hace referencia al interesado (usuario). |
| PurposeId | Guid | Clave externa que hace referencia a la configuración de ConsentPurpose. |
| CurrentAction | Enum (Granted/Withdrawn) | Último estado de consentimiento almacenado en caché para el sujeto y el fin. |
| LastUpdatedAt | DateTime | Marca de tiempo que representa la última modificación de la instantánea. |
| RequiresReConsent | Boolean | Bandera que indica que el usuario debe volver a consentir debido a una actualización de versión de la política. |
| ConsentVersion | String | Versión del documento de política de consentimiento activa durante el envío. |

## Mejores prácticas

| Prácticas recomendadas | Prácticas a evitar |
| --- | --- |
| ✅ Verificar que la clave del fin coincida con la restricción regex alfanumérica en minúsculas. | ❌ No modificar directamente las filas de ConsentRecord para evitar romper el historial inmutable. |
| ✅ Ejecutar siempre la tarea semanal ConsentExpiryJob para imponer el re-consentimiento en las actualizaciones de versión. | ❌ No ejecutar consultas SQL directas en ConsentRecord para verificaciones de permisos del frontend; leer siempre ConsentSnapshot. |
| ✅ Consumir los eventos MediatR ConsentWithdrawnEvents para restringir el procesamiento de datos posterior. | ❌ No exponer puntos de acceso de registro de consentimiento brutos y no autenticados. |

## Puntos de acceso API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/consent` | Registrar evento explícito de consentimiento o rechazo con marca temporal e IP. | AdminOrUser | `compliance_consent.manage` |
| `POST` | `/api/v1/compliance/consent/withdraw` | Retirar un consentimiento previamente concedido | AdminOrUser | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/me` | Obtener las elecciones de consentimiento activas del usuario autenticado. | UserOnly | `compliance_consent.view_self` |
| `GET` | `/api/v1/compliance/consent` | Listar transacciones de consentimiento del arrendatario con filtros de finalidad. | AdminOnly | `compliance_consent.view` |
| `GET` | `/api/v1/compliance/consent/analytics` | Consultar métricas agregadas de adopción de consentimiento y distribución de fines. | AdminOnly | `compliance_consent.view_analytics` |

---

## See Also

- [Módulo de Cumplimiento](../../technical-docs/18-module-compliance)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/23-infrastructure)

