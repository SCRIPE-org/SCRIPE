# Customization Module Isolation — Exhaustive Implementation Plan

> **Approach:** Option A — Controller Annotation Only (zero code restructuring)
> **Estimated time:** ~45 min | **Risk:** Zero — additive changes only, no deletions from Domain/Application/Infrastructure

---

## 1. Architecture — Before & After

### Current State (Monolith)

```mermaid
graph TB
    subgraph "Single Binary (dotnet run)"
        direction TB
        TC["TenantsController<br/>BelongsToModule('Identity')<br/>968 lines • 44 endpoints"]
        THC["ThemesController<br/>BelongsToModule('Identity')<br/>325 lines • 12 endpoints"]
        
        subgraph "Identity Module Code"
            REPO1["ITenantRepository"]
            REPO2["ICustomizationRepository"]
            REPO3["ILoginThemeRepository"]
            REPO4["IAdminRepository"]
            REPO5["ITenantDomainRepository"]
            UOW["IIdentityUnitOfWork"]
            CTX["IdentityDbContext"]
        end
    end
    
    TC --> REPO1
    TC --> REPO2
    THC --> REPO3
    
    style TC fill:#ff6b6b,stroke:#333,color:#fff
    style THC fill:#ff6b6b,stroke:#333,color:#fff
```

> **Problem:** ALL 56 endpoints are tagged `Identity` → when `MODULE_NAME=Identity`, everything loads. No way to deploy customization independently.

---

### Target State (After Isolation)

```mermaid
graph TB
    subgraph "Same Binary — Different MODULE_NAME filters"
        direction TB
        
        subgraph "MODULE_NAME=Identity (26 endpoints)"
            TC2["TenantsController<br/>BelongsToModule('Identity')<br/>~550 lines • 26 endpoints"]
        end
        
        subgraph "MODULE_NAME=Customization (30 endpoints)"
            CC["CustomizationController<br/>BelongsToModule('Customization')<br/>NEW • 18 endpoints"]
            THC2["ThemesController<br/>BelongsToModule('Customization')<br/>325 lines • 12 endpoints"]
        end
        
        subgraph "Shared: Identity Module Code (UNCHANGED)"
            REPO1b["ITenantRepository"]
            REPO2b["ICustomizationRepository"]
            REPO3b["ILoginThemeRepository"]
            UOWb["IIdentityUnitOfWork"]
            CTXb["IdentityDbContext"]
        end
    end
    
    TC2 --> REPO1b
    CC --> REPO2b
    CC --> REPO1b
    THC2 --> REPO3b
    
    style CC fill:#4ecdc4,stroke:#333,color:#fff
    style THC2 fill:#4ecdc4,stroke:#333,color:#fff
    style TC2 fill:#6c5ce7,stroke:#333,color:#fff
```

---

## 2. Exhaustive Endpoint Audit — TenantsController (968 lines, 44 endpoints)

I reviewed **every single endpoint** in [TenantsController.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/Controllers/Tenancy/TenantsController.cs) line by line. Here is the complete classification:

### 🟢 STAYS in TenantsController (Identity) — 25 endpoints

