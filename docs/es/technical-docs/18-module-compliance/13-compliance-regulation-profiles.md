# Perfiles de Regulación

Configure las regulaciones de protección de datos (RGPD, CCPA, LGPD, PDPA) de su plataforma: plazos DSR, retención predeterminada y versiones de consentimiento.

Los perfiles de regulación constituyen la base del módulo de cumplimiento de SCRIPE, gestionando plazos legales de respuesta DSR y políticas de retención.

## ¿Qué son los Perfiles de Regulación?

Cada perfil define los plazos legales, la vigencia de los consentimientos y las reglas de conservación documental aplicables.

## Entidad RegulationProfile

Cada perfil almacena las directrices requeridas para el cumplimiento de una normativa en DSR, consentimiento y retención.

| Field | Type | Description |
| --- | --- | --- |
| Code | string (max 20) | Short code identifier, e.g. "GDPR", "CCPA", "LGPD", "PDPA". |
| Name | string (max 200) | Full regulation name, e.g. "General Data Protection Regulation". |
| Jurisdiction | string? (max 50) | Region/country code, e.g. "EU", "US-CA", "BR", "TH". Null if global. |
| DsrDeadlineDays | int | Legal deadline for DSR response in days. Default 30 (GDPR). CCPA = 45. |
| DefaultRetentionJson | string? | JSON map of default retention periods per category (days). -1 = indefinite. e.g. {"UserProfile": 1095}. |
| ReferenceUrl | string? (max 500) | URL to the official regulation text or summary page shown in the compliance dashboard. |
| CurrentConsentVersion | string? (max 50) | Semantic version of the active consent text (e.g. "1.0", "2.1"). Changing this triggers re-consent for all active consents (GDPR Art. 7). |
| IsActive | bool | Whether this profile is available for tenants to select. Inactive profiles are hidden from the compliance UI. |

## Perfiles Preconfigurados

SCRIPE inicializa normativas internacionales al arrancar, ampliables desde la consola de cumplimiento.

| Code | Name | Jurisdiction | DSR SLA |
| --- | --- | --- | --- |
| GDPR | General Data Protection Regulation | EU/EEA | 30 days |
| CCPA | California Consumer Privacy Act | US-CA | 45 days |
| LGPD | Lei Geral de Proteção de Dados | BR | 15 days |
| POPIA | Protection of Personal Information Act | ZA | 30 days |
| PDPA | Personal Data Protection Act | SG/TH | 30 days |

## Versionado de Consentimientos

CurrentConsentVersion gestiona la versión formal del texto legal; al incrementarse obliga a todos los usuarios a renovar su consentimiento.

> [!WARNING]
> Modificar CurrentConsentVersion invalida los consentimientos activos; requiere validación previa con asesoría jurídica.

## Políticas de Retención en JSON

DefaultRetentionJson preconfigura plazos por defecto en días; el valor -1 define conservación indefinida.

<!-- DefaultRetentionJson example -->
```json
{
  "UserProfile": 1095,
  "AuditLogs": 1825,
  "LoginHistory": 365,
  "ConsentRecords": 2190,
  "DsrRequests": 2190,
  "TransactionLogs": 2555
}
```

DefaultRetentionJson sirve como plantilla inicial; la aplicación real se rige por las reglas de RetentionPolicy por inquilino.

## Endpoints de Cumplimiento

Puntos de conexión API para consultar y parametrizar los marcos normativos aplicados.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliances/regulations` | Listar todos los perfiles normativos activos aplicables al arrendatario. | JWT | `compliance.view` |
| `GET` | `/api/v1/compliances/regulations/{id}` | Obtener detalles y plazos legales de un perfil normativo específico. | JWT | `compliance.view` |
| `POST` | `/api/v1/compliances/regulations` | Crear un perfil normativo personalizado para una jurisdicción. | JWT | `compliance.manage` |
| `PUT` | `/api/v1/compliances/regulations/{id}` | Actualizar umbrales y ajustes de alertas de un perfil normativo existente. | JWT | `compliance.manage` |
| `DELETE` | `/api/v1/compliances/regulations/{id}` | Eliminar o archivar un perfil normativo personalizado. | JWT | `compliance.manage` |

## Mejores Prácticas de Regulación

> [!TIP]
> Actualice la versión de consentimiento ante reformas sustanciales para contar con un registro de auditoría legalmente sólido.

---

## See Also

- [Módulo de Cumplimiento](../../technical-docs/18-module-compliance)
- [Derechos de los interesados (DSR)](../../technical-docs/18-module-compliance)
- [Gestión del consentimiento](../../technical-docs/18-module-compliance)
- [Políticas de Retención de Datos](../../technical-docs/18-module-compliance)

