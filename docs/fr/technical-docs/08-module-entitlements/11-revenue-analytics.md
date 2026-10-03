# Moteur d'Analytique des Revenus

Intelligence des revenus de niveau BI avec tableau de bord à 7 onglets, KPIs en temps réel, analyse de cohortes, modélisation LTV, prévision des revenus, scoring de santé des locataires et livraison automatisée de rapports PDF.

Le moteur d'analytique des revenus fournit une intelligence financière complète pour votre plateforme SaaS. Il agrège les données d'abonnement de tous les locataires en KPIs exploitables, visualisations de tendances et modèles prédictifs. Des tâches de fond nocturnes capturent toutes les métriques, calculent les scores de santé des locataires et génèrent des rapports planifiés — offrant une suite analytique complète de niveau BI sans outils externes.

## Vue d'ensemble des KPIs

Huit KPIs fondamentaux sont calculés en temps réel à partir des données d'abonnement et de paiement. Chaque KPI prend en charge le filtrage par plage de dates, la comparaison période par période et l'analyse détaillée par édition ou locataire.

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

## Tableau de bord à 7 onglets

Le tableau de bord analytique est organisé en 7 onglets chargés paresseusement, chacun se concentrant sur une dimension analytique spécifique. Les onglets sont rendus via React.lazy avec des fallbacks Suspense pour un découpage optimal des bundles.

| Tab | Key Visualizations | Data Source |
| --- | --- | --- |
| Overview | KPI cards, MRR sparkline, period selector | AnalyticsSummary API |
| MRR Waterfall | Stacked bar chart: New, Expansion, Contraction, Churn, Reactivation | MRR Movements API |
| Cohort Retention | Heatmap grid showing retention % by monthly cohort | Cohort API |
| LTV by Edition | Bar chart comparing lifetime value per edition tier | LTV API |
| Revenue Forecast | Line chart with 6-month linear regression + confidence bands | Forecast API |
| Health Scores | Sortable table with risk badges (Healthy/At-Risk/Critical) | Health Scores API |
| Reports | List of generated/scheduled reports with download links | Reports API |

## Entité AnalyticsSnapshot

L'entité AnalyticsSnapshot stocke les captures quotidiennes des métriques. Chaque nuit, le AnalyticsSnapshotJob crée une ligne agrégée (TenantId = null) et une ligne par locataire actif. Cela permet l'analyse des tendances historiques sans interroger les tables d'abonnement en direct.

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

## Scoring de Santé des Locataires

Le TenantHealthScoreJob calcule un score de santé composite (0-100) pour chaque locataire actif en utilisant une formule pondérée qui combine la fiabilité des paiements, l'activité de la plateforme et les signaux de croissance des abonnements.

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

## Pipeline de Tâches de Fond

Trois tâches de fond s'exécutent en séquence stricte chaque nuit. Elles sont entièrement agnostiques du fournisseur — configurables pour fonctionner sous Native, Hangfire ou Quartz via appsettings.json. Chaque tâche implémente IAutoRegisteredJob pour une gestion unifiée.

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
> Les trois tâches sont configurables via appsettings.json sous BackgroundJobs:Jobs. Vous pouvez remplacer le planning CRON, activer/désactiver des tâches individuelles ou changer de fournisseur (Native/Hangfire/Quartz) sans modification du code.

## Points de terminaison API

L'AnalyticsController expose 12 points de terminaison sous /api/v1/analytics. Tous les points de terminaison nécessitent le rôle SuperAdmin et la permission analytique correspondante.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/analytics/summary` | Obtenir le résumé analytique (cartes KPI + comparaison de périodes) | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/mrr-movements` | Obtenir les mouvements en cascade du MRR (nouveau/expansion/contraction/attrition/réactivation) | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/cohort-retention` | Obtenir les données de carte thermique de rétention de cohortes par cohortes mensuelles | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/ltv-by-edition` | Obtenir la répartition de la valeur vie par niveau d'édition | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/forecast` | Obtenir la prévision de revenus sur 6 mois avec régression linéaire + bandes de confiance | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/health-scores` | Obtenir les scores de santé des locataires avec classification des risques | JWT | `analytics.view_health` |
| `GET` | `/api/v1/analytics/snapshots` | Obtenir les captures quotidiennes historiques pour les graphiques de tendance | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/export/{format}` | Exporter les données analytiques au format spécifié (csv/excel/pdf) | JWT | `analytics.export` |
| `GET` | `/api/v1/analytics/reports` | Lister tous les rapports planifiés | JWT | `analytics.manage_reports` |
| `POST` | `/api/v1/analytics/reports` | Créer une nouvelle configuration de rapport planifié | JWT | `analytics.manage_reports` |
| `PUT` | `/api/v1/analytics/reports/{id}` | Mettre à jour les paramètres du rapport planifié | JWT | `analytics.manage_reports` |
| `DELETE` | `/api/v1/analytics/reports/{id}` | Supprimer un rapport planifié | JWT | `analytics.manage_reports` |

## Système d'Exportation

Les données analytiques peuvent être exportées dans trois formats. Chaque exportation inclut le résumé KPI actuel, les tendances MRR et la répartition des abonnements. Les exportations PDF incluent des en-têtes et graphiques de marque.

| Format | Extension | Features |
| --- | --- | --- |
| CSV | .csv | Comma-separated values for spreadsheet import |
| Excel | .xlsx | Multi-sheet workbook with charts and formatting |
| PDF | .pdf | Branded report with KPI cards, charts, and tables |

## Rapports Planifiés

Les administrateurs peuvent configurer la livraison automatisée de rapports. Les rapports sont générés par le AnalyticsReportJob à 6h00 UTC et envoyés par email aux destinataires configurés dans le format choisi.

| Field | Type | Description |
| --- | --- | --- |
| ReportName | string(200) | User-defined report name |
| Cadence | ReportCadence | Daily | Weekly | Monthly |
| Format | ExportFormat | CSV | Excel | PDF |
| Recipients | string[] | Email addresses for delivery |
| IncludeSections | string[] | Which KPI sections to include |
| IsActive | bool | Whether the scheduled report is enabled |

## Permissions

L'analytique des revenus utilise quatre permissions granulaires qui peuvent être assignées aux rôles via le système RBAC standard.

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
- [Aperçu des Droits (Entitlements)](../../technical-docs/08-module-entitlements)
- [Hub du Tableau de Bord (Hub-and-Spoke)](../../technical-docs/04-module-experience)

