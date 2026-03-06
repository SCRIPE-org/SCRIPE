# Glossary

> Quick reference for terms, abbreviations, and patterns used throughout NEXORA.

---

## Terms

| Term | Definition |
|------|-----------|
| **Admin** | An administrative user with role-based permissions. Can manage other admins/users. |
| **User** | An end-user with limited, self-service capabilities. No admin panel access. |
| **Tenant** | An isolated organizational unit (company, branch). All data is scoped to a tenant. |
| **Protected Admin** | The super admin of a tenant — cannot be deleted or deactivated. One per tenant. |
| **Module** | A self-contained feature area (Identity, HR, Inventory) with its own domain, data, and presentation layers. |
| **View** | A pure UI component (~60 lines max) that only renders JSX. No state, no logic. |
| **ViewModel** | A React hook containing all state, mutations, and computed values for a View. |
| **Orchestrator** | A main ViewModel (e.g., `usePageViewModel`) that composes section ViewModels. |
| **Section ViewModel** | A focused hook handling one concern (stats, filters, form). |
| **GenericCrudView** | The reusable CRUD view that composes DataTable, FormDialog, and ConfirmDialog. |
| **Field Projection** | Role-based filtering of API response fields (e.g., hiding salary data). |
| **Soft Delete** | Setting `IsDeleted = true` instead of removing the database row. |
| **Recycle Bin** | UI for viewing, restoring, or permanently purging soft-deleted entities. |
| **Nuke & Pave** | Pattern where all existing items are deleted and replaced in one transaction (e.g., role sync). |

## Abbreviations

| Abbreviation | Full Term |
|-------------|-----------|
| **NEXORA** | Command Query Responsibility Segregation |
| **DI** | Dependency Injection |
| **DTO** | Data Transfer Object |
| **EF Core** | Entity Framework Core |
| **HSTS** | HTTP Strict Transport Security |
| **JWT** | JSON Web Token |
| **OTP** | One-Time Password |
| **RBAC** | Role-Based Access Control |
| **RTL** | Right-to-Left (Arabic text direction) |
| **SPA** | Single Page Application |
| **SSR** | Server-Side Rendering |
| **TQ** | TanStack Query (formerly React Query) |
| **UoW** | Unit of Work |

## Architecture Patterns

| Pattern | Where Used | What It Does |
|---------|-----------|-------------|
| **Result\<T\>** | All NEXORA handlers | Discriminated union replacing exceptions for control flow |
| **Outbox Pattern** | Event Bus | Stores events in DB, delivered by background processor |
| **Inbox Pattern** | Event Bus | Idempotent event processing (dedup by message ID) |
| **Materialized Path** | Tenant hierarchy | Stores `/root-id/child-id/` for efficient tree queries |
| **Double-Submit Cookie** | CSRF protection | Cookie value must match header value |
| **Saga** | Multi-step operations | Compensating actions for distributed transaction rollback |
| **Query Filter** | EF Core | Global `HasQueryFilter` for soft-delete and tenant isolation |
| **Pipeline Behavior** | MediatR | Cross-cutting concerns (validation, logging, caching) before handlers |
| **Specification** | Domain queries | Encapsulated query criteria as objects |

## Error Codes

| Code | HTTP Status | Meaning |
|------|------------|---------|
| `INVALID_TIMESTAMP` | 400 | Replay protection: malformed timestamp header |
| `STALE_REQUEST` | 400 | Replay protection: request older than 5 minutes |
| `REQUEST_REPLAY_DETECTED` | 409 | Replay protection: duplicate nonce |
| `CSRF_VALIDATION_FAILED` | 403 | CSRF: cookie and header don't match |
| `ADMIN_EMAIL_DUPLICATE` | 409 | Admin with this email already exists |
| `TENANT_QUOTA_EXCEEDED` | 400 | Tenant has reached max admin/user count |
| `PROTECTED_ADMIN` | 403 | Cannot delete/deactivate a protected admin |