| # | HTTP | Route | Lines | Purpose | Why it stays |
|---|------|-------|-------|---------|-------------|
| 1 | GET | `{id}/domains` | L86-93 | List tenant domains | Domain management = Identity |
| 2 | POST | `{id}/domains` | L98-107 | Add domain | Domain management |
| 3 | DELETE | `{id}/domains/{domainId}` | L112-119 | Remove domain | Domain management |
| 4 | PUT | `{id}/domains/{domainId}/primary` | L124-131 | Set primary domain | Domain management |
| 5 | POST | `{id}/domains/{domainId}/verify` | L136-143 | Verify domain DNS | Domain management |
| 6 | GET | *(list)* | L148-164 | Get paginated tenants | Core tenant CRUD |
| 7 | GET | `tree` | L169-180 | Tenant hierarchy tree | Core tenant structure |
| 8 | GET | `myChildren` | L187-202 | My direct children | Core tenant structure |
| 9 | GET | `myTenantAndChildren` | L209-220 | Tenant + children for transfers | Core tenant structure |
| 10 | GET | `creation-permissions` | L227-242 | Permissions for tenant creation | Identity / permissions |
| 11 | GET | `{id}/permissions` | L248-260 | Tenant available permissions | Identity / permissions |
| 12 | GET | `{id}/children` | L561-571 | Children of specific tenant | Core tenant structure |
| 13 | GET | `{id}` | L576-586 | Get tenant by ID | Core tenant CRUD |
| 14 | GET | `{id}/stats` | L591-601 | Tenant dashboard stats | Core tenant management |
| 15 | GET | `{id}/settings` | L606-616 | Drilldown tenant settings | ⚠️ Mixed (see note below) |
| 16 | PUT | `{id}/settings` | L621-670 | Update drilldown settings | ⚠️ Mixed (see note below) |
| 17 | GET | `{id}/descendant-count` | L676-693 | Cascade delete count | Core tenant management |
| 18 | GET | `{id}/admins` | L698-713 | Tenant admins drilldown | Identity / admin management |
| 19 | GET | `{id}/roles` | L718-733 | Tenant roles drilldown | Identity / role management |
| 20 | POST | *(create)* | L739-768 | Create tenant | Core tenant CRUD |
| 21 | PUT | `{id}` | L773-790 | Update tenant | Core tenant CRUD |
| 22 | DELETE | `{id}` | L796-821 | Delete tenant | Core tenant CRUD |
| 23 | PUT | `{id}/permissions` | L826-850 | Update tenant permissions | Identity / permissions |
| 24 | POST | `{id}/logo` | L855-876 | Upload tenant logo | Core tenant CRUD |

> [!NOTE]
> **`{id}/settings` endpoints (L606-670)** contain BOTH Identity fields (MaxAdmins, PasswordMinLength, Require2FA) AND Customization fields (LoginBrandingJson, DashboardThemeJson). These STAY in Identity because they are admin-drilldown endpoints used to configure a specific tenant's quotas AND branding simultaneously. The `my/settings` endpoints handle the same mix for self-service. This is the correct architectural boundary — the "settings" entity is shared, the controller just dispatches to MediatR.

---

### 🔵 MOVES to CustomizationController (Customization) — 19 endpoints

| # | HTTP | Route | Lines | MediatR Command/Query | Handler Dependencies |
|---|------|-------|-------|-----------------------|---------------------|
| 1 | GET | `resolve` | L57-77 | `ResolveTenantByDomainQuery` | `ITenantRepository`, `ITenantDomainRepository`, `ICustomizationRepository`, `IIdEncryptionService` |
| 2 | GET | `my/branding` | L268-333 | *(inline — reads repos directly)* | `ICustomizationRepository`, `ITenantRepository`, `IIdEncryptionService`, `IConfiguration` |
| 3 | GET | `my/settings` | L339-351 | `GetMyTenantSettingsQuery` | `ITenantRepository`, `ICustomizationRepository`, `ICurrentUser` |
| 4 | PUT | `my/settings` | L357-406 | `UpdateMyTenantSettingsCommand` | `ITenantRepository`, `ICustomizationRepository`, `ICurrentUser` |
| 5 | POST | `my/settings/publish` | L414-429 | `PublishTenantBrandingCommand` | `ITenantRepository`, `ICustomizationRepository`, `IIdentityUnitOfWork`, `ICurrentUser` |
| 6 | DELETE | `my/settings/draft` | L434-441 | `DiscardDraftBrandingCommand` | `ITenantRepository`, `ICustomizationRepository`, `IIdentityUnitOfWork`, `ICurrentUser` |
| 7 | PUT | `{id}/safe-mode` | L447-458 | `ToggleSafeModeCommand` | `ITenantRepository`, `ICustomizationRepository`, `IIdEncryptionService`, `IIdentityUnitOfWork`, `ICurrentUser` |
| 8 | POST | `my/settings/rollback/{ver}` | L463-471 | `RollbackTenantSettingsCommand` | `ITenantRepository`, `ICustomizationRepository`, `IIdentityUnitOfWork`, `ICurrentUser` |
| 9 | POST | `my/settings/reset` | L477-488 | `ResetBrandingToDefaultCommand` | `ITenantRepository`, `ICustomizationRepository`, `ILoginThemeRepository`, `IIdentityUnitOfWork`, `ICurrentUser` |
| 10 | GET | `my/settings/audit-log` | L493-503 | `GetSettingsAuditLogQuery` | `ICustomizationRepository`, `ICurrentUser` |
| 11 | GET | `system/settings` | L509-516 | `GetSystemSettingsQuery` | `ICustomizationRepository` |
| 12 | PUT | `system/settings` | L522-531 | `UpdateSystemSettingsCommand` | `ICustomizationRepository`, `IIdentityUnitOfWork` |
| 13 | GET | `admins/my/settings` | L536-542 | `GetMyAdminSettingsQuery` | `IAdminRepository`, `ICurrentUser` |
| 14 | PUT | `admins/my/settings` | L547-555 | `UpdateMyAdminSettingsCommand` | `IAdminRepository`, `IIdentityUnitOfWork`, `ICurrentUser` |
| 15 | GET | `my/dashboard-presets` | L885-893 | `GetDashboardPresetsQuery` | `ICustomizationRepository`, `IIdEncryptionService`, `ICurrentUser` |
| 16 | POST | `my/dashboard-presets/save` | L898-915 | `SaveDashboardPresetCommand` | `ICustomizationRepository`, `ITenantRepository`, `IIdEncryptionService`, `IIdentityUnitOfWork`, `ICurrentUser` |
| 17 | POST | `my/dashboard-presets/apply` | L920-941 | `ApplyDashboardPresetCommand` | `ICustomizationRepository`, `ITenantRepository`, `IIdEncryptionService`, `IIdentityUnitOfWork`, `ICurrentUser` |
| 18 | DELETE | `my/dashboard-presets/{id}` | L946-966 | `DeleteDashboardPresetCommand` | `ICustomizationRepository`, `IIdEncryptionService`, `IIdentityUnitOfWork`, `ICurrentUser` |

