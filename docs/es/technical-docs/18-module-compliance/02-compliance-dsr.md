# Derechos de los interesados (DSR)

Descripción

Las solicitudes de derechos de los interesados (DSR) son solicitudes formales de personas que ejercen sus derechos en virtud de las leyes de protección de datos. El módulo de cumplimiento proporciona un flujo de trabajo DSR estructurado y completo: envío, asignación, revisión, procesamiento y cierre, con un registro de auditoría completo de solo adición y seguimiento de SLA.

> [!NOTE]
> **Política de Ejecución de DSR**
> 
> Cada solicitud de derechos del interesado se registra de forma inmutable con validación criptográfica, plazos de SLA y aprobación escalonada antes del borrado.

## Tipos de solicitudes

El sistema admite cinco tipos de DSR definidos por las regulaciones GDPR y CCPA:

| Tipo de solicitud | Descripción | Referencia GDPR |
| --- | --- | --- |
| Access | Derecho de acceso (Artículo 15). El interesado solicita la lista de fines de tratamiento, categorías de datos personales y destinatarios. | Article 15 |
| Export | Derecho a la portabilidad de datos (Artículo 20). El interesado solicita una copia legible por máquina de sus datos personales. | Article 20 |
| Erasure | Derecho de supresión / Derecho al olvido (Artículo 17). El interesado solicita la eliminación permanente o anonimización de sus PII. | Article 17 |
| Rectification | Derecho de rectificación (Artículo 16). El interesado solicita la corrección de datos personales inexactos o incompletos. | Article 16 |
| Restriction | Derecho a la limitación del tratamiento (Artículo 18). El interesado solicita la suspensión del tratamiento conservando el almacenamiento de los datos. | Article 18 |

## Ciclo de vida de las solicitudes

Las solicitudes DSR se modelan como transiciones de estado con un ciclo de revisión y puertas de confirmación de seguridad para evitar eliminaciones accidentales e irrecuperables:

```mermaid
graph TD
    submit(["1. Enviar solicitud"])
    %% submit: El interesado envía su solicitud mediante SubmitDsrCommand. El estado cambia a Pendiente y se calcula el plazo del SLA.
    review(["2. Revisión del administrador"])
    %% review: El administrador revisa la solicitud mediante ReviewDsrCommand, cambiando el estado a Aprobado o Rechazado.
    confirm{{"3. Confirmar eliminación"}}
    %% confirm: Las solicitudes de eliminación requieren confirmación manual mediante ConfirmErasureCommand, estableciendo ErasureConfirmed = true.
    executing{{"4. Tarea de ejecución DSR"}}
    %% executing: La tarea DsrExecutionJob, ejecutada cada 5 minutos, procesa las solicitudes confirmadas/aprobadas en lotes de 50.
    completed(["5. Estado: Completado"])
    %% completed: Ejecutado correctamente en todos los módulos, registrando la marca de tiempo de finalización.
    rejected["Estado: Rechazado"]
    %% rejected: La solicitud es rechazada por el administrador durante la revisión. Se guardan las notas de resolución.
    cancelled["Estado: Cancelado"]
    %% cancelled: Las solicitudes pendientes, en revisión o aprobadas pueden cancelarse manualmente en cualquier momento.
    partial["6. Parcialmente completado"]
    %% partial: Si algún módulo falla, el DSR pasa a Parcialmente completado e incrementa el contador RetryCount (máx 3).
    submit -->|"Asigna y pasa a En revisión"| review
    review -->|"Requerido para eliminación"| confirm
    review -->|"Rechaza la solicitud"| rejected
    confirm -->|"Toma para procesamiento"| executing
    executing -->|"Todos los módulos tienen éxito"| completed
    executing -->|"Cualquier módulo falla"| partial
    partial -->|"Reintenta los módulos fallidos"| executing
    submit -->|"Cancela la solicitud"| cancelled
    review -->|"Cancela la solicitud"| cancelled
```

