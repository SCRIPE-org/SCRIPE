# Módulo de Cumplimiento

Automatización del cumplimiento de RGPD, CCPA y PDPA: regulaciones, procesamiento de DSR, gestión de consentimiento, retención de datos, inventario y generación de informes.

El módulo de Cumplimiento es el motor integrado de cumplimiento normativo de SCRIPE. Ayuda a los operadores de la plataforma y a sus inquilinos a cumplir con las principales leyes de protección de datos (RGPD, CCPA, PDPA) mediante herramientas automatizadas para gestionar las solicitudes de los interesados, los registros de consentimiento, las políticas de retención y la generación de informes listos para auditorías.

> [!NOTE]
> **Aviso de Cumplimiento**
> 
> El módulo de Cumplimiento es fundamental para mantener el cumplimiento normativo y evitar multas. Asegúrese de que todas las funciones estén mapeadas correctamente a las políticas de procesamiento de datos.

## ¿Qué es el Módulo de Cumplimiento?

El módulo de Cumplimiento proporciona seis sub-sistemas interconectados que cubren el ciclo de vida completo de cumplimiento. En lugar de crear herramientas de cumplimiento desde cero, los inquilinos de SCRIPE obtienen un sistema listo para producción que rastrea, automatiza e informa sobre sus obligaciones de protección de datos.

### FileText Solicitudes de Derechos de los Interesados (DSR)

Gestiona las solicitudes de los interesados, incluyendo Exportación, Eliminación, Rectificación y Restricción con seguimiento de ciclo de vida completo y monitoreo de SLA.

### Shield Gestión de Consentimiento

Seguimiento inmutable de los estados de consentimiento, capturas y pistas de auditoría para el cumplimiento del Artículo 6 del RGPD y CCPA.

### Clock Políticas de Retención

Aplica políticas de destrucción de datos basadas en períodos de retención configurables con acciones automatizadas de Eliminación o Anonimización.

### Database Inventario de Datos

Mapea ubicaciones sensibles de PII en todos los módulos, necesario para el Registro de Actividades de Tratamiento (RoPA) del Artículo 30 del RGPD.

### BarChart Informes de Cumplimiento

Genera informes asincrónicos listos para auditorías (Resumen RGPD, Resumen DSR, Auditoría de Consentimiento, Análisis de Retención, Exportación de Inventario).

### Bell Eventos de Webhook

11 eventos de webhook en tiempo real que cubren el ciclo de vida de DSR, cambios de consentimiento, aplicación de retención y generación de informes.

## Seis Sub-Sistemas

Cada sub-sistema maneja un dominio de cumplimiento específico:

```mermaid
graph TD
    dsr["Solicitudes de Derechos de los Interesados (DSR): Gestiona las solicitudes de derechos de los interesados (exportación, eliminación, rectificación, restricción)."]
    %% dsr: Gestiona las solicitudes de los interesados (Exportación, Eliminación, Rectificación)
    consent["Gestión de Consentimiento: Registra, rastrea y audita las concesiones y retiros de consentimiento de los usuarios."]
    %% consent: Seguimiento inmutable de estados de consentimiento y capturas
    retention["Políticas de Retención de Datos: Define cuánto tiempo se conservan los datos y qué sucede cuando expiran (eliminar o anonimizar)."]
    %% retention: Aplica políticas de destrucción de datos según la antigüedad
    inventory["Inventario de Datos: Un registro de todas las categorías de datos personales que procesa la plataforma."]
    %% inventory: Mapea ubicaciones sensibles de PII en todos los módulos
    reports["Informes de Cumplimiento: Genera informes asincrónicos listos para auditorías (Resumen RGPD, Resumen DSR, Auditoría de Consentimiento, etc.)."]
    %% reports: Genera informes de cumplimiento RoPA y DPIA
    identity["Módulo de Identidad"]
    %% identity: Proporciona contexto de Usuario/Administrador y Autenticación
    entitlements["Módulo de Autorizaciones"]
    %% entitlements: Controla las capacidades de cumplimiento a través de puertas de funciones
    identity -->|"inicia solicitudes"| dsr
    identity -->|"otorga/revoca"| consent
    entitlements -->|"controla políticas"| retention
    inventory -->|"guía la eliminación"| dsr
    inventory -->|"apunta a los datos"| retention
    dsr -->|"pistas de auditoría"| reports
    consent -->|"pistas de auditoría"| reports
```