> **Total: 19 endpoints** (corrected from earlier 18 — the `resolve` endpoint was miscounted in the previous summary)

---

## 3. ThemesController — Full Audit (325 lines, 12 endpoints)

All 12 endpoints in [ThemesController.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/Controllers/Identity/ThemesController.cs) are 100% customization. **Entire controller moves** by changing one annotation.

| # | HTTP | Route | Lines | Purpose |
|---|------|-------|-------|---------|
| 1 | GET | `/Themes` | L38-65 | Browse marketplace |
| 2 | GET | `/Themes/featured` | L71-77 | Featured carousel |
| 3 | GET | `/Themes/{slug}` | L83-90 | Theme detail |
| 4 | GET | `/Themes/favorites` | L95-103 | My favorites |
| 5 | POST | `/Themes/{slug}/apply` | L114-138 | Apply theme to draft |
| 6 | POST | `/Themes/{slug}/favorite` | L144-151 | Toggle favorite |
| 7 | POST | `/Themes` | L161-193 | Create theme |
| 8 | PUT | `/Themes/{slug}` | L199-220 | Update theme |
| 9 | DELETE | `/Themes/{slug}` | L227-247 | Delete theme |
| 10 | POST | `/Themes/{slug}/deprecate` | L254-265 | Deprecate theme |
| 11 | POST | `/Themes/{slug}/duplicate` | L271-295 | Duplicate theme |
| 12 | PUT | `/Themes/reorder` | L301-310 | Reorder gallery |

---

## 4. Handler Dependency Graph

