# Estudio de Criptografía

Monitorización de keyring, Magic Frame v2, rotación de claves y rewrap sin tiempo de inactividad (/crypto).

La página de Criptografía (/crypto) muestra el estado del keyring (`AES-256-GCM + HKDF-SHA256`), versiones activas y controles de rewrap.

```mermaid
graph LR
    keyring(["Keyring"])
    rotate{{"Rotación"}}
    rewrap(["Rewrap por Lotes"])
    verify(["Verificación"])
    keyring -->|"Rotar"| rotate
    rotate -->|"Re-cifrar"| rewrap
    rewrap -->|"Verificar"| verify
```

## Componentes

| Componente | Comportamiento |
| --- | --- |
| Tarjetas de Resumen | Muestra el ID de clave activa, `Magic Frame v2`, total de registros y proveedor BD. |
| KeyringTable | Lista cada versión de clave, estado, algoritmo y huella enmascarada. |
| Rotar Clave de Plataforma | Ejecuta `scripe crypto rotate --platform`. |
| RewrapJobMonitor | Ejecuta `scripe crypto rewrap --batch 500` sin interrupciones. |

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
> **Cero Exposición de Claves**
> 
> El material de clave siempre se enmascara (`materialMasked`) en las respuestas de la API.

---

## See Also

- [Documentación de Enterprise Crypto](../../technical-docs/24-dev-tools/dt-studio/dt-studio-security)
- [Documentación de Crypto Envelope](../../technical-docs/24-dev-tools/dt-cli/dt-cli-security)
- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

