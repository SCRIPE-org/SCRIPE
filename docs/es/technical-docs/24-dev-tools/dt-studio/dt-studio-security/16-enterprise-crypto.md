# Documentación de Enterprise Crypto

Referencia arquitectónica y manual operativo completo para enterpriseCrypto dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para enterpriseCrypto, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Keystore]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Rotate]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Master"])
    node2(["Nodo Kek"])
    node3{{"Nodo Dek"}}
    node4(["Nodo Fields"])
    node1 -->|"Transición WrapKek"| node2
    node2 -->|"Transición WrapDek"| node3
    node3 -->|"Transición Encrypt"| node4
```

## Documentación de Enterprise Crypto

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Keyring Table | Inspect Rows | Active / Retiring | Lists Key Encryption Keys (KEK) with creation date, status, and algorithm |
| Encrypted Fields Catalog | Inspect Table | 12 Fields | Identifies all entity columns protected by [EncryptedField] attribute |
| Rotate Keyring CTA | Click Button | Safety Modal | Generates new active KEK and moves current key to retiring state with zero downtime |
| Background Re-encryption Progress | Live Progress Bar | 100% Rewrapped | Tracks asynchronous background worker re-encrypting ciphertext with new key |

### Documentación de Enterprise Crypto

### Step 1: Documentación de Enterprise Crypto

Referencia arquitectónica y manual operativo completo para enterpriseCrypto dentro del ecosistema SCRIPE.

<!-- Step 1: Rotate Platform Keyring -->
```bash
scripe crypto rotate --platform
```

### Step 2: Documentación de Enterprise Crypto

Referencia arquitectónica y manual operativo completo para enterpriseCrypto dentro del ecosistema SCRIPE.

<!-- Step 2: Rewrap Field Ciphertexts -->
```bash
scripe crypto rewrap --batch 500
```

### Step 3: Documentación de Enterprise Crypto

Referencia arquitectónica y manual operativo completo para enterpriseCrypto dentro del ecosistema SCRIPE.

<!-- Step 3: Verify Magic Frame v2 Integrity -->
```bash
scripe crypto verify
```

<!-- Domain/Entities/ENTERPRISECRYPTOSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.ENTERPRISECRYPTO.Domain.Entities;

public class SampleEnterpriseCryptoEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Documentación de Enterprise Crypto**
> 
> Referencia arquitectónica y manual operativo completo para enterpriseCrypto dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

