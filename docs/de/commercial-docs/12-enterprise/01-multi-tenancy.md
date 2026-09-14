# Enterprise Mandantenfähigkeit (Multi-Tenancy)

Mandantenfähigkeit (Multi-Tenancy) auf militärischem Niveau mit strikter Isolierung auf Zeilenebene, unendlicher hierarchischer Vererbung und massiven Konfigurationsüberschreibungen pro Mandant.

SCRIPE wurde für den B2B-Maßstab entwickelt. Es bietet eine echte, hierarchische Mandantenarchitektur, die es Ihnen ermöglicht, Fortune-500-Kunden vertrauensvoll innerhalb desselben globalen Deployments zu hosten und gleichzeitig absolute kryptographische Isolierung zu garantieren.

## Mathematisch nachweisbare Isolierung

Wir haben den riskanten 'Shared-Database, Soft-Delete'-Ansatz aufgegeben. SCRIPE implementiert strikte, auf Diskriminatoren basierende Mandantenfähigkeit auf Zeilenebene, die durch die Global Query Filters von Entity Framework physisch erzwungen wird. Entwickler können buchstäblich nicht die Daten eines anderen Mandanten abfragen, was die verheerendste Klasse von SaaS-Schwachstellen eliminiert.

<!-- Hierarchical Multi-Tenancy Model -->
```text
┌──────────────────────────────────────────────────┐
│               Root Tenant (Platform)             │
│                                                  │
│  ┌────────────────┐    ┌────────────────┐       │
│  │  Enterprise A  │    │  Enterprise B  │       │
│  │   (Parent)     │    │   (Parent)     │       │
│  │                │    │                │       │
│  │ ┌──────┐ ┌────┐│    │ ┌──────┐       │       │
│  │ │Dept 1│ │D. 2││    │ │Branch│       │       │
│  │ │(child)│ │    ││    │ │  1   │       │       │
│  │ └──────┘ └────┘│    │ └──────┘       │       │
│  └────────────────┘    └────────────────┘       │
└──────────────────────────────────────────────────┘
```

## Die Isolierungsgarantie

| Isolation Aspect | Implementation | Guarantee |
| --- | --- | --- |
| Data isolation | Row-level tenant filtering via global query filters | Zero cross-tenant data leakage |
| Storage isolation | Tenant-scoped file paths and blob containers | Files inaccessible across tenants |
| Cache isolation | Tenant-prefixed cache keys | Cache entries never cross tenants |
| Session isolation | JWT claims include TenantId | API requests scoped to tenant |
| Audit isolation | All audit entries tagged with TenantId | Tenant-specific audit trails |
| Menu isolation | Per-tenant menu overrides via MenuOverrideResolver | Unique navigation per tenant |

## Autonome Mandanten-Überschreibungen

Mandantenfähigkeit geht weit über Datentrennung hinaus. Jeder Mandant im System agiert als autonome virtuelle Anwendung. Sie können Sprachstandards, Feature-Flags, UI-Themes und Webhook-Abonnements unabhängig definieren, ohne den globalen Cluster zu beeinflussen.

### globe White-Label Deep Branding

Mandanten können benutzerdefinierte CSS-Variablen, Marken-Assets und benutzerdefinierte E-Mail-Domains transparent injizieren.

### shield Mandantenspezifische Kryptographie

Lassen Sie Mandanten ihre eigenen Passwortkomplexitäten, JWT-Lebensdauern und MFA-Anforderungen diktieren.

### zap Dynamische Feature-Toggles

Aktivieren oder deaktivieren Sie spezifische Plattformmodule granular und strikt auf Mandantenebene.

### key Editionsbasierte Planverwaltung

Weisen Sie Mandanten über das Berechtigungsmodul Editionen (Plänen) zu, mit mandantenspezifischen Funktions-Überschreibungen, Abonnement-Lebenszyklusverwaltung und automatischer Kontingentdurchsetzung.

## Reibungsloses White-Labeling

Liefern Sie ein erstklassiges, maßgeschneidertes Erlebnis. Unsere Architektur ermöglicht es, dass sich jede Route, jede E-Mail-Vorlage und jede React-Komponente nahtlos an die spezifischen Branding-Anforderungen des aktuell authentifizierten Mandanten anpasst.

