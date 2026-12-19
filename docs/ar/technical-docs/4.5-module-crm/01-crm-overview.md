# إدارة علاقات العملاء والصفقات التجارية ومحرك الإيرادات

منصة العمليات التجارية متعددة المستأجرين التي توحد الحسابات التجارية 360، وسياق جهات الاتصال، وتأهيل العملاء المحتملين، وإدارة الصفقات مع لوحة كانبان التفاعلية، واستوديو مسار العمل ثنائي الأبعاد، وإعدادات الحوكمة متعددة العملات وسجل الأنشطة.

تعد وحدة إدارة علاقات العملاء (SCRIPE CRM) المحرك التجاري المركزي المصمم للمؤسسات الرياضية ومشغلي المنشآت والأندية الاحترافية. تدير دورة حياة الإيرادات الشاملة بدءاً من التقاط العملاء المحتملين عبر قنوات متعددة ومنع التكرار والتحقق من الهوية، وصولاً إلى مسار الصفقات الديناميكي المتعدد (1..N)، ولوحة كانبان المتوافقة مع معايير الوصول، واستوديو رسم مسارات العمل ثنائي الأبعاد، وإدارة الحوكمة المزدوجة، وحسابات أسعار الصرف المتعددة، وتتبع سجل الأنشطة والاتصالات غير القابل للتعديل.

## الأسس المعمارية وحدود النظام

تم بناؤها وفق العمارة النظيفة لـ .NET 10 ونمط AstraFlow CQRS وإطار Vite + TanStack Router MVVM وعزل المخططات لقواعد البيانات المتعددة (بيئة تشغيل PostgreSQL 18 الحية، وSQL Server، وOracle). التزاماً بالمعيار الأساسي D5/B، لا تحتوي الوحدة على أي مفاتيح أجنبية فعلية عبر الوحدات، بل تعتمد عقود GUID المنطقية مع نواة الأطراف (PartyKernel) والهوية (Identity) وإدارة المهام (WorkManagement).

### Building الحسابات التجارية 360

ملفات متكاملة 360 درجة للعملاء التجاريين مرتبطة بكيانات المنظمات في PartyKernel مع تجميع قيم الصفقات وعددها وشجرة جهات الاتصال.

### Users سياق جهات الاتصال وأصحاب المصلحة

ملفات جهات الاتصال مع أدوار الصفقات وربطها بالأشخاص في PartyKernel وتحديد جهة الاتصال التجارية الرئيسية وقنوات التواصل.

### UserPlus التقاط العملاء المحتملين والتحويل المزدوج

استقبال العملاء المحتملين مع ربط الزملاء وفق تسويق الحسابات (ABM)، وحدود الاستقبال اليومية، وبوابات التحقق، ومساري تحويل (إنشاء مستأجر جديد مقابل فتح صفقة تجارية مع حماية قفل التراجع).

### TrendingUp دورة حياة الصفقات التجارية

إدارة صارمة للصفقات مع إنفاذ قواعد PD-1 للتحقق من الطرف، وPD-2 للانتقال عبر الرسم الموجه، وPD-3 للاحتفاظ بحالة إعادة الفتح، وPD-4 لنتائج الإغلاق المفصولة، وPD-5 لمحرك تسعير الصرف ثلاثي القيم.

### Kanban لوحة كانبان تفاعلية قابلة للوصول

لوحة بصرية سريعة للصفقات مع دعم كامل للوحة المفاتيح وفق معايير WCAG 2.1 AA، وسحب وإفلات، وتجميع قيم العملات برأس الأعمدة، وتراجع فوري متفائل عند رفض الخادم.

### Sliders إدارة مسار المبيعات الافتراضي

حوكمة مسار المبيعات للمراحل الديناميكية (1..N)، ونسب احتمالية الفوز، وبوابات التحقق عند الخروج، وسلامة الانتقالات الموجهة.

### Network استوديو مسار العمل ثنائي الأبعاد

محرر رسومي تفاعلي ثنائي الأبعاد مع عُقد ربط بـ 8 منافذ، ومسارات متعامدة بأسهم موجهة، وبوابات شروط الخروج، وربط الحقول المخصصة، وفصل تخطيط أعمدة اللوحة.

### DollarSign حوكمة الإعدادات المزدوجة ومحرك الصرف المتعدد

حوكمة تنظيمية على مستوى المستأجر مقترنة بتفضيلات العرض لممثلي المبيعات، مع تتبع ثلاثي القيم لأسعار الصرف وتوحيد العملة الأساسية.

### Activity مكتب تنفيذ المبيعات والجدول الزمني

