# Mandatory Sibling-Sweep Checklist

Whenever you fix a root cause in one location, grep and inspect all matching siblings before committing:

1. **Multi-DB Providers:** Did you check `SqlServer`, `PostgreSql`, AND `Oracle` DbContexts, configurations, and migrations?
2. **Sibling CQRS Handlers:** Do `Create*`, `Update*`, `Patch*`, `Bulk*`, and `Restore*` handlers share the same helper or invariant (e.g., `StageKey` sync across Create/Update/Kanban/Workflow)?
3. **Cache Invalidation Paths:** Did you invalidate caches on EVERY mutating command (`Update`, `Delete`, `AssignRole`, `Revoke`), including descendant tenants?
4. **Menu / Permission / Locale Parity:** Did you check `IModuleMenuProvider`, `PAGE_PERMISSIONS`, `*.en.ts`, and `*.ar.ts` together?
5. **Cross-Platform Clients:** Does a backend auth/DTO/error-code fix also affect `SCRIPE-Frontend` or `SCRIPE-Coach-App` contracts?
6. **Module Scopes:** Does a fix in one module's soft-delete / recycle-bin / audit helper apply to sibling modules (`Identity`, `CRM`, `HRMS`, `Venue`, `WorkManagement`)?
