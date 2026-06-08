# Multi-locataire (Multi-Tenancy)

Isolation des données au niveau des lignes, locataires hiérarchiques, paramètres par locataire et image de marque personnalisée.

SCRIPE prend en charge une architecture multi-locataire complète avec isolation des données à l'aide des filtres de requêtes globaux d'EF Core.

## Architecture

**Multi-Tenant Data Isolation**

```mermaid
graph TD
    req["Incoming Request"]
    jwt(["Extract TenantId from JWT"])
    filter{{"EF Core Global Query Filter"}}
    db(["SELECT * WHERE TenantId = @tid"])
    req --> jwt
    jwt --> filter
    filter --> db
```

| Isolation Level | Implementation | Use Case |
| --- | --- | --- |
| Row-Level (Current) | EF Core Global Query Filters on TenantId | Single database, all tenants share tables |
| Schema-Level (Planned) | Separate schema per tenant | Higher isolation, same database |
| Database-Level (Planned) | Separate database per tenant | Maximum isolation, regulatory compliance |

## Hiérarchie des Locataires

Les locataires forment une structure arborescente (Parent/Enfant), permettant de gérer des succursales et des départements.

<!-- Tenant.cs  Hierarchy Fields -->
<!-- highlight lines: 9, 11, 14 -->
```csharp
public class Tenant : AuditableEntity<Guid>
{
    [Required] [MaxLength(200)]
    public string Name { get; set; } = null!;

    [Required] [MaxLength(50)]
    public string Code { get; set; } = null!;

    public Guid? ParentTenantId { get; set; }     // Self-ref FK †’ tree

    public int HierarchyLevel { get; set; }        // 0 = root, 1 = child, 2 = grandchild...

    [MaxLength(500)]
    public string HierarchyPath { get; set; } = "/"; // Materialized path: "/root-id/child-id/"

    // Navigation
    public virtual Tenant? ParentTenant { get; set; }
    public virtual ICollection<Tenant> ChildTenants { get; set; } = [];
    public virtual TenantSettings? Settings { get; set; }
}
```

**Tenant Hierarchy Example**

```mermaid
graph TD
    root["ACME Corp (Level 0)"]
    branch1{{"Cairo Branch (Level 1)"}}
    branch2{{"Dubai Branch (Level 1)"}}
    dept1(["HR Department (Level 2)"])
    dept2(["Finance Dept (Level 2)"])
    root -->|"ParentTenantId"| branch1
    root -->|"ParentTenantId"| branch2
    branch1 --> dept1
    branch1 --> dept2
```

## Fonctionnalités du Locataire (Tenant)

### shield Isolation des Données

Isolation au niveau des lignes ajoutant automatiquement WHERE TenantId = @CurrentTenant.

### settings Paramètres par Locataire

Quotas, politiques de sécurité et audits indépendants pour chaque locataire.

### image Image de Marque (Branding)

Logo, couleurs et personnalisation d'interface propre à chaque entité.

### users Portée des Utilisateurs

Les administrateurs d'un locataire ne voient et ne gèrent que leurs propres utilisateurs.

### key Portée des Rôles

Les rôles créés sont cloisonnés au locataire.

### database Portée des Données

Toutes les données métier sont automatiquement liées au locataire, sans risque de fuite.

## Paramètres du Locataire

Chaque locataire possède une entité TenantSettings 1:1 avec 4 groupes de configuration.

#### Quota Settings

```csharp
// TenantSettings.cs  Quota Group
public int MaxAdmins { get; set; } = -1;       // -1 = unlimited
public int MaxRoles { get; set; } = -1;
public int MaxSubTenants { get; set; } = -1;
```

#### Security Policy

```csharp
// TenantSettings.cs  Per-Tenant Password Policy
public int MinPasswordLength { get; set; } = 8;
public bool RequireUppercase { get; set; } = true;
public bool RequireNumber { get; set; } = true;
public bool RequireSpecialCharacter { get; set; } = true;
public int PasswordExpiryDays { get; set; } = 90;  // 0 = never

// Lockout Policy
public int LockoutThreshold { get; set; } = 5;     // Failed attempts
public int LockoutDurationMinutes { get; set; } = 30;

// Two-Factor Auth
public bool Require2FA { get; set; } = false;
```

#### Audit Config

```csharp
// TenantSettings.cs  Audit Configuration
public int AuditRetentionDays { get; set; } = 365;  // 0 = forever
public bool AuditEnabled { get; set; } = true;
```

#### Branding

```csharp
// TenantSettings.cs  Custom Branding
public string? LogoUrl { get; set; }           // Tenant logo path
public string? PrimaryColor { get; set; }      // Hex color code
public string? CompanyName { get; set; }       // Display name
```

