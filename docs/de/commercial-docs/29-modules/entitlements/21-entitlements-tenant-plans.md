# Mandanten-Pläne

B2B2C-Plan-Builder, der es Mandanten ermöglicht, Abonnementpläne für ihre Endbenutzer mit Feature-Bündelung, Preisgestaltung und Lebenszyklusverwaltung zu erstellen.

### 🏗️ Visueller Plan-Builder

Mandantenadministratoren erstellen Abonnementpläne über eine übersichtliche Benutzeroberfläche – kein Code erforderlich.

### 🔑 Feature-Bündelung

Verknüpfen Sie unbegrenzte Key/Value-Feature-Flags mit jedem Plan, um Benutzerfunktionen zu steuern.

### 💰 Flexible Preisgestaltung

Monatliche, jährliche, lebenslange und kostenlose Abrechnungszyklen mit währungsspezifischer Steuerung pro Plan.

### 👥 Benutzerlimits

Legen Sie maximale Abonnenten pro Plan fest oder erlauben Sie unbegrenztes Wachstum mit der Konfiguration -1.

### ⏳ Kostenlose Testphasen

Konfigurieren Sie Testzeiträume pro Plan – Benutzer testen das Produkt vor dem Abschluss eines kostenpflichtigen Abonnements.

### 🔒 Mandanten-isoliert

Pläne sind pro Mandant vollständig isoliert – keine mandantenübergreifende Einsicht.

## Was sind Mandanten-Pläne?

| Tier | Who Subscribes | What They Subscribe To | Managed By |
| --- | --- | --- | --- |
| Tier 1 | Tenants | Platform Editions (Free, Pro, Enterprise) | SCRIPE Platform Operator |
| Tier 2 | End Users | Tenant Plans (created by the tenant) | Tenant Administrators |

## Plan-Konfiguration

| Setting | Options |
| --- | --- |
| Billing Cycle | Monthly, Yearly, Lifetime, Free |
| Price | Any decimal amount in the tenant's configured currency |
| Max Users | -1 (unlimited) or a specific number |
| Trial Days | 0 (no trial) or any number of days |
| Feature Flags | Unlimited key/value pairs (e.g. maxProjects=50, apiAccess=true) |

---

## See Also

- [Berechtigungsübersicht](../../commercial-docs/29-modules/entitlements)
- [Abrechnung & Zahlungen](../../commercial-docs/29-modules/entitlements)
- [Benutzer-Abonnements](../../commercial-docs/29-modules/entitlements)

