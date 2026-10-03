# 工作项体系与动态自定义字段模式

工作任务分解结构、任务分配、自定义字段动态绑定及前后置依赖链。

工作项管理将日常运营任务、场馆维保工单与会员客服诉求统一转化为结构化任务。

> [!TIP]
> **多态工作项动态模式**
> 
> 工作项依据其业务类型动态适配，按需加载专属自定义属性集合与前置校验逻辑。

## 工作分解结构体系 (WBS)

多层级任务树形结构，原生支持战略举措、史诗级项目、任务、子任务及核对清单。

## 租户自定义字段组无缝挂载

灵活挂载设备序列号、预估维保支出与紧急等级等专有自定义属性。

## 工作项管理标准API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/work-management/work-items` | 按多维复合条件检索工作项列表 | Bearer JWT | `work.items.view` |
| `POST` | `/api/v1/work-management/work-items` | 新建挂载指定自定义属性组的工作项 | Bearer JWT | `work.items.manage` |

---

## See Also

- [工单与任务协同管理](../../modules/work-management/work-management-overview)
- [看板视图与工作流有限状态机](../../technical-docs/16-module-work-management)
- [SLA服务等级协议与自动化升级](../../technical-docs/16-module-work-management)

