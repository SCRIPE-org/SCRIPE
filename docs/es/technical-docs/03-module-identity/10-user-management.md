# Gestión de Usuarios

Ciclo de vida completo de admins/usuarios con operaciones masivas, suplantación (impersonation) y reglas de protección.

## Modelo de Admin vs Usuario

Separación estricta de cuentas: Administradores (gestionan la plataforma) frente a Usuarios (consumen la app del inquilino).

| Aspect | Admin | User |
| --- | --- | --- |
| Entity | Admin (extends AuditableEntity) | User (extends AuditableEntity) |
| Auth Prefix | /api/auth/admin/* | /api/auth/user/* |
| Permissions | Full RBAC, assigned roles | Limited, self-service |
| Can Manage Others | Yes (CRUD admins/users) | No |
| Tenant Scoped | Yes | Yes |
| Has Roles | Yes (many-to-many AdminRole) | No |
| Protected Flag | IsProtected on super admin | No |
| Controller | AdminsController (27 endpoints) | UsersController |

## Validación Rigurosa de Registro

Comprobación de unicidad de cuentas, robustez de claves y políticas del inquilino antes del alta.

<!-- RegisterUserCommandValidator.cs -->
```csharp
public sealed class RegisterUserCommandValidator : AbstractValidator<RegisterUserCommand>
{
    public RegisterUserCommandValidator()
    {
        RuleFor(x => x.Username)
            .NotEmpty().MaximumLength(100)
            .Matches("^[a-zA-Z0-9_]+$");

        RuleFor(x => x.Password)
            .NotEmpty().MinimumLength(6);

        RuleFor(x => x.Email)
            .EmailAddress().When(x => !string.IsNullOrEmpty(x.Email));

        RuleFor(x => x.TenantCode)
            .NotEmpty().MaximumLength(100).WithMessage("TenantCode is required.");
    }
}
```

## Invitaciones con Caducidad Temporal

Enlaces seguros con token de expiración para que los nuevos colaboradores configuren su contraseña.

**User Invitation & Activation Flow**

```mermaid
graph TD
    invite["Admin Invites User (CreateAdminCommand, SendSetupEmail=true)"]
    generate(["Generate 256-bit Secure Token (RandomNumberGenerator)"])
    hash(["Hash Token (SHA256) & Set 24-Hour Expiry"])
    save{{"Save Inactive User with Token Hash"}}
    url(["Resolve URL (Tenant Custom Domain or Platform URL)"])
    email(["Send Activation Email (Scriban Template & SMTP)"])
    click(["User clicks link, submits new password"])
    verify(["Verify Token Hash & Check Expiry"])
    validate(["Validate Password against Tenant Password Policy"])
    active(["Hash Password, Set IsAccountActivated=true, Clear Token"])
    invite --> generate
    generate --> hash
    hash --> save
    save --> url
    url --> email
    email --> click
    click --> verify
    verify --> validate
    validate --> active
```

## Endpoints CRUD de Administradores

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/admins` | [Paginated list (data-scope aware)] | JWT | `admins.view` |
| `GET` | `/admins/{id}` | [Single admin detail] | JWT | `admins.view` |
| `GET` | `/admins/tenant/{tenantId}` | [Admins by specific tenant] | JWT | `admins.view` |
| `GET` | `/admins/my-tenant` | [Admins in caller's tenant] | JWT | `admins.view` |
| `POST` | `/admins` | [Create with explicit TenantId] | JWT | `admins.create` |
| `POST` | `/admins/my-tenant` | [Create for caller's tenant (from JWT)] | JWT | `admins.create` |
| `PUT` | `/admins/{id}` | [Update admin] | JWT | `admins.edit` |
| `DELETE` | `/admins/{id}` | [Soft delete admin] | JWT | `admins.delete` |

## Operaciones de la Cuenta

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/admins/{id}/active` | [Activate/deactivate] | JWT | `admins.edit` |
| `PUT` | `/admins/{id}/change-password` | [Change own password] | JWT (Self only) | -- |
| `PUT` | `/admins/{id}/reset-password` | [Super admin resets password] | JWT | `admins.edit` |

## Gestión de Roles

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/admins/{id}/roles` | [Get assigned roles] | JWT | `admins.view` |
| `POST` | `/admins/{id}/roles/{roleId}` | [Assign single role] | JWT | `admins.edit` |
| `DELETE` | `/admins/{id}/roles/{roleId}` | [Remove single role] | JWT | `admins.edit` |
| `PUT` | `/admins/{id}/roles/sync` | [Nuke & Pave  replace all roles] | JWT | `admins.edit` |

## Operaciones Masivas (Bulk)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/admins/bulk/activate` | [Activate selected IDs] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/deactivate` | [Deactivate selected IDs] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/delete` | [Delete selected IDs] | JWT | `admins.delete` |
| `POST` | `/admins/bulk/activate-all` | [Activate ALL matching filter] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/deactivate-all` | [Deactivate ALL matching filter] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/delete-all` | [Delete ALL matching filter] | JWT | `admins.delete` |

## Operaciones Enterprise

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/admins/{id}/impersonate` | [Impersonate another admin] | Super admin | -- |
| `POST` | `/admins/{id}/transfer` | [Move admin to different tenant] | Super admin | -- |
| `POST` | `/admins/{id}/transfer-protection` | [Transfer 'protected' flag] | Super admin | -- |

## Reglas de Administradores Protegidos

Cada inquilino tiene un administrador de recuperación protegido contra borrados y bloqueos accidentales.

- Each tenant has exactly one protected admin (the super admin who created the tenant)
- Protected flag can be transferred to another admin via TransferProtection
- Protected admins cannot be deleted, deactivated, or have roles removed

**Protected Admin Rules**

```mermaid
graph TD
    pa(["Protected Admin"])
    del["Cannot be Deleted"]
    deact["Cannot be Deactivated"]
    xfer{{"Cannot be Transferred (unless by another protected)"}}
    sr(["Owns Protected Super Admin Role"])
    all(["Gets All Tenant Permissions"])
    pa --> del
    pa --> deact
    pa --> xfer
    pa --> sr
    sr --> all
```

## Patrón Nuke & Pave

<!-- AdminsController.cs -->
```csharp
// PUT /admins/{id}/roles/sync
// Replaces ALL existing roles with the provided list
// This is safer than individual add/remove in concurrent scenarios

[HttpPut("{id}/roles/sync")]
public async Task<IActionResult> SyncRoles(string id, [FromBody] SyncRolesCommand command)
{
    // Deletes all AdminRole entries for this admin
    // Re-creates entries for each role in the request
    // Single transaction  no partial states
}
```

> [!TIP]
> Usar PUT /admins/{id}/roles/sync reemplaza todo de un golpe, eliminando problemas de sincronización de la base de datos con la UI de casillas de verificación.

---

## See Also

- [Roles y Permisos (RBAC)](../../technical-docs/03-module-identity)
- [Papelera de Reciclaje](../../technical-docs/21-module-recycle-bin)

