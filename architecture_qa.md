# Architecture Q&A — Theme Marketplace, Customizer, and Microservices Strategy

---

## Q1: 12 Seed Themes vs 22 Layouts — Are They Different?

**YES — completely different concepts.**

| Concept | What it is | Count | Example |
|---------|-----------|-------|---------|
| **Layout** | Structural *positioning* of the login form | 22 in the catalog | `split-right`, `centered`, `immersive`, `glass-morphism` |
| **Theme** | Complete *design preset* (colors, typography, spacing, layout choice) | 12 seeds (unlimited via API) | "Neon Pulse" — dark bg, green accent, overlay layout |

A Theme *includes* a layout choice as one of its tokens:
```json
{
  "layout": "split-right",        // ← picks one of the 22 layouts
  "colors": { "primary": "#3b82f6", ... },
  "typography": { "fontFamily": "Inter", ... }
}
```

> [!IMPORTANT]
> The 22 layouts live in the **Layout Catalog** (`SystemSettings.LayoutCatalogJson`). The 12 themes are **design presets** that reference those layouts.

---

## Q2: Are 12 Themes Enough?

**12 is just the starting seed.** The marketplace supports unlimited themes via `POST /api/v1/Themes` and `POST /api/v1/Themes/{slug}/duplicate`. The seeds cover 4 tiers (Free/Starter/Pro/Enterprise) × 3 categories (corporate/creative/minimal).

---

## Q3: Is the Customizer Frontend-Only?

**Current split is CORRECT and follows industry best practices:**

| Layer | Responsibility | Why |
|-------|---------------|-----|
| **Frontend** | Draft editing, live preview, UI panels | Real-time preview needs <16ms feedback — impossible with network round-trips |
| **Backend** | Persist, validate, publish, merge, rollback, edition gating, audit | Security, data integrity, atomic operations |

This is the "Optimistic UI" pattern used by Figma, Canva, WordPress Customizer, and Shopify Theme Editor.

---

## Q4: Microservices Strategy — How NEXORA Actually Works (Deep Code Audit)

> [!IMPORTANT]
> This is not theoretical advice. Everything below is verified from the actual NEXORA codebase. Your app **already has microservice-ready infrastructure built in at every layer**. The transition requires **configuration changes, not code rewrites**.

### 4.1 The Five Pillars of NEXORA's Modular Architecture

NEXORA has **five independent mechanisms** that together enable seamless monolith → microservices migration:

```mermaid
graph TD
    A["1. Controller Routing<br/>MODULE_NAME env var"] --> E["Microservice<br/>Deployment"]
    B["2. Database Isolation<br/>Single/Multi mode"] --> E
    C["3. Event Bus<br/>Memory/RabbitMQ"] --> E
    D["4. Service Discovery<br/>ServiceDiscovery.Services"] --> E
    F["5. Architecture Mode<br/>Monolith/Gateway"] --> E
```

---

### 4.2 Pillar 1: Controller Routing via `MODULE_NAME`

**File**: [ModuleControllerFeatureProvider.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/Extensions/ModuleControllerFeatureProvider.cs)

This is the **primary switch** for microservice extraction:

```csharp
// ModuleControllerFeatureProvider.cs — actual code from your app
public void PopulateFeature(IEnumerable<ApplicationPart> parts, ControllerFeature feature)
{
    // Monolith mode: no MODULE_NAME set → load everything
    if (string.IsNullOrEmpty(_activeModule))
        return;

    // Gateway mode: remove ALL controllers (it only proxies via YARP)
    if (_activeModule.Equals("Gateway", StringComparison.OrdinalIgnoreCase))
    {
        feature.Controllers.Clear();
        return;
    }

    // Microservice mode: keep only controllers belonging to this module
    foreach (var controller in feature.Controllers)
    {
        var moduleAttr = controller.GetCustomAttribute<BelongsToModuleAttribute>();
        if (moduleAttr == null || !moduleAttr.ModuleName.Equals(_activeModule, ...))
            controllersToRemove.Add(controller);
    }
}
```

**How it works in practice:**

