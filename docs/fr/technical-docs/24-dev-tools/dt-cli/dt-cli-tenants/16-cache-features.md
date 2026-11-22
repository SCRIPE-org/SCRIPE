# Documentation Cache Feat

Référence architecturale et manuel opérationnel complet pour cacheFeat au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour cacheFeat, détaillant les flux de travail, les paramètres et les portes de vérification.

```mermaid
graph TD
    query(["Nœud Query"])
    l1(["Nœud L1"])
    redis{{"Nœud Redis"}}
    db(["Nœud Db"])
    query -->|"Transition CheckL1"| l1
    l1 -->|"Transition CheckRedis"| redis
    redis -->|"Transition MissDb"| db
```

**Simulation Interactive de CLI & Terminal**

#### Cache Metrics

```bash
$ scripe cache stats
Moteur SCRIPE : Exécution réussie pour [Stats]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Flush Module Cache

```bash
$ scripe cache flush -m Billing --pattern 'invoices:*'
Moteur SCRIPE : Exécution réussie pour [Flush]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Test Webhook

```bash
$ scripe webhook test Billing.InvoiceCreated --target http://localhost:8080/hook
Moteur SCRIPE : Exécution réussie pour [Webhook]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Feature Toggle

```bash
$ scripe feature toggle Invoicing.AdvancedReports --enable
Moteur SCRIPE : Exécution réussie pour [Toggle]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Cache Feat

### Commande CacheFlush

Vide les clés de cache L2 Redis globales ou par locataire, en préservant les jetons d'authentification et les verrous distribués actifs.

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

### Commande CacheStats

Rapporte la consommation de mémoire Redis en temps réel, les ratios de succès/échec, le nombre de clés et la saturation des connexions.

<!-- Syntax & Example -->
```bash
$ scripe cache stats [--json]

# Real-world usage:
$ scripe cache stats
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output hit/miss ratios, key counts, and memory consumption as JSON |

### Commande WebhookTest

Envoie une charge utile de webhook synthétique aux points de terminaison de locataire pour tester la signature HMAC et la livraison.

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

### Commande FeatToggle

Active ou désactive dynamiquement les feature flags avec propagation instantanée via Redis pub/sub sans redémarrage.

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

### Commande FeatList

Liste tous les feature flags de la plateforme et des modules avec l'état de déploiement actuel et les remplacements de locataire.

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
> **Documentation Cache Feat**
> 
> Référence architecturale et manuel opérationnel complet pour cacheFeat au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

