# Compliance-Modul

Automatisierung der DSGVO-, CCPA- und PDPA-Konformität — Vorschriften, DSR-Bearbeitung, Einwilligungsverwaltung, Datenaufbewahrung, Inventar und Berichtserstellung.

Das Compliance-Modul ist die integrierte regulatorische Compliance-Engine von SCRIPE. Es hilft Plattformbetreibern und deren Mandanten, die wichtigsten Datenschutzgesetze (DSGVO, CCPA, PDPA) einzuhalten, indem es automatisierte Tools zur Verwaltung von Betroffenenanfragen, Einwilligungsdatensätzen und Aufbewahrungsrichtlinien sowie zur Erstellung prüfungsbereiter Compliance-Berichte bereitstellt.

> [!NOTE]
> **Compliance-Hinweis**
> 
> Das Compliance-Modul ist entscheidend für die Einhaltung gesetzlicher Vorschriften und die Vermeidung von Geldbußen. Stellen Sie sicher, dass alle Funktionen korrekt den Datenverarbeitungsrichtlinien zugeordnet sind.

## Was ist das Compliance-Modul?

Das Compliance-Modul bietet sechs miteinander verbundene Subsysteme, die den gesamten Compliance-Lebenszyklus abdecken. Anstatt Compliance-Tools von Grund auf neu zu entwickeln, erhalten SCRIPE-Mandanten ein produktionsbereites System, das ihre Datenschutzverpflichtungen verfolgt, automatisiert und darüber berichtet.

### FileText Anfragen von Betroffenen (DSR)

Bearbeitet Anfragen von Betroffenen, einschließlich Export, Löschung, Berichtigung und Einschränkung, mit vollständiger Lebenszyklusverfolgung und SLA-Überwachung.

### Shield Einwilligungsverwaltung

Unveränderliche Verfolgung von Einwilligungszuständen, Snapshots und Audit-Trails für die Konformität mit DSGVO Artikel 6 und CCPA.

### Clock Aufbewahrungsrichtlinien

Setzt Datenlöschungsrichtlinien basierend auf konfigurierbaren Aufbewahrungsfristen mit automatisierten Lösch- oder Anonymisierungsaktionen durch.

### Database Dateninventar

Ordnet sensible PII-Standorte modulübergreifend zu — erforderlich für das DSGVO-Artikel 30 Verzeichnis von Verarbeitungstätigkeiten (RoPA).

### BarChart Compliance-Berichte

Generiert asynchrone prüfungsbereite Berichte (DSGVO-Übersicht, DSR-Zusammenfassung, Einwilligungs-Audit, Aufbewahrungsanalyse, Dateninventar-Export).

### Bell Webhook-Ereignisse

11 Echtzeit-Webhook-Ereignisse, die den DSR-Lebenszyklus, Einwilligungsänderungen, die Durchsetzung der Aufbewahrung und die Berichtserstellung abdecken.

## Sechs Subsysteme

Jedes Subsystem verwaltet einen bestimmten Compliance-Bereich:

```mermaid
graph TD
    dsr["Anfragen von Betroffenen (DSR) — Verwaltet Rechteanfragen von Betroffenen (Export, Löschung, Berichtigung, Einschränkung)."]
    %% dsr: Bearbeitet Betroffenenanfragen (Export, Löschung, Berichtigung)
    consent["Einwilligungsverwaltung — Erfasst, verfolgt und prüft die Erteilung und den Widerruf von Benutzereinwilligungen."]
    %% consent: Unveränderliche Verfolgung von Einwilligungszuständen & Snapshots
    retention["Datenaufbewahrungsrichtlinien — Definiert, wie lange Daten aufbewahrt werden und was nach Ablauf geschieht (Löschen oder Anonymisieren)."]
    %% retention: Setzt Datenlöschungsrichtlinien basierend auf dem Alter durch
    inventory["Dateninventar — Ein Register aller personenbezogenen Datenkategorien, die die Plattform verarbeitet."]
    %% inventory: Ordnet sensible PII-Standorte modulübergreifend zu
    reports["Compliance-Berichte — Generiert asynchrone prüfungsbereite Berichte (DSGVO-Übersicht, DSR-Zusammenfassung, Einwilligungs-Audit usw.)."]
    %% reports: Erstellt RoPA- und DPIA-Compliance-Berichte
    identity["Identitätsmodul"]
    %% identity: Stellt Benutzer-/Admin-Kontext & Authentifizierung bereit
    entitlements["Berechtigungsmodul"]
    %% entitlements: Steuert Compliance-Funktionen über Feature-Gates
    identity -->|"initiiert Anfragen"| dsr
    identity -->|"erteilt/widerruft"| consent
    entitlements -->|"steuert Richtlinien"| retention
    inventory -->|"leitet Löschung an"| dsr
    inventory -->|"zielt auf Daten ab"| retention
    dsr -->|"Audit-Trails"| reports
    consent -->|"Audit-Trails"| reports
```