| `MODULE_NAME` env var | Behavior | Controllers loaded |
|---|---|---|
| *(not set)* | **Monolith** — all controllers | All 34 controllers |
| `"Identity"` | **Microservice** — Identity only | ~20 Identity controllers (incl. ThemesController) |
| `"Entitlements"` | **Microservice** — Entitlements only | ~6 Entitlements controllers |
| `"Gateway"` | **API Gateway** — no controllers, YARP proxy only | 0 controllers |

**File**: [BelongsToModuleAttribute.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Core/Core.Infrastructure/Architecture/BelongsToModuleAttribute.cs)

```csharp
// Every controller has this:
[BelongsToModule("Identity")]
public class ThemesController : ControllerBase { }

[BelongsToModule("Identity")]
public class TenantsController : ControllerBase { }
```

---

### 4.3 Pillar 2: Database Isolation (Single vs Multi Mode)

**File**: [DatabaseOptions.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Core/Core.Infrastructure/Database/DatabaseOptions.cs)

Your [appsettings.json](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/appsettings.json) already supports **per-module database isolation** via the `Database.Mode` setting:

```jsonc
// Current config (appsettings.json) — already in Multi mode!
{
  "Database": {
    "Mode": "Multi",           // ← "Single" = shared DB, "Multi" = per-module DBs
    "Provider": "Oracle",      // ← fallback provider
    "ConnectionString": "...", // ← fallback connection
    "Modules": {
      "Identity": {
        "Provider": "Oracle",
        "ConnectionString": "Data Source=//localhost:1521/XEPDB1;User Id=NEXORA_IDENTITY;..."
      },
      "Entitlements": {
        "Provider": "Oracle",
        "ConnectionString": "Data Source=//localhost:1521/XEPDB1;User Id=NEXORA_ENTITLEMENTS;..."
      }
    }
  }
}
```