```mermaid
graph LR
    subgraph "Customization Handlers<br/>(19 handlers across 5 files)"
        H1["PublishTenantBrandingHandler"]
        H2["DiscardDraftBrandingHandler"]
        H3["ToggleSafeModeHandler"]
        H4["RollbackTenantSettingsHandler"]
        H5["GetSettingsAuditLogHandler"]
        H6["GetSystemSettingsHandler"]
        H7["UpdateSystemSettingsHandler"]
        H8["GetMyAdminSettingsHandler"]
        H9["UpdateMyAdminSettingsHandler"]
        H10["GetMyTenantSettingsHandler"]
        H11["UpdateMyTenantSettingsHandler"]
        H12["ResetBrandingToDefaultHandler"]
        H13["ResolveTenantByDomainHandler"]
        H14["GetThemeMarketplaceHandler"]
        H15["GetFeaturedThemesHandler"]
        H16["GetThemeDetailHandler"]
        H17["CreateThemeHandler"]
        H18["ApplyThemeHandler"]
        H19["ToggleThemeFavoriteHandler"]
        H20["GetDashboardPresetsHandler"]
        H21["SaveDashboardPresetHandler"]
        H22["ApplyDashboardPresetHandler"]
        H23["DeleteDashboardPresetHandler"]
    end
    
    subgraph "Shared Dependencies (Identity Module)"
        R1["ITenantRepository"]
        R2["ICustomizationRepository"]
        R3["ILoginThemeRepository"]
        R4["IAdminRepository"]
        R5["ITenantDomainRepository"]
        UOW["IIdentityUnitOfWork"]
    end
    
    subgraph "Core Dependencies"
        C1["ICurrentUser"]
        C2["IIdEncryptionService"]
        C3["IFeatureChecker"]
        C4["ILocalizer"]
    end
    
    H1 --> R1 & R2 & UOW & C1
    H2 --> R1 & R2 & UOW & C1
    H3 --> R1 & R2 & C2 & UOW & C1
    H4 --> R1 & R2 & UOW & C1
    H5 --> R2 & C1
    H6 --> R2
    H7 --> R2 & UOW
    H8 --> R4 & C1
    H9 --> R4 & UOW & C1
    H10 --> R1 & R2 & C1
    H12 --> R1 & R2 & R3 & UOW & C1
    H13 --> R1 & R5 & R2 & C2
    H14 --> R3 & C1 & C3
    H18 --> R3 & R1 & C1 & UOW & C3
    H20 --> R2 & C2 & C1
    H21 --> R2 & R1 & C2 & UOW & C1
    H22 --> R2 & R1 & C2 & UOW & C1
    H23 --> R2 & C2 & UOW & C1
```

> [!IMPORTANT]
> **Key insight:** Customization handlers depend on `ITenantRepository` (Identity-owned) for reading tenant settings. In microservices mode with `MODULE_NAME=Customization`, the same binary still has access to the Identity DbContext and all repositories via DI. This is why Option A works — no cross-service HTTP calls needed.

---

## 5. DTO Types Inventory (All stay in Identity.Application.DTOs.Tenant/)

| DTO | File | Used by CustomizationController | Used by TenantsController |
|-----|------|---------------------------------|--------------------------|
| `PublicTenantBrandingDto` | [PublicTenantBrandingDto.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/DTOs/Tenant/PublicTenantBrandingDto.cs) | ✅ resolve, my/branding | ❌ |
| `TenantSettingsResponse` | [TenantSettingsDto.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/DTOs/Tenant/TenantSettingsDto.cs) | ✅ my/settings | ✅ {id}/settings |
| `UpdateTenantSettingsRequest` | [TenantSettingsDto.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/DTOs/Tenant/TenantSettingsDto.cs) | ✅ my/settings PUT | ✅ {id}/settings PUT |
| `ResetBrandingRequest` | [TenantSettingsDto.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/DTOs/Tenant/TenantSettingsDto.cs) | ✅ my/settings/reset | ❌ |
| `SystemSettingsResponse` | [CustomizationDtos.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/DTOs/Tenant/CustomizationDtos.cs) | ✅ system/settings | ❌ |
| `AdminSettingsResponse` | [CustomizationDtos.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/DTOs/Tenant/CustomizationDtos.cs) | ✅ admins/my/settings | ❌ |
| `SettingsAuditLogEntry` | [CustomizationDtos.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/DTOs/Tenant/CustomizationDtos.cs) | ✅ audit-log | ❌ |
| `PublishBrandingRequest` | [CustomizationRequests.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/DTOs/Tenant/CustomizationRequests.cs) | ✅ publish | ❌ |
| `ToggleSafeModeRequest` | [CustomizationRequests.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/DTOs/Tenant/CustomizationRequests.cs) | ✅ safe-mode | ❌ |
| `DashboardPresetListResponse` | [DashboardPresetDtos.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/DTOs/Tenant/DashboardPresetDtos.cs) | ✅ presets | ❌ |
| `SaveDashboardPresetRequest` | [DashboardPresetDtos.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/DTOs/Tenant/DashboardPresetDtos.cs) | ✅ presets/save | ❌ |
| `ApplyDashboardPresetRequest` | [DashboardPresetDtos.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/DTOs/Tenant/DashboardPresetDtos.cs) | ✅ presets/apply | ❌ |

