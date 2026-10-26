# Documentación de Term Palette

Referencia arquitectónica y manual operativo completo para termPalette dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para termPalette, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Palette]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Macro]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Palette"])
    node2(["Nodo Hotkey"])
    node3{{"Nodo Fuzzy"}}
    node4(["Nodo Exec"])
    node1 -->|"Transición Trigger"| node2
    node2 -->|"Transición Search"| node3
    node3 -->|"Transición Dispatch"| node4
```

## Documentación de Term Palette

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Command Palette Input | Ctrl + K / Cmd + K | Fuzzy Search | Instant fuzzy search across all studio views, generators, and CLI tools |
| Terminal Session Tabs | Click Tab (+ / -) | Shell 1 | Multiple concurrent shell sessions running directly within the studio interface |
| Command History Buffer | Up / Down Arrow | History Stack | Quickly recalls previously executed commands with parameter arguments |
| Quick Action Macros | Click Button | Pre-Configured | One-click macros for 'Rebuild Monorepo', 'Sync Locales', or 'Clear Cache' |

### Documentación de Term Palette

### Step 1: Documentación de Term Palette

Referencia arquitectónica y manual operativo completo para termPalette dentro del ecosistema SCRIPE.

<!-- Step 1: Open Command Palette -->
```bash
Press Ctrl+K
```

### Step 2: Documentación de Term Palette

Referencia arquitectónica y manual operativo completo para termPalette dentro del ecosistema SCRIPE.

<!-- Step 2: Filter Actions -->
```bash
Type 'Generate Feature'
```

### Step 3: Documentación de Term Palette

Referencia arquitectónica y manual operativo completo para termPalette dentro del ecosistema SCRIPE.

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
> **Documentación de Term Palette**
> 
> Referencia arquitectónica y manual operativo completo para termPalette dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

