# Module System

> **Source**: `Core.Infrastructure/Architecture/` | `Program.cs` Lines 58-81, 136-143
> **Depth**: How modules self-register, conditional loading, and the ModuleRegistry pattern.

---

## Module Architecture

NEXORA uses a **modular monolith** architecture where each business domain (Identity, Inventory, Orders) is an independent module that can be loaded or skipped at startup.

```mermaid
graph TB
    subgraph "Module Contract"
        IMR[IModuleRegistration]
        MR[ModuleRegistry]
    end

    subgraph "Identity Module"
        ID_APP[Identity.Application<br/>DependencyInjection]
        ID_INF[Identity.Infrastructure<br/>DependencyInjection]
        ID_REG[IdentityModuleRegistration]
    end

    subgraph "Future Modules"
        INV[Inventory Module]
        ORD[Orders Module]
    end

    ID_REG -->|implements| IMR
    ID_REG -->|registers with| MR
    INV -->|implements| IMR
    ORD -->|implements| IMR
```

---

## IModuleRegistration Interface

Each module provides an `IModuleRegistration` implementation that declares its metadata:

```csharp
public interface IModuleRegistration
{
    void Register(ModuleRegistry registry);
}
```

### ModuleRegistry

The registry collects all active modules for runtime introspection:

```csharp
public class ModuleRegistry
{
    private readonly List<ModuleInfo> _modules = new();
    
    public void Register(ModuleInfo info) => _modules.Add(info);
    public IReadOnlyList<ModuleInfo> GetModules() => _modules.AsReadOnly();
}
```

### Auto-Registration in Program.cs (Lines 136-143)

```csharp
var moduleRegistry = app.Services.GetRequiredService<ModuleRegistry>();
foreach (var registration in app.Services.GetServices<IModuleRegistration>())
{
    registration.Register(moduleRegistry);
}
```

This pattern means modules don't need to be hard-coded into Program.cs for registration — they self-register via DI.

---

## Conditional Module Loading

### The Guard Pattern

```csharp
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);

// Each module is guarded by this pattern
if (isMonolith || moduleName.Equals("ModuleName", StringComparison.OrdinalIgnoreCase))
{
    mediatRAssemblies.Add(typeof(Module.Application.DependencyInjection));
    builder.Services.AddModuleNameModule(builder.Configuration);
}
```

### Adding a New Module

To add a new module (e.g., Inventory):

1. Create `Inventory.Domain`, `Inventory.Application`, `Inventory.Infrastructure` projects
2. Create `AddInventoryModule()` extension method in Infrastructure
3. Create `InventoryModuleRegistration : IModuleRegistration`
4. Add guard in Program.cs:
```csharp
if (isMonolith || moduleName.Equals("Inventory", StringComparison.OrdinalIgnoreCase))
{
    mediatRAssemblies.Add(typeof(Inventory.Application.DependencyInjection));
    builder.Services.AddInventoryModule(builder.Configuration);
}
```

---

## Module Controller Feature Provider

**File**: `Extensions/ModuleControllerFeatureProvider.cs` (2KB)

This custom feature provider controls which controllers are loaded based on the active module. In microservice mode, only controllers belonging to the active module are registered.

---

## Module Isolation Rules

Modules are **isolated islands**:

| Rule | Enforcement |
|------|-------------|
| No cross-module imports | TypeScript path restrictions + code review |
| Communication via events | Domain events through the Outbox/EventBus |
| Shared code in `Core/` only | Shared kernel pattern |
| Cross-module data via IDs only | No embedded entities across modules |
