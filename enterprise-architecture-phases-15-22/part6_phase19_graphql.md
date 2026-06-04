# Phase 19: GraphQL Gateway — Detailed Design

> **Goal**: Add a first-class GraphQL API layer alongside existing REST, with subscriptions for real-time data.
> **Dependency**: Phase 15 (plugins extend GraphQL schema)
> **Size**: L

---

## 1. Overview — Dual-Mode API

| API | Use Case | Consumers |
|---|---|---|
| **REST** (existing) | CRUD operations, internal frontend, simple integrations | SCRIPE frontend, simple clients |
| **GraphQL** (new) | Complex queries, nested data, real-time subscriptions | Mobile apps, third-party, dashboards, advanced clients |

**Key principle**: REST is NOT replaced. GraphQL is an **additional** access layer. Both hit the same ScripeMediator pipeline.

---

## 2. Technology Choice

**Hot Chocolate** (v14+) — the leading .NET GraphQL server:
- Native .NET integration, excellent performance
- Filtering, sorting, pagination built-in
- Subscriptions via WebSocket
- Schema stitching for modular composition
- DataLoader pattern for N+1 prevention
- Strongly typed with code-first approach

---

## 3. Backend Architecture

### 3.1 Project Structure

```
src/Host/API/GraphQL/
├── Schema/
│   ├── QueryType.cs                    # Root query type (aggregates module queries)
│   ├── MutationType.cs                 # Root mutation type (aggregates module mutations)
│   ├── SubscriptionType.cs             # Root subscription type
│   └── Modules/
│       ├── Identity/
│       │   ├── AdminQueryType.cs       # query { admins { ... } }
│       │   ├── AdminType.cs            # Admin object type
│       │   ├── TenantQueryType.cs
│       │   ├── TenantType.cs
│       │   └── IdentityMutationType.cs
│       ├── Entitlements/
│       │   ├── EditionQueryType.cs
│       │   ├── SubscriptionQueryType.cs
│       │   └── EntitlementsMutationType.cs
│       ├── Plugins/
│       │   ├── PluginQueryType.cs
│       │   └── PluginType.cs
│       ├── Workflows/
│       │   ├── WorkflowQueryType.cs
│       │   ├── WorkflowExecutionType.cs
│       │   ├── ApprovalQueryType.cs
│       │   └── WorkflowSubscriptionType.cs
│       ├── Analytics/
│       │   ├── DashboardQueryType.cs
│       │   ├── ReportQueryType.cs
│       │   └── DashboardSubscriptionType.cs
│       └── Security/
│           ├── AuditLogQueryType.cs
│           └── SecurityEventType.cs
├── Middleware/
│   ├── TenantScopeMiddleware.cs        # Auto-filter by tenant from JWT
│   ├── PermissionMiddleware.cs         # Field-level permission checks
│   ├── ComplexityMiddleware.cs         # Query complexity analysis
│   ├── RateLimitMiddleware.cs          # Per-tenant GraphQL rate limiting
│   └── AuditMiddleware.cs             # Log all GraphQL operations
├── DataLoaders/
│   ├── AdminByIdDataLoader.cs
│   ├── TenantByIdDataLoader.cs
│   └── ... (one per entity for N+1 prevention)
├── Filters/
│   ├── AdminFilterType.cs              # Filtering definitions
│   └── ...
├── Sorters/
│   ├── AdminSortType.cs
│   └── ...
└── Configuration/
    ├── GraphQLConfiguration.cs         # Hot Chocolate setup
    └── SchemaBuilderExtensions.cs      # Module registration helpers
```

### 3.2 Schema Design

```graphql
type Query {
  # Identity
  admins(
    where: AdminFilterInput
    order: [AdminSortInput!]
    first: Int
    after: String
    last: Int
    before: String
  ): AdminConnection!
  
  admin(id: ID!): Admin
  tenants(where: TenantFilterInput): TenantConnection!
  tenant(id: ID!): Tenant
  
  # Workflows
  workflows(where: WorkflowFilterInput): WorkflowConnection!
  workflowExecutions(workflowId: ID!, status: ExecutionStatus): WorkflowExecutionConnection!
  pendingApprovals: ApprovalConnection!
  
  # Analytics
  dashboards: [Dashboard!]!
  dashboard(id: ID!): Dashboard
  
  # Plugins
  installedPlugins: [PluginInstallation!]!
  pluginCatalog(where: PluginFilterInput): PluginConnection!
}

type Mutation {
  # Identity
  createAdmin(input: CreateAdminInput!): CreateAdminPayload!
  updateAdmin(input: UpdateAdminInput!): UpdateAdminPayload!
  
  # Workflows
  startWorkflow(input: StartWorkflowInput!): StartWorkflowPayload!
  approveStep(input: ApproveStepInput!): ApproveStepPayload!
  rejectStep(input: RejectStepInput!): RejectStepPayload!
  
  # Plugins
  installPlugin(input: InstallPluginInput!): InstallPluginPayload!
  uninstallPlugin(input: UninstallPluginInput!): UninstallPluginPayload!
}

type Subscription {
  # Real-time entity changes
  entityChanged(entityType: String!, tenantId: ID!): EntityChangeEvent!
  
  # Workflow execution updates
  workflowExecutionUpdated(executionId: ID!): WorkflowExecution!
  
  # Approval notifications
  approvalRequested(userId: ID!): ApprovalRequest!
  
  # Dashboard widget data refresh
  widgetDataUpdated(dashboardId: ID!): WidgetDataUpdate!
  
  # Security events
  securityAlert(tenantId: ID!): SecurityEvent!
}
```