- Custom logo and branding per tenant
- Custom color schemes and themes
- Custom domain mapping (tenant-specific URLs)
- Tenant-specific email templates and branding
- Custom login page branding
- Tenant-specific notification templates

## Hierarchische Kontrollebene (Control Plane)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenants` | [List all tenants] | Required | `Tenants.View` |
| `POST` | `/api/tenants` | [Create new tenant] | Required | `Tenants.Create` |
| `PUT` | `/api/tenants/{id}` | [Update tenant settings] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/activate` | [Activate tenant] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/deactivate` | [Deactivate tenant] | Required | `Tenants.Update` |

## Benutzerdefinierte Domain-Verwaltung

Jeder Mandant erhält bei der Erstellung automatisch eine gebrandete Subdomain (z.B. acme.yourplatform.com) und kann unbegrenzt benutzerdefinierte Domains (z.B. app.acme.com) mit vollständiger DNS-Eigentumsverifizierung hinzufügen. Das gesamte Domain-System wird rein konfigurationsgesteuert — die Änderung der Plattform-Domain, des CNAME-Ziels und des Verifizierungspräfixes erfordert keine Code-Änderungen.

### globe Automatisch generierte Subdomains

Jeder Mandant erhält sofort eine gebrandete Subdomain ({code}.{PlatformDomain}) bei der Erstellung — immer verifiziert, immer aktiv, kein manuelles Setup erforderlich.

### link Benutzerdefiniertes Domain-Mapping

Mandanten können ihre eigenen Domains mitbringen (z.B. app.acme.com) für ein vollständiges White-Label-Erlebnis. Benutzerdefinierte Domains werden über API oder das Admin-Panel hinzugefügt.

### shield DNS-Eigentumsverifizierung

Kryptografische Domain-Eigentumsverifizierung über CNAME- und TXT-DNS-Einträge. Manipulationssichere Verifizierungstokens stellen sicher, dass keine Domain gekapert werden kann.

### settings Zero-Code-Konfiguration

Das gesamte Domain-System wird über appsettings.json gesteuert — Plattform-Domain, CNAME-Ziel, Verifizierungspräfix und Token-Format. Keine Neukompilierung erforderlich.

### zap Primäre Domain-Auswahl

Administratoren können jede verifizierte Domain als primär festlegen. Die primäre Domain wird für kanonische URLs, E-Mail-Branding und OAuth-Redirect-Auflösung verwendet.

### key Sofortiges Plattform-Rebranding

Benennen Sie die gesamte Plattform um, indem Sie 4 Konfigurationswerte ändern. Alle bestehenden Mandanten, DNS-Anweisungen und Verifizierungstokens passen sich automatisch an.

### Enterprise White-Label Domain-Architektur

Das benutzerdefinierte Domain-System ermöglicht echtes B2B-White-Labeling, bei dem Ihre Plattform-Kunden Ihr SaaS-Produkt unter ihrer eigenen Markendomain präsentieren. Das Admin-Panel bietet geführte DNS-Setup-Anweisungen mit Kopieren-in-die-Zwischenablage-Aktionen, und der Verifizierungsablauf ist Self-Service — keine Support-Tickets erforderlich.

**Custom Domain Setup**

```mermaid
graph TD
    add["Tenant Admin adds custom domain"]
    verify(["DNS Verification (CNAME + TXT)"])
    active(["Domain Active & Verified ✓"])
    primary(["Set as Primary Domain"])
    add --> verify
    verify --> active
    active --> primary
```

### Domain-Verwaltungs-API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all tenant domains with DNS config metadata] | Required | `Tenants.View` |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain with auto verification token] | Required | `Tenants.Update` |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification check] | Required | `Tenants.Update` |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set domain as primary for the tenant] | Required | `Tenants.Update` |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains protected)] | Required | `Tenants.Update` |

> [!TIP]
> B2B-SaaS-Superkraft: Ihre Unternehmenskunden können ihre eigenen benutzerdefinierten Domains mitbringen, sie als primär festlegen und Ihre Plattform ihren Endnutzern unter ihrer eigenen Unternehmensmarke präsentieren — alles Self-Service über das Admin-Panel.

---

## See Also

- [Granulare Zugriffskontrolle](../../commercial-docs/12-enterprise)
- [Audit- & Compliance-Engine](../../commercial-docs/12-enterprise)

