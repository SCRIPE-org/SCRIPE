# Term Palette Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für termPalette im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für termPalette mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Erfolgreich ausgeführt für [Palette]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Erfolgreich ausgeführt für [Macro]. Generierte Artefakte ohne Warnungen verifiziert.
```

```mermaid
graph TD
    node1(["Palette-Knoten"])
    node2(["Hotkey-Knoten"])
    node3{{"Fuzzy-Knoten"}}
    node4(["Exec-Knoten"])
    node1 -->|"Trigger-Übergang"| node2
    node2 -->|"Search-Übergang"| node3
    node3 -->|"Dispatch-Übergang"| node4
```

## Term Palette Dokumentation

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Command Palette Input | Ctrl + K / Cmd + K | Fuzzy Search | Instant fuzzy search across all studio views, generators, and CLI tools |
| Terminal Session Tabs | Click Tab (+ / -) | Shell 1 | Multiple concurrent shell sessions running directly within the studio interface |
| Command History Buffer | Up / Down Arrow | History Stack | Quickly recalls previously executed commands with parameter arguments |
| Quick Action Macros | Click Button | Pre-Configured | One-click macros for 'Rebuild Monorepo', 'Sync Locales', or 'Clear Cache' |

### Term Palette Dokumentation

### Step 1: Term Palette Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für termPalette im SCRIPE-Ökosystem.

<!-- Step 1: Open Command Palette -->
```bash
Press Ctrl+K
```

### Step 2: Term Palette Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für termPalette im SCRIPE-Ökosystem.

<!-- Step 2: Filter Actions -->
```bash
Type 'Generate Feature'
```

### Step 3: Term Palette Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für termPalette im SCRIPE-Ökosystem.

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
> **Term Palette Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für termPalette im SCRIPE-Ökosystem.

---

## See Also

- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