### 3.3 GraphQL ↔ ScripeMediator Bridge

```csharp
// Every GraphQL resolver dispatches through ScripeMediator
[QueryType]
public class AdminQueryType
{
    [UsePaging(IncludeTotalCount = true)]
    [UseFiltering]
    [UseSorting]
    [Authorize(Policy = "Admins.View")]
    public async Task<Connection<AdminGraphType>> GetAdmins(
        [Service] ISender sender,
        CancellationToken ct)
    {
        // Dispatch through same pipeline as REST controllers
        var result = await sender.Send(new GetAdminsQuery(...), ct);
        return result.ToGraphQLConnection();
    }
}
```

### 3.4 Tenant Scoping (Automatic)

```csharp
// Middleware automatically injects tenant filter
public class TenantScopeMiddleware
{
    public async ValueTask InvokeAsync(IMiddlewareContext context)
    {
        var tenantId = context.GetTenantIdFromJwt();
        context.SetScopedValue("TenantId", tenantId);
        // All resolvers automatically get tenant-filtered data
        await context.NextAsync();
    }
}
```

### 3.5 Query Complexity & Depth Limits (Feature-Gated)

```csharp
// Feature-gated limits
services.AddGraphQLServer()
    .AddMaxExecutionDepthRule(context =>
    {
        var features = context.GetTenantFeatures();
        return features.GetNumeric("GraphQL.MaxQueryDepth", defaultValue: 5);
    })
    .UseComplexityAnalyzer(context =>
    {
        var features = context.GetTenantFeatures();
        return features.GetNumeric("GraphQL.MaxQueryComplexity", defaultValue: 100);
    });
```

### 3.6 Plugin Schema Extension

```csharp
// Tier 1 plugins can extend the GraphQL schema directly
public interface IPluginGraphQLExtension
{
    void ExtendSchema(ISchemaBuilder builder);
}

// Tier 2 plugins get a generic "pluginData" query
type Query {
  pluginData(
    pluginKey: String!
    namespace: String!
    filters: JSON
  ): PluginDataConnection!
}
```

---

## 4. Frontend Integration

### 4.1 Optional Apollo Client

GraphQL is primarily for external consumers. The frontend CAN use it via Apollo Client when it provides advantages:

```
src/core/graphql/
├── apollo-client.ts          # Apollo Client configuration
├── apollo-provider.tsx       # React provider
├── hooks/
│   ├── useGraphQLQuery.ts    # Typed query hook wrapper
│   ├── useGraphQLMutation.ts
│   └── useGraphQLSubscription.ts  # Real-time subscription hook
└── generated/
    ├── types.ts              # Auto-generated from schema
    └── operations.ts         # Auto-generated query/mutation types
```

**When to use GraphQL from frontend:**
- Dashboard real-time widgets (subscriptions)
- Complex nested data fetching (avoid multiple REST calls)
- Approval inbox real-time updates
- Plugin data queries

**When to keep using REST:**
- Standard CRUD operations (already works, don't change)
- File uploads (GraphQL file handling is awkward)
- Simple list/detail views

---

## 5. Sub-Phases

### Phase 19A: GraphQL Server Setup
- Hot Chocolate installation and configuration
- Middleware pipeline (tenant scope, permissions, complexity, rate limit, audit)
- DataLoader setup for N+1 prevention
- WebSocket subscription transport
- **Verify**: `/graphql` endpoint responds, schema introspection works

### Phase 19B: Module Schema Registration
- Identity module types (Admin, Tenant, Role, User)
- Entitlements module types (Edition, Feature, Subscription)
- Filtering, sorting, cursor-based pagination for all
- **Verify**: GraphQL queries return data correctly

### Phase 19C: Mutations & Subscriptions
- Mutation types bridging to ScripeMediator commands
- Subscription types for entity changes, workflow events, approvals
- Event publishing from domain events to GraphQL subscriptions
- **Verify**: End-to-end mutation + subscription flow

### Phase 19D: Plugin Schema Extensions & Security
- Tier 1 plugin schema extension API
- Tier 2 generic `pluginData` query
- Feature-gated depth/complexity limits
- Rate limiting per tenant
- **Verify**: Plugin data accessible via GraphQL

### Phase 19E: Frontend GraphQL Integration (Optional)
- Apollo Client setup (optional, alongside TanStack Query)
- Subscription hooks for dashboard real-time widgets
- Type generation from schema
- **Verify**: `scripe build frontend`

---

## 6. Permissions

```
GraphQL.Access                  # Can use GraphQL endpoint at all
GraphQL.Subscriptions           # Can use WebSocket subscriptions
GraphQL.Introspection           # Can introspect schema (dev/partner only)
GraphQL.Admin                   # Can access admin-scoped types
```

---

## 7. API Endpoints

```
POST   /graphql                  # GraphQL queries and mutations
GET    /graphql                  # GraphQL Playground (dev only)
WS     /graphql                  # WebSocket subscriptions
GET    /graphql/schema           # Schema download (SDL format)
```

---

> **This is Part 6 of 8. Proceed to Part 7 (Phase 20: Enterprise Security) next.**
