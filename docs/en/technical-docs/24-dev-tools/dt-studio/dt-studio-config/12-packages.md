# Packages

Comprehensive architectural reference and operational manual for packages within the SCRIPE ecosystem.

Deep architectural dive and developer guide for packages, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    manifest(["Manifest Node"])
    nuget(["Nuget Node"])
    pnpm{{"Pnpm Node"}}
    sbom(["Sbom Node"])
    manifest -->|"ResolveDotnet Transition"| nuget
    manifest -->|"ResolveNode Transition"| pnpm
    nuget -->|"Audit Transition"| sbom
    pnpm -->|"Audit Transition"| sbom
```

**Interactive CLI & Terminal Simulation**

#### Dependency Visualizer

```bash
$ scripe studio packages --tree
SCRIPE Engine: Executed successfully for [Deps]. Generated artifacts verified with 0 warnings.
```

#### CVE Security Scan

```bash
$ scripe studio packages --audit-cve
SCRIPE Engine: Executed successfully for [Cve]. Generated artifacts verified with 0 warnings.
```

### layout Packages

Comprehensive architectural reference and operational manual for packages within the SCRIPE ecosystem.

### shield-check Packages

Comprehensive architectural reference and operational manual for packages within the SCRIPE ecosystem.

### zap Packages

Comprehensive architectural reference and operational manual for packages within the SCRIPE ecosystem.

### workflow Packages

Comprehensive architectural reference and operational manual for packages within the SCRIPE ecosystem.

> [!NOTE]
> **Packages**
> 
> Comprehensive architectural reference and operational manual for packages within the SCRIPE ecosystem.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Modules](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

