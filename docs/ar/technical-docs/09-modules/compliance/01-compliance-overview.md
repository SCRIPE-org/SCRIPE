# وحدة الامتثال

أتمتة الامتثال لـ GDPR وCCPA وPDPA — بروفايلات اللوائح، إدارة طلبات الموضوعات، الموافقة، الاحتفاظ بالبيانات، الجرد، وإنشاء التقارير.

وحدة الامتثال هي محرك الامتثال التنظيمي المدمج في SCRIPE. تساعد مشغلي المنصة ووحدةيهم على الالتزام بأبرز قوانين حماية البيانات (GDPR وCCPA وPDPA) من خلال أدوات مؤتمتة لإدارة طلبات الموضوعات وسجلات الموافقة وسياسات الاحتفاظ وإنشاء تقارير جاهزة للتدقيق.

> [!NOTE]
> **ملاحظة الامتثال**
> 
> تعتبر وحدة الامتثال حاسمة للحفاظ على الالتزام التنظيمي وتجنب الغرامات. تأكد من ربط جميع الميزات بشكل صحيح بسياسات معالجة البيانات.

## ما هي وحدة الامتثال؟

توفر وحدة الامتثال ستة أنظمة فرعية مترابطة تغطي دورة حياة الامتثال الكاملة. بدلاً من بناء أدوات الامتثال من الصفر، يحصل وحدةو SCRIPE على نظام جاهز للإنتاج يتتبع ويؤتمت ويُعلم عن التزاماتهم بحماية البيانات.

### FileText طلبات حقوق أصحاب البيانات

يعالج طلبات أصحاب البيانات بما في ذلك التصدير، الحذف، التصحيح، والتقييد مع تتبع كامل لدورة الحياة ومراقبة اتفاقية مستوى الخدمة.

### Shield إدارة الموافقة

تتبع غير قابل للتغيير لحالات الموافقة، اللقطات، ومسارات التدقيق للامتثال للمادة 6 من GDPR وCCPA.

### Clock سياسات الاحتفاظ

يفرض سياسات إتلاف البيانات بناءً على فترات احتفاظ قابلة للتكوين مع إجراءات حذف أو إخفاء هوية مؤتمتة.

### Database جرد البيانات

يعين مواقع معلومات تحديد الهوية الشخصية (PII) الحساسة عبر الوحدات — مطلوب لسجلات أنشطة المعالجة (RoPA) بموجب المادة 30 من GDPR.

### BarChart تقارير الامتثال

يولد تقارير غير متزامنة جاهزة للتدقيق (نظرة عامة على GDPR، ملخص DSR، تدقيق الموافقة، تحليل الاحتفاظ، تصدير جرد البيانات).

### Bell أحداث الويب هوك

11 حدث ويب هوك في الوقت الفعلي تغطي دورة حياة DSR، تغييرات الموافقة، فرض الاحتفاظ، وإنشاء التقارير.

## ستة أنظمة فرعية

يتعامل كل نظام فرعي مع مجال امتثال محدد:

```mermaid
graph TD
    dsr["طلبات موضوع البيانات (DSR) — تدير طلبات الحقوق من أصحاب البيانات (تصدير، حذف، تصحيح، تقييد)."]
    %% dsr: يتعامل مع طلبات الموضوع (التصدير، الحذف، التصحيح)
    consent["إدارة الموافقة — تسجل وتتتبع وتدقق منح الموافقة وسحبها من المستخدمين."]
    %% consent: تتبع غير قابل للتغيير لحالات الموافقة واللقطات
    retention["سياسات الاحتفاظ بالبيانات — تحدد المدة التي يتم فيها الاحتفاظ بالبيانات وما يحدث عند انتهائها (حذف أو إخفاء هوية)."]
    %% retention: يفرض سياسات إتلاف البيانات بناءً على العمر
    inventory["جرد البيانات — سجل لجميع فئات البيانات الشخصية التي تعالجها المنصة."]
    %% inventory: يعين مواقع معلومات تحديد الهوية الشخصية الحساسة عبر الوحدات
    reports["تقارير الامتثال — تنشئ تقارير غير متزامنة جاهزة للتدقيق (نظرة عامة على GDPR، ملخص DSR، تدقيق الموافقة، إلخ)."]
    %% reports: يولد تقارير امتثال سجلات أنشطة المعالجة وتقييم تأثير حماية البيانات
    identity["وحدة الهوية"]
    %% identity: يوفر سياق المستخدم/المسؤول والمصادقة
    entitlements["وحدة الاستحقاقات"]
    %% entitlements: يتحكم في قدرات الامتثال عبر الميزات
    identity -->|"يبدأ الطلبات"| dsr
    identity -->|"يمنح/يلغي"| consent
    entitlements -->|"يتحكم في السياسات"| retention
    inventory -->|"يوجه الحذف"| dsr
    inventory -->|"يستهدف البيانات"| retention
    dsr -->|"مسارات التدقيق"| reports
    consent -->|"مسارات التدقيق"| reports
```

