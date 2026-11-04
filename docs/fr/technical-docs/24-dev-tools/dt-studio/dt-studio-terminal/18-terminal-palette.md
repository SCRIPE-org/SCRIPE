# Documentation Term Palette

Référence architecturale et manuel opérationnel complet pour termPalette au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour termPalette, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Moteur SCRIPE : Exécution réussie pour [Palette]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Moteur SCRIPE : Exécution réussie pour [Macro]. Artefacts générés vérifiés avec 0 avertissement.
```

```mermaid
graph TD
    node1(["Nœud Palette"])
    node2(["Nœud Hotkey"])
    node3{{"Nœud Fuzzy"}}
    node4(["Nœud Exec"])
    node1 -->|"Transition Trigger"| node2
    node2 -->|"Transition Search"| node3
    node3 -->|"Transition Dispatch"| node4
```

## Documentation Term Palette

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Command Palette Input | Ctrl + K / Cmd + K | Fuzzy Search | Instant fuzzy search across all studio views, generators, and CLI tools |
| Terminal Session Tabs | Click Tab (+ / -) | Shell 1 | Multiple concurrent shell sessions running directly within the studio interface |
| Command History Buffer | Up / Down Arrow | History Stack | Quickly recalls previously executed commands with parameter arguments |
| Quick Action Macros | Click Button | Pre-Configured | One-click macros for 'Rebuild Monorepo', 'Sync Locales', or 'Clear Cache' |

### Documentation Term Palette

### Step 1: Documentation Term Palette

Référence architecturale et manuel opérationnel complet pour termPalette au sein de l'écosystème SCRIPE.

<!-- Step 1: Open Command Palette -->
```bash
Press Ctrl+K
```

### Step 2: Documentation Term Palette

Référence architecturale et manuel opérationnel complet pour termPalette au sein de l'écosystème SCRIPE.

<!-- Step 2: Filter Actions -->
```bash
Type 'Generate Feature'
```

### Step 3: Documentation Term Palette

Référence architecturale et manuel opérationnel complet pour termPalette au sein de l'écosystème SCRIPE.

<!-- Step 3: Execute Selected Command -->
```bash
Press Enter
```

<!-- Domain/Entities/TERMPALETTESample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.TERMPALETTE.Domain.Entities;

public class SampleTermPaletteEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Documentation Term Palette**
> 
> Référence architecturale et manuel opérationnel complet pour termPalette au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