## Création Automatique de Rôles

Lorsqu'un nouveau locataire est créé, le système crée automatiquement les rôles Super Admin et Default.

| Auto-Created Role | Properties | Permissions |
| --- | --- | --- |
| {CODE}_SUPER_ADMIN | IsTenantSuperAdmin=true, IsPermissionLocked=true, IsDeletable=false, Priority=0 | All permissions granted to the tenant |
| {CODE}_DEFAULT | IsDefaultRole=true, IsDeletable=true, Priority=100 | Basic read-only permissions |

## Protection contre la Suppression en Cascade

La suppression d'un locataire impacte l'arbre entier. Un endpoint permet de chiffrer les descendants impactés avant l'action.

> [!WARNING]
> La suppression d'un locataire impacte l'arbre entier. Un endpoint permet de chiffrer les descendants impactés avant l'action.

## Héritage des Permissions

Lors de la création d'un locataire enfant, le parent ne peut accorder que les permissions qu'il possède déjà.

**Permission Inheritance Flow**

```mermaid
graph TD
    parent(["Parent Tenant (100 permissions)"])
    grant{{"Admin grants 60 permissions to child"}}
    child(["Child Tenant (max 60 permissions)"])
    grant2{{"Child grants 30 to grandchild"}}
    grandchild(["Grandchild (max 30 permissions)"])
    parent --> grant
    grant --> child
    child --> grant2
    grant2 --> grandchild
```

## Endpoints CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | [Paginated list with search, sorting] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | [Full tenant detail with settings] | tenants.view | -- |
| `POST` | `/api/v1/tenants` | [Create tenant (auto-creates 2 roles)] | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | [Update name, code, description] | tenants.edit | -- |
| `DELETE` | `/api/v1/tenants/{id}` | [Soft-delete (cascade requires tenants.cascade_delete)] | tenants.delete | -- |
| `PUT` | `/api/v1/tenants/{id}/logo` | [Upload tenant branding logo] | tenants.edit | -- |