## اللوائح المدعومة

تدعم وحدة الامتثال في SCRIPE فرض لوائح حماية البيانات الرئيسية التالية. يتم إعداد كل لائحة مسبقاً بمواعيد SLA وهياكل العقوبات الخاصة بها.

| اللائحة | المنطقة / الولاية القضائية | اتفاقية مستوى الخدمة للاستجابة | العقوبة القصوى |
| --- | --- | --- | --- |
| GDPR | الاتحاد الأوروبي (EU/EEA) | 30 days | €20M / 4% revenue |
| CCPA / CPRA | كاليفورنيا، الولايات المتحدة الأمريكية | 45 days | $7,500 / violation |
| LGPD | البرازيل | 15 days | 2% revenue (R$50M cap) |
| POPIA | جنوب أفريقيا | 30 days | R10M / imprisonment |
| PDPA | سنغافورة | 30 days | SGD 1M |

## معمارية الخلفية

تتبع خلفية الامتثال تخطيط وحدة SCRIPE القياسي ذي 3 مشاريع (النطاق / التطبيق / البنية التحتية) مع ComplianceDbContext وComplianceController مخصصين.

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

### أوامر واستعلامات CQRS

تستخدم وحدة الامتثال نمط CQRS للوسيط القياسي في SCRIPE. تتعامل الأوامر مع عمليات الكتابة وتتعامل الاستعلامات مع عمليات القراءة، ولكل منها مدققات FluentValidation مخصصة.

| النوع | المعالج | الوصف |
| --- | --- | --- |
| Command | SubmitDsrCommand | يرسل طلباً جديداً لموضوع البيانات مع التحقق وحساب اتفاقية مستوى الخدمة |
| Command | ReviewDsrCommand | يراجع ويحدث حالة طلب DSR (موافقة، رفض، اكتمال) |
| Command | RecordConsentCommand | يسجل منح الموافقة مع بيانات وصفية كاملة للتدقيق (IP، وكيل المستخدم، الإصدار) |
| Command | UpdateRetentionPolicyCommand | يحدث تكوين سياسة الاحتفاظ (الأيام، الإجراء، حالة النشاط) |
| Query | GetDsrListQuery | يسرد جميع طلبات DSR مع ترقيم الصفحات، والتصفية حسب الحالة/النوع/اللائحة |
| Query | GetConsentAnalyticsQuery | يجمع إحصاءات الموافقة حسب الغرض، الحالة، والفترة الزمنية |
| Query | GetComplianceDashboardQuery | يعيد لوحة معلومات ملخصة تحتوي على الأعداد عبر جميع الأنظمة الفرعية للامتثال |

## معمارية الواجهة الأمامية

تُنظَّم الواجهة الأمامية كستة وحدات فرعية مستقلة ضمن src/modules/compliance/، كل منها مع طبقاتها الخاصة للنطاق والبيانات والعرض.

| المكون | المسؤولية |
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

## نظرة عامة على نقاط نهاية API

