# محرك تحليلات الإيرادات

ذكاء إيرادات بمستوى BI مع لوحة تحكم من 7 علامات تبويب، مؤشرات أداء لحظية، تحليل الأفواج، نمذجة القيمة الدائمة، التنبؤ بالإيرادات، تقييم صحة المستأجرين، وتسليم تقارير PDF تلقائية.

يوفر محرك تحليلات الإيرادات ذكاءً مالياً شاملاً لمنصة SaaS الخاصة بك. يجمع بيانات الاشتراكات من جميع المستأجرين في مؤشرات أداء قابلة للتنفيذ، وعروض بصرية للاتجاهات، ونماذج تنبؤية. تقوم المهام الخلفية الليلية بتصوير جميع المقاييس، وحساب درجات صحة المستأجرين، وإنشاء التقارير المجدولة — مما يوفر مجموعة تحليلات كاملة بمستوى BI دون أدوات خارجية.

## نظرة عامة على المؤشرات

يتم حساب ثمانية مؤشرات أداء أساسية في الوقت الفعلي من بيانات الاشتراكات والمدفوعات. يدعم كل مؤشر تصفية نطاق التاريخ، والمقارنة بين الفترات، والتفصيل حسب الإصدار أو المستأجر.

| KPI | Formula | Description |
| --- | --- | --- |
| MRR | Sum of active monthly-normalized revenue | Monthly Recurring Revenue |
| ARR | MRR × 12 | Annual Recurring Revenue |
| NRR | (Start MRR + Expansion − Contraction − Churn) / Start MRR × 100 | Net Revenue Retention % |
| ARPU | MRR / Active Subscriptions | Average Revenue Per User |
| Churn Rate | Cancelled Subs / Total Subs × 100 | Monthly subscription churn % |
| Trial→Paid | Converted Trials / Total Trials × 100 | Trial conversion rate |
| Active Subs | Count of Status=Active | Total active subscriptions |
| New Subs | Count of subs created in period | New subscriptions this period |

## لوحة التحكم ذات 7 علامات تبويب

تم تنظيم لوحة التحليلات في 7 علامات تبويب يتم تحميلها تلقائياً، كل منها تركز على بُعد تحليلي محدد. يتم عرض العلامات عبر React.lazy مع Suspense للتقسيم الأمثل للحزم.

| Tab | Key Visualizations | Data Source |
| --- | --- | --- |
| Overview | KPI cards, MRR sparkline, period selector | AnalyticsSummary API |
| MRR Waterfall | Stacked bar chart: New, Expansion, Contraction, Churn, Reactivation | MRR Movements API |
| Cohort Retention | Heatmap grid showing retention % by monthly cohort | Cohort API |
| LTV by Edition | Bar chart comparing lifetime value per edition tier | LTV API |
| Revenue Forecast | Line chart with 6-month linear regression + confidence bands | Forecast API |
| Health Scores | Sortable table with risk badges (Healthy/At-Risk/Critical) | Health Scores API |
| Reports | List of generated/scheduled reports with download links | Reports API |

## كيان لقطة التحليلات

يخزن كيان AnalyticsSnapshot لقطات المقاييس اليومية. كل ليلة، تنشئ مهمة AnalyticsSnapshotJob صفاً تجميعياً واحداً (TenantId = null) وصفاً واحداً لكل مستأجر نشط. يتيح ذلك تحليل الاتجاهات التاريخية دون الاستعلام من جداول الاشتراكات الحية.

| Field | Type | Description |
| --- | --- | --- |
| SnapshotDate | DateTime | UTC date of the snapshot |
| TenantId | Guid? | Null = aggregate row, non-null = tenant-specific |
| Mrr | decimal(18,2) | Monthly Recurring Revenue at snapshot time |
| Arr | decimal(18,2) | Annual Recurring Revenue (MRR × 12) |
| ActiveSubscriptions | int | Count of active subscriptions |
| NewSubscriptions | int | New subscriptions in the period |
| ChurnedSubscriptions | int | Cancelled subscriptions in the period |
| TrialSubscriptions | int | Active trial subscriptions |
| ConvertedTrials | int | Trials that converted to paid |
| TotalRevenue | decimal(18,2) | Cumulative revenue collected |

## تقييم صحة المستأجرين

تحسب مهمة TenantHealthScoreJob درجة صحة مركبة (0-100) لكل مستأجر نشط باستخدام معادلة موزونة تجمع بين موثوقية الدفع ونشاط المنصة وإشارات نمو الاشتراكات.

```text
Health Score = (Payment × 0.40) + (Activity × 0.30) + (Growth × 0.30)

Payment Score (0-100):
  - 100 if no failed payments
  - Deduct 25 per failed payment in last 30 days
  - Minimum 0

Activity Score (0-100):
  - Based on admin login frequency in last 30 days
  - 100 = daily, 75 = weekly, 50 = biweekly, 25 = monthly, 0 = inactive

Growth Score (0-100):
  - 100 if user count grew > 20%
  - 75 if grew 10-20%
  - 50 if stable (±10%)
  - 25 if declined 10-20%
  - 0 if declined > 20%

Risk Classification:
  ≥ 70 → Healthy (green)
  40-69 → At-Risk (amber)
  < 40 → Critical (red)
```

## خط أنابيب المهام الخلفية

