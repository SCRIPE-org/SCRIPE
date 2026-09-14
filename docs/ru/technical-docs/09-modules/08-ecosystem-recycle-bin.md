# Корзина

Глобальный менеджер мягкого удаления с автоматическим расписанием окончательной очистки.

Механизм управления мягким удалением сущностей, координирующий восстановление данных и очистку по расписанию.

## [Soft Delete & Restore Engine]

[The Ecosystem Recycle Bin manages soft-deleted entities across all active modules. By leveraging the AuditableEntity base class's IsDeleted and DeletedAt attributes, it enforces global query filters and schedules permanent cleanup jobs after 30 days.]

---

## See Also

- [Журналы аудита](../../technical-docs/09-modules)
- [Обзор прав доступа](../../technical-docs/09-modules/entitlements)

