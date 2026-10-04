# Reportes de Cumplimiento

Generar reportes asíncronos listos para auditorías (Resumen GDPR, DSR, Auditoría de Consentimiento, Retención, Inventario).

Los Reportes de Cumplimiento son documentos generados de forma asíncrona que proporcionan resúmenes para inspecciones regulatorias o auditorías internas.

> [!TIP]
> **Informes de Cumplimiento Certificados**
> 
> Emisión de informes con validez forense que acreditan la atención de DSR, registros de consentimiento y depuración de datos.

## Proceso de Elaboración de Informes

Compilación asíncrona de evidencias extraídas de todos los subsistemas en formatos estándar de auditoría.

| Tipo de Informe | Alcance y Descripción | Destinatarios |
| --- | --- | --- |
| GDPR Overview | Instantánea exhaustiva de cumplimiento que cubre consentimientos, DSR e inventario. | Delegados de Protección de Datos, autoridades de control, auditores externos. |
| DSR Summary | Desglose estadístico de solicitudes de ejercicio de derechos recibidas y gestionadas. | Responsables de cumplimiento, asesores jurídicos, directores de operaciones. |
| Consent Audit | Registro cronológico detallado de eventos de consentimiento, finalidades y revocaciones. | Reguladores de privacidad, comités de auditoría interna, directores de seguridad. |
| Retention Log | Pista de auditoría del cumplimiento que detalla registros purgados y marcas temporales. | Administradores de sistemas, auditores de bases de datos, responsables del tratamiento. |
| Data Inventory | Registro de Actividades de Tratamiento (Artículo 30) de todos los datos catalogados. | Autoridades supervisoras, directores de cumplimiento corporativo, analistas. |

## Generación Asíncrona

Los reportes se generan de forma asíncrona para no bloquear las peticiones HTTP. Cuando solicita un reporte, el sistema crea un registro ComplianceReport (IsReady=false) y encola la generación.

> [!NOTE]
> **Formatos de Exportación Disponibles**
> 
> Generación de informes en JSON, CSV, PDF y contenedores comprimidos con firma digital.

```mermaid
graph LR
    queue(["En Cola"])
    job{{"Ejecución del Trabajo"}}
    ready(["Informe Generado"])
    download(["Descarga Segura"])
    queue --> job
    job --> ready
    ready --> download
```

## Comando de Generación de Informes

Ejecución de órdenes de generación con filtrado temporal, perfiles normativos y selección de formato.

<!-- GenerateReportCommand.cs -->
```csharp
public class GenerateReportCommandHandler : ICommandHandler<GenerateReportCommand, Guid>
{
    public async Task<Result<Guid>> Handle(GenerateReportCommand request, CancellationToken ct)
    {
        // 1. Create pending report record
        var report = new ComplianceReport
        {
            TenantId = _tenantContext.TenantId,
            ReportType = request.ReportType,
            Title = $"Compliance Report - {request.ReportType}",
            Status = ReportStatus.Pending
        };
        
        await _repository.AddAsync(report, ct);
        await _unitOfWork.SaveChangesAsync(ct);
        
        // 2. Queue background job
        BackgroundJob.Enqueue<IReportGeneratorJob>(x => x.GenerateAsync(report.Id, ct));
        
        return Result<Guid>.Success(report.Id);
    }
}
```

## Endpoints API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/reports/generate` | Encolar trabajo asíncrono para generar informe de auditoría de cumplimiento. | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/reports` | Listar todos los informes de cumplimiento generados y exportaciones pendientes. | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}` | Consultar metadatos, estado de ejecución y validez de descarga de un informe. | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` | Descargar de forma segura y cifrada el archivo del informe de cumplimiento. | AdminOnly | `compliance_reports.view` |

---

## See Also

- [Módulo de Cumplimiento](../../technical-docs/18-module-compliance)

