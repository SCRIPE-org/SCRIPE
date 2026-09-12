# Organization Core 模块

定义租户的物理和法律层级结构，包括业务单元、分部、场地和部门。

Organization Core 对组织架构 and 设施拓扑进行建模。

> [!NOTE]
> **设计原则**
> 
> 组织结构是层级化的，支持区域分部和场地的父子关系。

## 什么是 Organization Core？

它结构化了业务开展的地点和方式。

### Building2 组织层级结构

法人实体、区域分部、场地和部门的灵活嵌套。

### Network 稳定引用

日程安排、预订和学院模块通过稳定的组织 ID 进行引用。

## 数据模型

管理 BusinessUnit, Branch, Site, Department 等实体。

## 权限

通过 organization.view, organization.create, organization.update 和 organization.delete 进行管理。

---

## See Also

- [HRMS 模块](../../technical-docs/09-modules/hrms)
- [Party Kernel 模块](../../technical-docs/09-modules/party-kernel)

