# 收入分析引擎

BI级别的收入情报，包含7标签仪表板、实时KPI、群组分析、LTV建模、收入预测、租户健康评分和自动PDF报告投递。

收入分析引擎为您的SaaS平台提供全面的财务情报。它将所有租户的订阅数据汇总为可操作的KPI、趋势可视化和预测模型。夜间后台作业快照所有指标，计算租户健康评分，并生成定期报告——无需外部工具即可提供完整的BI级分析套件。

## KPI概览

八个核心KPI从订阅和支付数据中实时计算。每个KPI支持日期范围筛选、周期对比和按版本或租户的下钻分析。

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

## 7标签仪表板

分析仪表板组织为7个延迟加载的标签，每个标签专注于特定的分析维度。标签通过React.lazy和Suspense回退进行渲染，以实现最佳的包拆分。

| Tab | Key Visualizations | Data Source |
| --- | --- | --- |
| Overview | KPI cards, MRR sparkline, period selector | AnalyticsSummary API |
| MRR Waterfall | Stacked bar chart: New, Expansion, Contraction, Churn, Reactivation | MRR Movements API |
| Cohort Retention | Heatmap grid showing retention % by monthly cohort | Cohort API |
| LTV by Edition | Bar chart comparing lifetime value per edition tier | LTV API |
| Revenue Forecast | Line chart with 6-month linear regression + confidence bands | Forecast API |
| Health Scores | Sortable table with risk badges (Healthy/At-Risk/Critical) | Health Scores API |
| Reports | List of generated/scheduled reports with download links | Reports API |

## AnalyticsSnapshot实体

AnalyticsSnapshot实体存储每日指标快照。每晚，AnalyticsSnapshotJob创建一个聚合行（TenantId = null）和每个活跃租户一行。这使得无需查询实时订阅表即可进行历史趋势分析。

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

## 租户健康评分

TenantHealthScoreJob使用加权公式为每个活跃租户计算综合健康评分（0-100），该公式结合了支付可靠性、平台活跃度和订阅增长信号。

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

## 后台作业管道

三个后台作业每晚按严格顺序运行。它们完全与提供者无关——可通过appsettings.json配置为在Native、Hangfire或Quartz下运行。每个作业实现IAutoRegisteredJob接口以进行统一管理。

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
> 所有三个作业均可通过appsettings.json中的BackgroundJobs:Jobs进行配置。您可以覆盖CRON计划、启用/禁用单个作业或切换提供者（Native/Hangfire/Quartz），无需更改代码。

## API端点

AnalyticsController在/api/v1/analytics下公开12个端点。所有端点需要SuperAdmin角色和相应的分析权限。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/analytics/summary` | 获取分析摘要（KPI卡片 + 周期对比） | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/mrr-movements` | 获取MRR瀑布变动（新增/扩展/收缩/流失/重新激活） | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/cohort-retention` | 按月度群组获取群组留存热图数据 | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/ltv-by-edition` | 按版本等级获取生命周期价值细分 | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/forecast` | 获取6个月收入预测（线性回归 + 置信区间） | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/health-scores` | 获取租户健康评分及风险分类 | JWT | `analytics.view_health` |
| `GET` | `/api/v1/analytics/snapshots` | 获取历史每日快照用于趋势图表 | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/export/{format}` | 以指定格式（csv/excel/pdf）导出分析数据 | JWT | `analytics.export` |
| `GET` | `/api/v1/analytics/reports` | 列出所有定期报告 | JWT | `analytics.manage_reports` |
| `POST` | `/api/v1/analytics/reports` | 创建新的定期报告配置 | JWT | `analytics.manage_reports` |
| `PUT` | `/api/v1/analytics/reports/{id}` | 更新定期报告设置 | JWT | `analytics.manage_reports` |
| `DELETE` | `/api/v1/analytics/reports/{id}` | 删除定期报告 | JWT | `analytics.manage_reports` |

## 导出系统

分析数据可以导出为三种格式。每次导出包括当前KPI摘要、MRR趋势和订阅细分。PDF导出包括品牌标头和图表。

| Format | Extension | Features |
| --- | --- | --- |
| CSV | .csv | Comma-separated values for spreadsheet import |
| Excel | .xlsx | Multi-sheet workbook with charts and formatting |
| PDF | .pdf | Branded report with KPI cards, charts, and tables |

## 定期报告

管理员可以配置自动报告投递。报告由AnalyticsReportJob在UTC时间早上6:00生成，并以选定的格式通过电子邮件发送给配置的收件人。

| Field | Type | Description |
| --- | --- | --- |
| ReportName | string(200) | User-defined report name |
| Cadence | ReportCadence | Daily | Weekly | Monthly |
| Format | ExportFormat | CSV | Excel | PDF |
| Recipients | string[] | Email addresses for delivery |
| IncludeSections | string[] | Which KPI sections to include |
| IsActive | bool | Whether the scheduled report is enabled |

## 权限

收入分析使用四个细粒度权限，可通过标准RBAC系统分配给角色。

| Permission | Action |
| --- | --- |
| analytics.view | View analytics dashboard and KPI data |
| analytics.view_health | View tenant health scores |
| analytics.export | Export analytics data (CSV/Excel/PDF) |
| analytics.manage_reports | Create, edit, delete scheduled reports |

---

## See Also

- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [è®¢é˜… (Subscriptions)](../../technical-docs/09-modules/entitlements)
- [æƒç›Šæ€»è§ˆ (Entitlements Overview)](../../technical-docs/09-modules/entitlements)
- [仪表板中心 (Hub-and-Spoke)](../../technical-docs/03-features)

