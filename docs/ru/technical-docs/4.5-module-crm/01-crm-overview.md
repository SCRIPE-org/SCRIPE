# Коммерческая CRM и Движок Доходов

Мультитенантная платформа коммерческих операций, объединяющая Клиентские счета 360, Контекст контактов, Квалификацию лидов, Развитие сделок с канбан-доской, 2D-студию рабочих процессов, Управление мультивалютными курсами и Хронологию активностей.

Модуль SCRIPE CRM — это центральный коммерческий операционный движок для спортивных организаций, операторов спортивных объектов и профессиональных клубов. Он управляет полным жизненным циклом выручки: от многоканального сбора лидов и дедупликации до динамического продвижения сделок по 1..N стадиям, доступного канбана, 2D-проектирования процессов, мультивалютного учета и неизменяемой истории взаимодействий.

## Архитектурные основы и границы системы

Построен на базе Clean Architecture .NET 10, AstraFlow CQRS и Vite + TanStack Router MVVM с мультитенантной изоляцией баз данных (PostgreSQL 18, SQL Server, Oracle). В соответствии с инвариантом D5/B физические внешние ключи между модулями отсутствуют; взаимодействие осуществляется через логические GUID с модулями PartyKernel, Identity и WorkManagement.

### Building Коммерческие счета 360

Целостные профили клиентов, связанные с организациями PartyKernel, с агрегацией объемов сделок и иерархией контактов.

### Users Контекст контактов и стейкхолдеров

Ролевые контактные лица, сопоставленные с персонами PartyKernel, с указанием ключевого контакта и полномочий.

### UserPlus Сбор лидов и двойная конверсия

Многоканальный прием с ABM-привязкой коллег, суточными лимитами и двумя путями конверсии с защитой от отката.

### TrendingUp Жизненный цикл коммерческих сделок

Строгий процесс продаж по инвариантам PD-1..PD-5, направленным переходам и трехзначному мультивалютному движку.

### Kanban Интерактивная доступная канбан-доска

Высокоскоростная визуальная доска с поддержкой клавиатуры по WCAG 2.1 AA, мультивалютными суммами и оптимистичным откатом.

### Sliders Администрирование воронки по умолчанию

Управление воронкой продаж с динамическими 1..N стадиями, вероятностями успеха и валидаторами выхода со стадий.

### Network Суверенная 2D-студия рабочих процессов

Визуальный 2D-редактор графов с 8-портовыми узлами, ортогональными SVG-стрелками, валидаторами и разделением колонок.

### DollarSign Двухуровневые настройки и мультивалютный движок

Общеорганизационные правила тенанта в сочетании с личными настройками менеджера, курсы валют в реальном времени и базовая оценка.

### Activity Рабочее место менеджера и хронология

Неизменяемый хронологический журнал взаимодействий с бесшовным делегированием задач в WorkManagement.

## Корневые агрегаты домена и модели

Доменная модель обеспечивает соблюдение строгих бизнес-правил, точность UTC и токены конкурентности RowVersion Base64.

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmOpportunity.cs -->
```csharp
public class CrmOpportunity : AuditableEntity<Guid>, ITenantAwareEntity, ICrmScopedRecord, IConcurrencyAwareEntity
{
    public Guid? TenantId { get; set; }
    public string Title { get; set; } = null!;
    public Guid? LeadId { get; set; }
    public Guid? AccountId { get; set; }
    public Guid? PartyId { get; set; } // Required before Proposal / Won (PD-1)
    
    public Guid PipelineId { get; set; }
    public Guid StageId { get; set; }
    public string StageKey { get; set; } = null!;
    public string? LastActiveStageKey { get; set; } // Preserved on close for PD-3 reopen
    
    public Guid? OwnerUserId { get; set; }
    public Guid? OwnerTeamId { get; set; }
    public DealKind DealKind { get; set; } = DealKind.NewBusiness;
    public HqOutcomeKind? HqOutcomeKind { get; set; }
    
    public decimal EstimatedAmount { get; set; } // Protected by FLS masking
    public string CurrencyCode { get; set; } = "SAR";
    public DateTime? TargetCloseDate { get; set; }
    public OpportunityStatus Status { get; set; } = OpportunityStatus.Open;
    public byte[] RowVersion { get; set; } = []; // Concurrency token
}
```

## 5-уровневая безопасность, маскирование FLS и PBAC

Контролируется 32 правами PBAC, безопасностью строк D4/B и серверным маскированием финансовых данных FLS.