## Regulaciones Soportadas

El módulo de Cumplimiento de SCRIPE soporta la aplicación de estas principales regulaciones de protección de datos. Cada regulación viene preconfigurada con sus plazos de SLA y estructuras de sanciones.

| Regulación | Región / Jurisdicción | SLA de Respuesta | Sanción Máxima |
| --- | --- | --- | --- |
| GDPR | Unión Europea (UE/EEE) | 30 days | €20M / 4% revenue |
| CCPA / CPRA | California, EE. UU. | 45 days | $7,500 / violation |
| LGPD | Brasil | 15 days | 2% revenue (R$50M cap) |
| POPIA | Sudáfrica | 30 days | R10M / imprisonment |
| PDPA | Singapur | 30 days | SGD 1M |

## Arquitectura del Backend

El backend de cumplimiento sigue el diseño estándar de módulo de 3 proyectos de SCRIPE (Domain / Application / Infrastructure) con un ComplianceDbContext y ComplianceController dedicados.

<!-- ComplianceDbContext.cs -->
<!-- highlight lines: 3, 6, 9, 11 -->
```csharp
public class ComplianceDbContext : DbContext
{
    public DbSet<DataSubjectRequest> DsrRequests { get; set; }
    public DbSet<DsrModuleExecution> DsrModuleExecutions { get; set; }
    public DbSet<DsrStatusHistory> DsrStatusHistories { get; set; }
    public DbSet<ConsentRecord> ConsentRecords { get; set; }
    public DbSet<ConsentPurpose> ConsentPurposes { get; set; }
    public DbSet<ConsentSnapshot> ConsentSnapshots { get; set; }
    public DbSet<RetentionPolicy> RetentionPolicies { get; set; }
    public DbSet<RetentionExecution> RetentionExecutions { get; set; }
    public DbSet<DataInventoryItem> DataInventoryItems { get; set; }
    public DbSet<ComplianceReport> ComplianceReports { get; set; }
    public DbSet<RegulationProfile> RegulationProfiles { get; set; }
}
```

### Comandos y Consultas CQRS

El módulo de Cumplimiento utiliza el patrón mediador CQRS estándar de SCRIPE. Los comandos manejan operaciones de escritura y las consultas manejan operaciones de lectura, cada uno con validadores dedicados de FluentValidation.

| Tipo | Controlador | Descripción |
| --- | --- | --- |
| Command | SubmitDsrCommand | Envía una nueva solicitud de derechos del interesado con validación y cálculo de SLA |
| Command | ReviewDsrCommand | Revisa y actualiza el estado de una DSR (aprobar, rechazar, completar) |
| Command | RecordConsentCommand | Registra una concesión de consentimiento con metadatos completos de auditoría (IP, agente de usuario, versión) |
| Command | UpdateRetentionPolicyCommand | Actualiza la configuración de la política de retención (días, acción, estado activo) |
| Query | GetDsrListQuery | Lista todas las DSR con paginación, filtrado por estado/tipo/regulación |
| Query | GetConsentAnalyticsQuery | Agrega estadísticas de consentimiento por propósito, estado y período de tiempo |
| Query | GetComplianceDashboardQuery | Devuelve un panel de resumen con recuentos de todos los sub-sistemas de cumplimiento |

## Arquitectura del Frontend

El frontend está organizado como seis sub-módulos independientes bajo src/modules/compliance/, cada uno con sus propias capas de dominio, datos y presentación siguiendo el patrón View/ViewModel.

