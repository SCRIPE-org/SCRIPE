# Betroffenenrechte (DSR)

Beschreibung

Anfragen zu Betroffenenrechten (DSRs) sind formelle Anfragen von Personen, die ihre Rechte gemäß den Datenschutzgesetzen ausüben. Das Compliance-Modul bietet einen strukturierten, vollständigen DSR-Workflow: Einreichung, Zuweisung, Überprüfung, Verarbeitung und Abschluss — mit einem vollständigen, reinen Append-Only-Audit-Trail und SLA-Verfolgung.

> [!NOTE]
> **DSR-Durchsetzungsrichtlinie**
> 
> Jede Betroffenenanfrage wird revisionssicher mit kryptografischer Prüfung, automatisierten Fristen und mehrstufigem Genehmigungsverfahren protokolliert.

## Anfragetypen

Das System unterstützt fünf DSR-Typen, die durch GDPR- und CCPA-Vorschriften definiert sind:

| Anfragetyp | Beschreibung | GDPR-Referenz |
| --- | --- | --- |
| Access | Recht auf Auskunft (Artikel 15). Die betroffene Person fordert eine Liste der Verarbeitungszwecke, Kategorien personenbezogener Daten und Empfänger an. | Article 15 |
| Export | Recht auf Datenübertragbarkeit (Artikel 20). Die betroffene Person fordert eine maschinenlesbare Kopie ihrer personenbezogenen Daten an. | Article 20 |
| Erasure | Recht auf Löschung / Recht auf Vergessenwerden (Artikel 17). Die betroffene Person fordert die dauerhafte Löschung oder Anonymisierung ihrer PII. | Article 17 |
| Rectification | Recht auf Berichtigung (Artikel 16). Die betroffene Person fordert die Berichtigung unrichtiger oder unvollständiger personenbezogener Daten. | Article 16 |
| Restriction | Recht auf Einschränkung der Verarbeitung (Artikel 18). Die betroffene Person fordert die Aussetzung der Datenverarbeitung bei gleichzeitiger Aufrechterhaltung der Datenspeicherung. | Article 18 |

## Lebenszyklus von Anfragen

DSR-Tickets werden als Statusübergänge mit einem Überprüfungszyklus und Sicherheitsbestätigungsgates modelliert, um versehentliche und unwiderrufliche Löschungen zu verhindern:

```mermaid
graph TD
    submit(["1. Anfrage einreichen"])
    %% submit: Die Person reicht die Anfrage über SubmitDsrCommand ein. Der Status wird auf Ausstehend gesetzt und die SLA-Frist berechnet.
    review(["2. Admin-Überprüfung"])
    %% review: Der Admin überprüft die Anfrage über ReviewDsrCommand und ändert den Status auf Genehmigt oder Abgelehnt.
    confirm{{"3. Löschung bestätigen"}}
    %% confirm: Löschungsanfragen erfordern eine manuelle Bestätigung über ConfirmErasureCommand, wodurch der Wert ErasureConfirmed = true gesetzt wird.
    executing{{"4. DSR-Ausführungsjob"}}
    %% executing: Der DsrExecutionJob, der alle 5 Minuten ausgeführt wird, verarbeitet bestätigte/genehmigte Anfragen in Chargen von bis zu 50 Elementen.
    completed(["5. Status: Abgeschlossen"])
    %% completed: Erfolgreich in allen Modulen ausgeführt, wobei der Endzeitstempel gespeichert wird.
    rejected["Status: Abgelehnt"]
    %% rejected: Die Anfrage wird vom Admin während der Überprüfung abgelehnt. Die Lösungsnotizen werden gespeichert.
    cancelled["Status: Storniert"]
    %% cancelled: Ausstehende, in Überprüfung befindliche oder genehmigte Anfragen können jederzeit manuell storniert werden.
    partial["6. Teilweise abgeschlossen"]
    %% partial: Wenn ein Modul fehlschlägt, wechselt DSR zu TeilweiseAbgeschlossen und erhöht den Zähler RetryCount (max 3).
    submit -->|"Weist zu und wechselt zu InÜberprüfung"| review
    review -->|"Erforderlich für Löschung"| confirm
    review -->|"Lehnt die Anfrage ab"| rejected
    confirm -->|"Übernimmt zur Verarbeitung"| executing
    executing -->|"Alle Module sind erfolgreich"| completed
    executing -->|"Ein Modul schlägt fehl"| partial
    partial -->|"Wiederholt fehlgeschlagene Module"| executing
    submit -->|"Storniert die Anfrage"| cancelled
    review -->|"Storniert die Anfrage"| cancelled
```

