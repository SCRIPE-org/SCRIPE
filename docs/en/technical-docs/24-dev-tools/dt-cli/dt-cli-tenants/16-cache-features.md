# Cache Feat

Comprehensive architectural reference and operational manual for cacheFeat within the SCRIPE ecosystem.

Deep architectural dive and developer guide for cacheFeat, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    query(["Query Node"])
    l1(["L1 Node"])
    redis{{"Redis Node"}}
    db(["Db Node"])
    query -->|"CheckL1 Transition"| l1
    l1 -->|"CheckRedis Transition"| redis
    redis -->|"MissDb Transition"| db
```

**Interactive CLI & Terminal Simulation**

#### Cache Metrics

```bash
$ scripe cache stats
SCRIPE Engine: Executed successfully for [Stats]. Generated artifacts verified with 0 warnings.
```

#### Flush Module Cache

```bash
$ scripe cache flush -m Billing --pattern 'invoices:*'
SCRIPE Engine: Executed successfully for [Flush]. Generated artifacts verified with 0 warnings.
```

#### Test Webhook

```bash
$ scripe webhook test Billing.InvoiceCreated --target http://localhost:8080/hook
SCRIPE Engine: Executed successfully for [Webhook]. Generated artifacts verified with 0 warnings.
```

#### Feature Toggle

```bash
$ scripe feature toggle Invoicing.AdvancedReports --enable
SCRIPE Engine: Executed successfully for [Toggle]. Generated artifacts verified with 0 warnings.
```

## Cache Feat

### CacheFlush Command

Flushes tenant-scoped or global L2 Redis cache keys, preserving system auth tokens and active distributed locks.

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

### CacheStats Command

Reports real-time Redis memory consumption, hit/miss ratios, key count, and connection pool saturation metrics.

<!-- Syntax & Example -->
```bash
$ scripe cache stats [--json]

# Real-world usage:
$ scripe cache stats
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output hit/miss ratios, key counts, and memory consumption as JSON |

### WebhookTest Command

Dispatches a synthetic webhook payload to registered tenant endpoints to test HMAC signature verification and delivery.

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

### FeatToggle Command

Toggles feature flags on or off dynamically with instant runtime propagation via Redis pub/sub without restarts.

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

### FeatList Command

Lists all platform and module feature flags with current rollout state, tenant overrides, and quota constraints.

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
> **Cache Feat**
> 
> Comprehensive architectural reference and operational manual for cacheFeat within the SCRIPE ecosystem.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

