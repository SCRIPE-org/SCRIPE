# Benutzer-Abonnements

Tier-2-Benutzer-zu-Plan-Abonnementverwaltung mit vollständigem Lebenszyklus, automatischer Abstimmung, Feature-Gating und Self-Service.

### 🔄 Vollständiger Lebenszyklus

Free → Trial → Active → PastDue → Cancelled → Expired mit automatischen Statusübergängen.

### 🤖 Automatische Abstimmung

Täglicher Hintergrundjob übernimmt Testablauf, automatische Verlängerung und Verfall vollautomatisch.

### 🎛️ Feature-Gating

UserFeatureCheckerService ermittelt, auf welche Funktionen jeder Benutzer basierend auf seinem Plan zugreifen kann.

### 👤 Self-Service

Benutzer können ihren eigenen Abonnementstatus über den /me-Endpunkt einsehen.

### 📋 Audit-Trail

Unveränderliches Cancel+Replace-Muster bewahrt eine lückenlose Historie pro Abrechnungszyklus.

### 🔔 Domain-Ereignisse

Created-, Cancelled- und Renewed-Events speisen Webhook- und Benachrichtigungssysteme.

## Abonnement-Lebenszyklus

| Status | Description | Can Transition To |
| --- | --- | --- |
| Free | No billing, on free plan | Trial, Active |
| Trial | Trial period active | Active (auto-renew), Expired (no renew) |
| Active | Paid and current | PastDue, Cancelled, Expired |
| PastDue | Payment failed, grace period active | Active (recovered), Expired |
| Cancelled | Manually cancelled (terminal) | — |
| Expired | Period ended (terminal) | — |

## Automatische Abstimmung

| Job | Schedule | What it does |
| --- | --- | --- |
| UserSubscriptionReconciliationJob | Daily 5:00 AM UTC | Trial expiry, period expiry, auto-renewal |

---

## See Also

- [Mandanten-Pläne](../../commercial-docs/29-modules/entitlements)
- [Berechtigungsübersicht](../../commercial-docs/29-modules/entitlements)
- [Abrechnung & Zahlungen](../../commercial-docs/29-modules/entitlements)

