# Packages Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für packages im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für packages mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Erfolgreich ausgeführt für [Deps]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Erfolgreich ausgeführt für [Cve]. Generierte Artefakte ohne Warnungen verifiziert.
```

```mermaid
graph TD
    node1(["Manifest-Knoten"])
    node2(["Nuget-Knoten"])
    node3{{"Pnpm-Knoten"}}
    node4(["Sbom-Knoten"])
    node1 -->|"ResolveDotnet-Übergang"| node2
    node2 -->|"ResolveNode-Übergang"| node3
    node3 -->|"Audit-Übergang"| node4
```

## Packages Dokumentation

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Package Manager Tabs | Click NuGet / pnpm | NuGet (.NET 10) | Toggles between backend C# package tree and frontend Node.js dependencies |
| Outdated Semver Badges | Inspect Tag | Up to Date (Green) | Highlights available patch (yellow), minor (blue), or major (red) upgrades |
| CVE Vulnerability Scanner | Click 'Scan Security' | 0 Advisories | Audits installed packages against GitHub Advisory and NIST databases |
| Add Dependency Modal | Click 'Add Package' | Search Ready | Provides live autocomplete from nuget.org and npmjs.com with version picker |
| Prune Unused Packages | Click Action | Safe Prune | Identifies unreferenced packages and removes them from project files cleanly |

### Packages Dokumentation

### Step 1: Packages Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für packages im SCRIPE-Ökosystem.

<!-- Step 1: Inspect Outdated Dependencies -->
```bash
scripe outdated
```

### Step 2: Packages Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für packages im SCRIPE-Ökosystem.

<!-- Step 2: Install NuGet Package -->
```bash
scripe add-pkg backend AstraFlow.Mediator
```

### Step 3: Packages Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für packages im SCRIPE-Ökosystem.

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
> **Packages Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für packages im SCRIPE-Ökosystem.

---

## See Also

- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

