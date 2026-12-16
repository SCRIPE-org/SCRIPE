# Kryptografie-Studio

Keyring-Status, Magic Frame v2, Schlüsselrotation und Zero-Downtime-Rewrap (/crypto).

Die Kryptografie-Seite (/crypto) zeigt den Live-Status des Plattform-Keyrings (`AES-256-GCM + HKDF-SHA256`), aktive Schlüsselversionen und Rewrap-Steuerung.

```mermaid
graph LR
    keyring(["Keyring"])
    rotate{{"Rotation"}}
    rewrap(["Batch-Rewrap"])
    verify(["Prüfung"])
    keyring -->|"Rotieren"| rotate
    rotate -->|"Neu verschlüsseln"| rewrap
    rewrap -->|"Verifizieren"| verify
```

## Oberfläche

| Komponente | Funktion |
| --- | --- |
| Statuskarten | Zeigt aktive Key-ID, `Magic Frame v2`, Datensatzanzahl und DB-Provider. |
| KeyringTable | Listet alle Schlüsselversionen, Status, Algorithmus und maskierten Fingerprint. |
| Plattformschlüssel rotieren | Führt `scripe crypto rotate --platform` aus. |
| RewrapJobMonitor | Führt `scripe crypto rewrap --batch 500` für Zero-Downtime-Migrationen aus. |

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
> **Kein Klartext-Export**
> 
> Schlüsselmaterial wird in API-Antworten stets maskiert (`materialMasked`).

---

## See Also

- [Enterprise Crypto Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-security)
- [Crypto Envelope Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-security)
- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