| Resource Area | Permissions | Access Gate & Visibility Scope |
| --- | --- | --- |
| Accounts | crm.accounts.read, create, update, delete, view_financials | D4/B Row-Level Security: Owner / Team / Manager Grant |
| Contacts | crm.contacts.read, create, update, delete | Linked to canonical PartyKernel Person identities |
| Leads | crm.leads.read, create, update, delete, qualify, convert | Deduplication gate, daily intake caps, ABM colleague linking |
| Opportunities | crm.opportunities.read, create, update, stage, close, reopen, view_financials | PD-1..PD-5 pipeline rules, FLS financial figure masking |
| Pipelines | crm.pipelines.read, manage | Single tenant default pipeline invariant, contiguous 1..5 permutations |
| Activities | crm.activities.read, create | Append-only interaction audit timeline, WorkManagement follow-ups |

## Каталог контроллеров REST API CRM

Контроллеры ASP.NET Core, возвращающие стандартизированные ответы Result<T> в соответствии с RFC-7807.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/opportunities | [crm.opportunities.read] | List CRM opportunities with pagination, search, status, and stage filters under D4/B visibility |
| POST | /api/v1/crm/opportunities | [crm.opportunities.create] | Create a qualified commercial opportunity adhering to PD-1 and currency rules |
| PUT | /api/v1/crm/opportunities/{id}/stage | [crm.opportunities.stage] | Advance or transition opportunity stage with RowVersion concurrency guard (PD-2) |
| POST | /api/v1/crm/opportunities/{id}/close-won | [crm.opportunities.close] | Close opportunity as Won enforcing verified PartyId (PD-1, PD-4) |
| POST | /api/v1/crm/opportunities/{id}/reopen | [crm.opportunities.reopen] | Reopen terminal opportunity restoring exact LastActiveStageKey (PD-3) |
| GET | /api/v1/crm/accounts/{id} | [crm.accounts.read] | Retrieve comprehensive 360-degree commercial account details with FLS projection |
| GET | /api/v1/crm/pipelines/default | [crm.pipelines.read] | Retrieve tenant default commercial pipeline definition with 5 canonical stages |
| PUT | /api/v1/crm/pipelines/default | [crm.pipelines.manage] | Update default pipeline stage order, win probabilities, and labels in PostgreSQL |
| GET | /api/v1/crm/activities | [crm.activities.read] | Query chronological sales interaction timeline filtered by account or opportunity |
| POST | /api/v1/crm/activities | [crm.activities.create] | Log append-only sales touchpoint and optionally delegate follow-up task to WorkManagement |

## Провайдеры модуля, сидеры и рабочие пространства

Интеграция с платформой SCRIPE через провайдеры и сидеры для изоляции данных и квот.

| Subsystem Component | Contract Interface & Implementation | Responsibility & Governance |
| --- | --- | --- |
| Permission Provider | IModulePermissionProvider (CRMPermissionProvider) | Supplies 32 granular permissions (27 route/action + 5 bridge) to global PermissionSeeder. Strictly enforces zero read_all bypass. |
| Feature & Quota Provider | IModuleFeatureProvider (CRMFeatureProvider) | Defines boolean feature gates (CRM.Enabled, CRM.Pipelines.Custom, CRM.ManagerGrants.Enabled, CRM.Activities.Enabled) and quotas (CRM.MaxPipelines, CRM.MaxLeads, CRM.MaxOpportunities). |
| Menu & Workspace Provider | IModuleMenuProvider (CRMMenuProvider) | Registers isolated 'crm' Workspace in primary rail (SortOrder 10, Hue 249) with secondary rail navigation across Leads, Deals, Accounts, Contacts, and Activities. |
| Production Seeder | IModuleSeeder (CRMModuleSeeder) | Idempotently initializes the default commercial pipeline with 5 canonical stages (Discovery, Qualification, SolutionFit, Proposal, Negotiation) across tenant schemas. |
| Development Seeder | IModuleDevDataSeeder (CRMDevDataSeeder) | Seeds deterministic multi-status test data and Ahly SC demo personas for unmocked local development and UAT readiness. |

> [!NOTE]
> Все мутирующие эндпоинты требуют валидных токенов Bearer JWT и токенов RowVersion.

---

## See Also

- [Коммерческие счета 360](../../technical-docs/4.5-module-crm)
- [Контекст контактов и стейкхолдеров](../../technical-docs/4.5-module-crm)
- [Прием лидов, квалификация и двойная конверсия](../../technical-docs/4.5-module-crm)
- [Жизненный цикл сделок и скорость канбана](../../technical-docs/4.5-module-crm)
- [Студия администрирования воронки по умолчанию](../../technical-docs/4.5-module-crm)
- [Суверенная 2D-студия рабочих процессов и динамический движок](../../technical-docs/4.5-module-crm)
- [Управление CRM, двухуровневые настройки и движок FX](../../technical-docs/4.5-module-crm)
- [Рабочее место менеджера и хронология активностей](../../technical-docs/4.5-module-crm)

