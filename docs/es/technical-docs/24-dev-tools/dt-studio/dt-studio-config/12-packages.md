# Documentación de Packages

Referencia arquitectónica y manual operativo completo para packages dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para packages, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Deps]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Cve]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Manifest"])
    node2(["Nodo Nuget"])
    node3{{"Nodo Pnpm"}}
    node4(["Nodo Sbom"])
    node1 -->|"Transición ResolveDotnet"| node2
    node2 -->|"Transición ResolveNode"| node3
    node3 -->|"Transición Audit"| node4
```

## Documentación de Packages

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Package Manager Tabs | Click NuGet / pnpm | NuGet (.NET 10) | Toggles between backend C# package tree and frontend Node.js dependencies |
| Outdated Semver Badges | Inspect Tag | Up to Date (Green) | Highlights available patch (yellow), minor (blue), or major (red) upgrades |
| CVE Vulnerability Scanner | Click 'Scan Security' | 0 Advisories | Audits installed packages against GitHub Advisory and NIST databases |
| Add Dependency Modal | Click 'Add Package' | Search Ready | Provides live autocomplete from nuget.org and npmjs.com with version picker |
| Prune Unused Packages | Click Action | Safe Prune | Identifies unreferenced packages and removes them from project files cleanly |

### Documentación de Packages

### Step 1: Documentación de Packages

Referencia arquitectónica y manual operativo completo para packages dentro del ecosistema SCRIPE.

<!-- Step 1: Inspect Outdated Dependencies -->
```bash
scripe outdated
```

### Step 2: Documentación de Packages

Referencia arquitectónica y manual operativo completo para packages dentro del ecosistema SCRIPE.

<!-- Step 2: Install NuGet Package -->
```bash
scripe add-pkg backend AstraFlow.Mediator
```

### Step 3: Documentación de Packages

Referencia arquitectónica y manual operativo completo para packages dentro del ecosistema SCRIPE.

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
> **Documentación de Packages**
> 
> Referencia arquitectónica y manual operativo completo para packages dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

