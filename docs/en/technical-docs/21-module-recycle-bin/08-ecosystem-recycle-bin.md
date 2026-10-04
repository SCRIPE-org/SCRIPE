# Recycle Bin

System-wide soft-delete manager with automated permanent cleanup schedules.

Auditable Entity soft-delete resolution engine managing resource isolation, recovery routes, and cron-scheduled database purge cycles.

## Soft Delete & Restore Engine

The Ecosystem Recycle Bin manages soft-deleted entities across all active modules. By leveraging the AuditableEntity base class's IsDeleted and DeletedAt attributes, it enforces global query filters and schedules permanent cleanup jobs after 30 days.

---

## See Also

- [Audit Logs](../../technical-docs/17-module-analytics)
- [Entitlements Overview](../../technical-docs/08-module-entitlements)

