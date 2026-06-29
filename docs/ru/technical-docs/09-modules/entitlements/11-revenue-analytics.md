# Аналитический движок доходов

Аналитика доходов уровня BI с панелью из 7 вкладок, KPI в реальном времени, когортный анализ, моделирование LTV, прогнозирование доходов, оценка здоровья арендаторов и автоматическая доставка отчётов PDF.

Аналитический движок доходов обеспечивает всестороннюю финансовую аналитику для вашей SaaS-платформы. Он агрегирует данные подписок от всех арендаторов в действенные KPI, визуализации трендов и прогнозные модели. Ночные фоновые задачи фиксируют все метрики, вычисляют показатели здоровья арендаторов и генерируют запланированные отчёты — предоставляя полный набор аналитики уровня BI без внешних инструментов.

## Обзор KPI

Восемь основных KPI рассчитываются в реальном времени из данных подписок и платежей. Каждый KPI поддерживает фильтрацию по диапазону дат, сравнение между периодами и детализацию по редакции или арендатору.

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

## Панель с 7 вкладками

Аналитическая панель организована в 7 лениво загружаемых вкладок, каждая из которых фокусируется на определённом аналитическом измерении. Вкладки рендерятся через React.lazy с фолбэками Suspense для оптимального разделения бандлов.

| Tab | Key Visualizations | Data Source |
| --- | --- | --- |
| Overview | KPI cards, MRR sparkline, period selector | AnalyticsSummary API |
| MRR Waterfall | Stacked bar chart: New, Expansion, Contraction, Churn, Reactivation | MRR Movements API |
| Cohort Retention | Heatmap grid showing retention % by monthly cohort | Cohort API |
| LTV by Edition | Bar chart comparing lifetime value per edition tier | LTV API |
| Revenue Forecast | Line chart with 6-month linear regression + confidence bands | Forecast API |
| Health Scores | Sortable table with risk badges (Healthy/At-Risk/Critical) | Health Scores API |
| Reports | List of generated/scheduled reports with download links | Reports API |

## Сущность AnalyticsSnapshot

Сущность AnalyticsSnapshot хранит ежедневные снимки метрик. Каждую ночь AnalyticsSnapshotJob создаёт одну агрегированную строку (TenantId = null) и одну строку для каждого активного арендатора. Это позволяет анализировать исторические тренды без запросов к живым таблицам подписок.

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

## Оценка здоровья арендаторов

TenantHealthScoreJob вычисляет композитную оценку здоровья (0–100) для каждого активного арендатора, используя взвешенную формулу, объединяющую надёжность платежей, активность на платформе и сигналы роста подписок.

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

## Конвейер фоновых задач

Три фоновые задачи выполняются в строгой последовательности каждую ночь. Они полностью независимы от провайдера — настраиваются для работы под Native, Hangfire или Quartz через appsettings.json. Каждая задача реализует IAutoRegisteredJob для унифицированного управления.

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
> Все три задачи настраиваются через appsettings.json в разделе BackgroundJobs:Jobs. Вы можете изменить расписание CRON, включить/отключить отдельные задачи или переключить провайдеров (Native/Hangfire/Quartz) без изменения кода.

## Конечные точки API

AnalyticsController предоставляет 12 конечных точек по пути /api/v1/analytics. Все конечные точки требуют роли SuperAdmin и соответствующего разрешения аналитики.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/analytics/summary` | Получить аналитическую сводку (карточки KPI + сравнение периодов) | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/mrr-movements` | Получить каскадные движения MRR (новый/расширение/сокращение/отток/реактивация) | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/cohort-retention` | Получить данные тепловой карты удержания когорт по месячным когортам | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/ltv-by-edition` | Получить разбивку пожизненной ценности по уровню редакции | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/forecast` | Получить прогноз доходов на 6 месяцев с линейной регрессией + доверительными интервалами | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/health-scores` | Получить оценки здоровья арендаторов с классификацией рисков | JWT | `analytics.view_health` |
| `GET` | `/api/v1/analytics/snapshots` | Получить исторические ежедневные снимки для графиков трендов | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/export/{format}` | Экспортировать аналитические данные в указанном формате (csv/excel/pdf) | JWT | `analytics.export` |
| `GET` | `/api/v1/analytics/reports` | Список всех запланированных отчётов | JWT | `analytics.manage_reports` |
| `POST` | `/api/v1/analytics/reports` | Создать новую конфигурацию запланированного отчёта | JWT | `analytics.manage_reports` |
| `PUT` | `/api/v1/analytics/reports/{id}` | Обновить настройки запланированного отчёта | JWT | `analytics.manage_reports` |
| `DELETE` | `/api/v1/analytics/reports/{id}` | Удалить запланированный отчёт | JWT | `analytics.manage_reports` |

## Система экспорта

Аналитические данные можно экспортировать в трёх форматах. Каждый экспорт включает текущую сводку KPI, тренды MRR и разбивку подписок. Экспорт PDF включает брендированные заголовки и графики.

| Format | Extension | Features |
| --- | --- | --- |
| CSV | .csv | Comma-separated values for spreadsheet import |
| Excel | .xlsx | Multi-sheet workbook with charts and formatting |
| PDF | .pdf | Branded report with KPI cards, charts, and tables |

## Запланированные отчёты

Администраторы могут настроить автоматическую доставку отчётов. Отчёты генерируются AnalyticsReportJob в 6:00 UTC и отправляются по электронной почте настроенным получателям в выбранном формате.

| Field | Type | Description |
| --- | --- | --- |
| ReportName | string(200) | User-defined report name |
| Cadence | ReportCadence | Daily | Weekly | Monthly |
| Format | ExportFormat | CSV | Excel | PDF |
| Recipients | string[] | Email addresses for delivery |
| IncludeSections | string[] | Which KPI sections to include |
| IsActive | bool | Whether the scheduled report is enabled |

## Разрешения

Аналитика доходов использует четыре гранулярных разрешения, которые можно назначить ролям через стандартную систему RBAC.

| Permission | Action |
| --- | --- |
| analytics.view | View analytics dashboard and KPI data |
| analytics.view_health | View tenant health scores |
| analytics.export | Export analytics data (CSV/Excel/PDF) |
| analytics.manage_reports | Create, edit, delete scheduled reports |

---

## See Also

- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [ÐŸÐ¾Ð´Ð¿Ð¸ÑÐºÐ¸](../../technical-docs/09-modules/entitlements)
- [ÐžÐ±Ð·Ð¾Ñ€ Ð¿Ñ€Ð°Ð² Ð´Ð¾ÑÑ‚ÑƒÐ¿Ð°](../../technical-docs/09-modules/entitlements)
- [Хаб Панели Управления (Hub-and-Spoke)](../../technical-docs/03-features)

