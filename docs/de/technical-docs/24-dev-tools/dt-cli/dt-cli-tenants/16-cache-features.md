# Cache Feat Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für cacheFeat im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für cacheFeat mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

```mermaid
graph TD
    query(["Query-Knoten"])
    l1(["L1-Knoten"])
    redis{{"Redis-Knoten"}}
    db(["Db-Knoten"])
    query -->|"CheckL1-Übergang"| l1
    l1 -->|"CheckRedis-Übergang"| redis
    redis -->|"MissDb-Übergang"| db
```

**Interaktive CLI- & Terminal-Simulation**

#### Cache Metrics

```bash
$ scripe cache stats
SCRIPE Engine: Erfolgreich ausgeführt für [Stats]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Flush Module Cache

```bash
$ scripe cache flush -m Billing --pattern 'invoices:*'
SCRIPE Engine: Erfolgreich ausgeführt für [Flush]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Test Webhook

```bash
$ scripe webhook test Billing.InvoiceCreated --target http://localhost:8080/hook
SCRIPE Engine: Erfolgreich ausgeführt für [Webhook]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Feature Toggle

```bash
$ scripe feature toggle Invoicing.AdvancedReports --enable
SCRIPE Engine: Erfolgreich ausgeführt für [Toggle]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Cache Feat Dokumentation

### CacheFlush-Befehl

Löscht mandantenspezifische oder globale L2-Redis-Cache-Schlüssel, behält jedoch Authentifizierungs-Token und verteilte Sperren bei.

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

### CacheStats-Befehl

Meldet Echtzeit-Redis-Speicherverbrauch, Hit/Miss-Raten, Schlüsselanzahl und Verbindungspool-Sättigungsmetriken.

<!-- Syntax & Example -->
```bash
$ scripe cache stats [--json]

# Real-world usage:
$ scripe cache stats
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output hit/miss ratios, key counts, and memory consumption as JSON |

### WebhookTest-Befehl

Sendet eine synthetische Webhook-Payload an registrierte Mandanten-Endpunkte, um HMAC-Signatur und Zustellung zu testen.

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

### FeatToggle-Befehl

Schaltet Feature-Flags dynamisch ein oder aus, mit sofortiger Laufzeit-Verbreitung über Redis pub/sub ohne Neustarts.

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

### FeatList-Befehl

Listet alle Feature-Flags der Plattform und Module mit aktuellem Rollout-Status, Mandanten-Überschreibungen und Kontingenten auf.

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
> **Cache Feat Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für cacheFeat im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

