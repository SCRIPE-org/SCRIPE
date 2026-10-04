# Revenue-Analytics-Engine

BI-Grade Umsatzintelligenz mit 7-Tab-Dashboard, Echtzeit-KPIs, Kohortenanalyse, LTV-Modellierung, Umsatzprognose, Tenant-Gesundheitsbewertung und automatisierter PDF-Berichtslieferung.

Die Revenue-Analytics-Engine bietet umfassende Finanzintelligenz für Ihre SaaS-Plattform. Sie aggregiert Abonnementdaten aller Tenants zu umsetzbaren KPIs, Trendvisualisierungen und Vorhersagemodellen. Nächtliche Hintergrundaufgaben erfassen alle Metriken, berechnen Tenant-Gesundheitsbewertungen und erstellen geplante Berichte — eine vollständige BI-Grade-Analysesuite ohne externe Tools.

## KPI-Übersicht

Acht Kern-KPIs werden in Echtzeit aus Abonnement- und Zahlungsdaten berechnet. Jeder KPI unterstützt Datumsbereichsfilterung, Periodenvergleich und Detailanalyse nach Edition oder Tenant.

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

## 7-Tab-Dashboard

Das Analytics-Dashboard ist in 7 lazy-geladene Tabs organisiert, die sich jeweils auf eine bestimmte analytische Dimension konzentrieren. Tabs werden über React.lazy mit Suspense-Fallbacks für optimales Bundle-Splitting gerendert.

| Tab | Key Visualizations | Data Source |
| --- | --- | --- |
| Overview | KPI cards, MRR sparkline, period selector | AnalyticsSummary API |
| MRR Waterfall | Stacked bar chart: New, Expansion, Contraction, Churn, Reactivation | MRR Movements API |
| Cohort Retention | Heatmap grid showing retention % by monthly cohort | Cohort API |
| LTV by Edition | Bar chart comparing lifetime value per edition tier | LTV API |
| Revenue Forecast | Line chart with 6-month linear regression + confidence bands | Forecast API |
| Health Scores | Sortable table with risk badges (Healthy/At-Risk/Critical) | Health Scores API |
| Reports | List of generated/scheduled reports with download links | Reports API |

## AnalyticsSnapshot-Entität

Die AnalyticsSnapshot-Entität speichert tägliche Metrik-Snapshots. Jede Nacht erstellt der AnalyticsSnapshotJob eine aggregierte Zeile (TenantId = null) und eine Zeile pro aktivem Tenant. Dies ermöglicht historische Trendanalysen ohne Abfragen der Live-Abonnementtabellen.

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

## Tenant-Gesundheitsbewertung

Der TenantHealthScoreJob berechnet einen zusammengesetzten Gesundheitswert (0–100) für jeden aktiven Tenant mit einer gewichteten Formel, die Zahlungszuverlässigkeit, Plattformaktivität und Abonnementwachstumssignale kombiniert.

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

## Hintergrundaufgaben-Pipeline

Drei Hintergrundaufgaben werden jede Nacht in strenger Reihenfolge ausgeführt. Sie sind vollständig anbieterunabhängig — konfigurierbar für Native, Hangfire oder Quartz über appsettings.json. Jede Aufgabe implementiert IAutoRegisteredJob für einheitliches Management.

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
> Alle drei Aufgaben sind über appsettings.json unter BackgroundJobs:Jobs konfigurierbar. Sie können den CRON-Zeitplan überschreiben, einzelne Aufgaben aktivieren/deaktivieren oder Anbieter (Native/Hangfire/Quartz) ohne Codeänderungen wechseln.

## API-Endpunkte

Der AnalyticsController stellt 12 Endpunkte unter /api/v1/analytics bereit. Alle Endpunkte erfordern die SuperAdmin-Rolle und die entsprechende Analytics-Berechtigung.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/analytics/summary` | Analytics-Zusammenfassung abrufen (KPI-Karten + Periodenvergleich) | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/mrr-movements` | MRR-Wasserfall-Bewegungen abrufen (Neu/Erweiterung/Kontraktion/Abwanderung/Reaktivierung) | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/cohort-retention` | Kohortenretentions-Heatmap-Daten nach monatlichen Kohorten abrufen | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/ltv-by-edition` | Lebenszeitwert-Aufschlüsselung nach Editionsstufe abrufen | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/forecast` | 6-Monats-Umsatzprognose mit linearer Regression + Vertrauensbändern abrufen | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/health-scores` | Tenant-Gesundheitsbewertungen mit Risikoklassifizierung abrufen | JWT | `analytics.view_health` |
| `GET` | `/api/v1/analytics/snapshots` | Historische tägliche Snapshots für Trenddiagramme abrufen | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/export/{format}` | Analysedaten im angegebenen Format exportieren (csv/excel/pdf) | JWT | `analytics.export` |
| `GET` | `/api/v1/analytics/reports` | Alle geplanten Berichte auflisten | JWT | `analytics.manage_reports` |
| `POST` | `/api/v1/analytics/reports` | Neue geplante Berichtskonfiguration erstellen | JWT | `analytics.manage_reports` |
| `PUT` | `/api/v1/analytics/reports/{id}` | Geplante Berichtseinstellungen aktualisieren | JWT | `analytics.manage_reports` |
| `DELETE` | `/api/v1/analytics/reports/{id}` | Geplanten Bericht löschen | JWT | `analytics.manage_reports` |

## Exportsystem

Analysedaten können in drei Formaten exportiert werden. Jeder Export enthält die aktuelle KPI-Zusammenfassung, MRR-Trends und Abonnementaufschlüsselung. PDF-Exporte enthalten gebrandete Header und Diagramme.

| Format | Extension | Features |
| --- | --- | --- |
| CSV | .csv | Comma-separated values for spreadsheet import |
| Excel | .xlsx | Multi-sheet workbook with charts and formatting |
| PDF | .pdf | Branded report with KPI cards, charts, and tables |

## Geplante Berichte

Administratoren können die automatisierte Berichtslieferung konfigurieren. Berichte werden vom AnalyticsReportJob um 6:00 UTC generiert und im gewählten Format per E-Mail an die konfigurierten Empfänger gesendet.

| Field | Type | Description |
| --- | --- | --- |
| ReportName | string(200) | User-defined report name |
| Cadence | ReportCadence | Daily | Weekly | Monthly |
| Format | ExportFormat | CSV | Excel | PDF |
| Recipients | string[] | Email addresses for delivery |
| IncludeSections | string[] | Which KPI sections to include |
| IsActive | bool | Whether the scheduled report is enabled |

## Berechtigungen

Revenue Analytics verwendet vier granulare Berechtigungen, die über das Standard-RBAC-System Rollen zugewiesen werden können.

| Permission | Action |
| --- | --- |
| analytics.view | View analytics dashboard and KPI data |
| analytics.view_health | View tenant health scores |
| analytics.export | Export analytics data (CSV/Excel/PDF) |
| analytics.manage_reports | Create, edit, delete scheduled reports |

---

## See Also

- [Billing Engine](../../technical-docs/08-module-entitlements)
- [Abonnements](../../technical-docs/08-module-entitlements)
- [Berechtigungsübersicht](../../technical-docs/08-module-entitlements)
- [Dashboard Hub (Hub-and-Spoke)](../../technical-docs/04-module-experience)

