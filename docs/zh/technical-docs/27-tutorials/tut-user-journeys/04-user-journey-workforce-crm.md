# 员工管理与客户关系旅程

涵盖员工入职、教练排班排课、薪资核算以及客户 CRM 关系档案的深入指南。

简化体育教练管理、教练资格证书跟踪、轮班排班和客户 CRM 互动流程。

> [!NOTE]
> **基于角色的访问控制**
> 
> 员工档案和敏感的薪酬数据受到细粒度 PBAC 权限的严格保护。

## 步骤 1：员工入职与档案配置

创建员工记录，分配雇佣合同，录入身份信息并配置权限组。

## 步骤 2：教练技能与资质证书矩阵

跟踪心肺复苏认证、教练证书、执照到期日并设置自动化续期提醒。

## 步骤 3：轮班排班与空闲日历

制定每周员工排班表，处理换班申请，并管理场馆人员覆盖要求。

## 步骤 4：客户 360 度全景与会员画像

维护包含预约历史、会员层级、偏好设置和支持工单的统一客户档案。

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

## 步骤 5：薪资核算与小时提成计算

根据记录的执教工时、私教课程和销售业绩提成计算月度员工薪酬发放。

---

## See Also

- [HRMS 模块](../../technical-docs/09-module-hrms)
- [Party Kernel 模块](../../technical-docs/10-module-party-kernel)
- [Organization Core 模块](../../technical-docs/11-module-organization-core)

