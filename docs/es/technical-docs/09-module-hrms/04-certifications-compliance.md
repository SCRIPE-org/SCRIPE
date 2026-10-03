# Seguimiento de certificaciones y cumplimiento

Licencias deportivas, RCP/primeros auxilios, vigencia de antecedentes y alertas de caducidad.

El seguimiento de certificaciones asegura que todo el personal en servicio mantenga credenciales regulatorias vigentes.

> [!WARNING]
> **Cumplimiento normativo continuo de seguridad**
> 
> Alertas automáticas notifican a supervisores 60, 30 y 7 días antes del vencimiento de cualquier credencial.

## Flujo de verificación de credenciales

Carga de documentación, validación administrativa y cotejo con registros oficiales externos.

## Avisos automáticos de vencimiento

Notificaciones programadas y bloqueos de asignación que descalifican al personal con credenciales vencidas.

## APIs de certificaciones

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/hrms/certifications` | Listar certificaciones de personal con estado de caducidad | Bearer JWT | `hrms.certifications.view` |
| `POST` | `/api/v1/hrms/certifications` | Registrar nueva certificación con justificante de validación | Bearer JWT | `hrms.certifications.manage` |

---

## See Also

- [Módulo HRMS](../../technical-docs/09-module-hrms)
- [Directorio de personal y marcos de competencias](../../technical-docs/09-module-hrms)

