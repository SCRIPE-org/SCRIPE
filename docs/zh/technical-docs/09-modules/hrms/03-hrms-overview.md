# HRMS 模块

人力资源管理系统，管理员工个人资料、雇用记录、资质、认证、空闲时间和分配。

HRMS 模块是平台员工资源的单一事实来源。它管理员工资料、雇用记录、资质、专业认证、空闲时间和分配。

> [!NOTE]
> **设计原则**
> 
> HRMS 记录通过稳定的 ID 引用指向 Identity 用户，而不是通过数据库外键。这保持了身份验证与 HR 资料的解耦。

## 什么是 HRMS？

它是管理员、教练和员工的行政核心。

### UserCheck 员工资料

个人 and 专业细节，包括紧急联系人和就业状态。

### ShieldAlert 资质与认证

双语证书、验证日期以及教练课程的合规性验证。

## 数据模型

管理 StaffMember, EmploymentRecord, Qualification, Certification, StaffAvailability, StaffAssignment 等实体。

## 权限

访问受权限控制：hrms.staff.view, hrms.staff.create, hrms.staff.update 和 hrms.staff.delete。

---

## See Also

- [Party Kernel 模块](../../technical-docs/09-modules/party-kernel)
- [Organization Core 模块](../../technical-docs/09-modules/organization-core)

