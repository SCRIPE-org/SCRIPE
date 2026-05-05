# Модуль соответствия (Compliance)

Автоматизация соответствия GDPR, CCPA и PDPA — профили регламентов, обработка запросов субъектов данных (DSR), управление согласием, хранение данных, инвентаризация и генерация отчетов.

Модуль Compliance — это встроенная система соблюдения нормативных требований NEXORA. Она помогает операторам платформы и их арендаторам соблюдать основные законы о защите данных (GDPR, CCPA, PDPA) с помощью автоматизированных инструментов для управления запросами субъектов данных, записями согласий, политиками хранения и создания отчетов, готовых к аудиту.

> [!NOTE]
> **Уведомление о соответствии**
> 
> Модуль Compliance критически важен для соблюдения нормативных требований и избежания штрафов. Убедитесь, что все функции правильно сопоставлены с политиками обработки данных.

## Что такое модуль Compliance?

Модуль Compliance предоставляет шесть взаимосвязанных подсистем, охватывающих весь жизненный цикл соблюдения требований. Вместо создания инструментов с нуля арендаторы NEXORA получают готовую систему, которая отслеживает, автоматизирует и отчитывается по их обязательствам по защите данных.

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

## Шесть подсистем

Каждая подсистема обрабатывает определенную область соответствия:

```mermaid
graph TD
    dsr["Запросы субъектов данных (DSR) — Управляет запросами на реализацию прав от субъектов данных (экспорт, удаление, исправление, ограничение)."]
    %% dsr: Обрабатывает запросы субъектов (экспорт, удаление, исправление)
    consent["Управление согласием — Записывает, отслеживает и проверяет предоставление и отзыв согласия пользователя."]
    %% consent: Неизменяемое отслеживание состояний согласия и снимков
    retention["Политики хранения данных — Определяет, как долго хранятся данные и что происходит по истечении срока (удаление или анонимизация)."]
    %% retention: Обеспечивает политики уничтожения данных на основе возраста
    inventory["Инвентаризация данных — Реестр всех категорий персональных данных, обрабатываемых платформой."]
    %% inventory: Сопоставляет места хранения конфиденциальных персональных данных
    reports["Отчеты о соответствии — Генерирует готовые к аудиту отчеты в асинхронном режиме (обзор GDPR, сводка DSR, аудит согласия и т.д.)."]
    %% reports: Создает отчеты о соответствии RoPA и DPIA
    identity["Модуль идентификации"]
    %% identity: Обеспечивает контекст Пользователь/Админ и авторизацию
    entitlements["Модуль прав доступа"]
    %% entitlements: Ограничивает возможности соответствия через функции
    identity -->|"инициирует запросы"| dsr
    identity -->|"предоставляет/отзывает"| consent
    entitlements -->|"контролирует политики"| retention
    inventory -->|"направляет удаление"| dsr
    inventory -->|"целевые данные"| retention
    dsr -->|"журналы аудита"| reports
    consent -->|"журналы аудита"| reports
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

## Архитектура бэкенда

Бэкенд Compliance следует стандартной 3-проектной структуре модуля NEXORA (Domain / Application / Infrastructure) с выделенными ComplianceDbContext и ComplianceController.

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

## Архитектура фронтенда

Фронтенд организован в виде шести независимых подмодулей в src/modules/compliance/, каждый со своими уровнями Domain, Data и Presentation в соответствии с паттерном View/ViewModel.

| Компонент | Ответственность |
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

## Обзор API Endpoint

Все эндпоинты находятся в /api/v1/compliances/ и требуют аутентификации с разрешением compliance.view.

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

- [Запросы субъектов данных (DSR)](../../technical-docs/09-modules/compliance)
- [Управление согласием](../../technical-docs/09-modules/compliance)
- [Политики хранения данных](../../technical-docs/09-modules/compliance)
- [Фоновые задачи (Background Jobs)](../../technical-docs/07-infrastructure)

