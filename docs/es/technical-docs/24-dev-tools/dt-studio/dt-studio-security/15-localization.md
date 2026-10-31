# Documentación de Localization

Referencia arquitectónica y manual operativo completo para localization dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para localization, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Matrix]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Editor]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Locales"])
    node2(["Nodo En"])
    node3{{"Nodo Editor"}}
    node4(["Nodo Parity"])
    node1 -->|"Transición Seed"| node2
    node2 -->|"Transición Sync"| node3
    node3 -->|"Transición Validate"| node4
```

## Documentación de Localization

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| 7-Language Parity Matrix | Inspect Grid | 100% Complete | Tracks translation parity across EN, AR, DE, ES, FR, RU, and ZH |
| Untranslated / Missing Filter | Click Filter | 0 Missing | Isolates keys present in English but missing in target language catalogs |
| Sync Locales One-Click Button | Click Button | Automated | Auto-scaffolds missing key templates across all 7 language files |
| RTL / LTR Live Preview Switcher | Click Toggle | LTR (English) | Renders UI components in Right-to-Left Arabic mode to verify layout integrity |

### Documentación de Localization

### Step 1: Documentación de Localization

Referencia arquitectónica y manual operativo completo para localization dentro del ecosistema SCRIPE.

<!-- Step 1: Audit Translation Parity -->
```bash
scripe validate-locales
```

### Step 2: Documentación de Localization

Referencia arquitectónica y manual operativo completo para localization dentro del ecosistema SCRIPE.

<!-- Step 2: Sync Module Translations -->
```bash
scripe locale sync ar -m Billing
```

### Step 3: Documentación de Localization

Referencia arquitectónica y manual operativo completo para localization dentro del ecosistema SCRIPE.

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
> **Documentación de Localization**
> 
> Referencia arquitectónica y manual operativo completo para localization dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