## Flujo de ejecución de la anonimización DSR

La ejecución de la solicitud de eliminación anonimiza los datos personales de forma asíncrona a través de los módulos mediante implementaciones de proveedores distribuidas:

```mermaid
graph TD
    job(["Activación de DsrExecutionJob"])
    %% job: Se ejecuta cada 5 minutos y recupera las solicitudes de eliminación aprobadas listas para su ejecución.
    check{{"Puerta de control de seguridad"}}
    %% check: Verifica que ErasureConfirmed = true y que el período de gracia ErasureExecuteAfter haya pasado.
    token(["Generar token de anonimización"])
    %% token: Genera un token de anonimización SHA-256 seguro basado en el ID del interesado.
    fanout(["Distribución a módulos"])
    %% fanout: Itera a través de todos los proveedores de cumplimiento registrados que implementan IUserDataAnonymizer.
    exec{{"Ejecución sin asignación de memoria"}}
    %% exec: Ejecuta actualizaciones de base de datos a través de ExecuteUpdateAsync de EF Core para borrar los campos PII.
    eval["Evaluar resultados"]
    %% eval: Verifica los registros de ejecución del módulo para confirmar que se completaron con éxito.
    comp(["Establecer estado: Completado"])
    %% comp: El ticket DSR se marca como Completado y se guarda la marca de tiempo CompletedAt.
    part["Establecer estado: Parcialmente completado"]
    %% part: Registra el error, incrementa RetryCount y pone en cola los módulos fallidos para reintento (máx 3).
    job -->|"recupera el lote"| check
    check -->|"si se superan las puertas de seguridad"| token
    token -->|"genera el token"| fanout
    fanout -->|"invoca a los anonimizadores"| exec
    exec -->|"recopila los estados"| eval
    eval -->|"si todos tienen éxito"| comp
    eval -->|"si alguno falla"| part
```

## Seguimiento de SLA y cálculo de plazos

Las regulaciones de cumplimiento imponen plazos de respuesta estrictos. SCRIPE calcula y realiza el seguimiento automático de las métricas de SLA en el panel de administración:

> [!WARNING]
> **Lógica de plazo de SLA**
> 
> Los plazos se calculan al enviar la solicitud leyendo el perfil de regulación activo (GDPR: 30 días, CCPA: 45 días). El progreso del SLA se calcula dinámicamente como un porcentaje: (Hora actual - CreatedAt) / (Plazo - CreatedAt) * 100.

### Motor de escalada y alertas

La tarea DsrEscalationJob se ejecuta diariamente a las 08:00 UTC para evaluar el consumo del SLA y escalar los tickets atrasados:

## Arquitectura de proveedores extensible

Para mantener un acoplamiento débil, el módulo de cumplimiento se comunica con otros módulos utilizando las abstracciones IUserDataProvider y IUserDataAnonymizer:

> [!NOTE]
> **Integración del módulo de identidad**
> 
> IdentityUserDataProvider exporta metadatos de perfil, sesiones de inicio de sesión activas y cuentas externas vinculadas. IdentityUserDataAnonymizer utiliza actualizaciones de base de datos de alto rendimiento y sin asignación de memoria para reemplazar nombres con el token de anonimización, formatear correos electrónicos como {token}@anonymized.invalid, establecer números de teléfono en null y marcar las IP de sesión activas como 'ANONYMIZED'.

> [!NOTE]
> **Integración del módulo de cumplimiento**
> 
> ComplianceUserDataProvider exporta registros de solicitudes y entradas del registro de consentimiento. ComplianceUserDataAnonymizer borra la información personal de las DSR anteriores (SubjectEmail y RequesterNotes) y de los registros de consentimiento (IpAddress y UserAgent).

## Referencia de entidades

El agregado central de DSR almacena metadatos, estado de tramitación, identificadores verificados y marcas temporales.