تعمل ثلاث مهام خلفية بتسلسل صارم كل ليلة. وهي مستقلة تماماً عن المزود — قابلة للتكوين للعمل تحت Native أو Hangfire أو Quartz عبر appsettings.json. تنفذ كل مهمة واجهة IAutoRegisteredJob للإدارة الموحدة.

```mermaid
graph LR
    snap(["AnalyticsSnapshotJob
3:00 AM UTC"])
    health(["TenantHealthScoreJob
4:00 AM UTC"])
    report(["AnalyticsReportJob
6:00 AM UTC"])
    snap -->|"Snapshots ready"| health
    health -->|"Scores updated"| report
```

| Job | Schedule | Purpose | Provider |
| --- | --- | --- | --- |
| AnalyticsSnapshotJob | Daily 3:00 AM | Captures MRR/ARR/churn/trial metrics per tenant + aggregate | Native / Hangfire / Quartz |
| TenantHealthScoreJob | Daily 4:00 AM | Computes weighted health score for every active tenant | Native / Hangfire / Quartz |
| AnalyticsReportJob | Daily 6:00 AM | Generates and emails scheduled PDF reports | Native / Hangfire / Quartz |

> [!NOTE]
> جميع المهام الثلاث قابلة للتكوين عبر appsettings.json تحت BackgroundJobs:Jobs. يمكنك تجاوز جدول CRON، تفعيل/تعطيل المهام الفردية، أو تبديل المزودين (Native/Hangfire/Quartz) دون تغييرات في الكود.

## نقاط النهاية

يكشف AnalyticsController عن 12 نقطة نهاية تحت /api/v1/analytics. تتطلب جميع النقاط دور SuperAdmin وإذن التحليلات المقابل.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/analytics/summary` | الحصول على ملخص التحليلات (بطاقات المؤشرات + مقارنة الفترات) | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/mrr-movements` | الحصول على حركات شلال MRR (جديد/توسع/انكماش/فقدان/إعادة تفعيل) | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/cohort-retention` | الحصول على بيانات خريطة حرارية لاحتفاظ الأفواج حسب الأفواج الشهرية | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/ltv-by-edition` | الحصول على تفصيل القيمة الدائمة حسب مستوى الإصدار | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/forecast` | الحصول على توقعات الإيرادات لـ 6 أشهر مع الانحدار الخطي + نطاقات الثقة | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/health-scores` | الحصول على درجات صحة المستأجرين مع تصنيف المخاطر | JWT | `analytics.view_health` |
| `GET` | `/api/v1/analytics/snapshots` | الحصول على اللقطات اليومية التاريخية لرسوم الاتجاه | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/export/{format}` | تصدير بيانات التحليلات بالتنسيق المحدد (csv/excel/pdf) | JWT | `analytics.export` |
| `GET` | `/api/v1/analytics/reports` | عرض جميع التقارير المجدولة | JWT | `analytics.manage_reports` |
| `POST` | `/api/v1/analytics/reports` | إنشاء تكوين تقرير مجدول جديد | JWT | `analytics.manage_reports` |
| `PUT` | `/api/v1/analytics/reports/{id}` | تحديث إعدادات التقرير المجدول | JWT | `analytics.manage_reports` |
| `DELETE` | `/api/v1/analytics/reports/{id}` | حذف تقرير مجدول | JWT | `analytics.manage_reports` |

## نظام التصدير

يمكن تصدير بيانات التحليلات بثلاثة تنسيقات. يتضمن كل تصدير ملخص المؤشرات الحالي واتجاهات MRR وتفصيل الاشتراكات. تتضمن تصديرات PDF رؤوس ورسوم بيانية ذات علامة تجارية.

| Format | Extension | Features |
| --- | --- | --- |
| CSV | .csv | Comma-separated values for spreadsheet import |
| Excel | .xlsx | Multi-sheet workbook with charts and formatting |
| PDF | .pdf | Branded report with KPI cards, charts, and tables |

## التقارير المجدولة

يمكن للمسؤولين تكوين تسليم التقارير التلقائية. يتم إنشاء التقارير بواسطة AnalyticsReportJob في الساعة 6:00 صباحاً بتوقيت UTC وإرسالها بالبريد الإلكتروني إلى المستلمين المُعدّين بالتنسيق المختار.

| Field | Type | Description |
| --- | --- | --- |
| ReportName | string(200) | User-defined report name |
| Cadence | ReportCadence | Daily | Weekly | Monthly |
| Format | ExportFormat | CSV | Excel | PDF |
| Recipients | string[] | Email addresses for delivery |
| IncludeSections | string[] | Which KPI sections to include |
| IsActive | bool | Whether the scheduled report is enabled |

## الأذونات

تستخدم تحليلات الإيرادات أربعة أذونات دقيقة يمكن تعيينها للأدوار عبر نظام RBAC القياسي.

| Permission | Action |
| --- | --- |
| analytics.view | View analytics dashboard and KPI data |
| analytics.view_health | View tenant health scores |
| analytics.export | Export analytics data (CSV/Excel/PDF) |
| analytics.manage_reports | Create, edit, delete scheduled reports |

---

## See Also

- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [الاشتراكات](../../technical-docs/09-modules/entitlements)
- [نظرة عامة على الاستحقاقات](../../technical-docs/09-modules/entitlements)
- [مركز لوحة التحكم (Hub-and-Spoke)](../../technical-docs/03-features)