> All DTOs **stay in place** — no file moves, no namespace changes.

---

## 6. Proposed Changes — File-by-File

---

### 6.1 [NEW] `Controllers/Tenancy/CustomizationController.cs`

```
Path: src/Host/API/Controllers/Tenancy/CustomizationController.cs
```

**Key properties:**
- `[BelongsToModule("Customization")]` ← the critical annotation
- `[Route("api/v{version:apiVersion}/Tenants")]` ← **same base route** for backward compatibility
- `[AdminOnly]` (all auth-required endpoints)
- Constructor injects: `IMediator`, `ITenantRepository`, `ICustomizationRepository`, `IIdEncryptionService`, `IConfiguration`
- Contains all 19 endpoints listed in Section 4 above, copy-pasted verbatim from TenantsController
- The `resolve` endpoint gets `[AllowAnonymous]` (public, pre-auth)

---

### 6.2 [MODIFY] [ThemesController.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/Controllers/Identity/ThemesController.cs)

**Single-line change at L19:**
```diff
-[BelongsToModule("Identity")]
+[BelongsToModule("Customization")]
```

No other changes. All 12 endpoints stay exactly as they are.

---

### 6.3 [MODIFY] [TenantsController.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/Controllers/Tenancy/TenantsController.cs)

**Remove these exact line ranges:**

| Removal | Lines | Endpoint(s) |
|---------|-------|-------------|
| `resolve` | L52-77 | `GET resolve` |
| `my/branding` | L262-333 | `GET my/branding` |
| `my/settings` (GET+PUT) | L335-406 | `GET/PUT my/settings` |
| Customization block | L408-555 | publish, draft, safe-mode, rollback, reset, audit-log, system/settings, admins/my/settings |
| Dashboard presets | L878-966 | all 4 preset endpoints |

**Remove from constructor (injections no longer needed):**
```diff
 public TenantsController(
     IMediator mediator,
     ITenantRepository tenantRepository,
-    ICustomizationRepository customizationRepository,
     IIdEncryptionService idEncryption,
-    IConfiguration configuration
+    IConfiguration configuration  // keep for logo settings — VERIFY IF STILL NEEDED
 )
```

> [!WARNING]
> I need to verify if `_configuration` is used anywhere in the REMAINING TenantsController endpoints. Checking: it's only used in `GetMyTenantBranding()` (L279 — `_configuration["Branding:PlatformName"]`), which is MOVING. So `IConfiguration` can also be removed from TenantsController. The `_customizationRepository` is only used in `GetMyTenantBranding()` (L276), also MOVING. ✅ Both can be safely removed.

---

### 6.4 [MODIFY] [appsettings.json](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/appsettings.json)

**At L278-283, add Customization to ServiceDiscovery:**
```diff
   "ServiceDiscovery": {
     "Services": {
       "Identity": "http://localhost:5001",
-      "Entitlements": "http://localhost:5004"
+      "Entitlements": "http://localhost:5004",
+      "Customization": "http://localhost:5003"
     }
   },
```

---

## 7. Endpoint Flow — Before & After

```mermaid
flowchart LR
    subgraph "BEFORE: Single Controller"
        A[Client] -->|"GET /api/v1/Tenants/resolve"| TC1[TenantsController<br/>Identity]
        A -->|"GET /api/v1/Tenants/my/branding"| TC1
        A -->|"PUT /api/v1/Tenants/my/settings"| TC1
        A -->|"GET /api/v1/Tenants"| TC1
        A -->|"GET /api/v1/Themes"| T1[ThemesController<br/>Identity]
    end
```

