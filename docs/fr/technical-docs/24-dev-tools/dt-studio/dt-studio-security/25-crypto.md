# Studio Cryptographie

Suivi du keyring, état Magic Frame v2, rotation de clés et ré-emballage sans interruption (/crypto).

La page Cryptographie (/crypto) affiche l'état du keyring (`AES-256-GCM + HKDF-SHA256`), les versions actives et les actions de rotation/rewrap.

```mermaid
graph LR
    keyring(["Keyring"])
    rotate{{"Rotation"}}
    rewrap(["Rewrap par Lots"])
    verify(["Vérification"])
    keyring -->|"Rotation"| rotate
    rotate -->|"Ré-chiffrer"| rewrap
    rewrap -->|"Vérifier"| verify
```

## Surface de Page

| Composant | Comportement |
| --- | --- |
| Cartes Résumé | Affiche l'ID de clé active, `Magic Frame v2`, le nombre d'enregistrements et le fournisseur BD. |
| KeyringTable | Liste chaque version, statut, algorithme et empreinte masquée. |
| Rotation Clé Plateforme | Exécute `scripe crypto rotate --platform`. |
| RewrapJobMonitor | Exécute `scripe crypto rewrap --batch 500` sans interruption. |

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
> **Aucune Exposition en Clair**
> 
> Les clés sont toujours masquées (`materialMasked`) dans les réponses API.

---

## See Also

- [Documentation Enterprise Crypto](../../technical-docs/24-dev-tools/dt-studio/dt-studio-security)
- [Documentation Crypto Envelope](../../technical-docs/24-dev-tools/dt-cli/dt-cli-security)
- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

