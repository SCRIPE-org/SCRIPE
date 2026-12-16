# Cryptography Studio

Live keyring monitoring, Magic Frame v2 status, key rotation, and zero-downtime database rewrap console (/crypto).

The Cryptography page (/crypto) surfaces live platform keyring state (`AES-256-GCM + HKDF-SHA256`, Magic Frame v2), active key versions, and encrypted record rewrap controls backed by `GET /api/crypto/status` and `scripe crypto`.

```mermaid
graph LR
    keyring(["Platform Keyring"])
    rotate{{"Key Rotation"}}
    rewrap(["Batch Rewrap"])
    verify(["Tag Verification"])
    keyring -->|"Rotate"| rotate
    rotate -->|"Re-encrypt"| rewrap
    rewrap -->|"Verify"| verify
```

## Page Surface

| Component | Behavior |
| --- | --- |
| Summary Cards | Shows active key ID, wire format (`Magic Frame v2`), encrypted record count, and active DB provider. |
| KeyringTable | Displays every key version, status, algorithm, UTC creation timestamp, and masked fingerprint. |
| Rotate Platform Key | Executes `scripe crypto rotate --platform` and refreshes keyring status. |
| RewrapJobMonitor | Executes `scripe crypto rewrap --batch 500` for zero-downtime ciphertext migration. |

<!-- Equivalent CLI & Engine Endpoints -->
```bash
# Engine status endpoint:
GET /api/crypto/status

# Equivalent CLI lifecycle:
$ scripe crypto status --json
$ scripe crypto rotate --platform
$ scripe crypto rewrap --batch 500
$ scripe crypto verify
```

> [!NOTE]
> **Zero-Plaintext Exposure**
> 
> Key material is always masked in API responses (`materialMasked`); raw keys never appear in Studio UI.

---

## See Also

- [Enterprise Crypto](../../technical-docs/24-dev-tools/dt-studio/dt-studio-security)
- [Crypto Envelope](../../technical-docs/24-dev-tools/dt-cli/dt-cli-security)
- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