| Campo | Tipo | Descripción |
| --- | --- | --- |
| Id | Guid | Identificador único de la solicitud DSR. |
| TenantId | Guid | Clave externa que hace referencia al contexto del inquilino. |
| SubjectEmail | String | Dirección de correo electrónico del interesado (anonimizada tras la eliminación). |
| RequestType | Enum | Tipo de DSR (Acceso, Exportación, Eliminación, Rectificación, Limitación). |
| Status | Enum | Estado actual del ciclo de vida de la solicitud. |
| Deadline | DateTime | Plazo de respuesta SLA calculado. |
| ErasureConfirmed | Boolean | Bandera lógica que desbloquea las solicitudes de eliminación para las tareas en segundo plano. |
| ErasureExecuteAfter | DateTime? | Umbral de ejecución que impone el período de gracia adaptativo. |
| ExportFileUrl | String | URL para descargar el archivo zip de los datos exportados fanned-out. |
| AssignedTo | Guid? | Clave externa que hace referencia al administrador asignado. |
| RetryCount | Integer | Número actual de intentos de reintento para las ejecuciones de módulos fallidas. |
| CompletedAt | DateTime? | Marca de tiempo que indica cuándo se completó la DSR. |

## Gestores CQRS y Eventos de Dominio

Procesamiento basado en comandos y consultas CQRS que desencadena tareas de anonimización entre módulos.

<!-- SubmitDsrCommandHandler.cs -->
```csharp
public class SubmitDsrCommandHandler : ICommandHandler<SubmitDsrCommand, Guid>
{
    public async Task<Result<Guid>> Handle(SubmitDsrCommand request, CancellationToken ct)
    {
        // 1. Calculate SLA deadline based on regulation profile
        var regulation = await _regulationRepo.GetByCodeAsync(request.RegulationCode, ct);
        var deadline = DateTime.UtcNow.AddDays(regulation.ResponseSlaDays);
        
        // 2. Create the entity
        var dsr = new DataSubjectRequest
        {
            TenantId = _tenantContext.TenantId,
            SubjectEmail = request.SubjectEmail,
            RequestType = request.RequestType,
            RegulationCode = request.RegulationCode,
            Status = DsrStatus.Pending,
            Deadline = deadline
        };
        
        await _repository.AddAsync(dsr, ct);
        await _unitOfWork.SaveChangesAsync(ct);
        
        // 3. Domain event triggers webhook
        dsr.AddDomainEvent(new DsrSubmittedEvent(dsr.Id));
        
        return Result<Guid>.Success(dsr.Id);
    }
}
```

## Puntos de acceso API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/dsr` | Presentar una nueva solicitud de derechos del interesado (Acceso, Rectificación, Supresión). | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` | Listar solicitudes de interesados con indicadores de estado y seguimiento de SLA. | AdminOnly | `compliance_dsr.view` |
| `GET` | `/api/v1/compliance/dsr/{id}` | Obtener ciclo de vida completo, registros de descubrimiento y artefactos del ticket. | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` | Pasar solicitud a revisión y registrar notas del responsable de cumplimiento. | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/confirm` | Ejecutar acciones automatizadas y confirmar la finalización del ticket. | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/assign` | Asignar un ticket DSR a un revisor de cumplimiento o DPO designado. | AdminOnly | `compliance_dsr.manage` |

## Guía de inicio rápido

### Step 1: Sembrar perfiles de cumplimiento

Ejecute el seeder de desarrollo para rellenar los perfiles de regulación GDPR y CCPA con los días de SLA.

### Step 2: Enviar una solicitud de interesado

Utilice el punto de acceso POST para registrar una nueva solicitud. El sistema valida las restricciones de entrada y calcula el plazo.

```json
POST /api/v1/compliance/dsr
{
  "requestType": "Export",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 3: Revisar y aprobar

El agente de cumplimiento asignado revisa el ticket. Aprobar una DSR de eliminación establece el período de gracia y espera la confirmación final.

---

## See Also

- [Módulo de Cumplimiento](../../technical-docs/18-module-compliance)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/23-infrastructure)

