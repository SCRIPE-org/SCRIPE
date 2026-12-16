# Localization

Visual EN/AR and 7-language documentation parity auditor with one-click placeholder fixing and language scaffolding.

Deep architectural dive and developer guide for localization, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Matrix]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Editor]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Locales Node"])
    node2(["En Node"])
    node3{{"Editor Node"}}
    node4(["Parity Node"])
    node1 -->|"Seed Transition"| node2
    node2 -->|"Sync Transition"| node3
    node3 -->|"Validate Transition"| node4
```

## Localization

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| 7-Language Parity Matrix | Inspect Grid | 100% Complete | Tracks translation parity across EN, AR, DE, ES, FR, RU, and ZH |
| Untranslated / Missing Filter | Click Filter | 0 Missing | Isolates keys present in English but missing in target language catalogs |
| Sync Locales One-Click Button | Click Button | Automated | Auto-scaffolds missing key templates across all 7 language files |
| RTL / LTR Live Preview Switcher | Click Toggle | LTR (English) | Renders UI components in Right-to-Left Arabic mode to verify layout integrity |

### Localization

### Step 1: Localization

Visual EN/AR and 7-language documentation parity auditor with one-click placeholder fixing and language scaffolding.

<!-- Step 1: Audit Translation Parity -->
```bash
scripe validate-locales
```

### Step 2: Localization

Visual EN/AR and 7-language documentation parity auditor with one-click placeholder fixing and language scaffolding.

<!-- Step 2: Sync Module Translations -->
```bash
scripe locale sync ar -m Billing
```

### Step 3: Localization

Visual EN/AR and 7-language documentation parity auditor with one-click placeholder fixing and language scaffolding.

<!-- Step 3: Scaffold New Language -->
```bash
scripe locale add es -m Billing
```

<!-- Domain/Entities/LOCALIZATIONSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.LOCALIZATION.Domain.Entities;

public class SampleLocalizationEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Localization**
> 
> Visual EN/AR and 7-language documentation parity auditor with one-click placeholder fixing and language scaffolding.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

