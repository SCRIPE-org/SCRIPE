# Motor de Auditoría y Cumplimiento

Una canalización de auditoría de grado forense que captura peticiones HTTP, instantáneas de entidades y operaciones de seguridad sin pérdida de datos.

La gobernanza de datos no es negociable. NEXORA cuenta con un sistema de registro de auditoría de grado militar en un hilo secundario que captura cada mutación, intento de autenticación y lectura crítica en todo el monolito sin degradar el rendimiento de la API.

## Canalización de Captura Asíncrona

Construido sobre el modelo de restricciones de interceptores de Entity Framework Core, la canalización de auditoría toma una instantánea temporal de sus entidades antes y después de la mutación. Los cambios se serializan a JSON y se almacenan de forma inmutable.

**4-Source Audit Pipeline**

```mermaid
graph TD
    s1(["Source 1: API Request Logging"])
    s2(["Source 2: Entity Change Tracking"])
    s3{{"Source 3: Security Event Capture"}}
    s4(["Source 4: Business Operation Audit"])
    agg["Audit Aggregation Service"]
    store["Persistent Storage"]
    rt(["Real-Time SignalR Stream"])
    s1 --> agg
    s2 --> agg
    s3 --> agg
    s4 --> agg
    agg --> store
    agg --> rt
```

## Los Cuatro Pilares de la Captura

| Source | What's Captured | Example |
| --- | --- | --- |
| API Requests | Method, URL, status code, IP, user agent, duration | POST /api/users → 201 (45ms) |
| Entity Changes | Before/after values for every field change | Employee.Salary: 5000 → 6000 |
| Security Events | Login, logout, failed auth, password changes, 2FA | Login success from 192.168.1.1 |
| Business Ops | Custom audit entries from domain operations | Invoice #1234 approved by Manager |

## Construido para el Cumplimiento

NEXORA proporciona un camino llave en mano para el cumplimiento de ISO 27001, SOC 2, HIPAA y GDPR. Con captura inmutable de eventos, atribución garantizada y aislamiento estricto, los auditores pueden verificar instantáneamente la integridad de los datos de su inquilino (tenant).

| Framework | Requirement | NEXORA Coverage |
| --- | --- | --- |
| SOX | Financial audit trail | Complete entity change tracking with before/after values |
| GDPR | Data access logging | All data access logged with user context |
| SOC 2 | Security monitoring | Security events captured and streamed in real-time |
| ISO 27001 | Access control audit | Full RBAC audit with permission changes tracked |
| HIPAA | PHI access tracking | Field-level audit with role-based restrictions |
| PCI-DSS | Transaction logging | All financial operations logged with timestamps |

## Observabilidad en Tiempo Real

Observe cómo funciona su sistema con observabilidad transparente. La integración de Webhooks y las transmisiones de SignalR ofrecen información forense al instante, lo que permite a sus equipos DevSecOps responder de forma proactiva en lugar de reactiva.

### zap Transmisión en Vivo con SignalR

Observe el flujo de eventos administrativos y de seguridad en tiempo real en toda la plataforma a través de WebSockets protegidos.

### bar-chart Panel Visual (Dashboard)

Profundice instantáneamente en gigabytes de datos de auditoría utilizando nuestros paneles de informes de alto rendimiento creados con Vue/Next.js.

### shield Alertas en Tiempo Real

Automatice las alertas de seguridad a través de webhooks o Slack cuando se superen umbrales de auditoría específicos de alto privilegio.

### database Retención Adaptativa

Configure políticas de almacenamiento en frío (cold-storage) que archiven o purguen automáticamente los registros de auditoría según sus límites temporales de cumplimiento específicos.

## Exportación Forense y SIEM

Exporte conjuntos de datos de auditoría masivos directamente a formatos CSV o Excel encriptados, o transmítalos de forma segura a sus soluciones SIEM existentes como Splunk o Datadog.

---

## See Also

- [Postura de Seguridad Zero-Trust](../../commercial-docs/13-security)
- [Multitenencia Empresarial (Multi-Tenancy)](../../commercial-docs/12-enterprise)

