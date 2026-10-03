# Datenaufbewahrungsrichtlinien

Definieren Sie Aufbewahrungsfristen und automatische Ablaufaktionen (Löschen oder Anonymisieren) für DSGVO-Artikel 5(1)(e).

Aufbewahrungsrichtlinien definieren, wie lange Daten aufbewahrt werden müssen. SCRIPE setzt diese automatisch durch.

> [!WARNING]
> **Warnung: Unwiderrufliche Aktion**
> 
> Aufbewahrungsrichtlinien löschen oder anonymisieren Daten endgültig. Richtlinien müssen vor Aktivierung sorgfältig geprüft werden.

## Prüfablauf für Aufbewahrungsrichtlinien

Die Aufbewahrungs-Engine durchsucht Tabellen periodisch und gleicht das Datenalter mit definierten Grenzwerten ab.

```mermaid
graph TD
    trigger(["Cron-Auslöser"])
    %% trigger: Wiederkehrender Hintergrundjob startet die Überprüfung der Aufbewahrungsrichtlinien.
    fetch(["Richtlinienabruf"])
    %% fetch: Liest aktive Aufbewahrungsrichtlinien und Jurisdiktionsprofile des Mandanten ein.
    loop{{"Batch-Iterator"}}
    %% loop: Iteriert durch abgelaufene Entitäten in transaktionssicheren Blöcken.
    execution(["Aufbewahrungsausführung"])
    %% execution: Audit-Trail der Zerstörungsaktion
    anonymizers(["Anonymisierungs-Engine"])
    %% anonymizers: Wendet kryptografische Maskierung oder Hashing auf sensible Daten an.
    destruct(["Lösch-Worker"])
    %% destruct: Führt kaskadierende physische Löschungen abgelaufener Datensätze durch.
    complete(["Zyklusabschluss"])
    %% complete: Schließt Ausführungsstatus ab, aktualisiert Metriken und gibt Sperren frei.
    audit(["Audit-Protokoll"])
    %% audit: Fügt manipulationssicheren Ausführungsbeleg zum Audit-Trail hinzu.
    trigger -->|"Auslöser zu Richtlinienabruf"| fetch
    fetch -->|"Richtlinien zu Batch-Iterator"| loop
    loop -->|"Batch zu Ausführung"| execution
    execution -->|"Ausführung zu Anonymisierung"| anonymizers
    anonymizers -->|"Anonymisierung zu Löschung"| destruct
    destruct -->|"Löschung zu Zyklusabschluss"| complete
    complete -->|"Abschluss zu Audit-Trail"| audit
```

## Ablaufaktionen

Bei Ablauf wendet SCRIPE eine von zwei Aktionen an:

| Aktionstyp | Beschreibung | Typische Anwendungsfälle |
| --- | --- | --- |
| Hard Delete | Löscht übereinstimmende Datensätze dauerhaft aus dem physischen Speicher. | Gesetzlich zwingende Löschung, temporäre Cache-Dateien, Sitzungen. |
| Soft Delete | Markiert Datensätze als inaktiv und schließt sie aus operativen Abfragen aus. | Geschäftsentitäten unter gesetzlicher Aufbewahrungspflicht oder Hold-Status. |
| Anonymize | Ersetzt personenbezogene Daten durch pseudonyme Werte unter Wahrung von Statistiken. | Finanztransaktionen, Analyse-Events, Bestellhistorien, Abrechnungsbücher. |

## Registrierung des Aufbewahrungsdienstes

Konfiguration benutzerdefinierter Prüfklassen und Scheduling via Hangfire-Hintergrundjobs.

<!-- RetentionEnforcementJob.cs -->
```csharp
public class RetentionEnforcementJob : IAutoRegisteredJob
{
    public string JobId => "compliance-retention-enforcement";
    public string CronExpression => "0 2 * * *"; // Run daily at 2 AM

    public async Task ExecuteAsync(CancellationToken ct)
    {
        var policies = await _dbContext.RetentionPolicies
            .Where(p => p.IsActive)
            .ToListAsync(ct);
            
        foreach (var policy in policies)
        {
            var execution = new RetentionExecution { PolicyId = policy.Id };
            try
            {
                var affectedCount = await _retentionExecutor.ExecutePolicyAsync(policy, ct);
                execution.Status = ExecutionStatus.Completed;
                execution.RecordsAffected = affectedCount;
            }
            catch (Exception ex)
            {
                execution.Status = ExecutionStatus.Failed;
                execution.ErrorMessage = ex.Message;
            }
            await _dbContext.RetentionExecutions.AddAsync(execution, ct);
        }
        await _dbContext.SaveChangesAsync(ct);
    }
}
```

## Aufbewahrungs-Datenmodell

Konfigurierbare Regeln mit Zielentitäten, Fristen in Tagen und Entsorgungsaktion (Anonymisieren oder Löschen).

| Feldname | Datentyp | Definieren Sie Aufbewahrungsfristen und automatische Ablaufaktionen (Löschen oder Anonymisieren) für DSGVO-Artikel 5(1)(e). |
| --- | --- | --- |
| TenantId | Guid | Mandanten-Workspace, dem diese Aufbewahrungsregel zugeordnet ist. |
| RegulationProfileId | Guid | Rechtliches Profil, das diese Aufbewahrungsrichtlinie steuert. |
| Name | String | Bezeichnung der Aufbewahrungsrichtlinie. |
| Description | String? | Geschäftliche Begründung und Geltungsbereich der Richtlinie. |
| Category | Enum | Ziel-Datenkategorie, die dieser Richtlinie unterliegt. |
| RetentionDays | Int32 | Standardmäßige Aufbewahrungsdauer in Tagen bis zur Aktion. |
| MinRetentionDays | Int32 | Gesetzliche Mindestaufbewahrungsfrist vor zulässiger Löschung. |
| MaxRetentionDays | Int32 | Maximal zulässige Speicherdauer gemäß DSGVO-Speicherbegrenzungsgrundsatz. |
| ExpiryAction | String | Aktion bei Ablauf (Hard Delete, Soft Delete oder Anonymisierung). |
| NextEvaluationAt | DateTime | Geplanter Zeitpunkt für die nächste automatisierte Richtlinienprüfung. |
| IsActive | Boolean | Gibt an, ob die Richtlinie aktiv von Hintergrund-Workern ausgeführt wird. |

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/retention` | Alle konfigurierten Aufbewahrungsrichtlinien des Mandanten auflisten. | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention/{id}` | Aufbewahrungsfristen, Ablaufaktionen oder Aktivierungsstatus aktualisieren. | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/retention/executions` | Historische Ausführungsprotokolle und gelöschte Datenmengen abrufen. | AdminOnly | `compliance_retention.view` |

---

## See Also

- [Compliance-Modul](../../technical-docs/18-module-compliance)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/23-infrastructure)

