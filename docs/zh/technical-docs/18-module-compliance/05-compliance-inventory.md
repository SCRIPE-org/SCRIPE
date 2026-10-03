# 数据清单

平台处理的所有个人数据类别的注册表——GDPR第30条处理活动记录 (RoPA) 要求。

数据清单是平台处理的所有个人数据类别的结构化注册表。根据GDPR第30条，控制者必须维护处理活动记录（RoPA）——数据清单即是SCRIPE对此要求的实现。

> [!NOTE]
> **个人数据处理活动台账 (RoPA)**
> 
> 全方位映射并登记平台全模块涉及的所有个人数据类别，完全契合欧盟 GDPR 第 30 条合规审查标准。

## 数据资产发现与拓扑映射流水线

提供自动化探测与人工审查双轨机制，准确编目个人身份敏感字段、涉密等级及跨境传输链路。

```mermaid
graph TD
    module_seed(["模块基准预置"])
    %% module_seed: 模块安装时预加载的开箱即用合规数据资产底表架构。
    discover(["自动化资产发现"])
    %% discover: 全量扫描数据库目录与元数据，智能识别涉及个人信息的数据字段。
    matching{{"特征模式匹配"}}
    %% matching: 基于启发式规则与正则表达式比对已知敏感个人数据模式。
    classify(["分级分类标签"])
    %% classify: 为识别的字段打上对应的数据敏感度级别与资产分类标签。
    legal_basis(["合法性处理基础"])
    %% legal_basis: 关联法定处理依据（GDPR 第6条：用户同意、合同履行、法定义务等）。
    policy_link{{"保留策略映射"}}
    %% policy_link: 将数据资产字段与对应的数据留存期限及销毁流程规则建立双向绑定。
    ropa(["生成处理活动记录"])
    %% ropa: 按照 GDPR 第30条规范自动编译生成标准化的处理活动记录（RoPA）。
    export(["合规审计与导出"])
    %% export: 生成具备防篡改校验特征的合规归档包与权威监管报告。
    module_seed -->|"基准至资产发现"| discover
    discover -->|"发现至模式匹配"| matching
    matching -->|"匹配至分级分类"| classify
    classify -->|"分类至合法性基础"| legal_basis
    legal_basis -->|"基础至策略映射"| policy_link
    policy_link -->|"映射至记录编译"| ropa
    ropa -->|"记录至审计导出"| export
```

## 数据资产安全敏感度分级

将业务数据严密划分为公开、内部、机密及极度敏感四级，按需自动加挂高强度透明加密与动态脱敏卡口。

| 敏感度级别 | 级别说明 | 典型数据字段 |
| --- | --- | --- |
| Public | 面向公众开放的商业公开信息，无隐私泄露风险。 | 企业法定名称、对外公开邮箱、公司总机、官方公布地址。 |
| Internal | 仅供授权员工在业务流程中调阅的内部运营数据，隐私风险较低。 | 内部员工工号、考勤标识、所属团队代码、系统技术元数据。 |
| Confidential | 涉及自然人身份识别的核心个人信息（PII），需严格访问控制与合法授权。 | 个人手机号码、私人邮箱、家庭住址、设备唯一识别码、网络IP地址。 |
| Restricted | 涉及高度敏感或法律明确重点保护的特殊类别个人数据。 | 居民身份证件号、账户凭据口令、银行财务记录、生物识别特征。 |

## 数据字典元数据架构定义

标准数据字典详细记录物理字段命名、持久化存储介质、合法处理法理依据及对应的数据留存生命周期。

<!-- DataInventoryItem.cs -->
```csharp
public class DataInventoryItem : AuditableEntity<Guid>
{
    public Guid? TenantId { get; set; }

    [Required, MaxLength(100)]
    public string ModuleName { get; set; } = null!;

    [Required, MaxLength(200)]
    public string EntityName { get; set; } = null!;

    [Required, MaxLength(200)]
    public string FieldName { get; set; } = null!;

    [MaxLength(1000)]
    public string? Description { get; set; }

    [MaxLength(2000)]
    public string? Note { get; set; }

    [MaxLength(100)]
    public string DataCategory { get; set; } = "Identity";

    public bool IsAnonymizedOnErasure { get; set; } = true;

    public bool IsIncludedInExport { get; set; } = true;

    [MaxLength(100)]
    public string LegalBasis { get; set; } = "contract";

    public new bool IsActive { get; set; } = true;
}
```

## 数据台账核心实体

| 字段名称 | 数据类型 | 平台处理的所有个人数据类别的注册表——GDPR第30条处理活动记录 (RoPA) 要求。 |
| --- | --- | --- |
| TenantId | Guid? | 拥有该数据清单条目的所属租户唯一全局标识符。 |
| ModuleName | String | 持久化存储该字段的业务限界上下文或源功能模块。 |
| EntityName | String | 包含该个人数据属性的领域实体或数据库物理表名称。 |
| FieldName | String | 实际持久化存储个人信息的物理列名或实体属性名。 |
| Description | String? | 字段的业务采集目的说明与运营必要性功能陈述。 |
| Note | String? | 监管法规合规引用索引、法务意见批注或内部审计审查备忘。 |
| DataCategory | String | 顶层数据分类标签（如：身份标识、财务凭证、通信联络、行为度量）。 |
| IsAnonymizedOnErasure | Boolean | 标识在执行数据主体权利删除（DSR）时是否进行去标识化或脱敏覆写。 |
| IsIncludedInExport | Boolean | 标识在生成 GDPR 第15条可携带权数据包时是否将其打包导出。 |
| LegalBasis | String | GDPR 第6条所规定的法定处理依据类别。 |
| IsActive | Boolean | 该数据资产清单规则当前是否处于合规审查实时生效状态。 |

## API端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/data-inventory` | 支持分页与多维度筛选查询租户个人数据资产清单列表。 | AdminOnly | `compliance_data_inventory.view` |
| `POST` | `/api/v1/compliance/data-inventory` | 向当前租户合规数据资产底表注册新增个人信息字段定义。 | AdminOnly | `compliance_data_inventory.manage` |
| `PUT` | `/api/v1/compliance/data-inventory/{id}` | 更新指定资产清单项的元数据描述、敏感度分级或法定处理依据。 | AdminOnly | `compliance_data_inventory.manage` |

---

## See Also

- [合规模块](../../technical-docs/18-module-compliance)

