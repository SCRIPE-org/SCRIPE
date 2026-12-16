# Documentation Generators

Référence architecturale et manuel opérationnel complet pour generators au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour generators, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Moteur SCRIPE : Exécution réussie pour [Catalog]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Moteur SCRIPE : Exécution réussie pour [Evolve]. Artefacts générés vérifiés avec 0 avertissement.
```

```mermaid
graph TD
    node1(["Nœud Wizard"])
    node2(["Nœud Templates"])
    node3{{"Nœud Generator"}}
    node4(["Nœud Artifacts"])
    node1 -->|"Transition Select"| node2
    node2 -->|"Transition Compile"| node3
    node3 -->|"Transition Emit"| node4
```

## Documentation Generators

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Generator Catalog Grid | Click Card | 26 Catalog Generators | Split-screen live preview (/api/generators/catalog, /preview, /run) via @scripe/codegen across Backend, Frontend, and Quality |
| Interactive Wizard Form | Input Fields | Default Form | Provides field validation and auto-generates CLI command preview in real-time |
| CLI Command Mirror | Select / Copy | Read-Only Preview | Displays the exact scripe command that will execute for complete auditability |
| Dry-Run Safety Toggle | Click Switch | Enabled | Runs generator in virtual AST memory to inspect preview before committing to disk |
| Execute Generator CTA | Click Button | Armed | Executes generator via Studio Engine daemon and displays terminal output stream |

### Documentation Generators

### Step 1: Documentation Generators

Référence architecturale et manuel opérationnel complet pour generators au sein de l'écosystème SCRIPE.

<!-- Step 1: Pick Generator Template -->
```bash
Select 'CRUD Slice' Generator
```

### Step 2: Documentation Generators

Référence architecturale et manuel opérationnel complet pour generators au sein de l'écosystème SCRIPE.

<!-- Step 2: Specify Domain Details -->
```bash
Fill Module: Venue, Entity: Court
```

### Step 3: Documentation Generators

Référence architecturale et manuel opérationnel complet pour generators au sein de l'écosystème SCRIPE.

<!-- Step 3: Review In-Memory AST -->
```bash
Click 'Dry Run Preview'
```

<!-- Domain/Entities/GENERATORSSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.GENERATORS.Domain.Entities;

public class SampleGeneratorsEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Documentation Generators**
> 
> Référence architecturale et manuel opérationnel complet pour generators au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

