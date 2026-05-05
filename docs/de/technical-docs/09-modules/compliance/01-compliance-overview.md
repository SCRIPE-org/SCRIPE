# Compliance-Modul

GDPR, CCPA und PDPA Compliance-Automatisierung — Richtlinien, DSR-Verarbeitung, Einwilligungsmanagement, Datenaufbewahrung, Inventar und Berichtserstellung.

Das Compliance-Modul ist die integrierte Regulierungs-Engine von NEXORA. Es hilft Betreibern und deren Mandanten, Datenschutzgesetze (GDPR, CCPA, PDPA) durch automatisierte Werkzeuge einzuhalten.

> [!NOTE]
> **Compliance-Hinweis**
> 
> Das Modul ist entscheidend für die Einhaltung gesetzlicher Vorschriften und die Vermeidung von Strafen. Stellen Sie sicher, dass alle Funktionen korrekt den Datenverarbeitungsrichtlinien zugeordnet sind.

## Was ist das Compliance-Modul?

Das Modul bietet sechs miteinander verbundene Subsysteme, die den gesamten Compliance-Lebenszyklus abdecken. Mandanten erhalten ein produktionsbereites System.

### FileText [modules.compliance.overview.featureDsr]

[modules.compliance.overview.featureDsrDesc]

### Shield [modules.compliance.overview.featureConsent]

[modules.compliance.overview.featureConsentDesc]

### Clock [modules.compliance.overview.featureRetention]

[modules.compliance.overview.featureRetentionDesc]

### Database [modules.compliance.overview.featureInventory]

[modules.compliance.overview.featureInventoryDesc]

### BarChart [modules.compliance.overview.featureReports]

[modules.compliance.overview.featureReportsDesc]

### Bell [modules.compliance.overview.featureWebhooks]

[modules.compliance.overview.featureWebhooksDesc]

## Sechs Subsysteme

Jedes Subsystem behandelt eine bestimmte Compliance-Domäne:

```mermaid
graph TD
    dsr["Betroffenenanfragen (DSR) — Verwaltet Anfragen zu Rechten der Betroffenen (Export, Löschung, Berichtigung, Einschränkung)."]
    %% dsr: Verarbeitet Betroffenenanfragen (Export, Löschung, Berichtigung)
    consent["Einwilligungsmanagement — Protokolliert, verfolgt und prüft die Erteilung und den Widerruf von Benutzereinwilligungen."]
    %% consent: Unveränderliche Verfolgung von Einwilligungsstatus und Snapshots
    retention["Datenaufbewahrungsrichtlinien — Definiert, wie lange Daten aufbewahrt werden und was bei Ablauf geschieht (Löschen oder Anonymisieren)."]
    %% retention: Setzt Datenlöschrichtlinien basierend auf dem Alter durch
    inventory["Dateninventar — Ein Register aller personenbezogenen Datenkategorien, die die Plattform verarbeitet."]
    %% inventory: Ordnet sensible PII-Standorte modulübergreदाताओं zu
    reports["Compliance-Berichte — Generiert asynchrone, revisionssichere Berichte (GDPR-Übersicht, DSR-Zusammenfassung usw.)."]
    %% reports: Generiert RoPA- und DPIA-Compliance-Berichte
    identity["Identitätsmodul"]
    %% identity: Bietet Benutzer-/Admin-Kontext und Authentifizierung
    entitlements["Berechtigungsmodul"]
    %% entitlements: Steuert Compliance-Funktionen über Feature-Gates
    identity -->|"initiiert Anfragen"| dsr
    identity -->|"gewährt/widerruft"| consent
    entitlements -->|"steuert Richtlinien"| retention
    inventory -->|"leitet Löschung an"| dsr
    inventory -->|"zielt auf Daten"| retention
    dsr -->|"Audit-Trails"| reports
    consent -->|"Audit-Trails"| reports
```

## [modules.compliance.overview.regulationsTitle]

[modules.compliance.overview.regulationsIntro]

| [modules.compliance.overview.regName] | [modules.compliance.overview.regRegion] | [modules.compliance.overview.regSla] | [modules.compliance.overview.regPenalty] |
| --- | --- | --- | --- |
| GDPR | [modules.compliance.overview.regGdprRegion] | 30 days | €20M / 4% revenue |
| CCPA / CPRA | [modules.compliance.overview.regCcpaRegion] | 45 days | $7,500 / violation |
| LGPD | [modules.compliance.overview.regLgpdRegion] | 15 days | 2% revenue (R$50M cap) |
| POPIA | [modules.compliance.overview.regPopiaRegion] | 30 days | R10M / imprisonment |
| PDPA | [modules.compliance.overview.regPdpaRegion] | 30 days | SGD 1M |

## Backend-Architektur

Folgt dem NEXORA-Standardlayout für 3-Projekt-Module (Domain / Application / Infrastructure) mit ComplianceDbContext.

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

### [modules.compliance.overview.cqrsTitle]

[modules.compliance.overview.cqrsIntro]

| [modules.compliance.overview.cqrsType] | [modules.compliance.overview.cqrsExample] | [modules.compliance.overview.cqrsDesc] |
| --- | --- | --- |
| Command | SubmitDsrCommand | [modules.compliance.overview.cqrsSubmit] |
| Command | ReviewDsrCommand | [modules.compliance.overview.cqrsReview] |
| Command | RecordConsentCommand | [modules.compliance.overview.cqrsConsent] |
| Command | UpdateRetentionPolicyCommand | [modules.compliance.overview.cqrsRetention] |
| Query | GetDsrListQuery | [modules.compliance.overview.cqrsDsrList] |
| Query | GetConsentAnalyticsQuery | [modules.compliance.overview.cqrsConsentAnalytics] |
| Query | GetComplianceDashboardQuery | [modules.compliance.overview.cqrsDashboard] |

