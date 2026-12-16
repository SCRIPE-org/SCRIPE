# Documentation Packages

Référence architecturale et manuel opérationnel complet pour packages au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour packages, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Moteur SCRIPE : Exécution réussie pour [Deps]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Moteur SCRIPE : Exécution réussie pour [Cve]. Artefacts générés vérifiés avec 0 avertissement.
```

```mermaid
graph TD
    node1(["Nœud Manifest"])
    node2(["Nœud Nuget"])
    node3{{"Nœud Pnpm"}}
    node4(["Nœud Sbom"])
    node1 -->|"Transition ResolveDotnet"| node2
    node2 -->|"Transition ResolveNode"| node3
    node3 -->|"Transition Audit"| node4
```

## Documentation Packages

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Package Manager Tabs | Click NuGet / pnpm | NuGet (.NET 10) | Toggles between backend C# package tree and frontend Node.js dependencies |
| Outdated Semver Badges | Inspect Tag | Up to Date (Green) | Highlights available patch (yellow), minor (blue), or major (red) upgrades |
| CVE Vulnerability Scanner | Click 'Scan Security' | 0 Advisories | Audits installed packages against GitHub Advisory and NIST databases |
| Add Dependency Modal | Click 'Add Package' | Search Ready | Provides live autocomplete from nuget.org and npmjs.com with version picker |
| Prune Unused Packages | Click Action | Safe Prune | Identifies unreferenced packages and removes them from project files cleanly |

### Documentation Packages

### Step 1: Documentation Packages

Référence architecturale et manuel opérationnel complet pour packages au sein de l'écosystème SCRIPE.

<!-- Step 1: Inspect Outdated Dependencies -->
```bash
scripe outdated
```

### Step 2: Documentation Packages

Référence architecturale et manuel opérationnel complet pour packages au sein de l'écosystème SCRIPE.

<!-- Step 2: Install NuGet Package -->
```bash
scripe add-pkg backend AstraFlow.Mediator
```

### Step 3: Documentation Packages

Référence architecturale et manuel opérationnel complet pour packages au sein de l'écosystème SCRIPE.

<!-- Step 3: Resolve Security Vulnerabilities -->
```bash
scripe audit --fix
```

<!-- Domain/Entities/PACKAGESSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.PACKAGES.Domain.Entities;

public class SamplePackagesEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Documentation Packages**
> 
> Référence architecturale et manuel opérationnel complet pour packages au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

