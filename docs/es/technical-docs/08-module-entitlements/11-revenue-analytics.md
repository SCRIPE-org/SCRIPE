# Motor de Analítica de Ingresos

Inteligencia de ingresos de nivel BI con panel de 7 pestañas, KPIs en tiempo real, análisis de cohortes, modelado de LTV, pronóstico de ingresos, puntuación de salud de inquilinos y entrega automatizada de informes PDF.

El motor de analítica de ingresos proporciona inteligencia financiera integral para su plataforma SaaS. Agrega datos de suscripción de todos los inquilinos en KPIs accionables, visualizaciones de tendencias y modelos predictivos. Las tareas nocturnas en segundo plano capturan todas las métricas, calculan las puntuaciones de salud de los inquilinos y generan informes programados — ofreciendo un conjunto completo de analítica de nivel BI sin herramientas externas.

## Resumen de KPIs

Ocho KPIs fundamentales se calculan en tiempo real a partir de los datos de suscripción y pago. Cada KPI admite filtrado por rango de fechas, comparación período a período y desglose por edición o inquilino.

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

## Panel de 7 Pestañas

El panel de analítica está organizado en 7 pestañas de carga diferida, cada una enfocada en una dimensión analítica específica. Las pestañas se renderizan mediante React.lazy con fallbacks de Suspense para una división óptima de paquetes.

| Tab | Key Visualizations | Data Source |
| --- | --- | --- |
| Overview | KPI cards, MRR sparkline, period selector | AnalyticsSummary API |
| MRR Waterfall | Stacked bar chart: New, Expansion, Contraction, Churn, Reactivation | MRR Movements API |
| Cohort Retention | Heatmap grid showing retention % by monthly cohort | Cohort API |
| LTV by Edition | Bar chart comparing lifetime value per edition tier | LTV API |
| Revenue Forecast | Line chart with 6-month linear regression + confidence bands | Forecast API |
| Health Scores | Sortable table with risk badges (Healthy/At-Risk/Critical) | Health Scores API |
| Reports | List of generated/scheduled reports with download links | Reports API |

## Entidad AnalyticsSnapshot

La entidad AnalyticsSnapshot almacena capturas diarias de métricas. Cada noche, el AnalyticsSnapshotJob crea una fila agregada (TenantId = null) y una fila por inquilino activo. Esto permite el análisis de tendencias históricas sin consultar las tablas de suscripción en vivo.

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

## Puntuación de Salud de Inquilinos

El TenantHealthScoreJob calcula una puntuación de salud compuesta (0-100) para cada inquilino activo utilizando una fórmula ponderada que combina la fiabilidad de pago, la actividad de la plataforma y las señales de crecimiento de suscripciones.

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

## Pipeline de Tareas en Segundo Plano

Tres tareas en segundo plano se ejecutan en secuencia estricta cada noche. Son completamente agnósticas del proveedor — configurables para ejecutarse bajo Native, Hangfire o Quartz a través de appsettings.json. Cada tarea implementa IAutoRegisteredJob para gestión unificada.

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
> Las tres tareas son configurables vía appsettings.json bajo BackgroundJobs:Jobs. Puede anular el horario CRON, habilitar/deshabilitar tareas individuales o cambiar de proveedor (Native/Hangfire/Quartz) sin cambios de código.

## Endpoints de API

El AnalyticsController expone 12 endpoints bajo /api/v1/analytics. Todos los endpoints requieren el rol SuperAdmin y el permiso de analítica correspondiente.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/analytics/summary` | Obtener resumen analítico (tarjetas KPI + comparación de períodos) | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/mrr-movements` | Obtener movimientos en cascada de MRR (nuevo/expansión/contracción/abandono/reactivación) | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/cohort-retention` | Obtener datos de mapa de calor de retención de cohortes por cohortes mensuales | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/ltv-by-edition` | Obtener desglose de valor de vida por nivel de edición | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/forecast` | Obtener pronóstico de ingresos a 6 meses con regresión lineal + bandas de confianza | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/health-scores` | Obtener puntuaciones de salud de inquilinos con clasificación de riesgo | JWT | `analytics.view_health` |
| `GET` | `/api/v1/analytics/snapshots` | Obtener capturas diarias históricas para gráficos de tendencia | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/export/{format}` | Exportar datos analíticos en formato especificado (csv/excel/pdf) | JWT | `analytics.export` |
| `GET` | `/api/v1/analytics/reports` | Listar todos los informes programados | JWT | `analytics.manage_reports` |
| `POST` | `/api/v1/analytics/reports` | Crear una nueva configuración de informe programado | JWT | `analytics.manage_reports` |
| `PUT` | `/api/v1/analytics/reports/{id}` | Actualizar la configuración del informe programado | JWT | `analytics.manage_reports` |
| `DELETE` | `/api/v1/analytics/reports/{id}` | Eliminar un informe programado | JWT | `analytics.manage_reports` |

## Sistema de Exportación

Los datos analíticos pueden exportarse en tres formatos. Cada exportación incluye el resumen actual de KPIs, tendencias de MRR y desglose de suscripciones. Las exportaciones PDF incluyen encabezados y gráficos de marca.

| Format | Extension | Features |
| --- | --- | --- |
| CSV | .csv | Comma-separated values for spreadsheet import |
| Excel | .xlsx | Multi-sheet workbook with charts and formatting |
| PDF | .pdf | Branded report with KPI cards, charts, and tables |

## Informes Programados

Los administradores pueden configurar la entrega automatizada de informes. Los informes son generados por el AnalyticsReportJob a las 6:00 AM UTC y enviados por correo electrónico a los destinatarios configurados en el formato elegido.

| Field | Type | Description |
| --- | --- | --- |
| ReportName | string(200) | User-defined report name |
| Cadence | ReportCadence | Daily | Weekly | Monthly |
| Format | ExportFormat | CSV | Excel | PDF |
| Recipients | string[] | Email addresses for delivery |
| IncludeSections | string[] | Which KPI sections to include |
| IsActive | bool | Whether the scheduled report is enabled |

## Permisos

La analítica de ingresos utiliza cuatro permisos granulares que pueden asignarse a roles a través del sistema RBAC estándar.

| Permission | Action |
| --- | --- |
| analytics.view | View analytics dashboard and KPI data |
| analytics.view_health | View tenant health scores |
| analytics.export | Export analytics data (CSV/Excel/PDF) |
| analytics.manage_reports | Create, edit, delete scheduled reports |

---

## See Also

- [Billing Engine](../../technical-docs/08-module-entitlements)
- [Suscripciones](../../technical-docs/08-module-entitlements)
- [Resumen de Derechos](../../technical-docs/08-module-entitlements)
- [Centro del Panel (Hub-and-Spoke)](../../technical-docs/04-module-experience)