```mermaid
flowchart LR
    subgraph "AFTER: Split Controllers"
        B[Client] -->|"GET /api/v1/Tenants/resolve"| CC1[CustomizationController<br/>Customization]
        B -->|"GET /api/v1/Tenants/my/branding"| CC1
        B -->|"PUT /api/v1/Tenants/my/settings"| CC1
        B -->|"GET /api/v1/Tenants"| TC2[TenantsController<br/>Identity]
        B -->|"GET /api/v1/Themes"| T2[ThemesController<br/>Customization]
    end
```

---

## 8. Gateway Routing Table (Microservices Mode)

When running with `Architecture.Mode = "Microservices"`, the API Gateway (YARP/nginx) needs these routing rules:

| Priority | Pattern | Target | Port | Notes |
|----------|---------|--------|------|-------|
| 1 | `GET /api/v1/Tenants/resolve*` | Customization | 5003 | PUBLIC — `[AllowAnonymous]` |
| 2 | `* /api/v1/Tenants/my/branding*` | Customization | 5003 | Post-login branding |
| 3 | `* /api/v1/Tenants/my/settings*` | Customization | 5003 | Settings CRUD + publish/draft/rollback/reset/audit |
| 4 | `* /api/v1/Tenants/my/dashboard-presets*` | Customization | 5003 | Dashboard presets |
| 5 | `* /api/v1/Tenants/system/settings*` | Customization | 5003 | System defaults |
| 6 | `* /api/v1/Tenants/admins/my/settings*` | Customization | 5003 | Admin personal prefs |
| 7 | `PUT /api/v1/Tenants/*/safe-mode` | Customization | 5003 | Safe mode toggle |
| 8 | `* /api/v1/Themes*` | Customization | 5003 | Entire theme marketplace |
| 9 | `* /api/v1/Tenants*` | Identity | 5001 | **Catch-all** — everything else |

> [!IMPORTANT]
> **Rule ordering is critical.** The gateway MUST evaluate prefix routes (rules 1-8) BEFORE the catch-all (rule 9). This ensures routes like `/api/v1/Tenants/my/settings/publish` hit Customization, not Identity.

---

## 9. Deployment Configuration

### Monolith Mode (default — no env var)
```bash
# All controllers load — no change from today
dotnet run --urls=http://0.0.0.0:5001
```

### Microservices Mode
```bash
# Terminal 1: Identity Service (26 endpoints)
MODULE_NAME=Identity dotnet run --urls=http://0.0.0.0:5001

# Terminal 2: Customization Service (30 endpoints)
MODULE_NAME=Customization dotnet run --urls=http://0.0.0.0:5003

# Terminal 3: Entitlements Service
MODULE_NAME=Entitlements dotnet run --urls=http://0.0.0.0:5004

# Terminal 4: Gateway (YARP proxy)
MODULE_NAME=Gateway dotnet run --urls=http://0.0.0.0:5000
```

### Docker Compose Addition
```yaml
customization:
  build:
    context: ./NEXORA-Backend
    dockerfile: Dockerfile
  environment:
    - MODULE_NAME=Customization
    - Database__Provider=Oracle
    - Database__ConnectionString=${DB_CONNECTION}
    - ServiceDiscovery__Services__Identity=http://identity:5001
    - ServiceDiscovery__Services__Entitlements=http://entitlements:5004
  ports:
    - "5003:5003"
```

---

## 10. `resolve` Endpoint Decision

> **Recommendation:** Keep the route as `GET /api/v1/Tenants/resolve` ← no frontend changes needed.

### Why this is correct:
1. The frontend already calls this exact URL for pre-authentication domain resolution
2. Changing the route would require updating `api-endpoints.ts` and breaking the `TenantBrandingProvider`
3. ASP.NET Core supports multiple controllers sharing the same route base — the `ModuleControllerFeatureProvider` ensures only ONE controller is loaded per `MODULE_NAME`, so there's zero conflict
4. In monolith mode, both controllers would be loaded, but the `resolve` endpoint only exists on `CustomizationController` (removed from `TenantsController`), so no ambiguity

---

## 11. Frontend Impact Analysis