## Ausführungsfluss der DSR-Anonymisierung

Die Ausführung von Löschungsanfragen anonymisiert personenbezogene Daten asynchron über Module hinweg mittels verteilter Anbieter-Implementierungen:

```mermaid
graph TD
    job(["DsrExecutionJob-Auslösung"])
    %% job: Wird alle 5 Minuten ausgeführt und ruft genehmigte Löschungsanfragen ab, die zur Verarbeitung bereit sind.
    check{{"Sicherheitskontrollgate"}}
    %% check: Überprüft, ob ErasureConfirmed = true und ob die Kulanzzeit von ErasureExecuteAfter abgelaufen ist.
    token(["Anonymisierungstoken generieren"])
    %% token: Generiert ein sicheres SHA-256-Anonymisierungstoken basierend auf der Betroffenen-ID.
    fanout(["Modul-Verteilung"])
    %% fanout: Durchläuft alle registrierten Compliance-Anbieter, die IUserDataAnonymizer implementieren.
    exec{{"Speicherallokationsfreie Ausführung"}}
    %% exec: Führt Datenbankaktualisierungen über ExecuteUpdateAsync von EF Core aus, um PII-Felder zu löschen.
    eval["Ergebnisse auswerten"]
    %% eval: Überprüft die Modulausführungsberichte, um den Erfolg zu bestätigen.
    comp(["Status festlegen: Abgeschlossen"])
    %% comp: Das DSR-Ticket wird als Abgeschlossen markiert und der Zeitstempel CompletedAt gespeichert.
    part["Status festlegen: Teilweise abgeschlossen"]
    %% part: Protokolliert den Fehler, erhöht RetryCount und stellt fehlgeschlagene Module zur Wiederholung in die Warteschlange (max 3).
    job -->|"ruft die Charge ab"| check
    check -->|"wenn Sicherheitsgates passiert wurden"| token
    token -->|"erzeugt das Token"| fanout
    fanout -->|"ruft die Anonymisierer auf"| exec
    exec -->|"sammelt die Statusinformationen"| eval
    eval -->|"wenn alle erfolgreich waren"| comp
    eval -->|"wenn eines fehlschlägt"| part
```

## SLA-Verfolgung und Fristberechnungen

Compliance-Vorschriften schreiben strenge Antwortzeiten vor. SCRIPE berechnet und verfolgt SLA-Metriken automatisch auf dem Admin-Dashboard:

> [!WARNING]
> **SLA-Fristlogik**
> 
> Fristen werden bei der Einreichung berechnet, indem das aktive RegulationProfile gelesen wird (GDPR: 30 Tage, CCPA: 45 Tage). Der SLA-Fortschritt wird dynamisch als Prozentsatz berechnet: (Aktuelle Zeit - CreatedAt) / (Frist - CreatedAt) * 100.

### Eskalations-Engine und Warnungen

Der DsrEscalationJob wird täglich um 08:00 UTC ausgeführt, um den SLA-Verbrauch zu bewerten und überfällige Tickets zu eskalieren:

## Erweiterbare Anbieterarchitektur

Um eine lose Kopplung beizubehalten, kommuniziert das Compliance-Modul mit anderen Modulen über die Abstraktionen IUserDataProvider und IUserDataAnonymizer:

> [!NOTE]
> **Integration des Identitätsmoduls**
> 
> IdentityUserDataProvider exporter profile-Metadaten, aktive Login-Sitzungen und verknüpfte externe Logins. IdentityUserDataAnonymizer verwendet leistungsstarke, speicherallokationsfreie Datenbankaktualisierungen, um Namen durch das Anonymisierungstoken zu ersetzen, E-Mails als {token}@anonymized.invalid zu formatieren, Telefonnummern auf null zu setzen und aktive Sitzungs-IPs als 'ANONYMIZED' zu markieren.