| Componente | Responsabilidad |
| --- | --- |
| modules.compliance.overview.tr1_1 | modules.compliance.overview.tr1_2 |
| modules.compliance.overview.tr2_1 | modules.compliance.overview.tr2_2 |

<!-- Module Structure -->
```text
src/modules/compliance/
├── di.ts                       # Dependency Injection container
├── index.ts                    # Public exports
├── dashboard/                  # Dashboard sub-module
│   └── src/presentation/views/
├── dsr/                        # Data Subject Requests
│   └── src/{domain,data,presentation}/
├── consent/                    # Consent Management
│   └── src/{domain,data,presentation}/
├── retention/                  # Retention Policies
│   └── src/{domain,data,presentation}/
├── inventory/                  # Data Inventory
│   └── src/{domain,data,presentation}/
└── reports/                    # Compliance Reports
    └── src/{domain,data,presentation}/
```

## Resumen de Endpoints de API

Todos los endpoints están bajo /api/v1/compliances/ y requieren autenticación con el permiso compliance.view.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/regulations` | Lista todos los perfiles regulatorios configurados para la plataforma | AdminOnly | `compliance_regulations.view` |
| `POST` | `/api/v1/compliance/dsr` | Envía una nueva solicitud de derechos del interesado (Exportación, Eliminación, Rectificación, Restricción) | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` | Lista todas las DSR con paginación, filtrado por estado/tipo/regulación | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` | Revisa una DSR: aprueba, rechaza o marca como completada con notas de resolución | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/consent` | Registra una nueva concesión de consentimiento con metadatos completos de auditoría | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/analytics` | Recupera análisis de consentimiento (tasas de otorgamiento/retiro por propósito) | AdminOnly | `compliance_consent.view_analytics` |
| `GET` | `/api/v1/compliance/retention` | Lista todas las políticas de retención con el estado de cumplimiento | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention` | Actualiza una política de retención (días, acción, estado activo) | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/data-inventory` | Lista todos los elementos del inventario de datos (RGPD Artículo 30 RoPA) | AdminOnly | `compliance_data_inventory.view` |
| `GET` | `/api/v1/compliance/reports` | Lista todos los informes de cumplimiento con filtros de estado y tipo | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` | Descarga un informe generado en formato CSV, JSON, XLSX o PDF | AdminOnly | `compliance_reports.view` |
| `POST` | `/api/v1/compliance/reports/generate` | Encola un nuevo trabajo de generación de informes de cumplimiento asincrónicos | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/dashboard` | Recupera el resumen del panel de cumplimiento (recuentos, estado de SLA, alertas) | AdminOnly | `compliance_dashboard.view` |

## Eventos de Webhook

El módulo de Cumplimiento activa 11 eventos de webhook en tiempo real a los que se pueden suscribir sistemas externos. Los eventos se registran automáticamente a través de ComplianceWebhookEventCatalog y se distribuyen a través de la tubería IWebhookDispatcher.

| Clave de Evento | Categoría | Descripción |
| --- | --- | --- |
| compliance.dsr_submitted | Compliance DSR | Se activa cuando se envía una nueva solicitud de derechos del interesado |
| compliance.dsr_status_changed | Compliance DSR | Se activa cuando cambia el estado de una DSR (Pendiente → En progreso → Completado/Rechazado) |
| compliance.dsr_completed | Compliance DSR | Se activa cuando una DSR se completa por completo (datos exportados, eliminados o rectificados) |
| compliance.dsr_erasure_confirmed | Compliance DSR | Se activa cuando un administrador confirma una solicitud de eliminación DSR (acción nuclear) |
| compliance.dsr_cancelled | Compliance DSR | Se activa cuando se cancela una DSR antes de completarse |
| compliance.consent_granted | Compliance Consent | Se activa cuando un usuario otorga el consentimiento para un propósito específico |
| compliance.consent_withdrawn | Compliance Consent | Se activa cuando un usuario retira el consentimiento previamente otorgado |
| compliance.retention_policy_updated | Compliance Retention | Se activa cuando se actualiza la configuración de una política de retención |
| compliance.retention_execution_completed | Compliance Retention | Se activa cuando se completa la ejecución de un trabajo de aplicación de retención |
| compliance.report_generated | Compliance Reports | Se activa cuando la generación de un informe de cumplimiento se completa con éxito |
| compliance.report_failed | Compliance Reports | Se activa cuando falla la generación de un informe de cumplimiento |

## Guía de Inicio Rápido

### Step 1: Sembrar Datos de Cumplimiento

Ejecute el sembrador de desarrollo para rellenar perfiles regulatorios, propósitos de consentimiento de muestra y políticas de retención para su entorno de prueba.

```bash
scripe db seed --dev -m Compliance
```

### Step 2: Configurar Perfiles Regulatorios

Vaya a Cumplimiento → Regulaciones en el panel de administración. Habilite las regulaciones bajo las cuales opera su plataforma (RGPD, CCPA, PDPA). Cada regulación define los plazos de SLA y las estructuras de sanciones que se aplicarán.

### Step 3: Enviar un DSR de Prueba

Cree una solicitud de derechos del interesado para probar el ciclo de vida completo. El sistema validará la solicitud, calculará el plazo de SLA y la pondrá a disposición para su asignación a un oficial de cumplimiento.

```json
POST /api/v1/compliance/dsr
{
  "requestType": "Access",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 4: Registrar Consentimiento y Configurar Retención

Configure los propósitos del consentimiento (Marketing, Análisis, Terceros) y configure las políticas de retención para cada categoría de datos. El trabajo de aplicación de retención aplicará automáticamente las acciones configuradas cuando los datos superen el período de retención.

### Step 5: Generar un Informe de Cumplimiento

Encole un informe de cumplimiento asincrónico. El informe se generará en segundo paso y aparecerá en la lista de informes una vez que esté listo. Descárguelo en formato CSV, JSON, XLSX o PDF.

```json
POST /api/v1/compliance/reports/generate
{
  "reportType": "DSR_Summary",
  "periodStart": "2026-01-01",
  "periodEnd": "2026-05-01"
}
```

## Consideraciones de Seguridad

Los datos de cumplimiento se encuentran entre los más sensibles de la plataforma. Todos los endpoints están protegidos por autenticación JWT, autorización basada en roles y tránsito cifrado de ID. Los datos personales en DSR y registros de consentimiento están sujetos a restricciones de seguridad a nivel de campo.

> [!WARNING]
> **Advertencia de Protección de Datos**
> 
> Los datos de cumplimiento contienen información de identificación personal (PII). Asegúrese de configurar los controles de acceso adecuados, el registro de auditoría y el cifrado de datos. Nunca exponga endpoints de cumplimiento sin procesar sin autenticación.

| Prácticas Recomendadas | Antipatrones a Evitar |
| --- | --- |
| ✅ Habilite la seguridad a nivel de campo para los campos PII en las respuestas DSR | ❌ Nunca exponga los endpoints de DSR sin autenticación de solo administrador (AdminOnly) |
| ✅ Configure secretos de webhook para todas las suscripciones a eventos de cumplimiento | ❌ Nunca omita el seguimiento de la versión del consentimiento: invalida la pista de auditoría |
| ✅ Establezca políticas de retención para los mismos datos de cumplimiento (meta-cumplimiento) | ❌ Nunca elimine permanentemente los registros de cumplimiento; use siempre la eliminación lógica (soft-delete) |
| ✅ Revise los registros de auditoría regularmente para detectar intentos de acceso no autorizados | ❌ Nunca omita el despachador de webhooks para los eventos de cumplimiento |

---

## See Also

- [Derechos de los interesados (DSR)](../../technical-docs/18-module-compliance)
- [Gestión del consentimiento](../../technical-docs/18-module-compliance)
- [Políticas de Retención de Datos](../../technical-docs/18-module-compliance)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/23-infrastructure)

