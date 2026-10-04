# Compliance-Berichte

Asynchrone, revisionssichere Berichte generieren (GDPR-Übersicht, DSR-Zusammenfassung, Einwilligungs-Audit, Aufbewahrungsanalyse, Inventar-Export).

Compliance-Berichte sind asynchron generierte Dokumente, die revisionssichere Zusammenfassungen Ihrer Compliance-Lage bieten. Berichte werden im Hintergrund erstellt und zum Download bereitgestellt.

> [!TIP]
> **Revisionssichere Compliance-Berichte**
> 
> Generierung kryptografisch verifizierbarer Berichte über DSR-Erledigungen, Einwilligungen und Löschprotokolle.

## Berichtsgenerierung

Asynchrone Pipeline zur Zusammenstellung von Daten aus allen Compliance-Teilsystemen in Standardexporte.

| Berichtstyp | Umfang & Beschreibung | Zielgruppe |
| --- | --- | --- |
| GDPR Overview | Umfassende Prüfung der Einwilligungen, DSR-Mengen und Bestandsdaten. | Datenschutzbeauftragte, Aufsichtsbehörden, externe Auditoren. |
| DSR Summary | Statistische Aufschlüsselung eingereichter, erledigter und überfälliger DSR-Anfragen. | Compliance-Manager, Rechtsabteilung, Kundenservice-Leitung. |
| Consent Audit | Detailliertes chronologisches Protokoll von Einwilligungen und Widerrufen. | Datenschutzbehörden, interne Revisionsausschüsse, Sicherheitsbeauftragte. |
| Retention Log | Nachweis über bereinigte Datensätze, Anonymisierungen und Zeitstempel. | Systemadministratoren, Datenbank-Auditoren, Verantwortliche. |
| Data Inventory | Art. 30 Verzeichnis von Verarbeitungstätigkeiten aller erfassten Personendaten. | Aufsichtsbehörden, Unternehmensjuristen, Risikoanalysten. |

## Asynchrone Generierung

Berichte werden asynchron erstellt, um HTTP-Anfragen nicht zu blockieren. Das System erstellt einen ComplianceReport (IsReady=false) und reiht den Job ein.

> [!NOTE]
> **Unterstützte Exportformate**
> 
> Export von Prüfnachweisen als JSON, CSV, PDF und signierte Archivdateien.

```mermaid
graph LR
    queue(["In Warteschlange"])
    job{{"Verarbeitung läuft"}}
    ready(["Bericht fertiggestellt"])
    download(["Sicherer Download"])
    queue --> job
    job --> ready
    ready --> download
```

## Befehl zur Berichtsgenerierung

Starten von Berichtsjobs mit Datumsbereichen, regulatorischen Filtern und Formatvorgaben.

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

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/reports/generate` | Asynchronen Auftrag zur Erstellung eines Compliance-Berichts einreihen. | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/reports` | Alle erstellten Berichte und ausstehenden Exportaufträge anzeigen. | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}` | Metadaten, Ausführungsstatus und Download-Freigabe für Bericht abrufen. | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` | Fertiggestelltes Berichtspaket sicher und verschlüsselt herunterladen. | AdminOnly | `compliance_reports.view` |

---

## See Also

- [Compliance-Modul](../../technical-docs/18-module-compliance)

