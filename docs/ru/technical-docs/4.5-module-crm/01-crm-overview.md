# Коммерческая CRM и двигатель выручки

Мультитенантная платформа коммерческих операций: Клиенты 360, Контекст контактов, Квалификация лидов, 5 стадий сделок с Канбан, Администрирование воронки и Хронология активностей.

Модуль SCRIPE CRM — это центральная коммерческая операционная система для спортивных организаций и владельцев спортивных объектов. Он управляет полным жизненным циклом доходов: от сбора лидов и дедупликации до движения сделок по Канбан-доске и неизменяемого журнала взаимодействий.

## Архитектурные основы и границы системы

Построена на базе .NET 10 Clean Architecture, AstraFlow CQRS и Next.js 16 MVVM с мульт-СУБД изоляцией схем. Согласно инварианту D5/B, отсутствуют физические внешние ключи между модулями; интеграция осуществляется через логические GUID.

### Building Коммерческие клиенты 360

Комплексные профили клиентов, связанные с организациями PartyKernel, с агрегацией объемов сделок.

### Users Контекст контактов и стейкхолдеров

Профили контактов с распределением ролей, привязанные к физическим лицам PartyKernel.

### UserPlus Сбор лидов и двойная конверсия

Мультиканальный сбор заявок с привязкой коллег, суточными лимитами и двумя путями конверсии (Тенант или Сделка).

### TrendingUp 5-этапный жизненный цикл сделок

Строгий процесс продаж с соблюдением инвариантов PD-1—PD-5 и маскированием финансовых данных FLS.

### Kanban Интерактивная доступная Канбан-доска

Визуальная доска сделок с полной поддержкой клавиатуры по WCAG 2.1 AA и оптимистичным откатом при ошибках.

### Sliders Администрирование базовой воронки

Студия настройки воронки продаж тенанта: наименования этапов, порядок перестановок 1..5 и вероятности.

### Activity Рабочее место продаж и хронология

Неизменяемая хронологическая фиксация контактов с делегированием задач в модуль WorkManagement.

## Корневые агрегаты домена и модели

Доменная модель применяет строгие бизнес-правила, точность времени UTC и токены RowVersion Base64.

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

Контролируется 31 правом доступа PBAC, безопасностью строк D4/B и серверным маскированием финансовых полей.

| Resource Area | Permissions | Access Gate & Visibility Scope |
| --- | --- | --- |
| Accounts | crm.accounts.read, create, update, delete, view_financials | D4/B Row-Level Security: Owner / Team / Manager Grant |
| Contacts | crm.contacts.read, create, update, delete | Linked to canonical PartyKernel Person identities |
| Leads | crm.leads.read, create, update, delete, qualify, convert | Deduplication gate, daily intake caps, ABM colleague linking |
| Opportunities | crm.opportunities.read, create, update, stage, close, reopen, view_financials | PD-1..PD-5 pipeline rules, FLS financial figure masking |
| Pipelines | crm.pipelines.read, manage | Single tenant default pipeline invariant, contiguous 1..5 permutations |
| Activities | crm.activities.read, create | Append-only interaction audit timeline, WorkManagement follow-ups |

## Каталог контроллеров REST API CRM

Серверные контроллеры ASP.NET Core, возвращающие стандартизированные ответы по шаблону Result<T>.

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

## Провайдеры модуля, сидеры, права доступа и рабочие области

Интеграция с платформенными основами SCRIPE через специализированные провайдеры и сидеры. Обеспечивает коммерческую изоляцию, квоты, инициализацию ролей и рабочую область crm.

| Subsystem Component | Contract Interface & Implementation | Responsibility & Governance |
| --- | --- | --- |
| Permission Provider | IModulePermissionProvider (CRMPermissionProvider) | Supplies 32 granular permissions (27 route/action + 5 bridge) to global PermissionSeeder. Strictly enforces zero read_all bypass. |
| Feature & Quota Provider | IModuleFeatureProvider (CRMFeatureProvider) | Defines boolean feature gates (CRM.Enabled, CRM.Pipelines.Custom, CRM.ManagerGrants.Enabled, CRM.Activities.Enabled) and quotas (CRM.MaxPipelines, CRM.MaxLeads, CRM.MaxOpportunities). |
| Menu & Workspace Provider | IModuleMenuProvider (CRMMenuProvider) | Registers isolated 'crm' Workspace in primary rail (SortOrder 10, Hue 249) with secondary rail navigation across Leads, Deals, Accounts, Contacts, and Activities. |
| Production Seeder | IModuleSeeder (CRMModuleSeeder) | Idempotently initializes the default commercial pipeline with 5 canonical stages (Discovery, Qualification, SolutionFit, Proposal, Negotiation) across tenant schemas. |
| Development Seeder | IModuleDevDataSeeder (CRMDevDataSeeder) | Seeds deterministic multi-status test data and Ahly SC demo personas for unmocked local development and UAT readiness. |

> [!NOTE]
> Все изменяющие эндпоинты требуют действующий Bearer JWT токен и токен RowVersion для контроля параллелизма.

---

## See Also

- [Коммерческие клиенты 360](../../technical-docs/4.5-module-crm)
- [Контекст контактов и стейкхолдеров](../../technical-docs/4.5-module-crm)
- [Сбор лидов, квалификация и двойная конверсия](../../technical-docs/4.5-module-crm)
- [Жизненный цикл сделок и скорость Канбан](../../technical-docs/4.5-module-crm)
- [Студия администрирования базовой воронки](../../technical-docs/4.5-module-crm)
- [Рабочее место продаж и хронология активностей](../../technical-docs/4.5-module-crm)

