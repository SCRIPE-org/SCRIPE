# Localization Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für localization im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für localization mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Erfolgreich ausgeführt für [Matrix]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Erfolgreich ausgeführt für [Editor]. Generierte Artefakte ohne Warnungen verifiziert.
```

```mermaid
graph TD
    node1(["Locales-Knoten"])
    node2(["En-Knoten"])
    node3{{"Editor-Knoten"}}
    node4(["Parity-Knoten"])
    node1 -->|"Seed-Übergang"| node2
    node2 -->|"Sync-Übergang"| node3
    node3 -->|"Validate-Übergang"| node4
```

## Localization Dokumentation

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| 7-Language Parity Matrix | Inspect Grid | 100% Complete | Tracks translation parity across EN, AR, DE, ES, FR, RU, and ZH |
| Untranslated / Missing Filter | Click Filter | 0 Missing | Isolates keys present in English but missing in target language catalogs |
| Sync Locales One-Click Button | Click Button | Automated | Auto-scaffolds missing key templates across all 7 language files |
| RTL / LTR Live Preview Switcher | Click Toggle | LTR (English) | Renders UI components in Right-to-Left Arabic mode to verify layout integrity |

### Localization Dokumentation

### Step 1: Localization Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für localization im SCRIPE-Ökosystem.

<!-- Step 1: Audit Translation Parity -->
```bash
scripe validate-locales
```

### Step 2: Localization Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für localization im SCRIPE-Ökosystem.

<!-- Step 2: Sync Module Translations -->
```bash
scripe locale sync ar -m Billing
```

### Step 3: Localization Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für localization im SCRIPE-Ökosystem.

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
> **Localization Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für localization im SCRIPE-Ökosystem.

---

## See Also

- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

