# [ES] Compliance Module

[ES] The Compliance module is NEXORA's built-in regulatory compliance engine. It helps platform operators and their tenants stay compliant with major data protection laws (GDPR, CCPA, PDPA) through automated tools for managing data subject requests, consent records, retention policies, and generating audit-ready compliance reports.

> [!NOTE]
> **[ES] Compliance Notice**
> 
> [ES] The Compliance module is critical for maintaining regulatory adherence and avoiding fines. Ensure all features are correctly mapped to data processing policies.

## [ES] What is the Compliance Module?

[ES] The Compliance module provides six interconnected sub-systems that cover the full compliance lifecycle. Instead of building compliance tooling from scratch, NEXORA tenants get a production-ready system that tracks, automates, and reports on their data protection obligations.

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

## [ES] Six Sub-Systems

[ES] Each sub-system handles a specific compliance domain:

```mermaid
graph TD
    dsr["[ES] Data Subject Requests (DSR) — Manages rights requests from data subjects (export, erasure, rectification, restriction)."]
    %% dsr: [ES] Handles Subject Requests (Export, Erasure, Rectification)
    consent["[ES] Consent Management — Records, tracks, and audits user consent grants and withdrawals."]
    %% consent: [ES] Immutable tracking of consent states & snapshots
    retention["[ES] Data Retention Policies — Defines how long data is kept and what happens when it expires (delete or anonymize)."]
    %% retention: [ES] Enforces data destruction policies based on age
    inventory["[ES] Data Inventory — A registry of all personal data categories the platform processes."]
    %% inventory: [ES] Maps sensitive PII locations across modules
    reports["[ES] Compliance Reports — Generates async audit-ready reports (GDPR Overview, DSR Summary, Consent Audit, etc.)."]
    %% reports: [ES] Generates RoPA and DPIA compliance reports
    identity["[ES] Identity Module"]
    %% identity: [ES] Provides User/Admin context & Auth
    entitlements["[ES] Entitlements Module"]
    %% entitlements: [ES] Feature-gates compliance capabilities
    identity -->|"[ES] initiates requests"| dsr
    identity -->|"[ES] grants/revokes"| consent
    entitlements -->|"[ES] gates policies"| retention
    inventory -->|"[ES] guides erasure"| dsr
    inventory -->|"[ES] targets data"| retention
    dsr -->|"[ES] audit trails"| reports
    consent -->|"[ES] audit trails"| reports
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

## [ES] Backend Architecture

[ES] The Compliance backend follows the standard NEXORA 3-project module layout (Domain / Application / Infrastructure) with a dedicated ComplianceDbContext and ComplianceController.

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

## [ES] Frontend Architecture

[ES] The frontend is organized as six independent sub-modules under src/modules/compliance/, each with its own domain, data, and presentation layers following the View/ViewModel pattern.

| [ES] Component | [ES] Responsibility |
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

## [ES] API Endpoints Overview

[ES] All endpoints are under /api/v1/compliances/ and require authentication with the compliance.view permission.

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

- [[ES] Data Subject Requests (DSR)](../../technical-docs/09-modules/compliance)
- [[ES] Consent Management](../../technical-docs/09-modules/compliance)
- [[ES] Data Retention Policies](../../technical-docs/09-modules/compliance)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/07-infrastructure)