## Endpoints de Hiérarchie

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | [Full tree structure with levels] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | [Direct children of current user's tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-tenant-and-children` | [Current tenant + children (for admin transfer dialog)] | JWT | -- |
| `GET` | `/api/v1/tenants/{id}/children` | [Sub-tenants tab drill-down] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/descendant-count` | [Cascade delete warning count] | tenants.delete | -- |

## Endpoints de Paramètres

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/my-settings` | [Get current user's tenant settings] | JWT | -- |
| `PUT` | `/api/v1/tenants/my-settings` | [Update own tenant settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/settings` | [Admin view of any tenant's settings] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | [Admin update of any tenant's settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/stats` | [Dashboard KPI statistics per tenant] | tenants.view | -- |

## Endpoints de Permissions

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/creation-permissions` | [Available permissions for new tenant (filtered by parent)] | tenants.create | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | [Permission pool for role assignment] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/permissions` | [Update tenant's permission pool] | tenants.settings | -- |

## Endpoints d'Analyse (Drill-Down)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/admins` | [List admins in this tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | [List roles in this tenant] | tenants.view | -- |

> [!TIP]
> Les logos des locataires sont servis via le middleware de fichiers statiques sur /storage/tenants/{tenantId}/logo.{ext}.

## Gestion des Domaines

Chaque locataire peut avoir plusieurs domaines — un sous-domaine généré automatiquement lors de la création du locataire, plus des domaines personnalisés optionnels ajoutés par les administrateurs. Le système prend en charge la vérification de domaine basée sur DNS pour prouver la propriété des domaines personnalisés avant qu'ils ne deviennent actifs. Toute la configuration liée aux domaines est entièrement externalisée dans appsettings.json, permettant un rebranding transparent et des configurations multi-déploiement.

### Types de Domaines

| Type | Created By | Example | Deletable | Auto-Verified |
| --- | --- | --- | --- | --- |
| auto | System (on tenant creation) | {code}.{PlatformDomain} | No | Yes |
| custom | Admin (via API/UI) | [app.acme.com] | Yes | No — requires DNS verification |

### Architecture de Résolution de Domaines

Lorsqu'une requête arrive, le système résout le locataire en recherchant le nom d'hôte dans la table TenantDomain. Les domaines générés automatiquement (ex. sofa.scripe.org) sont toujours vérifiés et résolus immédiatement. Les domaines personnalisés doivent d'abord passer la vérification DNS. Un mécanisme de repli utilisant le paramètre de requête ?code= est disponible pour les environnements de développement où le DNS n'est pas configuré.

**Domain Resolution Flow**

```mermaid
graph TD
    req["Incoming Request"]
    host(["Extract Host Header / ?domain="])
    lookup{{"Lookup TenantDomain by FQDN"}}
    found(["Domain Found & Verified?"])
    resolve(["Resolve Tenant → Set TenantId"])
    fallback["Fallback: ?code=CODE"]
    req --> host
    host --> lookup
    lookup --> found
    found -->|"Yes"| resolve
    found -->|"No"| fallback
```

### Flux de Vérification DNS

Les domaines personnalisés nécessitent une vérification DNS pour prouver la propriété. Lorsqu'un administrateur ajoute un domaine personnalisé, le système génère un jeton de vérification unique. L'administrateur configure ensuite deux enregistrements DNS : un enregistrement CNAME pointant le domaine vers le CnameTarget de la plateforme, et un enregistrement TXT à {VerificationPrefix}.{domain} contenant le jeton de vérification. Une fois configuré, cliquer sur 'Vérifier' déclenche une requête DNS pour confirmer la présence des deux enregistrements.

**Custom Domain Verification Flow**

```mermaid
graph TD
    add["Admin adds custom domain"]
    token(["System generates verification token"])
    dns{{"Admin configures DNS records"}}
    cname(["CNAME: domain → {CnameTarget}"])
    txt(["TXT: {VerificationPrefix}.{domain}"])
    verify(["Click 'Verify' → DNS lookup"])
    add --> token
    token --> dns
    dns --> cname
    dns --> txt
    cname --> verify
    txt --> verify
```

> [!NOTE]
> La vérification DNS est actuellement un processus piloté par l'interface utilisateur où l'administrateur clique sur 'Vérifier' pour déclencher la vérification. Le backend est prêt pour l'intégration complète de la résolution DNS. Les domaines générés automatiquement ignorent complètement la vérification — ils sont toujours fiables.

### Domaine de Plateforme Configurable

Chaque valeur liée aux domaines est configurable via la section Tenancy dans appsettings.json. Cela signifie que vous pouvez renommer entièrement la plateforme — en changeant le domaine de base, la cible CNAME, le préfixe de vérification et le préfixe de jeton — en éditant un seul bloc de configuration. Aucun changement de code requis. Le backend injecte TenancySettings via IOptions<T>, et le frontend reçoit la cible CNAME et le préfixe de vérification de la réponse API GET /domains.

<!-- appsettings.json — Tenancy Section -->
<!-- highlight lines: 4, 5, 6, 7 -->
```json
// All domain-related values are configurable — zero hardcoded strings.
// Change these when rebranding or deploying to a different domain.
{
  "Tenancy": {
    "PlatformDomain": "scripe.org",       // Auto-subdomains: {code}.scripe.org
    "CnameTarget": "admin.scripe.org",      // DNS instruction: CNAME → this
    "VerificationPrefix": "_scr-verify",// TXT record: _scr-verify.{domain}
    "TokenPrefix": "scr_"                 // Token format: scr_base64...
  }
}
```

<!-- TenancySettings.cs — Configuration POCO -->
<!-- highlight lines: 5, 6, 7, 8 -->
```csharp
public sealed class TenancySettings
{
    public const string SectionName = "Tenancy";

    public string PlatformDomain { get; init; } = "scripe.org";
    public string CnameTarget { get; init; } = "admin.scripe.org";
    public string VerificationPrefix { get; init; } = "_scr-verify";
    public string TokenPrefix { get; init; } = "scr_";
}
```

| Setting | Purpose | Default | Example Override |
| --- | --- | --- | --- |
| PlatformDomain | Base domain for auto-generated tenant subdomains | scripe.org | myapp.io |
| CnameTarget | Target shown in DNS CNAME instructions | [admin.scripe.org] | [app.myapp.io] |
| VerificationPrefix | TXT record hostname prefix for domain ownership verification | _scr-verify | _myapp-verify |
| TokenPrefix | Prefix for verification token strings | scr_ | ma_ |

> [!TIP]
> Pour déployer sur un domaine complètement différent (ex. myplatform.io au lieu de scripe.org), mettez simplement à jour les 4 valeurs dans appsettings.json. Tous les sous-domaines générés automatiquement, les instructions DNS et les jetons de vérification utiliseront automatiquement les nouvelles valeurs.

### Points d'Accès API de Domaines

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all domains + cnameTarget + verificationPrefix] | tenants.view | -- |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain (requires feature: Tenancy.CustomDomain.Enabled)] | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains cannot be removed)] | tenants.update | -- |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification for a custom domain] | tenants.update | -- |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set a domain as the tenant's primary domain] | tenants.update | -- |

---

## See Also

- [Authentification](../../technical-docs/03-features)
- [Rôles et Permissions (RBAC)](../../technical-docs/03-features)

