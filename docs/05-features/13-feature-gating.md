# Feature Gating & Module Tagging

> **Source**: `IFeatureChecker` (Core.Application), `NoOpFeatureChecker` (Core.Infrastructure), `FeatureCheckBehavior` (Core.Application), `Permission.RequiredModule` (Identity.Domain)
> **Depth**: Module tagging, edition-based feature checking, MediatR pipeline gating, no-op fallback.

---

## Architecture Overview

```mermaid
graph TB
    subgraph "Core Layer"
        IFC[IFeatureChecker<br/>IsEnabledAsync / GetLimitAsync]
        IRF[IRequireFeature<br/>Marker Interface]
        FCB[FeatureCheckBehavior<br/>MediatR Pipeline]
    end

    subgraph "Infrastructure"
        NOOP[NoOpFeatureChecker<br/>Default: all enabled]
        REAL[FeatureChecker<br/>Edition-based<br/>Future: Entitlements module]
    end

    subgraph "Identity Module"
        PERM[Permission<br/>RequiredModule tag]
        SEEDER[PermissionSeeder<br/>Sets RequiredModule = module name]
    end

    FCB -->|uses| IFC
    NOOP -.implements.-> IFC
    REAL -.implements.-> IFC
    SEEDER -->|tags| PERM
```

## Two Feature Systems

NEXORA has **two** independent feature systems that coexist:

| System | Interface | Purpose | Source of Truth |
|--------|-----------|---------|-----------------|
| **Config-based** | `IFeatureFlagService` | Menu visibility, UI toggles | `appsettings.json` |
| **Edition-based** | `IFeatureChecker` | Tenant feature gating by subscription plan | Edition → EditionFeature (DB) |

These are completely separate concerns. `IFeatureFlagService` controls what admins can see in the menu. `IFeatureChecker` controls what business operations a tenant's Edition allows.

## Module Tagging (RequiredModule)

Every permission is tagged with the module it belongs to via `RequiredModule`:

```csharp
public class Permission : Entity<Guid>
{
    // ... existing fields ...

    /// <summary>
    /// Module this permission belongs to (e.g. "Identity", "HR", "Chat").
    /// Set by each module's seeder at startup.
    /// </summary>
    [MaxLength(100)]
    public string? RequiredModule { get; set; }
}
```

### How It's Set

Each module's `PermissionSeeder` sets `RequiredModule` automatically:

```csharp
// PermissionDef record — default is "Identity" for the Identity module
public sealed record PermissionDef(
    string Resource,
    string Action,
    string DescriptionEn,
    string DescriptionAr,
    string Category,
    string NameEn,
    string NameAr,
    string RequiredModule = "Identity"  // ← Each module sets its own name
);
```

When a new module is scaffolded via `nexora new-module`, its seeder uses the module name automatically.

### Why It Matters

The Entitlements module uses `RequiredModule` to:
1. **Auto-populate TenantPermissions** when an Edition is assigned — only permissions from enabled modules are granted
2. **Cascade disable** — when a module is disabled for a tenant, all permissions tagged with that module are revoked
3. **Feature discovery** — the system knows which permissions belong to which module without cross-module imports

## IFeatureChecker Interface

```csharp
public interface IFeatureChecker
{
    /// <summary>
    /// Check if a boolean feature is enabled for a tenant.
    /// Returns true if Entitlements is not deployed (no-op default).
    /// </summary>
    Task<bool> IsEnabledAsync(Guid tenantId, string featureName, CancellationToken ct = default);

    /// <summary>
    /// Get numeric limit for a tenant. Returns -1 (unlimited) if not configured.
    /// </summary>
    Task<int> GetLimitAsync(Guid tenantId, string featureName, CancellationToken ct = default);
}
```

### NoOpFeatureChecker (Default)

When the Entitlements module is not deployed, `NoOpFeatureChecker` is registered:

```csharp
public class NoOpFeatureChecker : IFeatureChecker
{
    public Task<bool> IsEnabledAsync(Guid tenantId, string featureName, CancellationToken ct = default)
        => Task.FromResult(true);       // Everything enabled

    public Task<int> GetLimitAsync(Guid tenantId, string featureName, CancellationToken ct = default)
        => Task.FromResult(-1);         // No limits (-1 = unlimited)
}
```

This means the system works identically with or without the Entitlements module — zero breaking changes.

## FeatureCheckBehavior (Pipeline)

Commands opt-in to feature gating by implementing `IRequireFeature`:

```csharp
public interface IRequireFeature
{
    string RequiredFeatureName { get; }
}
```

### Usage Example

```csharp
public record CreateInvoiceCommand : ICommand<Guid>, IRequireFeature
{
    public string RequiredFeatureName => "ERP.Enabled";
    public string Title { get; init; } = null!;
    public decimal Amount { get; init; }
}
```

When this command is dispatched:
1. `FeatureCheckBehavior` intercepts it
2. Reads `RequiredFeatureName` → `"ERP.Enabled"`
3. Calls `IFeatureChecker.IsEnabledAsync(tenantId, "ERP.Enabled")`
4. If disabled → returns `Result.Failure(Error.Forbidden("Feature not available for your plan"))`
5. If enabled → passes to the next behavior in the pipeline

### Pipeline Order

```
Request → Logging → Caching → Validation → FeatureCheck → Handler → Response
```

The feature check runs **after** validation — invalid requests are rejected before the feature check fires.

### Super Admin Bypass

System-level operations (no `TenantId` in JWT) bypass feature checks entirely. Only tenant-scoped requests are gated.

## DI Registration

```csharp
// Core.Infrastructure — DependencyInjection.cs
services.AddSingleton<IFeatureChecker, NoOpFeatureChecker>();  // Default

// Core.Application — MediatR pipeline
cfg.AddOpenBehavior(typeof(FeatureCheckBehavior<,>));
```

The Entitlements module will override `NoOpFeatureChecker` with a real implementation that reads from the Edition → EditionFeature table.