جميع نقاط النهاية تحت /api/v1/compliances/ وتتطلب المصادقة بصلاحية compliance.view.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/regulations` | يسرد جميع بروفايلات اللوائح المكونة للمنصة | AdminOnly | `compliance_regulations.view` |
| `POST` | `/api/v1/compliance/dsr` | إرسال طلب موضوع بيانات جديد (تصدير، حذف، تصحيح، تقييد) | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` | سرد جميع طلبات DSR مع ترقيم الصفحات، والتصفية حسب الحالة/النوع/اللائحة | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` | مراجعة DSR — الموافقة، الرفض، أو وضع علامة مكتمل مع ملاحظات الحل | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/consent` | تسجيل منح موافقة جديد مع بيانات وصفية كاملة للتدقيق | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/analytics` | استرداد تحليلات الموافقة (معدلات المنح/السحب حسب الغرض) | AdminOnly | `compliance_consent.view_analytics` |
| `GET` | `/api/v1/compliance/retention` | سرد جميع سياسات الاحتفاظ مع حالة الفرض | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention` | تحديث سياسة الاحتفاظ (الأيام، الإجراء، حالة النشاط) | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/data-inventory` | سرد جميع عناصر جرد البيانات (RoPA بموجب المادة 30 من GDPR) | AdminOnly | `compliance_data_inventory.view` |
| `GET` | `/api/v1/compliance/reports` | سرد جميع تقارير الامتثال مع فلاتر الحالة والنوع | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` | تنزيل تقرير تم إنشاؤه بصيغة CSV أو JSON أو XLSX أو PDF | AdminOnly | `compliance_reports.view` |
| `POST` | `/api/v1/compliance/reports/generate` | وضع مهمة جديدة لإنشاء تقرير امتثال غير متزامن في قائمة الانتظار | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/dashboard` | استرداد ملخص لوحة معلومات الامتثال (الأعداد، حالة SLA، التنبيهات) | AdminOnly | `compliance_dashboard.view` |

## أحداث الويب هوك

تطلق وحدة الامتثال 11 حدث ويب هوك في الوقت الفعلي يمكن للأنظمة الخارجية الاشتراك فيها. يتم تسجيل الأحداث تلقائياً عبر ComplianceWebhookEventCatalog وتوزيعها من خلال خط أنابيب IWebhookDispatcher.

| مفتاح الحدث | الفئة | الوصف |
| --- | --- | --- |
| compliance.dsr_submitted | Compliance DSR | يتم إطلاقه عند تقديم طلب موضوع بيانات جديد |
| compliance.dsr_status_changed | Compliance DSR | يتم إطلاقه عند انتقال حالة DSR (قيد الانتظار ← قيد المعالجة ← مكتمل/مرفوض) |
| compliance.dsr_completed | Compliance DSR | يتم إطلاقه عند اكتمال DSR بالكامل (تصدير البيانات، حذفها، أو تصحيحها) |
| compliance.dsr_erasure_confirmed | Compliance DSR | يتم إطلاقه عند تأكيد طلب حذف DSR من قبل المسؤول (إجراء نووي) |
| compliance.dsr_cancelled | Compliance DSR | يتم إطلاقه عند إلغاء DSR قبل اكتماله |
| compliance.consent_granted | Compliance Consent | يتم إطلاقه عندما يمنح المستخدم الموافقة لغرض معين |
| compliance.consent_withdrawn | Compliance Consent | يتم إطلاقه عندما يسحب المستخدم موافقة ممنوحة مسبقاً |
| compliance.retention_policy_updated | Compliance Retention | يتم إطلاقه عند تحديث تكوين سياسة الاحتفاظ |
| compliance.retention_execution_completed | Compliance Retention | يتم إطلاقه عند اكتمال تنفيذ مهمة فرض الاحتفاظ |
| compliance.report_generated | Compliance Reports | يتم إطلاقه عند اكتمال إنشاء تقرير الامتثال بنجاح |
| compliance.report_failed | Compliance Reports | يتم إطلاقه عند فشل إنشاء تقرير الامتثال |

## دليل البدء السريع

### Step 1: تهيئة بيانات الامتثال

قم بتشغيل أداة التهيئة للتطوير لملء بروفايلات اللوائح، وأغراض الموافقة النموذجية، وسياسات الاحتفاظ لبيئة الاختبار الخاصة بك.

```bash
scripe db seed --dev -m Compliance
```

### Step 2: تكوين بروفايلات اللوائح

انتقل إلى الامتثال ← اللوائح في لوحة التحكم. قم بتمكين اللوائح التي تعمل منصتك بموجبها (GDPR، CCPA، PDPA). تحدد كل لائحة مواعيد SLA وهياكل العقوبات التي سيتم تطبيقها.

### Step 3: تقديم طلب DSR تجريبي

أنشئ طلب موضوع بيانات لاختبار دورة الحياة الكاملة. سيقوم النظام بالتحقق من الطلب، وحساب الموعد النهائي لاتفاقية مستوى الخدمة، وجعله متاحاً للتعيين لمسؤول الامتثال.

```json
POST /api/v1/compliance/dsr
{
  "requestType": "Access",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 4: تسجيل الموافقة وتكوين الاحتفاظ

قم بإعداد أغراض الموافقة (التسويق، التحليلات، الطرف الثالث) وتكوين سياسات الاحتفاظ لكل فئة بيانات. ستقوم مهمة فرض الاحتفاظ تلقائياً بتطبيق الإجراءات المكونة عندما تتقادم البيانات وتتجاوز فترة الاحتفاظ.

### Step 5: إنشاء تقرير امتثال

ضع تقرير امتثال غير متزامن في قائمة الانتظار. سيتم إنشاء التقرير في الخلفية ويظهر في قائمة التقارير بمجرد جاهزيته. قم بتنزيله بصيغة CSV أو JSON أو XLSX أو PDF.

```json
POST /api/v1/compliance/reports/generate
{
  "reportType": "DSR_Summary",
  "periodStart": "2026-01-01",
  "periodEnd": "2026-05-01"
}
```

## الاعتبارات الأمنية

بيانات الامتثال هي من بين البيانات الأكثر حساسية في المنصة. جميع نقاط النهاية محمية بمصادقة JWT، والترخيص المستند إلى الأدوار، وتشفير المعرفات أثناء الانتقال. تخضع البيانات الشخصية في طلبات DSR وسجلات الموافقة لقيود أمنية على مستوى الحقل.

> [!WARNING]
> **تحذير حماية البيانات**
> 
> تحتوي بيانات الامتثال على معلومات تحديد الهوية الشخصية (PII). تأكد من تكوين ضوابط الوصول المناسبة، وتسجيل التدقيق، وتشفير البيانات. لا تكشف أبداً عن نقاط نهاية الامتثال الخام بدون مصادقة.

| الممارسات الموصى بها | الأنماط المضادة لتجنبها |
| --- | --- |
| ✅ تمكين الأمن على مستوى الحقل لحقول PII في استجابات DSR | ❌ لا تكشف أبداً عن نقاط نهاية DSR بدون مصادقة المسؤول فقط (AdminOnly) |
| ✅ تكوين أسرار الويب هوك لجميع اشتراكات أحداث الامتثال | ❌ لا تتجاهل أبداً تتبع إصدار الموافقة — فهذا يبطل مسار التدقيق |
| ✅ تعيين سياسات الاحتفاظ لبيانات الامتثال نفسها (الامتثال الفوقي) | ❌ لا تحذف أبداً سجلات الامتثال نهائياً — استخدم دائماً الحذف الناعم |
| ✅ مراجعة سجلات التدقيق بانتظام للكشف عن محاولات الوصول غير المصرح بها | ❌ لا تتجاوز أبداً موزع الويب هوك لأحداث الامتثال |

---

## See Also

- [طلبات موضوع البيانات (DSR)](../../technical-docs/09-modules/compliance)
- [إدارة الموافقة](../../technical-docs/09-modules/compliance)
- [سياسات الاحتفاظ بالبيانات](../../technical-docs/09-modules/compliance)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/07-infrastructure)

