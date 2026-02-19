# File Size Inventory

> Complete inventory of source files by size, identifying the "center of gravity" in the codebase.

---

## Backend — Largest Files

### Controllers (API Surface)

| File | Lines | Size | Module |
|------|-------|------|--------|
| `AdminsController.cs` | 609 | 21.5KB | Identity |
| `MenusController.cs` | 394 | 12.7KB | Identity |
| `RolesController.cs` | ~350 | ~13KB | Identity |
| `TenantsController.cs` | ~300 | ~11KB | Identity |
| `AuditController.cs` | ~250 | ~8KB | Core |
| `UsersController.cs` | ~230 | ~8KB | Identity |
| `WebhooksController.cs` | ~200 | ~7KB | Core |
| `EmailsController.cs` | 175 | 6.4KB | Core |
| `PermissionsController.cs` | ~120 | ~3KB | Identity |
| `DownloadsController.cs` | 161 | 5KB | Core |

### Services (Business Logic)

| File | Lines | Size | Layer |
|------|-------|------|-------|
| `WebhookService.cs` | ~500 | ~19KB | Infrastructure |
| `FileService.cs` | ~450 | ~16KB | Infrastructure |
| `AuditService.cs` | ~250 | ~9KB | Infrastructure |
| `RequestLoggingMiddleware.cs` | ~230 | ~8KB | Middleware |
| `DataScopeService.cs` | ~200 | ~7KB | Infrastructure |
| `TokenService.cs` | ~180 | ~6KB | Identity |
| `DownloadService.cs` | 159 | 4.6KB | Infrastructure |

### Domain Entities

| File | Lines | Size | Module |
|------|-------|------|--------|
| `Admin.cs` | ~80 | ~2.5KB | Identity |
| `MenuItem.cs` | 66 | 1.8KB | Identity |
| `Tenant.cs` | 40 | 1.2KB | Identity |
| `AuditLog.cs` | ~50 | ~1.5KB | Core |
| `Permission.cs` | ~45 | ~1.3KB | Identity |
| `Role.cs` | ~40 | ~1.2KB | Identity |
| `SentEmailLog.cs` | ~60 | ~1.8KB | Core |

### Middleware Pipeline

| File | Lines | Size | Purpose |
|------|-------|------|---------|
| `RequestLoggingMiddleware.cs` | ~230 | ~8KB | Request/response logging |
| `CsrfMiddleware.cs` | 134 | 4.7KB | CSRF double-submit cookie |
| `ReplayProtectionMiddleware.cs` | 137 | 4.8KB | Nonce + timestamp validation |
| `TenantContextMiddleware.cs` | ~100 | ~3KB | Tenant resolution |
| `SecurityHeadersMiddleware.cs` | ~60 | ~2KB | Response header injection |

### DbContext

| File | Lines | Size | Purpose |
|------|-------|------|---------|
| `IdentityDbContext.cs` | ~300 | ~10KB | Entity configuration, query filters |
| `BaseDbContext.cs` | ~200 | ~7KB | Shared infrastructure, soft-delete |

---

## Frontend — Largest Files

| File | Lines | Size | Module |
|------|-------|------|--------|
| `LanguageProvider.tsx` | ~250 | ~8KB | Core — localization |
| `GenericCrudView.tsx` | ~200 | ~7KB | Core — CRUD framework |
| `DataTable.tsx` | ~180 | ~6KB | Core — table rendering |
| `GenericForm.tsx` | ~150 | ~5KB | Core — form framework |
| `FormDialog.tsx` | ~120 | ~4KB | Core — form in dialog |

---

## Codebase Gravity Map

```
                    ┌──────────────┐
                    │ Controllers  │ ← Largest files: API surface
                    │  (2,500+ L)  │
                    └──────┬───────┘
                           │
                    ┌──────┴───────┐
                    │  Services    │ ← Second largest: business logic
                    │  (1,800+ L)  │
                    └──────┬───────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
       ┌──────┴─────┐ ┌───┴────┐ ┌────┴─────┐
       │ Middleware  │ │ Domain │ │ Frontend │
       │  (660+ L)  │ │(380+ L)│ │ (900+ L) │
       └────────────┘ └────────┘ └──────────┘
```

The **controllers** are the codebase gravity center — `AdminsController` alone is 609 lines with 27 endpoints. This is where most business surface area lives.