## Unterstützte Vorschriften

Das Compliance-Modul von SCRIPE unterstützt die Durchsetzung dieser wichtigsten Datenschutzvorschriften. Jede Vorschrift ist mit ihren SLA-Fristen und Strafstrukturen vorab eingerichtet.

| Vorschrift | Region / Gerichtsbarkeit | Antwort-SLA | Höchststrafe |
| --- | --- | --- | --- |
| GDPR | Europäische Union (EU/EWR) | 30 days | €20M / 4% revenue |
| CCPA / CPRA | Kalifornien, USA | 45 days | $7,500 / violation |
| LGPD | Brasilien | 15 days | 2% revenue (R$50M cap) |
| POPIA | Südafrika | 30 days | R10M / imprisonment |
| PDPA | Singapur | 30 days | SGD 1M |

## Backend-Architektur

Das Compliance-Backend folgt dem standardmäßigen dreiphasigen SCRIPE-Modullayout (Domain / Application / Infrastructure) mit einem dedizierten ComplianceDbContext und ComplianceController.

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

### CQRS-Befehle & -Abfragen

Das Compliance-Modul verwendet das standardmäßige SCRIPE-Mediator-CQRS-Muster. Befehle verarbeiten Schreibvorgänge und Abfragen verarbeiten Lesevorgänge, jeweils mit dedizierten FluentValidation-Validatoren.

| Typ | Handler | Beschreibung |
| --- | --- | --- |
| Command | SubmitDsrCommand | Reicht eine neue Betroffenenanfrage mit Validierung und SLA-Berechnung ein |
| Command | ReviewDsrCommand | Überprüft und aktualisiert den Status einer DSR (Genehmigen, Ablehnen, Abschließen) |
| Command | RecordConsentCommand | Erfasst eine Einwilligungserteilung mit vollständigen Audit-Metadaten (IP, User-Agent, Version) |
| Command | UpdateRetentionPolicyCommand | Aktualisiert die Konfiguration der Aufbewahrungsrichtlinie (Tage, Aktion, Aktivitätsstatus) |
| Query | GetDsrListQuery | Listet alle DSRs mit Paginierung auf, filterbar nach Status/Typ/Vorschrift |
| Query | GetConsentAnalyticsQuery | Aggregiert Einwilligungsstatistiken nach Zweck, Status und Zeitraum |
| Query | GetComplianceDashboardQuery | Gibt ein Übersichts-Dashboard mit Zählungen über alle Compliance-Subsysteme zurück |

## Frontend-Architektur

Das Frontend ist in sechs unabhängige Submodule unter src/modules/compliance/ unterteilt, die jeweils über eigene Domain-, Daten- und Präsentationsschichten verfügen und dem View/ViewModel-Muster folgen.

| Komponente | Responsibility |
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

## API-Endpunkte Übersicht

