# 细粒度访问控制

在数学上严格的、具有层级作用域的基于角色的访问控制 (RBAC) 引擎，专为大规模 B2B 多租户应用程序设计。

在 B2B SaaS 环境中，仅凭“管理员”和“用户”这两种角色是完全不够的。NEXORA 提供了一个高度细粒度、原生多租户的角色与权限引擎，让您的企业客户能将其复杂的公司层级映射到系统的访问控制中。

## 基于能力 (Capability) 的授权

NEXORA 不再对角色检查进行硬编码（`if (user.Role == 'Admin')`），而是检查细粒度的能力（`[HasPermission(Permissions.Invoices.Delete)]`）。从根本上将您的业务授权逻辑与职位名称不断变化的本质分离开来。

**RBAC Authorization Flow**

```mermaid
graph TD
    req["API Request with JWT"]
    extract(["Extract User Permissions from Token"])
    check(["Check Required Permission"])
    field{{"Apply Field-Level Restrictions"}}
    allow(["Request Authorized ✓"])
    deny["403 Forbidden ✗"]
    req --> extract
    extract --> check
    check -->|"Has permission"| field
    check -->|"No permission"| deny
    field --> allow
```

## 逻辑权限分组

| Category | Permissions | Description |
| --- | --- | --- |
| Users | View, Create, Update, Delete, Export | User account management |
| Roles | View, Create, Update, Delete | Role definition and assignment |
| Tenants | View, Create, Update, Deactivate | Tenant lifecycle management |
| Audit | View, Export, Delete | Audit trail access |
| Settings | View, Update | System configuration |
| HR | View, Create, Update, Delete, Export | Human resources module |
| User Groups | View, Create, Update, Delete | Group-based role and restriction batch assignment |
| Custom | Dynamically registered per module | Module-specific permissions |

## 不可变的系统角色

标准系统角色（例如“Tenant_Admin”）已被物理锁定，最终用户无法对其进行删除或灾难性的错误配置，从而确保了核心平台的稳定性。

<!-- Field-Level Restriction Example -->
```json
{
  "role": "HR Manager",
  "restrictedFields": {
    "Employee": ["salary", "ssn", "bankAccount"],
    "User": ["passwordHash", "securityStamp"]
  },
  "effect": "Fields are automatically removed from API responses"
}
```

## 企业级访问控制功能

### shield 受作用域限制的继承

通过在数学上确保用户不能授予他们不具备的权限，来防止权限提升。

### users 无摩擦的角色克隆

管理员可以立即克隆复杂的权限矩阵，以快速创建新的部门角色。

### building 租户隔离的角色

角色配置专属于每个租户 (Tenant)。租户 A 的“经理”角色所拥有的权限边界与租户 B 的“经理”截然不同。

### zap 运行时权限发现

模块在应用程序启动时动态注册其可用权限，无需进行任何硬编码。

---

## See Also

- [企业级多租户](../../commercial-docs/12-enterprise)
- [身份验证与安全](../../commercial-docs/13-security)

