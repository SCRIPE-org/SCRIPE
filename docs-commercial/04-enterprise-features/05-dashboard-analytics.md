# Dashboard & Analytics

> Built-in dashboard with KPIs, interactive charts, recent activity, and real-time updates.

---

## Dashboard Architecture

```mermaid
graph TB
    subgraph "Data Sources"
        ADMIN[Admin Count]
        USER[User Count]
        TENANT[Tenant Count]
        AUDIT[Audit Logs]
        ROLE[Role Count]
    end
    
    subgraph "Dashboard API"
        STATS[GET /dashboard/stats<br/>KPI aggregates]
        CHARTS[GET /dashboard/charts<br/>Time-series data]
        ACTIVITY[GET /dashboard/activity<br/>Recent actions]
    end
    
    subgraph "Frontend"
        KPI[KPI Cards<br/>Animated counters]
        CHART[Charts<br/>Recharts library]
        TABLE[Recent Activity<br/>DataTable]
        LIVE[Live Updates<br/>DashboardHub]
    end
    
    ADMIN --> STATS
    USER --> STATS
    TENANT --> STATS
    AUDIT --> CHARTS
    AUDIT --> ACTIVITY
    
    STATS --> KPI
    CHARTS --> CHART
    ACTIVITY --> TABLE
    LIVE --> KPI
```

## KPI Cards

| KPI | Source | Real-Time? |
|-----|--------|-----------|
| **Total Admins** | `COUNT(Admins WHERE IsDeleted = false)` | ✅ Live via DashboardHub |
| **Total Users** | `COUNT(Users WHERE IsDeleted = false)` | ✅ Live |
| **Total Tenants** | `COUNT(Tenants WHERE IsDeleted = false)` | ✅ Live |
| **Active Sessions** | Connected WebSocket count | ✅ Live |
| **Pending Emails** | Email queue depth | ✅ Live |
| **Audit Events (Today)** | `COUNT(AuditLogs WHERE Date = TODAY)` | ✅ Live |

## Charts

| Chart | Type | Data | Period Options |
|-------|------|------|---------------|
| **Admin Growth** | Line chart | New admins over time | Week, Month, Year |
| **Audit Activity** | Bar chart | Actions per day/hour | Week, Month |
| **Permission Usage** | Pie chart | Most-used permissions | All time |
| **Tenant Distribution** | Donut chart | Admins per tenant | Current |
| **Login Activity** | Area chart | Logins over time | Week, Month |

## Recent Activity Feed

Displays the latest audit entries in a scrollable table:

| Column | Example |
|--------|---------|
| **Time** | "2 minutes ago" |
| **Admin** | "John Doe" |
| **Action** | "Created admin" |
| **Entity** | "Admin: jane@acme.com" |
| **Status** | ✅ Success / ❌ Failed |
| **IP** | "192.168.1.100" |

## Real-Time Updates

The dashboard subscribes to `DashboardHub` for live updates:

```typescript
// KPI values update without page refresh
connection.on("StatsUpdated", (stats) => {
  setAdminCount(stats.adminCount);
  setUserCount(stats.userCount);
  setTenantCount(stats.tenantCount);
});
```

## Tenant-Scoped Dashboards

| Admin Type | Dashboard Shows |
|-----------|----------------|
| **System Admin** | All tenants, all data |
| **Tenant Admin** | Own tenant + descendants only |
| **Sub-tenant Admin** | Own sub-tenant only |

The same dashboard component renders different data based on the admin's tenant context.