## Frontend-Architektur

Organisiert in sechs unabhängigen Submodulen unter src/modules/compliance/, die dem View/ViewModel-Muster folgen.

| Komponente | Verantwortung |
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

## API Endpoints Übersicht

Alle Endpoints befinden sich unter /api/v1/compliances/ und erfordern eine Authentifizierung mit compliance.view.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/regulations` | [modules.compliance.overview.apiRegList] | AdminOnly | `compliance_regulations.view` |
| `POST` | `/api/v1/compliance/dsr` | [modules.compliance.overview.apiDsrSubmit] | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` | [modules.compliance.overview.apiDsrList] | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` | [modules.compliance.overview.apiDsrReview] | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/consent` | [modules.compliance.overview.apiConsentRecord] | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/analytics` | [modules.compliance.overview.apiConsentAnalytics] | AdminOnly | `compliance_consent.view_analytics` |
| `GET` | `/api/v1/compliance/retention` | [modules.compliance.overview.apiRetentionList] | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention` | [modules.compliance.overview.apiRetentionUpdate] | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/data-inventory` | [modules.compliance.overview.apiInventoryList] | AdminOnly | `compliance_data_inventory.view` |
| `GET` | `/api/v1/compliance/reports` | [modules.compliance.overview.apiReportsList] | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` | [modules.compliance.overview.apiReportDownload] | AdminOnly | `compliance_reports.view` |
| `POST` | `/api/v1/compliance/reports/generate` | [modules.compliance.overview.apiReportGenerate] | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/dashboard` | [modules.compliance.overview.apiDashboard] | AdminOnly | `compliance_dashboard.view` |

## [modules.compliance.overview.webhooksTitle]

[modules.compliance.overview.webhooksIntro]

| [modules.compliance.overview.webhookEvent] | [modules.compliance.overview.webhookCategory] | [modules.compliance.overview.webhookDesc] |
| --- | --- | --- |
| compliance.dsr_submitted | Compliance DSR | [modules.compliance.overview.whDsrSubmitted] |
| compliance.dsr_status_changed | Compliance DSR | [modules.compliance.overview.whDsrStatusChanged] |
| compliance.dsr_completed | Compliance DSR | [modules.compliance.overview.whDsrCompleted] |
| compliance.dsr_erasure_confirmed | Compliance DSR | [modules.compliance.overview.whDsrErasure] |
| compliance.dsr_cancelled | Compliance DSR | [modules.compliance.overview.whDsrCancelled] |
| compliance.consent_granted | Compliance Consent | [modules.compliance.overview.whConsentGranted] |
| compliance.consent_withdrawn | Compliance Consent | [modules.compliance.overview.whConsentWithdrawn] |
| compliance.retention_policy_updated | Compliance Retention | [modules.compliance.overview.whRetentionUpdated] |
| compliance.retention_execution_completed | Compliance Retention | [modules.compliance.overview.whRetentionExec] |
| compliance.report_generated | Compliance Reports | [modules.compliance.overview.whReportGenerated] |
| compliance.report_failed | Compliance Reports | [modules.compliance.overview.whReportFailed] |

## [modules.compliance.overview.quickStartTitle]

### Step 1: [modules.compliance.overview.step1Title]

[modules.compliance.overview.step1Content]

```bash
nexora db seed --dev -m Compliance
```

### Step 2: [modules.compliance.overview.step2Title]

[modules.compliance.overview.step2Content]

### Step 3: [modules.compliance.overview.step3Title]

[modules.compliance.overview.step3Content]

```json
POST /api/v1/compliance/dsr
{
  "requestType": "Access",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 4: [modules.compliance.overview.step4Title]

[modules.compliance.overview.step4Content]

### Step 5: [modules.compliance.overview.step5Title]

[modules.compliance.overview.step5Content]

```json
POST /api/v1/compliance/reports/generate
{
  "reportType": "DSR_Summary",
  "periodStart": "2026-01-01",
  "periodEnd": "2026-05-01"
}
```

## [modules.compliance.overview.securityTitle]

[modules.compliance.overview.securityIntro]

> [!WARNING]
> **[modules.compliance.overview.securityWarningTitle]**
> 
> [modules.compliance.overview.securityWarningContent]

| [modules.compliance.overview.secDoTitle] | [modules.compliance.overview.secDontTitle] |
| --- | --- |
| ✅ [modules.compliance.overview.secDo1] | ❌ [modules.compliance.overview.secDont1] |
| ✅ [modules.compliance.overview.secDo2] | ❌ [modules.compliance.overview.secDont2] |
| ✅ [modules.compliance.overview.secDo3] | ❌ [modules.compliance.overview.secDont3] |
| ✅ [modules.compliance.overview.secDo4] | ❌ [modules.compliance.overview.secDont4] |

---

## See Also

- [Betroffenenanfragen (DSR)](../../technical-docs/09-modules/compliance)
- [Einwilligungsmanagement](../../technical-docs/09-modules/compliance)
- [Datenaufbewahrungsrichtlinien](../../technical-docs/09-modules/compliance)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/07-infrastructure)

