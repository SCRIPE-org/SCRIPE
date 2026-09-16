# 自助注册与 B2B2C 租户初始化

自动化多租户初始化流程，集成 OTP 邮箱验证、区域货币自动识别及 Stripe 结账支付。

SCRIPE 包含一个完善的 B2B2C 自助租户初始化引擎，通过双阶段事务萨迦（Saga）进行编排。它协同数据库事务、订阅配置及支付渠道绑定，并提供在支付放弃时的自动补偿回滚机制。

## 初始化工作流

**Self-Service Tenant Onboarding Saga**

```mermaid
graph TD
    start["POST /api/v1/auth/signup/self-service"]
    verify_token{{"Verify Signed OTP Verification Token"}}
    check_subdomain(["Validate Subdomain Uniqueness & Format"])
    provision_tenant(["Provision Tenant, Auto-Domain & Eager Settings"])
    scaffold_roles(["Scaffold Tenant Super Admin & Default Roles"])
    create_owner(["Create Owner Admin User (Pre-Activated)"])
    resolve_mode(["Resolve Checkout Mode from EditionId"])
    mode_free(["Checkout Mode: Free?"])
    free_active(["Generate JWT & Prime Permission Cache"])
    trial_paid(["Checkout Mode: Trial / Paid?"])
    create_session{{"Create SignupSession (AwaitingPayment)"}}
    init_stripe{{"Dispatch AssignEditionSelfService (Stripe Connect)"}}
    stripe_ok(["Stripe Session Created?"])
    attach_checkout(["Attach Session to SignupSession & Return URL"])
    compensate["Abandon Signup Session (Compensate Phase 1)"]
    start --> verify_token
    verify_token --> check_subdomain
    check_subdomain --> provision_tenant
    provision_tenant --> scaffold_roles
    scaffold_roles --> create_owner
    create_owner --> resolve_mode
    resolve_mode --> mode_free
    mode_free -->|"Yes (Free)"| free_active
    mode_free -->|"No"| trial_paid
    trial_paid -->|"Yes (Trial/Paid)"| create_session
    create_session --> init_stripe
    init_stripe --> stripe_ok
    stripe_ok -->|"Yes"| attach_checkout
    stripe_ok -->|"No (Stripe Fail)"| compensate
```

## 阶段 1：身份与资源初始化事务

阶段 1 在单个数据库事务中执行。它生成租户工作区、绑定默认子域名、初始化基础配置、构建默认安全角色，并创建租户所有者管理员账户。

```csharp
// Provisioning entities dynamically within RegisterTenantSelfServiceCommandHandler
await _unitOfWork.ExecuteInTransactionAsync(async (cancellationToken) =>
{
    // 1. Create Tenant
    var tenant = new Tenant
    {
        Id = tenantId,
        Name = request.WorkspaceName.Trim(),
        Code = tenantCode,
        IsActive = true,
        HierarchyLevel = 0,
        HierarchyPath = "/"
    };
    await _tenantRepository.AddAsync(tenant, cancellationToken);

    // 2. Provision TenantDomain (subdomain.platform.com)
    var autoDomain = new TenantDomain
    {
        Id = Guid.NewGuid(),
        TenantId = tenantId,
        Domain = $"\{subdomain}.\{platformDomain}",
        Type = "auto",
        IsPrimary = true,
        IsVerified = true,
        VerifiedAt = DateTime.UtcNow
    };
    tenant.Domains.Add(autoDomain);

    // 3. Eagerly provision TenantSettings (prevents null reference issues)
    var tenantSettings = new TenantSettings { Id = Guid.NewGuid(), TenantId = tenantId };
    tenant.Settings = tenantSettings;

    // 4. Create Roles
    var superAdminRole = new Role
    {
        Id = superAdminRoleId,
        Code = $"\{tenantCode}_SUPER_ADMIN",
        NameEn = $"\{request.WorkspaceName} Super Admin",
        TenantId = tenantId,
        Priority = 1,
        IsSystem = true,
        IsTenantSuperAdmin = true,
        IsPermissionLocked = false // UNLOCKED for subsequent feature assignment
    };
    await _roleRepository.AddAsync(superAdminRole, cancellationToken);

    // 5. Create pre-activated Owner user
    var admin = new Admin
    {
        Id = adminId,
        Username = $"\{tenantCode}_\{resolvedUsername}",
        PasswordHash = _passwordHasher.Hash(request.Password),
        Email = email,
        TenantId = tenantId,
        IsActive = true,
        IsAccountActivated = true // Pre-verified via OTP
    };
    admin.AdminRoles.Add(new AdminRole { RoleId = superAdminRoleId, TenantId = tenantId });
    await _adminRepository.AddAsync(admin, cancellationToken);

    await _unitOfWork.SaveChangesAsync(cancellationToken);
});
```

## 子域名与身份验证

为了维护安全并防止路由冲突，初始化系统应用了严格的格式规则，并通过保留字黑名单验证子域名的可用性。

| 条件 | 规则 / 模式 | 安全逻辑 |
| --- | --- | --- |
| Subdomain Format | lowercase alphanumeric, hyphens allowed, length 3-63 chars | Standard DNS routing compliance |
| Reserved Subdomains | api, admin, portal, studio, dev, system, auth, scripe, blog | Prevents phishing and routing conflicts |
| Database Uniqueness | Case-insensitive check against Tenant.Code (subdomain in uppercase) | Ensures absolute isolation and distinct workspaces |

## 邮箱验证令牌

在启动 Saga 事务前，必须先验证邮箱。系统会发放一个带有 HMAC-SHA256 加密签名的验证凭证，有效期为 15 分钟。

```csharp
// HMAC-SHA256 Token Signature Validation
public static bool ValidateVerificationToken(string token, string email, string secret)
{
    if (string.IsNullOrEmpty(token) || !token.Contains('.')) return false;
    var parts = token.Split('.');
    if (parts.Length != 3) return false;

    var payload = parts[0]; // base64url(email + ":" + expires)
    var signature = parts[1]; // base64url(HMAC-SHA256)

    // Verify token expiry (TTL 15 minutes)
    var decodedPayload = Encoding.UTF8.GetString(Base64UrlDecode(payload));
    var payloadParts = decodedPayload.Split(':');
    if (payloadParts.Length != 2 || payloadParts[0] != email) return false;

    if (!long.TryParse(payloadParts[1], out var expiryTicks) || DateTime.UtcNow.Ticks > expiryTicks)
    {
        return false; // Expired
    }

    // Verify cryptographic signature integrity
    var expectedSig = GenerateHmacSignature(payload, secret);
    return CryptographicOperations.FixedTimeEquals(
        Encoding.UTF8.GetBytes(signature),
        Encoding.UTF8.GetBytes(expectedSig)
    );
}
```

## 阶段 2：订阅授权与支付对接

阶段 2 将新创建的租户与订阅管理模块进行绑定。如果选择的订阅版本为付费版，系统将创建 Stripe 支付会话并重定向用户。

> [!WARNING]
> 如果付费会话被用户中途放弃或创建失败，系统会执行自动补偿流程（CompensatePhase1Async）回滚已创建的租户和管理员，防止产生垃圾数据孤立账户。

---

## See Also

- [身份验证 (Authentication)](../../technical-docs/03-features)
- [多租户 (Multi-Tenancy)](../../technical-docs/03-features)
- [modules/entitlements/entitlements-overview](../../modules/entitlements/entitlements-overview)

