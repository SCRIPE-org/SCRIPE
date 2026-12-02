# Documentación de Cache Feat

Referencia arquitectónica y manual operativo completo para cacheFeat dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para cacheFeat, detallando flujos de trabajo, parámetros y puertas de verificación.

```mermaid
graph TD
    query(["Nodo Query"])
    l1(["Nodo L1"])
    redis{{"Nodo Redis"}}
    db(["Nodo Db"])
    query -->|"Transición CheckL1"| l1
    l1 -->|"Transición CheckRedis"| redis
    redis -->|"Transición MissDb"| db
```

**Simulación Interactiva de CLI y Terminal**

#### Cache Metrics

```bash
$ scripe cache stats
Motor SCRIPE: Ejecutado exitosamente para [Stats]. Artefactos generados verificados sin advertencias.
```

#### Flush Module Cache

```bash
$ scripe cache flush -m Billing --pattern 'invoices:*'
Motor SCRIPE: Ejecutado exitosamente para [Flush]. Artefactos generados verificados sin advertencias.
```

#### Test Webhook

```bash
$ scripe webhook test Billing.InvoiceCreated --target http://localhost:8080/hook
Motor SCRIPE: Ejecutado exitosamente para [Webhook]. Artefactos generados verificados sin advertencias.
```

#### Feature Toggle

```bash
$ scripe feature toggle Invoicing.AdvancedReports --enable
Motor SCRIPE: Ejecutado exitosamente para [Toggle]. Artefactos generados verificados sin advertencias.
```

## Documentación de Cache Feat

### Comando CacheFlush

Vacía claves de caché L2 Redis globales o por inquilino, preservando tokens de autenticación y bloqueos distribuidos activos.

<!-- Syntax & Example -->
```bash
$ scripe cache flush [-m <module>] [--pattern <pattern>] [--all]

# Real-world usage:
$ scripe cache flush -m Billing --pattern 'invoices:*'
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <name> | string | all | Target module namespace to invalidate |
| --pattern <pattern> | string (glob) | * | Redis key pattern filter (e.g., 'tenant:*:rates') |
| --all | boolean | false | Completely flush entire Redis database (requires confirmation) |

### Comando CacheStats

Informa sobre el consumo de memoria de Redis en tiempo real, tasas de aciertos/fallos, recuento de claves y saturación de conexiones.

<!-- Syntax & Example -->
```bash
$ scripe cache stats [--json]

# Real-world usage:
$ scripe cache stats
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output hit/miss ratios, key counts, and memory consumption as JSON |

### Comando WebhookTest

Envía una carga útil de webhook sintética a endpoints de inquilinos registrados para probar la firma HMAC y la entrega.

<!-- Syntax & Example -->
```bash
$ scripe webhook test <eventType> --target <url> [--secret <key>]

# Real-world usage:
$ scripe webhook test Billing.InvoiceCreated --target https://webhook.site/test
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <eventType> | string (required) | - | Domain event type identifier to simulate (e.g., Billing.InvoiceCreated) |
| --target <url> | string (URI, required) | - | HTTP endpoint destination to receive signed webhook payload |
| --secret <key> | string | auto | Shared secret used to compute X-Signature-SHA256 HMAC header |

### Comando FeatToggle

Alterna banderas de funciones dinámicamente con propagación instantánea en tiempo de ejecución a través de Redis pub/sub.

<!-- Syntax & Example -->
```bash
$ scripe feature toggle <featureName> [--enable|--disable] [--tenant <id>]

# Real-world usage:
$ scripe feature toggle Billing.MultiCurrency --enable
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <featureName> | string (required) | - | Feature flag key declared in module specification |
| --enable | boolean | false | Activate the feature flag globally or for designated tenant |
| --disable | boolean | false | Deactivate the feature flag immediately |
| --tenant <id> | guid | - | Scope feature toggle to an individual tenant workspace |

### Comando FeatList

Enumera todas las banderas de funciones con estado de implementación actual, anulaciones de inquilinos y restricciones de cuota.

<!-- Syntax & Example -->
```bash
$ scripe feature list [--module <name>] [--json]

# Real-world usage:
$ scripe feature list
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --module <name> | string | all | Filter feature flags by declaring module |
| --json | boolean | false | Format active/inactive feature matrix as JSON |

> [!NOTE]
> **Documentación de Cache Feat**
> 
> Referencia arquitectónica y manual operativo completo para cacheFeat dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

