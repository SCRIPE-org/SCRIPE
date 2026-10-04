# Inventario de Datos

Un registro de todas las categorías de datos personales procesadas — requerido por el Artículo 30 del GDPR (RoPA).

El Inventario de Datos es un registro estructurado. Según el Artículo 30 del GDPR, los controladores deben mantener un Registro de Actividades de Procesamiento (RoPA).

> [!NOTE]
> **Registro de Actividades de Tratamiento (RAT)**
> 
> Inventario centralizado de categorías de datos personales conforme al artículo 30 del RGPD.

## Flujo de Identificación y Mapeo

Workflows automáticos y manuales para catalogar campos confidenciales, niveles de sensibilidad y transferencias internacionales.

```mermaid
graph TD
    module_seed(["Semilla del Módulo"])
    %% module_seed: Esquemas de inventario base preconfigurados cargados en la instalación del módulo.
    discover(["Descubrimiento Automático"])
    %% discover: Escanea catálogos y metadatos de bases de datos para detectar campos de datos personales.
    matching{{"Coincidencia de Patrones"}}
    %% matching: Aplica clasificadores heurísticos y de expresiones regulares sobre patrones PII conocidos.
    classify(["Clasificación"])
    %% classify: Etiqueta los campos identificados con niveles de sensibilidad y categorías.
    legal_basis(["Base Jurídica"])
    %% legal_basis: Asigna fundamentos legales de tratamiento (Art. 6 RGPD: Consentimiento, Contrato, Obligación).
    policy_link{{"Vinculación de Políticas"}}
    %% policy_link: Asocia los campos del inventario con calendarios de retención y destrucción aplicables.
    ropa(["Generación del RAT"])
    %% ropa: Compila la documentación del Registro de Actividades de Tratamiento según el Artículo 30.
    export(["Exportación y Auditoría"])
    %% export: Genera paquetes de auditoría inmutables e informes de cumplimiento.
    module_seed -->|"Semilla a Descubrimiento"| discover
    discover -->|"Descubrimiento a Coincidencia"| matching
    matching -->|"Coincidencia a Clasificación"| classify
    classify -->|"Clasificación a Base Jurídica"| legal_basis
    legal_basis -->|"Base a Vinculación de Retención"| policy_link
    policy_link -->|"Vinculación a Compilación RAT"| ropa
    ropa -->|"RAT a Exportación de Auditoría"| export
```

## Clasificación de Sensibilidad

Categorización en Público, Interno, Confidencial y Restringido para aplicar controles de cifrado proporcionales.

| Nivel de Sensibilidad | Descripción | Campos de Datos Típicos |
| --- | --- | --- |
| Public | Información empresarial accesible al público sin riesgos de privacidad. | Nombre de la empresa, correo público, teléfono corporativo, dirección publicada. |
| Internal | Datos operativos accesibles a empleados autorizados sin riesgos elevados. | ID de usuario interno, credencial de empleado, código de equipo, metadatos del sistema. |
| Confidential | Datos de carácter personal (PII) que requieren estrictos controles de acceso y base legal. | Correo electrónico personal, móvil, domicilio, identificadores de dispositivo, IP. |
| Restricted | Categorías especiales de datos sujetas a estrictas salvaguardas normativas. | Documentos de identidad nacional, contraseñas, datos financieros, firmas biométricas. |

## Esquema del Diccionario de Datos

Detalle técnico de campos, almacenes de destino, bases jurídicas de tratamiento y plazos de conservación.

<!-- DataInventoryItem.cs -->
```csharp
public class DataInventoryItem : AuditableEntity<Guid>
{
    public Guid? TenantId { get; set; }

    [Required, MaxLength(100)]
    public string ModuleName { get; set; } = null!;

    [Required, MaxLength(200)]
    public string EntityName { get; set; } = null!;

    [Required, MaxLength(200)]
    public string FieldName { get; set; } = null!;

    [MaxLength(1000)]
    public string? Description { get; set; }

    [MaxLength(2000)]
    public string? Note { get; set; }

    [MaxLength(100)]
    public string DataCategory { get; set; } = "Identity";

    public bool IsAnonymizedOnErasure { get; set; } = true;

    public bool IsIncludedInExport { get; set; } = true;

    [MaxLength(100)]
    public string LegalBasis { get; set; } = "contract";

    public new bool IsActive { get; set; } = true;
}
```

## Entidades del Inventario

| Nombre del Campo | Tipo de Datos | Un registro de todas las categorías de datos personales procesadas — requerido por el Artículo 30 del GDPR (RoPA). |
| --- | --- | --- |
| TenantId | Guid? | Identificador único del arrendatario propietario del registro del inventario. |
| ModuleName | String | Módulo o contexto delimitado de origen donde reside el campo. |
| EntityName | String | Entidad de dominio o tabla relacional que contiene los datos personales. |
| FieldName | String | Columna de base de datos o propiedad que almacena los datos. |
| Description | String? | Descripción funcional del propósito del campo y su necesidad operativa. |
| Note | String? | Citas normativas, referencias legales o anotaciones del equipo de cumplimiento. |
| DataCategory | String | Clasificación principal (ej. Identidad, Financiera, Contacto, Telemetría). |
| IsAnonymizedOnErasure | Boolean | Indica si el campo se anonimiza o sobrescribe al ejecutar una supresión DSR. |
| IsIncludedInExport | Boolean | Indica si el campo se incluye en paquetes de portabilidad de datos del Artículo 15. |
| LegalBasis | String | Fundamento legal de tratamiento conforme al Artículo 6 del RGPD. |
| IsActive | Boolean | Indica si la definición del inventario se audita y aplica activamente. |

## Endpoints API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/data-inventory` | Obtener lista paginada de registros del inventario de datos personales con filtros. | AdminOnly | `compliance_data_inventory.view` |
| `POST` | `/api/v1/compliance/data-inventory` | Registrar una nueva definición de campo de datos personales en el inventario. | AdminOnly | `compliance_data_inventory.manage` |
| `PUT` | `/api/v1/compliance/data-inventory/{id}` | Actualizar metadatos, sensibilidad o base legal de un elemento del inventario. | AdminOnly | `compliance_data_inventory.manage` |

---

## See Also

- [Módulo de Cumplimiento](../../technical-docs/18-module-compliance)

