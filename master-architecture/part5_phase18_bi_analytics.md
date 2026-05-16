# Phase 18: BI & Analytics Suite — Detailed Design

> **Goal**: Build a comprehensive analytics platform with report builder, dashboard builder, data explorer, and export engine.
> **Dependency**: Phase 15 (plugins can register data sources and custom widgets)
> **Size**: XL

---

## 1. Overview — Four Engines

| Engine | Purpose | User |
|---|---|---|
| **Report Builder** | Structured reports with templates, scheduled delivery | Tenant admins, managers |
| **Dashboard Builder** | Drag-and-drop widget grid with real-time data | Tenant admins, executives |
| **Data Explorer** | Ad-hoc self-service queries (no raw SQL) | Power users, analysts |
| **Export Engine** | Async large-data exports (PDF/Excel/CSV) | All users |

---

## 2. Backend Architecture

### 2.1 Module Structure

```
src/Modules/Analytics/
├── Analytics.Domain/
│   ├── Entities/
│   │   ├── DataSource.cs                # Registered data source (module table, plugin, external)
│   │   ├── DataSourceField.cs           # Fields/columns available from a data source
│   │   ├── ReportDefinition.cs          # Report template
│   │   ├── ReportParameter.cs           # User-configurable filter parameters
│   │   ├── ReportSchedule.cs            # Scheduled delivery (cron + recipients)
│   │   ├── ReportExecution.cs           # Generated report instance
│   │   ├── Dashboard.cs                 # Dashboard configuration
│   │   ├── DashboardWidget.cs           # Individual widget on a dashboard
│   │   ├── WidgetDefinition.cs          # Widget type registry (bar chart, KPI card, etc.)
│   │   ├── SavedQuery.cs                # Data explorer saved query
│   │   ├── ExportJob.cs                 # Async export task
│   │   └── SharedLink.cs               # Shareable dashboard/report link
│   ├── Enums/
│   │   ├── DataSourceType.cs            # Module, Plugin, ExternalDatabase, Api
│   │   ├── FieldType.cs                 # String, Number, Date, Boolean, Enum, Currency
│   │   ├── AggregationType.cs           # Count, Sum, Average, Min, Max, Distinct
│   │   ├── ChartType.cs                 # Bar, Line, Pie, Area, Scatter, Table, KPI, Gauge, Funnel, Heatmap, Map, MetricCard
│   │   ├── ExportFormat.cs             # PDF, Excel, CSV, JSON
│   │   ├── ScheduleFrequency.cs        # Daily, Weekly, Monthly, Quarterly
│   │   ├── ExportStatus.cs             # Queued, Processing, Completed, Failed, Expired
│   │   └── WidgetSize.cs              # Small(1x1), Medium(2x1), Large(2x2), Wide(4x1), Full(4x2)
│   ├── Events/
│   │   ├── ReportGeneratedEvent.cs
│   │   ├── DashboardCreatedEvent.cs
│   │   ├── ExportCompletedEvent.cs
│   │   └── DataSourceRegisteredEvent.cs
│   ├── Interfaces/
│   │   ├── IDataSourceRepository.cs
│   │   ├── IReportDefinitionRepository.cs
│   │   ├── IDashboardRepository.cs
│   │   ├── IExportJobRepository.cs
│   │   ├── IDataSourceProvider.cs       # Abstraction for querying data sources
│   │   ├── IReportEngine.cs             # Report generation contract
│   │   ├── IDashboardEngine.cs          # Dashboard data aggregation
│   │   └── IExportEngine.cs             # Export file generation
│   └── Specifications/
│       ├── DashboardsByTenantSpec.cs
│       ├── ReportsByTenantSpec.cs
│       └── PendingExportsSpec.cs
```

### 2.2 Data Source Abstraction

```csharp
// Every module registers its data sources at startup via IModuleDataSourceProvider
public interface IModuleDataSourceProvider
{
    IReadOnlyList<DataSourceRegistration> GetDataSources();
}

public record DataSourceRegistration(
    string Key,              // "identity.admins", "crm.contacts"
    string DisplayName,
    string DisplayNameAr,
    string Module,
    IReadOnlyList<DataSourceFieldRegistration> Fields,
    Func<DataQueryRequest, CancellationToken, Task<DataQueryResult>> QueryFunc
);

public record DataSourceFieldRegistration(
    string Key,              // "firstName", "createdAt"
    string DisplayName,
    string DisplayNameAr,
    FieldType Type,
    bool IsFilterable,
    bool IsSortable,
    bool IsAggregatable
);
```

This allows the BI suite to query ANY module's data without tight coupling.

### 2.3 Query Builder (Safe, No Raw SQL)