Alle Endpunkte befinden sich unter /api/v1/compliances/ und erfordern eine Authentifizierung mit der Berechtigung compliance.view.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/regulations` | Listet alle für die Plattform konfigurierten Regulierungsprofile auf | AdminOnly | `compliance_regulations.view` |
| `POST` | `/api/v1/compliance/dsr` | Reicht eine neue Betroffenenanfrage ein (Export, Löschung, Berichtigung, Einschränkung) | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` | Listet alle DSRs mit Paginierung auf, filterbar nach Status/Typ/Vorschrift | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` | Überprüft eine DSR — genehmigen, ablehnen oder mit Lösungsnotizen als abgeschlossen markieren | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/consent` | Erfasst eine neue Einwilligungserteilung mit vollständigen Audit-Metadaten | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/analytics` | Ruft Einwilligungsanalysen ab (Erteilungs-/Widerrufsraten nach Zweck) | AdminOnly | `compliance_consent.view_analytics` |
| `GET` | `/api/v1/compliance/retention` | Listet alle Aufbewahrungsrichtlinien mit Durchsetzungsstatus auf | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention` | Aktualisiert eine Aufbewahrungsrichtlinie (Tage, Aktion, Aktivitätsstatus) | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/data-inventory` | Listet alle Dateninventarelemente auf (DSGVO Artikel 30 RoPA) | AdminOnly | `compliance_data_inventory.view` |
| `GET` | `/api/v1/compliance/reports` | Listet alle Compliance-Berichte mit Status- und Typfiltern auf | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` | Lädt einen generierten Bericht im CSV-, JSON-, XLSX- oder PDF-Format herunter | AdminOnly | `compliance_reports.view` |
| `POST` | `/api/v1/compliance/reports/generate` | Reiht einen neuen asynchronen Job zur Generierung von Compliance-Berichten ein | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/dashboard` | Ruft die Zusammenfassung des Compliance-Dashboards ab (Zählungen, SLA-Status, Warnungen) | AdminOnly | `compliance_dashboard.view` |

## Webhook-Ereignisse

Das Compliance-Modul löst 11 Echtzeit-Webhook-Ereignisse aus, die externe Systeme abonnieren können. Ereignisse werden automatisch über den ComplianceWebhookEventCatalog registriert und über die IWebhookDispatcher-Pipeline versendet.

| Ereignisschlüssel | Kategorie | Beschreibung |
| --- | --- | --- |
| compliance.dsr_submitted | Compliance DSR | Ausgelöst, wenn eine neue Betroffenenanfrage eingereicht wird |
| compliance.dsr_status_changed | Compliance DSR | Ausgelöst, wenn ein DSR-Status wechselt (Ausstehend → In Bearbeitung → Abgeschlossen/Abgelehnt) |
| compliance.dsr_completed | Compliance DSR | Ausgelöst, wenn eine DSR vollständig abgeschlossen ist (Daten exportiert, gelöscht oder berichtigt) |
| compliance.dsr_erasure_confirmed | Compliance DSR | Ausgelöst, wenn eine Löschungs-DSR von einem Admin bestätigt wird (nukleare Aktion) |
| compliance.dsr_cancelled | Compliance DSR | Ausgelöst, wenn eine DSR vor Abschluss abgebrochen wird |
| compliance.consent_granted | Compliance Consent | Ausgelöst, wenn ein Benutzer seine Einwilligung für einen bestimmten Zweck erteilt |
| compliance.consent_withdrawn | Compliance Consent | Ausgelöst, wenn ein Benutzer eine zuvor erteilte Einwilligung widerruft |
| compliance.retention_policy_updated | Compliance Retention | Ausgelöst, wenn die Konfiguration einer Aufbewahrungsrichtlinie aktualisiert wird |
| compliance.retention_execution_completed | Compliance Retention | Ausgelöst, wenn ein Aufbewahrungsdurchsetzungsjob die Ausführung abschließt |
| compliance.report_generated | Compliance Reports | Ausgelöst, wenn die Generierung eines Compliance-Berichts erfolgreich abgeschlossen wurde |
| compliance.report_failed | Compliance Reports | Ausgelöst, wenn die Generierung eines Compliance-Berichts fehlschlägt |

## Schnellstartanleitung

### Step 1: Compliance-Daten einspielen

Führen Sie den Entwicklungs-Seeder aus, um Regulierungsprofile, Muster-Einwilligungszwecke und Aufbewahrungsrichtlinien für Ihre Testumgebung zu füllen.

```bash
scripe db seed --dev -m Compliance
```

### Step 2: Regulierungsprofile konfigurieren

Navigieren Sie im Admin-Panel zu Compliance → Regulations. Aktivieren Sie die Vorschriften, unter denen Ihre Plattform betrieben wird (DSGVO, CCPA, PDPA). Jede Vorschrift definiert die SLA-Fristen und Strafstrukturen, die durchgesetzt werden.

### Step 3: Eine Test-DSR einreichen

Erstellen Sie eine Betroffenenanfrage, um den gesamten Lebenszyklus zu testen. Das System validiert die Anfrage, berechnet die SLA-Frist und stellt sie zur Zuweisung an einen Compliance-Beauftragten bereit.

```json
POST /api/v1/compliance/dsr
{
  "requestType": "Access",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 4: Einwilligung erfassen & Aufbewahrung konfigurieren

Richten Sie Einwilligungszwecke ein (Marketing, Analysen, Dritte) und konfigurieren Sie Aufbewahrungsrichtlinien für jede Datenkategorie. Der Aufbewahrungsdurchsetzungsjob wendet automatisch die konfigurierten Aktionen an, wenn Daten das Aufbewahrungsalter überschreiten.

### Step 5: Compliance-Bericht generieren

Reihen Sie einen asynchronen Compliance-Bericht ein. Der Bericht wird im Hintergrund generiert und erscheint in der Berichtsliste, sobald er fertig ist. Laden Sie ihn im CSV-, JSON-, XLSX- oder PDF-Format herunter.

```json
POST /api/v1/compliance/reports/generate
{
  "reportType": "DSR_Summary",
  "periodStart": "2026-01-01",
  "periodEnd": "2026-05-01"
}
```

## Sicherheitsüberlegungen

Compliance-Daten gehören zu den sensibelsten auf der Plattform. Alle Endpunkte sind durch JWT-Authentifizierung, rollenbasierte Autorisierung und verschlüsselte ID-Übertragung geschützt. Personenbezogene Daten in DSRs und Einwilligungsdatensätzen unterliegen Sicherheitsbeschränkungen auf Feldebene.

> [!WARNING]
> **Datenschutz-Warnung**
> 
> Compliance-Daten enthalten personenbezogene Daten (PII). Stellen Sie sicher, dass geeignete Zugriffskontrollen, Audit-Protokollierung und Datenverschlüsselung konfiguriert sind. Legen Sie niemals rohe Compliance-Endpunkte ohne Authentifizierung offen.

| Empfohlene Praktiken | Zu vermeidende Anti-Patterns |
| --- | --- |
| ✅ Aktivieren Sie die Feldebenen-Sicherheit für PII-Felder in DSR-Antworten | ❌ Legen Sie DSR-Endpunkte niemals ohne AdminOnly-Authentifizierung offen |
| ✅ Konfigurieren Sie Webhook-Secrets für alle Abonnements von Compliance-Ereignissen | ❌ Überspringen Sie niemals die Einwilligungsversionsverfolgung — dies macht den Audit-Trail ungültig |
| ✅ Legen Sie Aufbewahrungsrichtlinien für Compliance-Daten selbst fest (Meta-Compliance) | ❌ Löschen Sie Compliance-Datensätze niemals dauerhaft — verwenden Sie immer Soft-Delete |
| ✅ Überprüfen Sie regelmäßig die Audit-Protokolle auf unbefugte Zugriffsversuche | ❌ Umgehen Sie niemals den Webhook-Dispatcher für Compliance-Ereignisse |

---

## See Also

- [Betroffenenrechte (DSR)](../../technical-docs/18-module-compliance)
- [Einwilligungsverwaltung](../../technical-docs/18-module-compliance)
- [Datenaufbewahrungsrichtlinien](../../technical-docs/18-module-compliance)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/23-infrastructure)