> [!NOTE]
> **Integration des Compliance-Moduls**
> 
> ComplianceUserDataProvider exportiert Anfrageprotokolle und Einwilligungseinträge. ComplianceUserDataAnonymizer löscht persönliche Informationen aus früheren DSRs (SubjectEmail und RequesterNotes) und Einwilligungsprotokollen (IpAddress und UserAgent).

## Entitätsreferenz

Das Kernaggregat speichert Metadaten, Bearbeitungsstatus, verifizierte Identifikatoren und Ausführungszeitstempel.

| Feld | Typ | Beschreibung |
| --- | --- | --- |
| Id | Guid | Eindeutiger Bezeichner für die DSR-Anfrage. |
| TenantId | Guid | Fremdschlüssel, der auf den Mandantenkontext verweist. |
| SubjectEmail | String | E-Mail-Adresse der betroffenen Person (wird bei Löschung anonymisiert). |
| RequestType | Enum | DSR-Typ (Auskunft, Export, Löschung, Berichtigung, Einschränkung). |
| Status | Enum | Aktueller Lebenszyklusstatus der Anfrage. |
| Deadline | DateTime | Berechnete SLA-Antwortfrist. |
| ErasureConfirmed | Boolean | Logisches Flag zur Freigabe von Löschungsanfragen für Hintergrundjobs. |
| ErasureExecuteAfter | DateTime? | Ausführungsschwelle, die die adaptive Kulanzzeit erzwingt. |
| ExportFileUrl | String | URL zum Herunterladen der gepackten Exportdaten. |
| AssignedTo | Guid? | Fremdschlüssel, der auf den zugewiesenen Admin-Benutzer verweist. |
| RetryCount | Integer | Aktuelle Anzahl der Wiederholungsversuche für fehlgeschlagene Modulausführungen. |
| CompletedAt | DateTime? | Zeitstempel, der angibt, wann die DSR abgeschlossen wurde. |

## CQRS-Handler & Domänenereignisse

Verarbeitet DSR-Anfragen über CQRS-Befehle und löst domänenübergreifende Anonymisierungsroutinen aus.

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

## API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/dsr` | Neues DSR-Ticket für Betroffenenrechte (Auskunft, Berichtigung, Löschung) einreichen. | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` | Eingereichte Betroffenenanfragen mit Status und Fristüberwachung anzeigen. | AdminOnly | `compliance_dsr.view` |
| `GET` | `/api/v1/compliance/dsr/{id}` | Lebenszyklusstatus, Erkennungsprotokolle und Artefakte eines Tickets abrufen. | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` | Ticket in Prüfung versetzen und Vermerke des Datenschutzbeauftragten erfassen. | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/confirm` | Automatisierte Aktionen abschließen und Erledigung des Tickets bestätigen. | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/assign` | DSR-Ticket einem Datenschutzprüfer oder Beauftragten zuweisen. | AdminOnly | `compliance_dsr.manage` |

## Schnellstartanleitung

### Step 1: Compliance-Profile seeden

Führen Sie den Entwicklungs-Seeder aus, um GDPR- und CCPA-Verordnungsprofile mit SLA-Tagen zu füllen.

### Step 2: Betroffenenanfrage einreichen

Verwenden Sie den POST-Endpunkt, um eine neue Anfrage zu protokollieren. Das System überprüft die Eingabebeschränkungen und berechnet die Frist.

```json
POST /api/v1/compliance/dsr
{
  "requestType": "Export",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 3: Überprüfen und genehmigen

Der zugewiesene Compliance-Beauftragte überprüft das Ticket. Die Genehmigung einer Löschungs-DSR legt die Kulanzzeit fest und wartet auf die endgültige Bestätigung.

---

## See Also

- [Compliance-Modul](../../technical-docs/18-module-compliance)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/23-infrastructure)

