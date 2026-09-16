# 回收站

系统级软删除管理器，具有自动化的永久清理计划。

可审计实体的软删除解析引擎，管理资源隔离、恢复路由和 cron 调度的数据库清理周期。

## [Soft Delete & Restore Engine]

[The Ecosystem Recycle Bin manages soft-deleted entities across all active modules. By leveraging the AuditableEntity base class's IsDeleted and DeletedAt attributes, it enforces global query filters and schedules permanent cleanup jobs after 30 days.]

---

## See Also

- [审计日志](../../technical-docs/09-modules)
- [权益总览 (Entitlements Overview)](../../technical-docs/09-modules/entitlements)

