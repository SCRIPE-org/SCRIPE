# 人员排班考勤与客户 360 全景

人员技能管理、班次轮巡排班、客户关系图谱与档案智能去重合并指南。

全面掌握各分支机构的人力资源调配与客户全生命周期关系运营。

> [!NOTE]
> **多态身份架构**
> 
> 多态主体模型使同一主体可同时拥有客户、驻场教练或企业联系人等多重身份。

## 步骤 1：建立员工通讯录与资质档案

录入员工基本信息、跟踪专业认证资质、分配系统角色并记录教练执照。

## 步骤 2：排班计划与工时可用性矩阵

创建循环班次模板、审批请假申请并预防人员超时疲劳调配。

## 步骤 3：客户 360 与多态主体中心

将个人档案、企业账户、沟通往来与历史预约记录汇聚于统一样板。

## 步骤 4：关系图谱与 B2B 组织层级

构建亲子家庭关系、法定监护人及企业赞助商的多维关联拓扑结构。

<!-- Party Creation (POST /api/v1/parties) -->
```json
{
  "type": "Person",
  "displayName": "Alexander Hamilton",
  "contactPoints": [
    { "type": "Email", "value": "alex@treasury.gov", "isPrimary": true },
    { "type": "Phone", "value": "+1-212-555-0199", "isPrimary": true }
  ],
  "roles": ["Customer", "Member"],
  "relationships": [
    {
      "relatedPartyId": "org_7721a",
      "type": "EmployeeOf",
      "validFrom": "2024-01-01"
    }
  ]
}
```

## 步骤 5：档案智能去重与安全合并

基于语音及模糊匹配算法识别重复档案，在零数据丢失前提下安全合并历史记录。

---

## See Also

- [HRMS 模块](../../technical-docs/09-module-hrms)
- [Party Kernel 模块](../../technical-docs/10-module-party-kernel)
- [Organization Core 模块](../../technical-docs/11-module-organization-core)