**The key logic** in [DatabaseOptions.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Core/Core.Infrastructure/Database/DatabaseOptions.cs#L86-L102):
```csharp
public string GetConnectionString(string? moduleName = null)
{
    // Single-DB mode: always use the shared connection string
    if (IsSingleDatabase) return ConnectionString;

    // Multi-DB mode: check for module-specific override
    if (!string.IsNullOrEmpty(moduleName)
        && Modules.TryGetValue(moduleName, out var moduleOpts)
        && !string.IsNullOrEmpty(moduleOpts.ConnectionString))
        return moduleOpts.ConnectionString;

    return ConnectionString; // fallback to shared
}
```

**Each module can have:**
- **Different connection strings** (different DB servers)
- **Different schemas** (same DB, isolated schemas — e.g., `NEXORA_IDENTITY` schema)
- **Different providers** (Identity on Oracle, Entitlements on PostgreSQL!)

**How to switch to Single DB** (for development):
```jsonc
{
  "Database": {
    "Mode": "Single",  // ← just change this, all modules share one DB
    "Provider": "SqlServer",
    "ConnectionString": "Server=.\\Seif;Database=NEXORA;..."
  }
}
```

---

### 4.4 Pillar 3: Event Bus (Memory vs RabbitMQ)

**Config** in [appsettings.json](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/appsettings.json#L246-L253):

```jsonc
{
  "EventBus": {
    "Provider": "Memory",         // ← Monolith: in-process
    "UseOutbox": true,           // ← Transactional outbox for reliability
    "RabbitMqHost": "localhost",  // ← Microservices: distributed messaging
    "RabbitMqUsername": "guest",
    "RabbitMqPassword": "guest"
  }
}
```

| `EventBus.Provider` | Behavior |
|---|---|
| `"Memory"` | In-process events via MediatR (monolith) |
| `"RabbitMQ"` | Distributed events via RabbitMQ (microservices) |

When you extract a module, simply change [Provider](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Core/Core.Infrastructure/Database/DatabaseOptions.cs#127-140) to `"RabbitMQ"` and cross-module events will flow over the message broker instead of in-process.

---

### 4.5 Pillar 4: Service Discovery

**Config** in [appsettings.json](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/appsettings.json#L278-L283):

```jsonc
{
  "ServiceDiscovery": {
    "Services": {
      "Identity": "http://localhost:5001",
      "Entitlements": "http://localhost:5004"
    }
  }
}
```

This maps module names to HTTP endpoints. When cross-module calls need to go over the network (microservice mode), the app uses these URLs instead of direct DI injection.

---

### 4.6 Pillar 5: Architecture Mode

```jsonc
{
  "Architecture": {
    "Mode": "Monolith"  // or "Microservices" or "Gateway"
  }
}
```

This controls high-level behavior: whether to register all module DI containers, whether to enable YARP gateway routing, etc.

---

### 4.7 CONCRETE STEP-BY-STEP: Isolating Customization/Marketplace to a Separate Server

Here is the **exact** procedure to extract the customization/marketplace/theme system into its own microservice:

#### Step 1: Choose Your Module Boundary

**Option A (Recommended): Keep within Identity module, deploy with MODULE_NAME filter**

Since ThemesController already has `[BelongsToModule("Identity")]`, you can deploy a second instance of the same binary with `MODULE_NAME=Identity` that only handles Identity endpoints. This is the simplest approach.

**Option B (Full Isolation): Create a new "Customization" module**

If you want a completely separate module with its own DB:

```
Modules/
├── Identity/           ← Auth, Admins, Roles, Permissions
├── Customization/      ← NEW: Themes, Branding, Settings
│   ├── Customization.Domain/
│   │   ├── Entities/
│   │   │   ├── LoginTheme.cs
│   │   │   ├── TenantThemeFavorite.cs
│   │   │   └── ThemeApplyLog.cs
│   │   └── Interfaces/
│   │       └── ILoginThemeRepository.cs
│   ├── Customization.Application/
│   │   ├── DTOs/
│   │   ├── Queries/
│   │   └── Handlers/
│   └── Customization.Infrastructure/
│       ├── Persistence/
│       │   └── CustomizationDbContext.cs
│       └── Repositories/
└── Entitlements/       ← Editions, Subscriptions, Features
```

#### Step 2: Change the Controller Annotation (60 seconds)

```diff
// ThemesController.cs
-[BelongsToModule("Identity")]
+[BelongsToModule("Customization")]
 public class ThemesController : ControllerBase { }
```

Also move/tag the relevant parts of TenantsController (branding, publish, draft endpoints).

#### Step 3: Add Module DB Config (2 minutes)

```jsonc
// appsettings.json on the Customization microservice
{
  "Database": {
    "Mode": "Multi",
    "Modules": {
      "Customization": {
        "Provider": "PostgreSql",
        "ConnectionString": "Host=customization-db:5432;Database=nexora_customization;..."
      }
    }
  }
}
```

#### Step 4: Deploy as Separate Process

```bash
# Instance 1: Identity microservice
MODULE_NAME=Identity dotnet run --urls=http://0.0.0.0:5001

# Instance 2: Customization microservice (NEW)
MODULE_NAME=Customization dotnet run --urls=http://0.0.0.0:5003

# Instance 3: Entitlements microservice
MODULE_NAME=Entitlements dotnet run --urls=http://0.0.0.0:5004

# Instance 4: API Gateway (YARP proxy)
MODULE_NAME=Gateway dotnet run --urls=http://0.0.0.0:5000
```

#### Step 5: Update Service Discovery

```jsonc
{
  "ServiceDiscovery": {
    "Services": {
      "Identity": "http://identity-service:5001",
      "Customization": "http://customization-service:5003",
      "Entitlements": "http://entitlements-service:5004"
    }
  }
}
```

#### Step 6: Cross-Module Dependencies (the only real work)

The Customization module currently depends on Identity for:
1. **`ICurrentUser`** — to get tenantId from JWT → Already in Core (shared kernel), no change needed
2. **`ITenantRepository`** — to read tenant settings → Must be replaced with HTTP client call
3. **`IEditionRepository`** — for edition gating → Must be replaced with HTTP client call

Solution pattern:
```csharp
// In Identity module (lives in Identity microservice):
// Keep: ITenantRepository (direct DB access)

// In Customization module (lives in Customization microservice):
// Replace with: IRemoteTenantService (HTTP client)
public class RemoteTenantService : IRemoteTenantService
{
    private readonly HttpClient _http;
    public async Task<TenantSettings?> GetSettingsAsync(Guid tenantId)
    {
        // Calls Identity microservice via ServiceDiscovery
        return await _http.GetFromJsonAsync<TenantSettings>(
            $"{_identityUrl}/api/v1/Tenants/{tenantId}/settings");
    }
}
```

#### Step 7: Switch Event Bus to RabbitMQ

```jsonc
{
  "EventBus": {
    "Provider": "RabbitMQ",
    "RabbitMqHost": "rabbitmq-service"
  }
}
```

Now when a theme is applied, the `ThemeAppliedEvent` flows over RabbitMQ instead of in-process MediatR.

---

### 4.8 Docker Compose Example (Full Microservices)

```yaml
version: '3.8'
services:
  # API Gateway — routes all traffic
  gateway:
    image: nexora-api
    environment:
      - MODULE_NAME=Gateway
      - Architecture__Mode=Gateway
    ports:
      - "5000:5000"

  # Identity Service — auth, admins, roles
  identity:
    image: nexora-api
    environment:
      - MODULE_NAME=Identity
      - Database__Modules__Identity__ConnectionString=Host=identity-db;...
      - EventBus__Provider=RabbitMQ

  # Customization Service — themes, branding, settings
  customization:
    image: nexora-api
    environment:
      - MODULE_NAME=Customization
      - Database__Modules__Customization__ConnectionString=Host=customization-db;...
      - EventBus__Provider=RabbitMQ

  # Entitlements Service
  entitlements:
    image: nexora-api
    environment:
      - MODULE_NAME=Entitlements
      - Database__Modules__Entitlements__ConnectionString=Host=entitlements-db;...
      - EventBus__Provider=RabbitMQ

  # Infrastructure
  rabbitmq:
    image: rabbitmq:3-management
  identity-db:
    image: postgres:16
  customization-db:
    image: postgres:16
  entitlements-db:
    image: postgres:16
```

### 4.9 Key Insight: Same Binary, Different Behavior

> [!TIP]
> **You don't need separate codebases.** The same `dotnet run` binary behaves differently based on environment variables. This means:
> - **One Docker image** for all microservices
> - **One CI/CD pipeline** that builds once
> - The env var `MODULE_NAME` controls which controllers are active
> - The `Database.Modules` config controls which DB each instance connects to

### 4.10 When to Extract (Decision Framework)

| Signal | Action |
|--------|--------|
| Login page resolve is slow under load | Extract Customization (serves pre-auth branding) |
| Auth latency spikes during theme browsing | Extract Customization (isolate marketplace queries) |
| Multiple teams working on settings vs auth | Extract Customization (independent deploy cycles) |
| Need 99.99% auth uptime but 99.9% is fine for themes | Extract Customization (independent SLA) |
| Everything runs fine at current scale | **Stay monolith** |

### 4.11 Summary: What Changes vs What Stays

| Layer | Stays Same? | Change Needed for Extraction |
|-------|------------|------------------------------|
| Domain entities | ✅ 100% same | Move to new module folder |
| Repository implementations | ✅ 100% same | Move to new module folder |
| CQRS handlers | ⚠️ 95% same | Replace cross-module DI with HTTP client |
| DTOs | ✅ 100% same | Copy shared DTOs to Core |
| Controller code | ✅ 100% same | Change `[BelongsToModule("Customization")]` |
| [appsettings.json](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/appsettings.json) | ✅ Same format | Add Customization module to Database.Modules |
| Docker deployment | ⚠️ New container | Add `MODULE_NAME=Customization` env var |
| Database schema | ✅ Same tables | Point to separate DB server |

> [!CAUTION]
> **DO NOT extract prematurely.** The current modular monolith gives you 90% of microservices benefits (isolation, independent schemas, clean boundaries) with 10% of the operational complexity. Extract only when you have a concrete scaling or organizational reason.

---

### 4.12 🔲 TODO: Concrete Extraction Checklist (Future Work)

> [!IMPORTANT]
> This is the **exact** checklist for isolating the Customization system into a separate `MODULE_NAME=Customization` server. Nothing needs to move — the code stays in the Identity module assemblies. Only controller annotations and one new controller file are needed.

#### Step A: Create a New Controller (extract from TenantsController)

Create `Controllers/Tenancy/CustomizationController.cs` with `[BelongsToModule("Customization")]`.

**Move these endpoints from [TenantsController](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/Controllers/Tenancy/TenantsController.cs#36-50) → `CustomizationController`:**

| # | Route | Method | Purpose | Currently at line |
|---|-------|--------|---------|-------------------|
| 1 | [resolve](file:///e:/Templates/NEXORA/tools/nexora-cli/src/commands/db.ts#10-23) | GET | Pre-auth tenant branding | L56 |
| 2 | `my/branding` | GET | Current tenant branding for login page | L266 |
| 3 | `my/settings` | GET | Get tenant customization settings | L331 |
| 4 | `my/settings` | PUT | Save draft branding | L349 |
| 5 | `my/settings/publish` | POST | Publish draft → live | L404 |
| 6 | `my/settings/draft` | DELETE | Discard draft | L424 |
| 7 | `my/settings/rollback/{targetVersion}` | POST | Rollback to version | L453 |
| 8 | `my/settings/audit-log` | GET | Branding change history | L466 |
| 9 | `system/settings` | GET | System-level settings (layout catalog, etc.) | L482 |
| 10 | `system/settings` | PUT | Update system settings | L495 |
| 11 | `admins/my/settings` | GET | Admin preferences (sidebar, etc.) | L509 |
| 12 | `admins/my/settings` | PUT | Update admin preferences | L520 |
| 13 | `{id}/safe-mode` | PUT | Toggle safe mode for tenant | L437 |

**Keep these in [TenantsController](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/Controllers/Tenancy/TenantsController.cs#36-50) with `[BelongsToModule("Identity")]`:**

| Route | Purpose |
|-------|---------|
| `tree`, `myChildren`, `myTenantAndChildren` | Tenant hierarchy |
| `creation-permissions` | Tenant creation rules |
| `{id}/permissions`, `{id}/permissions` (PUT) | Tenant permissions |
| `{id}` GET/PUT/DELETE | Tenant CRUD |
| `{id}/stats`, `{id}/children`, `{id}/descendant-count` | Tenant info |
| `{id}/admins`, `{id}/roles` | Tenant members |
| `{id}/settings` GET/PUT | Admin-managed per-tenant settings |
| `{id}/domains/*` | Domain management |
| `{id}/logo` | Logo upload |

#### Step B: Change ThemesController Annotation

```diff
// File: Controllers/Identity/ThemesController.cs
-[BelongsToModule("Identity")]
+[BelongsToModule("Customization")]
 public class ThemesController : ControllerBase { }
```

#### Step C: Update [appsettings.json](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/appsettings.json) on the Customization Server

```jsonc
{
  "ServiceDiscovery": {
    "Services": {
      "Identity": "http://identity-service:5001",
      "Customization": "http://customization-service:5003",
      "Entitlements": "http://entitlements-service:5004"
    }
  }
}
```

No `Database.Modules.Customization` needed — it shares the Identity DB.

#### Step D: Deploy

```bash
# Same binary, different env var
MODULE_NAME=Customization dotnet run --urls=http://0.0.0.0:5003
```

#### Step E: Gateway Routing (YARP or nginx)

```
/api/v1/Themes/*                    → Customization (5003)
/api/v1/Tenants/resolve             → Customization (5003)
/api/v1/Tenants/my/*                → Customization (5003)
/api/v1/Tenants/system/*            → Customization (5003)
/api/v1/Tenants/admins/my/*         → Customization (5003)
/api/v1/Tenants/*                   → Identity (5001)     ← everything else
```

#### Summary of Changes

| What | Files | Effort |
|------|-------|--------|
| New `CustomizationController.cs` | 1 new file (~200 lines, copy endpoints from TenantsController) | 15 min |
| Change [ThemesController](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/Controllers/Identity/ThemesController.cs#25-29) annotation | 1 line change | 1 min |
| Remove moved endpoints from [TenantsController](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/Controllers/Tenancy/TenantsController.cs#36-50) | Delete 13 action methods | 10 min |
| [appsettings.json](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/appsettings.json) ServiceDiscovery | Add 1 entry | 1 min |
| Gateway routing rules | nginx/YARP config | 5 min |
| **Total** | **3 files changed, 1 new** | **~30 min** |

> [!TIP]
> **No code restructuring, no project moves, no DI changes.** The domain entities, repositories, handlers, and DbContext all stay exactly where they are. Only the HTTP routing layer changes.

