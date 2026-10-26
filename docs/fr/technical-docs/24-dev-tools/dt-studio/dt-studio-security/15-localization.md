# Documentation Localization

Référence architecturale et manuel opérationnel complet pour localization au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour localization, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Moteur SCRIPE : Exécution réussie pour [Matrix]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Moteur SCRIPE : Exécution réussie pour [Editor]. Artefacts générés vérifiés avec 0 avertissement.
```

```mermaid
graph TD
    node1(["Nœud Locales"])
    node2(["Nœud En"])
    node3{{"Nœud Editor"}}
    node4(["Nœud Parity"])
    node1 -->|"Transition Seed"| node2
    node2 -->|"Transition Sync"| node3
    node3 -->|"Transition Validate"| node4
```

## Documentation Localization

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| 7-Language Parity Matrix | Inspect Grid | 100% Complete | Tracks translation parity across EN, AR, DE, ES, FR, RU, and ZH |
| Untranslated / Missing Filter | Click Filter | 0 Missing | Isolates keys present in English but missing in target language catalogs |
| Sync Locales One-Click Button | Click Button | Automated | Auto-scaffolds missing key templates across all 7 language files |
| RTL / LTR Live Preview Switcher | Click Toggle | LTR (English) | Renders UI components in Right-to-Left Arabic mode to verify layout integrity |

### Documentation Localization

### Step 1: Documentation Localization

Référence architecturale et manuel opérationnel complet pour localization au sein de l'écosystème SCRIPE.

<!-- Step 1: Audit Translation Parity -->
```bash
scripe validate-locales
```

### Step 2: Documentation Localization

Référence architecturale et manuel opérationnel complet pour localization au sein de l'écosystème SCRIPE.

<!-- Step 2: Sync Module Translations -->
```bash
scripe locale sync ar -m Billing
```

### Step 3: Documentation Localization

Référence architecturale et manuel opérationnel complet pour localization au sein de l'écosystème SCRIPE.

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
> **Documentation Localization**
> 
> Référence architecturale et manuel opérationnel complet pour localization au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

