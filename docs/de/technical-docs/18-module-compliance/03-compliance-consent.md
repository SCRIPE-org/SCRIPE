# Einwilligungsverwaltung

Beschreibung

Die Einwilligungsverwaltung bietet eine unveränderliche Aufzeichnung der Einwilligungsstatus von Benutzern. Um performante Abfragen bei gleichzeitig rechtlich robuster Revisionssicherheit zu gewährleisten, verwendet SCRIPE eine Zwei-Tabellen-Architektur, aufgeteilt in ein reines Append-Only-Transaktionsregister und eine zwischengespeicherte materialisierte Ansicht.

> [!NOTE]
> **Einwilligungs-Governance**
> 
> Einwilligungserteilungen und -widerrufe werden unveränderbar mit Geräte-Fingerabdruck, Zweck-ID und Richtlinienversion erfasst.

## Erfassungs- und Überprüfungsfluss der Einwilligung

Koordiniert Opt-In, Richtlinienänderungen und automatisierte Kaskadenwiderrufe über angebundene Subsysteme.

```mermaid
graph TD
    submit(["Einwilligungseinreichung"])
    %% submit: Der Benutzer aktualisiert seine Einstellungen oder reicht ein Einwilligungsformular ein.
    validate{{"FluentValidation-Prüfung"}}
    %% validate: Validiert regulatorische Einschränkungen und die Syntax des Zweckschlüssels.
    ledger(["Registereintrag hinzufügen"])
    %% ledger: Schreibt eine unveränderliche ConsentRecord-Transaktion mit IP-Adresse, User Agent, Version und Aktion.
    upsert(["Instantane Aktualisierung"])
    %% upsert: Materialisiert den aktuellen Status im ConsentSnapshot-Cache für performante Berechtigungsprüfungen.
    events["Domänenereignisse"]
    %% events: Veröffentlicht ConsentGrantedEvent oder ConsentWithdrawnEvent über MediatR.
    expiry["Einwilligungsablaufjob"]
    %% expiry: Der wöchentliche Hintergrundjob analysiert Versionsunterschiede und markiert veraltete Aufzeichnungen für die erneute Einwilligung.
    submit -->|"übermittelt Details an"| validate
    validate -->|"fügt Transaktion hinzu, wenn gültig"| ledger
    ledger -->|"aktualisiert den aktuellen Cache-Status aus"| upsert
    upsert -->|"verteilt Ereignisse bei Erfolg"| events
    expiry -->|"markiert RequiresReConsent = true in"| upsert
```

## Einwilligungszwecke und -einstellungen

Die Einwilligungsverfolgung wird durch globale Profile und strukturierte Einwilligungszwecke geregelt, die beim Anwendungsstart geseedet werden:

| Zweckschlüssel | Rechtsgrundlage | Erforderlich | Sortierreihenfolge | Aktiv |
| --- | --- | --- | --- | --- |
| essential | Vertrag | True | 1 | True |
| marketing | Einwilligung | False | 2 | True |
| analytics | Einwilligung | False | 3 | True |

<!-- AddConsentPurposeCommandValidator.cs -->
```csharp
RuleFor(x => x.RegulationProfileId).NotEmpty().WithMessage("Regulation profile ID is required.");
RuleFor(x => x.Key)
    .NotEmpty().WithMessage("Purpose key is required.")
    .MaximumLength(100).WithMessage("Purpose key must not exceed 100 characters.")
    .Matches(@"^[a-z0-9_\.\-]+$").WithMessage("Purpose key must use lowercase letters, digits, underscores, dots or hyphens.");
RuleFor(x => x.Name)
    .NotEmpty().WithMessage("Purpose name is required.")
    .MaximumLength(200).WithMessage("Purpose name must not exceed 200 characters.");
RuleFor(x => x.LegalBasis)
    .NotEmpty().WithMessage("Legal basis is required.")
    .MaximumLength(100).WithMessage("Legal basis must not exceed 100 characters.");
RuleFor(x => x.SortOrder)
    .GreaterThanOrEqualTo(0).WithMessage("Sort order cannot be negative.");
```

## Zwei-Tabellen-Datenbankarchitektur

Um sowohl Datenbankleistung als auch Compliance-Revisionssicherheit zu garantieren, trennt die Einwilligungsverfolgung schreibintensive Transaktionen von leseintensiven Autorisierungsprüfungen:

<!-- ConsentSnapshotRepository.cs -->
```csharp
public async Task UpsertAsync(ConsentSnapshot snapshot, CancellationToken ct = default)
{
    var existing = await context.Set<ConsentSnapshot>()
        .FirstOrDefaultAsync(s => s.SubjectId == snapshot.SubjectId
                               && s.PurposeId == snapshot.PurposeId
                               && s.TenantId == snapshot.TenantId, ct);
    if (existing is null)
        await context.Set<ConsentSnapshot>().AddAsync(snapshot, ct);
    else
    {
        existing.CurrentAction = snapshot.CurrentAction;
        existing.ConsentVersion = snapshot.ConsentVersion;
        existing.RequiresReConsent = snapshot.RequiresReConsent;
        existing.LastUpdatedAt = snapshot.LastUpdatedAt;
    }
}
```