تسجيل زمني غير قابل للتعديل للتفاعلات (مكالمات، اجتماعات، بريد، مهام، ملاحظات) وتفويض سلس لمهام المتابعة إلى إدارة العمل.

## جذور التجميع ونماذج المجال الأساسية

ينفذ نموذج المجال قواعد عمل صارمة، وتوقيت UTC دقيق، ورموز RowVersion المتزامنة بترميز Base64، وأمان السجلات على مستوى الصف D4/B.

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

## أمان خماسي الطبقات وحجب الحقول وصلاحيات PBAC

تخضع لـ 32 صلاحية دقيقة عبر 7 موارد، وأمان D4/B (المالك، الفريق، منح المديرين)، وحجب أمان الحقول (FLS) للأرقام المالية للمستخدمين غير المصرح لهم.

| Resource Area | Permissions | Access Gate & Visibility Scope |
| --- | --- | --- |
| Accounts | crm.accounts.read, create, update, delete, view_financials | D4/B Row-Level Security: Owner / Team / Manager Grant |
| Contacts | crm.contacts.read, create, update, delete | Linked to canonical PartyKernel Person identities |
| Leads | crm.leads.read, create, update, delete, qualify, convert | Deduplication gate, daily intake caps, ABM colleague linking |
| Opportunities | crm.opportunities.read, create, update, stage, close, reopen, view_financials | PD-1..PD-5 pipeline rules, FLS financial figure masking |
| Pipelines | crm.pipelines.read, manage | Single tenant default pipeline invariant, contiguous 1..5 permutations |
| Activities | crm.activities.read, create | Append-only interaction audit timeline, WorkManagement follow-ups |

## دليل وحدات تحكم واجهة برمجة التطبيقات REST

وحدات تحكم ASP.NET Core تعيد مغلفات موحدة عبر نمط Result<T> مع تفاصيل المشكلات القياسية RFC-7807.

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

## مزودو الوحدة والمغذيات وبيئة العمل والحصص

التكامل مع أسس منصة سكريت عبر المزودين والمغذيات المتخصصة. يضمن عزل العمليات التجارية وإدارة الحصص وتهيئة الأدوار وقائمة مساحة العمل المعزولة.

| Subsystem Component | Contract Interface & Implementation | Responsibility & Governance |
| --- | --- | --- |
| Permission Provider | IModulePermissionProvider (CRMPermissionProvider) | Supplies 32 granular permissions (27 route/action + 5 bridge) to global PermissionSeeder. Strictly enforces zero read_all bypass. |
| Feature & Quota Provider | IModuleFeatureProvider (CRMFeatureProvider) | Defines boolean feature gates (CRM.Enabled, CRM.Pipelines.Custom, CRM.ManagerGrants.Enabled, CRM.Activities.Enabled) and quotas (CRM.MaxPipelines, CRM.MaxLeads, CRM.MaxOpportunities). |
| Menu & Workspace Provider | IModuleMenuProvider (CRMMenuProvider) | Registers isolated 'crm' Workspace in primary rail (SortOrder 10, Hue 249) with secondary rail navigation across Leads, Deals, Accounts, Contacts, and Activities. |
| Production Seeder | IModuleSeeder (CRMModuleSeeder) | Idempotently initializes the default commercial pipeline with 5 canonical stages (Discovery, Qualification, SolutionFit, Proposal, Negotiation) across tenant schemas. |
| Development Seeder | IModuleDevDataSeeder (CRMDevDataSeeder) | Seeds deterministic multi-status test data and Ahly SC demo personas for unmocked local development and UAT readiness. |

> [!NOTE]
> تتطلب جميع نقاط النهاية المعدلة رموز Bearer JWT صالحة، وحل سياق المستأجر، ورموز التزامن Base64 RowVersion عند الانطباق.

---

## See Also

- [الحسابات التجارية 360](../../technical-docs/4.5-module-crm)
- [سياق جهات الاتصال وأصحاب المصلحة](../../technical-docs/4.5-module-crm)
- [التقاط العملاء المحتملين وتأهيلهم والتحويل المزدوج](../../technical-docs/4.5-module-crm)
- [دورة حياة الصفقات وسرعة لوحة كانبان](../../technical-docs/4.5-module-crm)
- [استوديو إدارة مسار المبيعات الافتراضي للمستأجر](../../technical-docs/4.5-module-crm)
- [استوديو مسار العمل ثنائي الأبعاد ومحرك المسار الديناميكي](../../technical-docs/4.5-module-crm)
- [حوكمة إعدادات CRM المزدوجة ومحرك العملات المتعددة](../../technical-docs/4.5-module-crm)
- [مكتب تنفيذ المبيعات والجدول الزمني](../../technical-docs/4.5-module-crm)

