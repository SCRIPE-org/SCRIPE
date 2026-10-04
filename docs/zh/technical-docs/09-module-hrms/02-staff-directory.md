# 员工目录与能力素质框架

员工与教练画像、技能资质矩阵、背景审查管理及组织分支分配。

员工目录集中管理全平台人力资源档案、专业认证资质及所属运营场馆归属。

> [!TIP]
> **基于角色的全周期人力资源管理**
> 
> 统一画像深度打通系统账号安全、劳务雇佣合同与场馆履职能力标识。

## 员工档案与胜任力矩阵

全面记录教练执教等级、急救资格证书、语种能力与专项运动专业特长。

## 场馆与分支机构排班配置

将教职员工分配至主副体育中心，并授予相应分支维度的排班管控权限。

## 员工目录开放API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/hrms/staff-members` | 按胜任力标签与分支机构条件检索员工列表 | Bearer JWT | `hrms.staff.view` |
| `POST` | `/api/v1/hrms/staff-members` | 新建录入包含合同参数的员工档案 | Bearer JWT | `hrms.staff.manage` |

---

## See Also

- [HRMS 模块](../../technical-docs/09-module-hrms)
- [班次排班与可用性矩阵](../../technical-docs/09-module-hrms)
- [专业资质认证与合规跟踪](../../technical-docs/09-module-hrms)