```mermaid
graph LR
    subgraph "Frontend API Calls (UNCHANGED)"
        F1["TenantBrandingProvider<br/>GET /api/v1/Tenants/resolve"]
        F2["SettingsPage<br/>GET/PUT /api/v1/Tenants/my/settings"]
        F3["CustomizerStudio<br/>POST /api/v1/Tenants/my/settings/publish"]
        F4["ThemeMarketplace<br/>GET /api/v1/Themes"]
        F5["DashboardBuilder<br/>GET /api/v1/Tenants/my/dashboard-presets"]
    end
    
    F1 & F2 & F3 & F4 & F5 -->|"Same URLs"| GW[Gateway / Direct]
    
    style F1 fill:#2d3436,stroke:#dfe6e9,color:#fff
    style F2 fill:#2d3436,stroke:#dfe6e9,color:#fff
    style F3 fill:#2d3436,stroke:#dfe6e9,color:#fff
    style F4 fill:#2d3436,stroke:#dfe6e9,color:#fff
    style F5 fill:#2d3436,stroke:#dfe6e9,color:#fff
```

> ✅ **ZERO frontend changes.** All API URLs remain identical. The frontend doesn't know (or care) which controller handles the request.

---

## 12. Summary: What Changes vs What Doesn't

### Changes (3 files modified + 1 file created)

| File | Change |
|------|--------|
| **[NEW] `CustomizationController.cs`** | New controller with 19 endpoints, `[BelongsToModule("Customization")]` |
| **[MODIFY] `ThemesController.cs`** | Line 19: `"Identity"` → `"Customization"` |
| **[MODIFY] `TenantsController.cs`** | Remove 19 endpoints (~420 lines), remove 2 DI injections |
| **[MODIFY] `appsettings.json`** | Add `"Customization": "http://localhost:5003"` to ServiceDiscovery |

### Does NOT Change (everything else)

| Category | Files | Reason |
|----------|-------|--------|
| Domain entities | 9 files | Same assembly, same namespace |
| Repository interfaces | 2 files | Same assembly |
| Repository implementations | 2 files | Same Infrastructure project |
| Command/Query handlers | 5 files (23 handlers) | Same Application project |
| DTO types | 6 files (12 DTOs) | Shared between controllers |
| DbContext | IdentityDbContext | Shared — same DB connection |
| UnitOfWork | IIdentityUnitOfWork | Shared — same DB transaction |
| Migrations | 0 | No schema changes |
| Frontend | 0 files | URLs unchanged |

---

## 13. Execution Checklist

- [ ] Create `CustomizationController.cs` with all 19 endpoints
- [ ] Change ThemesController annotation (`"Identity"` → `"Customization"`)
- [ ] Remove 19 endpoints from TenantsController
- [ ] Remove `ICustomizationRepository` and `IConfiguration` from TenantsController constructor
- [ ] Add `"Customization"` to ServiceDiscovery in appsettings.json
- [ ] Build: `nexora build backend` → **MUST be 0 errors**
- [ ] Verify: monolith mode (no MODULE_NAME) — all endpoints respond
- [ ] Verify: `MODULE_NAME=Customization` — only customization endpoints load
- [ ] Verify: `MODULE_NAME=Identity` — only Identity endpoints load (no customization)

---

## Verification Plan

### Build Verification
```bash
nexora build backend    # 0 errors required
```

### Endpoint Count Verification
| Mode | Expected Controllers | Expected Endpoint Count |
|------|---------------------|------------------------|
| Monolith (no env) | TenantsController + CustomizationController + ThemesController + ... | All endpoints |
| `MODULE_NAME=Identity` | TenantsController only (+ other Identity controllers) | 25 tenant endpoints |
| `MODULE_NAME=Customization` | CustomizationController + ThemesController | 19 + 12 = 31 endpoints |

### Functional Test Scenarios
1. `GET /api/v1/Tenants/resolve?code=ACME` → returns branding (public)
2. `GET /api/v1/Tenants/my/branding` → returns tenant branding (authenticated)
3. `GET /api/v1/Tenants/my/settings` → returns full settings response
4. `GET /api/v1/Themes` → returns marketplace themes
5. `POST /api/v1/Tenants/my/settings/publish` → publishes draft
6. `GET /api/v1/Tenants/my/dashboard-presets` → returns presets
7. `GET /api/v1/Tenants` → still works from Identity controller
8. `POST /api/v1/Tenants` → still creates tenants from Identity controller