```csharp
public record DataQueryRequest
{
    public string DataSourceKey { get; init; }
    public IReadOnlyList<string> SelectFields { get; init; }         // Which fields to return
    public IReadOnlyList<DataFilter> Filters { get; init; }          // WHERE conditions
    public IReadOnlyList<DataSort> SortBy { get; init; }             // ORDER BY
    public IReadOnlyList<DataAggregation> Aggregations { get; init; } // GROUP BY + AGG
    public int? Page { get; init; }
    public int? PageSize { get; init; }
    public int? MaxRows { get; init; }    // Feature-gated
}

public record DataFilter(string Field, ConditionOperator Operator, string Value);
public record DataSort(string Field, bool Descending);
public record DataAggregation(string Field, AggregationType Type, string? Alias);
```

**Security**: No raw SQL injection possible. All queries are parameterized through the `IDataSourceProvider` abstraction.

### 2.4 Dashboard Entity

```csharp
public class Dashboard : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string Name { get; set; }
    public string NameAr { get; set; }
    public string? Description { get; set; }
    public bool IsDefault { get; set; }
    public bool IsShared { get; set; }          // Visible to all users in tenant
    public string LayoutJson { get; set; }       // Grid layout configuration
    public int RefreshIntervalSeconds { get; set; } = 60;  // 0 = no auto-refresh
    public string? SharedLinkToken { get; set; }  // For shareable link

    public virtual ICollection<DashboardWidget> Widgets { get; set; } = [];
}
```

### 2.5 Widget Configuration

```csharp
public class DashboardWidget : AuditableEntity
{
    public Guid DashboardId { get; set; }
    public string WidgetId { get; set; }         // Unique within dashboard
    public ChartType ChartType { get; set; }
    public string Title { get; set; }
    public string TitleAr { get; set; }
    public string DataSourceKey { get; set; }    // Which data source
    public string QueryConfigJson { get; set; }  // DataQueryRequest as JSON

    // Grid position (CSS Grid-based layout)
    public int GridColumn { get; set; }
    public int GridRow { get; set; }
    public int GridColSpan { get; set; } = 1;    // 1-4
    public int GridRowSpan { get; set; } = 1;    // 1-4

    // Visual config
    public string? ColorSchemeJson { get; set; }
    public bool ShowLegend { get; set; } = true;
    public bool ShowValues { get; set; } = true;
    public string? ThresholdJson { get; set; }    // Color thresholds for KPI/gauge
}
```

### 2.6 Widget Types Registry

| Widget Type | Data Shape | Use Case |
|---|---|---|
| **MetricCard** | Single aggregate value | Total revenue, user count |
| **KPI** | Value + trend + target | Revenue vs target, growth rate |
| **Gauge** | Value within range | Capacity utilization, SLA compliance |
| **Bar** | Categories + values | Sales by region, tickets by status |
| **Line** | Time series | Revenue over time, user growth |
| **Area** | Stacked time series | Revenue breakdown over time |
| **Pie / Donut** | Parts of whole | Ticket distribution, revenue split |
| **Scatter** | X-Y correlation | Price vs volume, risk vs return |
| **Table** | Tabular data | Top 10 customers, recent transactions |
| **Funnel** | Sequential stages | Sales pipeline, conversion funnel |
| **Heatmap** | Matrix values | Activity by day/hour, geo heatmap |
| **Map** | Geo-located data | Customer distribution, office locations |

Plugins can register custom widget types via the Plugin Data Source API.

### 2.7 Export Engine

```csharp
public class ExportJob : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string SourceType { get; set; }       // "Report", "Dashboard", "DataExplorer"
    public Guid SourceId { get; set; }
    public ExportFormat Format { get; set; }
    public ExportStatus Status { get; set; }
    public int TotalRows { get; set; }
    public int ProcessedRows { get; set; }
    public string? FilePath { get; set; }        // Generated file path
    public long? FileSizeBytes { get; set; }
    public DateTime? ExpiresAt { get; set; }     // Auto-cleanup after X days
    public string? ErrorMessage { get; set; }
    public Guid RequestedByUserId { get; set; }
}
```

**Export flow**:
```
User clicks "Export" → ExportJob created (status: Queued)
                     → Background job picks up
                     → Streams data in chunks (1000 rows/batch)
                     → Generates PDF/Excel/CSV
                     → Stores file, updates status → Completed
                     → User notified, downloads via secure session link
```

**Large export handling**:
- Streaming generation (never loads all rows into memory)
- Progress tracking (processed rows / total rows)
- Timeout protection (max 30 minutes per export)
- Auto-expiry of generated files (configurable retention)

---

## 3. Frontend Architecture

### 3.1 Frontend Module

