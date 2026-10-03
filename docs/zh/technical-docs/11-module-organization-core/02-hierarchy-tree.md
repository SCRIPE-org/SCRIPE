# 多级组织架构树与实体拓扑

企业法人实体、战略业务单元、区域分支机构及实体场馆中心。

组织核心定义了跨越5个层级运营节点的集团标准化企业架构蓝图。

> [!NOTE]
> **严格的数据权限作用域隔离**
> 
> 下游所有业务数据与运营单据严格继承所属父级组织节点的管控边界。

## 5级层进式组织架构体系

集团控股 -> 法人实体 -> 战略业务单元 -> 区域分公司 -> 线下实体场馆。

<!-- 5-Tier Organizational Hierarchy Structure -->
```text
Level 1: Legal Entity [Acme Holding Corp, Delaware LLC]
└── Level 2: Branch [Europe Regional Hub - London]
    └── Level 3: Department [Sports & Athletics Facilities]
        └── Level 4: Business Unit [Olympic Stadium Complex]
            └── Level 5: Operational Team [Groundskeeping & Court Prep]
```

## 财税归属与商业管辖区划分

将各个独立法人实体与对应增值税税号、商业登记号及司法管辖区精准绑定。

## 组织架构树基础API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/organization-core/branches` | 查询指定法人实体下属全部运营分支网点 | Bearer JWT | `org.branches.view` |
| `POST` | `/api/v1/organization-core/legal-entities` | 获取全集团企业法人实体配置及参数 | Bearer JWT | `org.entities.manage` |

---

## See Also

- [Organization Core 模块](../../technical-docs/11-module-organization-core)
- [跨分支机构治理与权限委派](../../technical-docs/11-module-organization-core)

