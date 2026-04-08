# NEXORA API Reference

> Complete REST + GraphQL API reference for the NEXORA Enterprise Platform.

---

## Base URL

| Environment | URL |
|-------------|-----|
| Development | `https://localhost:5001/api` |
| Staging | `https://staging-api.nexora.io/api` |
| Production | `https://api.nexora.io/api` |

## Authentication

All API endpoints require JWT Bearer authentication unless explicitly marked as public.

```http
Authorization: Bearer <access_token>
```

### Obtaining a Token

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "your-password"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGci...",
  "refreshToken": "stored-as-httpOnly-cookie",
  "expiresIn": 3600
}
```

### Token Refresh

```http
POST /api/auth/refresh
Cookie: refresh_token=<httpOnly-cookie>
```

---

## Security Headers (Required on Mutations)

| Header | Purpose | Example |
|--------|---------|---------|
| `X-CSRF-Token` | Double-submit cookie CSRF | Auto-sent by frontend SDK |
| `X-Request-Timestamp` | Replay protection | `1712649600000` |
| `X-Request-Nonce` | Replay protection | `uuid-v4` |

---

## API Versioning

- Default version: `v1` (applied automatically)
- URL path: `/api/v1/resource`
- Query string: `?api-version=1`

---

## Modules

### Identity

| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/api/admins` | `admins.view` | List admins (paginated) |
| GET | `/api/admins/{id}` | `admins.view` | Get admin by ID |
| POST | `/api/admins` | `admins.create` | Create admin |
| PUT | `/api/admins/{id}` | `admins.update` | Update admin |
| DELETE | `/api/admins/{id}` | `admins.delete` | Soft-delete admin |
| GET | `/api/roles` | `roles.view` | List roles |
| POST | `/api/roles` | `roles.create` | Create role |
| PUT | `/api/roles/{id}/permissions` | `roles.manage_permissions` | Assign permissions |
| GET | `/api/tenants` | `tenants.view` | List tenants |
| POST | `/api/tenants` | `tenants.create` | Create tenant |
| GET | `/api/tenants/{id}/drill-down` | `tenants.drill_down` | Tenant hierarchy |

### Entitlements

| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/api/editions` | `editions.view` | List editions |
| POST | `/api/editions` | `editions.create` | Create edition |
| GET | `/api/features` | `features.view` | List features |
| POST | `/api/subscriptions` | `subscriptions.create` | Create subscription |
| POST | `/api/billing/checkout` | `billing.manage` | Stripe checkout |
| GET | `/api/billing/invoices` | `billing.view` | List invoices |

### Plugins (Ecosystem)

| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/api/plugins` | `plugins.view` | List installed plugins |
| GET | `/api/plugins/{id}` | `plugins.view` | Plugin details |
| POST | `/api/plugins/install` | `plugins.install` | Install from marketplace |
| POST | `/api/plugins/{id}/enable` | `plugins.manage` | Enable plugin |
| POST | `/api/plugins/{id}/disable` | `plugins.manage` | Disable plugin |
| PUT | `/api/plugins/{id}/config` | `plugins.manage` | Update config |
| DELETE | `/api/plugins/{id}` | `plugins.uninstall` | Uninstall plugin |

### Integrations (Ecosystem)

| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/api/integrations/connectors` | `integrations.view` | List available connectors |
| POST | `/api/integrations/test` | `integrations.manage` | Test connection |
| POST | `/api/integrations/validate` | `integrations.manage` | Validate config |
| POST | `/api/integrations/send` | `integrations.manage` | Send test event |

### Workflows (Ecosystem)

| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| POST | `/api/workflows/start` | `workflows.execute` | Start workflow |
| GET | `/api/workflows/instances` | `workflows.view` | List instances |
| POST | `/api/workflows/{id}/advance` | `workflows.execute` | Advance step |
| POST | `/api/workflows/{id}/approve` | `workflows.approve` | Approve step |
| POST | `/api/workflows/{id}/reject` | `workflows.approve` | Reject step |
| POST | `/api/workflows/{id}/cancel` | `workflows.execute` | Cancel instance |

### Reports (Ecosystem)

| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/api/reports/data-sources` | `reports.view` | List data sources |
| GET | `/api/reports/data-sources/{name}/fields` | `reports.view` | Get fields |
| POST | `/api/reports/validate` | `reports.create` | Validate definition |
| POST | `/api/reports/execute` | `reports.execute` | Run report |
| POST | `/api/reports/export` | `reports.export` | Export report |

### Bulk Operations (Ecosystem)

| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/api/bulk-operations` | `bulk_operations.view` | List operations |
| GET | `/api/bulk-operations/{id}/progress` | `bulk_operations.view` | Get progress |
| POST | `/api/bulk-operations/import` | `bulk_operations.import` | Start import |
| POST | `/api/bulk-operations/export` | `bulk_operations.export` | Start export |
| POST | `/api/bulk-operations/{id}/cancel` | `bulk_operations.manage` | Cancel operation |

---

## GraphQL Gateway

Available at `/graphql` with Banana Cake Pop (BCP) explorer.

### Queries
```graphql
{
  plugins { id name version status isEnabled }
  plugin(id: "...") { id name author description }
  workflowInstances(definitionId: "...") { id status currentStepIndex }
  dataSources { name displayName category }
  bulkOperations { id status totalRows processedRows progress }
}
```

### Mutations
```graphql
mutation {
  enablePlugin(pluginId: "...") { id isEnabled }
  startWorkflow(definitionId: "...", contextJson: "{}") { id status }
  approveWorkflowStep(instanceId: "...", approverId: "...") { id status }
  cancelBulkOperation(operationId: "...") 
}
```

---

## SignalR Hubs

| Hub | Path | Purpose |
|-----|------|---------|
| AuditHub | `/hubs/audit` | Real-time audit events |
| NotificationHub | `/hubs/notifications` | Push notifications |
| BulkProgressHub | `/hubs/bulk-progress` | Bulk op progress updates |

### BulkProgressHub Events

| Method | Direction | Description |
|--------|-----------|-------------|
| `SubscribeToOperation(operationId)` | Client → Server | Watch specific operation |
| `ProgressUpdated(update)` | Server → Client | Progress percentage |
| `OperationCompleted(update)` | Server → Client | Final results |
| `OperationFailed(update)` | Server → Client | Error details |

---

## Pagination

All list endpoints support pagination:

```http
GET /api/admins?page=1&pageSize=20&search=john&sortBy=name&sortDesc=false
```

**Response:**
```json
{
  "items": [...],
  "totalCount": 100,
  "page": 1,
  "pageSize": 20
}
```

---

## Error Responses

```json
{
  "type": "https://tools.ietf.org/html/rfc7231#section-6.5.1",
  "title": "Bad Request",
  "status": 400,
  "errors": {
    "Name": ["Name is required"],
    "Email": ["Email format is invalid"]
  }
}
```

| Status | Meaning |
|--------|---------|
| 400 | Validation error |
| 401 | Not authenticated |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Conflict (optimistic concurrency) |
| 429 | Rate limited |
| 500 | Internal server error |

---

## Health Checks

| Endpoint | Purpose |
|----------|---------|
| `GET /health` | Liveness probe |
| `GET /health/ready` | Readiness probe (DB, Redis) |
| `GET /metrics` | Prometheus scrape endpoint |
