# Environment

Tabbed .env and appsettings*.json editor with regex-based secret auto-masking, validation, and secret minting.

Deep architectural dive and developer guide for environment, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Mask]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Matrix]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Env Node"])
    node2(["AppSettings Node"])
    node3{{"Vault Node"}}
    node4(["Schema Node"])
    node1 -->|"Validate Transition"| node2
    node2 -->|"Merge Transition"| node3
    node3 -->|"Decrypt Transition"| node4
```

## Environment

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Profile Switcher Tabs | Click Dev / Stage / Prod | Development | Switches active environment view between development, staging, and production |
| Key-Value Grid | Edit In-Place | Editable Rows | Displays environment variables and appsettings.json hierarchically |
| Secret Masking Toggle | Click Eye Icon | Masked (••••••••) | Reveals secret with security audit log entry and clipboard copy action |
| 256-Bit Secret Generator | Click 'Generate Secret' | Crypto Ready | Generates high-entropy cryptographic keys for JWT signatures and AES encryption |
| Schema Validator Badge | Automated | Valid (Green) | Validates required configuration keys against JSON schema definitions |

### Environment

### Step 1: Environment

Tabbed .env and appsettings*.json editor with regex-based secret auto-masking, validation, and secret minting.

<!-- Step 1: Scaffold Local Environment -->
```bash
scripe env init
```

### Step 2: Environment

Tabbed .env and appsettings*.json editor with regex-based secret auto-masking, validation, and secret minting.

<!-- Step 2: Generate Cryptographic Keys -->
```bash
scripe secrets generate
```

### Step 3: Environment

Tabbed .env and appsettings*.json editor with regex-based secret auto-masking, validation, and secret minting.

<!-- Step 3: Enforce Config Schema -->
```bash
scripe env validate
```

<!-- Domain/Entities/ENVIRONMENTSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.ENVIRONMENT.Domain.Entities;

public class SampleEnvironmentEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Environment**
> 
> Tabbed .env and appsettings*.json editor with regex-based secret auto-masking, validation, and secret minting.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

