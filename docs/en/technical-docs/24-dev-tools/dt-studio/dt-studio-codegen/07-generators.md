# Generators

Comprehensive architectural reference and operational manual for generators within the SCRIPE ecosystem.

Deep architectural dive and developer guide for generators, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    wizard(["Wizard Node"])
    generator(["Generator Node"])
    templates{{"Templates Node"}}
    artifacts(["Artifacts Node"])
    wizard -->|"Select Transition"| generator
    generator -->|"Compile Transition"| templates
    templates -->|"Emit Transition"| artifacts
```

**Interactive CLI & Terminal Simulation**

#### 21 Artifact Catalog

```bash
$ scripe studio generators --list
SCRIPE Engine: Executed successfully for [Catalog]. Generated artifacts verified with 0 warnings.
```

#### Evolve Entity Wizard

```bash
$ scripe evolve-entity Invoicing Invoice
SCRIPE Engine: Executed successfully for [Evolve]. Generated artifacts verified with 0 warnings.
```

### layout Generators

Comprehensive architectural reference and operational manual for generators within the SCRIPE ecosystem.

### shield-check Generators

Comprehensive architectural reference and operational manual for generators within the SCRIPE ecosystem.

### zap Generators

Comprehensive architectural reference and operational manual for generators within the SCRIPE ecosystem.

### workflow Generators

Comprehensive architectural reference and operational manual for generators within the SCRIPE ecosystem.

> [!NOTE]
> **Generators**
> 
> Comprehensive architectural reference and operational manual for generators within the SCRIPE ecosystem.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Modules](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