## Entitätsreferenz

Die folgenden Tabellen definieren die Schemaeigenschaften für das Append-only-Register und die Snapshots des aktuellen Cache-Status:

### ConsentRecord (Append-Only-Register)

| Feld | Typ | Beschreibung |
| --- | --- | --- |
| Id | Guid | Eindeutiger Bezeichner für den Datensatz. |
| TenantId | Guid | Fremdschlüssel, der auf den Mandantenkontext verweist. |
| SubjectId | Guid | Fremdschlüssel, der auf die betroffene Person (Benutzer) verweist. |
| PurposeId | Guid | Fremdschlüssel, der auf die ConsentPurpose-Konfiguration verweist. |
| Action | Enum (Granted/Withdrawn) | Erfasste Einwilligungserteilung oder -widerruf (Erteilt oder Widerrufen). |
| RecordedAt | DateTime | Zeitstempel, der angibt, wann die Registertransaktion stattgefunden hat. |
| ConsentVersion | String | Version des Einwilligungsrichtlinien-Dokuments, die bei der Einreichung aktiv war. |
| IpAddress | String | Bei der Registrierung erfasste Client-IP-Adresse. |
| UserAgent | String | Bei der Registrierung erfasster Browser-User-Agent. |
| RegulationBasis | String | Regulatorischer Kontext (GDPR, CCPA), der bei der Einreichung aktiv war. |
| CollectionMethod | String | Methode zur Einwilligungserfassung (Webformular, Mobile App, API). |

### ConsentSnapshot (Materialisierte Cache-Ansicht)

| Feld | Typ | Beschreibung |
| --- | --- | --- |
| Id | Guid | Eindeutiger Bezeichner für den Datensatz. |
| TenantId | Guid | Fremdschlüssel, der auf den Mandantenkontext verweist. |
| SubjectId | Guid | Fremdschlüssel, der auf die betroffene Person (Benutzer) verweist. |
| PurposeId | Guid | Fremdschlüssel, der auf die ConsentPurpose-Konfiguration verweist. |
| CurrentAction | Enum (Granted/Withdrawn) | Letzter zwischengespeicherter Einwilligungsstatus für Betroffenen und Zweck. |
| LastUpdatedAt | DateTime | Zeitstempel, der die letzte Änderung des Snapshots darstellt. |
| RequiresReConsent | Boolean | Flag, das angibt, dass der Benutzer aufgrund eines Richtlinien-Versionsupdates erneut einwilligen muss. |
| ConsentVersion | String | Version des Einwilligungsrichtlinien-Dokuments, die bei der Einreichung aktiv war. |

## Empfehlungen

| Empfohlene Praktiken | Zu vermeidende Praktiken |
| --- | --- |
| ✅ Überprüfen Sie, ob der Zweckschlüssel mit dem kleingeschriebenen alphanumerischen Regex-Muster übereinstimmt. | ❌ Ändern Sie ConsentRecord-Zeilen niemals direkt, um den unveränderlichen Revisionspfad nicht zu beschädigen. |
| ✅ Führen Sie den wöchentlichen ConsentExpiryJob immer aus, um die erneute Einwilligung bei Versionsupdates zu erzwingen. | ❌ Führen Sie keine direkten SQL-Abfragen auf ConsentRecord für Berechtigungsprüfungen im Frontend aus; lesen Sie immer ConsentSnapshot. |
| ✅ Nutzen Sie MediatR ConsentWithdrawnEvents, um die nachgelagerte Datenverarbeitung einzuschränken. | ❌ Geben Sie ungeschützte Endpunkte zur Einwilligungserfassung niemals unauthentifiziert frei. |

## API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/consent` | Ausdrückliche Einwilligung oder Ablehnung mit Zeitstempel und IP dokumentieren. | AdminOrUser | `compliance_consent.manage` |
| `POST` | `/api/v1/compliance/consent/withdraw` | Zuvor erteilte Einwilligung widerrufen | AdminOrUser | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/me` | Aktive Einwilligungsauswahlen des authentifizierten Benutzers abrufen. | UserOnly | `compliance_consent.view_self` |
| `GET` | `/api/v1/compliance/consent` | Transaktionsprotokoll der Mandanteneinwilligungen mit Filtern durchsuchen. | AdminOnly | `compliance_consent.view` |
| `GET` | `/api/v1/compliance/consent/analytics` | Aggregierte Zustimmungsraten, Opt-Ins und Zweckverteilung analysieren. | AdminOnly | `compliance_consent.view_analytics` |

---

## See Also

- [Compliance-Modul](../../technical-docs/18-module-compliance)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/23-infrastructure)