```
src/modules/analytics/
├── index.ts
├── di.ts
└── src/
    ├── domain/entities/
    │   ├── Dashboard.ts
    │   ├── DashboardWidget.ts
    │   ├── DataSource.ts
    │   ├── ReportDefinition.ts
    │   ├── SavedQuery.ts
    │   └── ExportJob.ts
    ├── domain/interfaces/
    ├── data/ (services, repositories, mappers, models)
    └── presentation/
        ├── viewmodels/
        │   ├── useDashboardListViewModel.ts
        │   ├── useDashboardBuilderViewModel.ts    # Grid editor state
        │   ├── useDashboardViewerViewModel.ts     # Live dashboard data
        │   ├── useReportListViewModel.ts
        │   ├── useReportBuilderViewModel.ts
        │   ├── useReportViewerViewModel.ts
        │   ├── useDataExplorerViewModel.ts
        │   └── useExportViewModel.ts
        ├── views/
        │   ├── DashboardListView.tsx
        │   ├── DashboardBuilderView.tsx           # Drag-and-drop grid editor
        │   ├── DashboardViewerView.tsx            # Live dashboard
        │   ├── ReportListView.tsx
        │   ├── ReportBuilderView.tsx              # Report designer
        │   ├── ReportViewerView.tsx               # Rendered report
        │   ├── DataExplorerView.tsx               # Query builder + results
        │   └── ExportHistoryView.tsx
        └── components/
            ├── widgets/
            │   ├── MetricCardWidget.tsx
            │   ├── KpiWidget.tsx
            │   ├── GaugeWidget.tsx
            │   ├── BarChartWidget.tsx
            │   ├── LineChartWidget.tsx
            │   ├── PieChartWidget.tsx
            │   ├── AreaChartWidget.tsx
            │   ├── ScatterWidget.tsx
            │   ├── TableWidget.tsx
            │   ├── FunnelWidget.tsx
            │   ├── HeatmapWidget.tsx
            │   └── MapWidget.tsx
            ├── builder/
            │   ├── WidgetPalette.tsx               # Drag widget types onto grid
            │   ├── WidgetConfigPanel.tsx            # Configure data source, chart options
            │   ├── DashboardGrid.tsx                # CSS Grid container
            │   ├── WidgetPlaceholder.tsx            # Drop target
            │   └── DataSourcePicker.tsx             # Select data source + fields
            ├── query/
            │   ├── QueryBuilder.tsx                 # Visual query builder
            │   ├── FilterRow.tsx                    # Field + operator + value
            │   ├── AggregationRow.tsx               # Field + aggregation type
            │   ├── SortRow.tsx                      # Field + direction
            │   └── ResultsTable.tsx                 # Query results preview
            └── export/
                ├── ExportDialog.tsx
                └── ExportProgressBar.tsx
```

---

## 4. Sub-Phases

### Phase 18A: Analytics Domain & Data Source Framework
- Domain entities, enums, events, interfaces
- AnalyticsDbContext, configurations, repositories
- Data source abstraction (`IModuleDataSourceProvider`)
- Core modules (Identity, Entitlements) register their data sources
- **Verify**: `nexora build backend`

### Phase 18B: Report Builder Backend
- Report definition CRUD (templates, parameters, filters)
- Report generation engine (query execution → format rendering)
- Scheduled delivery (cron-based, email/webhook)
- **Verify**: Build + test report generation

### Phase 18C: Dashboard & Widget Engine Backend
- Dashboard CRUD
- Widget configuration and data aggregation
- Real-time refresh via event push (for Phase 19 GraphQL subscriptions)
- Widget type registry (built-in + plugin-extensible)
- **Verify**: Build + test dashboard data queries

### Phase 18D: Data Explorer & Export Engine
- SavedQuery CRUD
- Data query execution with security enforcement (tenant scope, field permissions)
- Export engine (PDF/Excel/CSV) with async processing
- Download sessions with secure links
- **Verify**: Build + test large export

### Phase 18E: Frontend — Dashboard Builder
- Dashboard grid editor (drag-and-drop)
- Widget palette, widget config panel
- All 12 widget components (Recharts-based)
- Live dashboard viewer with auto-refresh
- **Verify**: `nexora build frontend`

### Phase 18F: Frontend — Reports, Explorer, Exports
- Report builder UI (template designer)
- Report viewer (rendered report)
- Data explorer (visual query builder + results)
- Export history with download links
- **Verify**: `nexora build frontend`

---

## 5. Permissions

```
Analytics.Dashboards.View
Analytics.Dashboards.Create
Analytics.Dashboards.Update
Analytics.Dashboards.Delete
Analytics.Dashboards.Share
Analytics.Reports.View
Analytics.Reports.Create
Analytics.Reports.Update
Analytics.Reports.Delete
Analytics.Reports.Schedule
Analytics.Reports.Export
Analytics.DataExplorer.View
Analytics.DataExplorer.Query
Analytics.DataExplorer.SaveQuery
Analytics.DataExplorer.Export
Analytics.DataSources.View
Analytics.DataSources.Manage
```

---

> **This is Part 5 of 8. Proceed to Part 6 (Phase 19: GraphQL) next.**
