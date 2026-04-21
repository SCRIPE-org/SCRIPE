# Abonnementverwaltung

Vollständige Lebenszyklusverwaltung für Mandantenabonnements mit Mehrwährungspreisen, Aktionsrabatten, Analyse der Upgrade-/Downgrade-Auswirkungen, Testversionen, Ablaufbehandlung und umfassendem Analytik-Export.

Abonnements sind die Brücke zwischen Mandanten und Editionen. Sie definieren, in welchem Plan sich ein Mandant befindet, wann er beginnt und abläuft, und wie sich das System verhält, wenn sich der Abonnement-Lebenszyklus ändert. Mit integrierter Mehrwährungspreisgestaltung und Aktionsrabatt-Tracking bietet NEXORA alles, was Sie für die Monetarisierung benötigen.

## Abonnement-Lebenszyklus

Jedes Abonnement folgt einem klar definierten Zustandsautomaten. Das System erzwingt automatisch gültige Übergänge und gibt in jeder Phase Domänenereignisse für Audit- und Integrationszwecke aus.

**Subscription Status Lifecycle**

```mermaid
graph LR
    pending["Pending"]
    active(["Active"])
    trial(["Trial"])
    suspended{{"Suspended"}}
    expired["Expired"]
    cancelled["Cancelled"]
    pending -->|"Activate"| active
    pending -->|"Start trial"| trial
    trial -->|"Convert"| active
    trial -->|"Trial ends"| expired
    active -->|"Suspend"| suspended
    suspended -->|"Reactivate"| active
    active -->|"Expiry date"| expired
    active -->|"Cancel"| cancelled
```

## Abonnementtypen

| Typ | Dauer | Anwendungsfall |
| --- | --- | --- |
| Standard | Fester Zeitraum mit Ablaufdatum | Reguläre kommerzielle Abonnements |
| Testversion (Trial) | Kurzfristiger Evaluierungszeitraum | Kostenlose Testversionen, die automatisch konvertiert werden oder ablaufen |
| Add-on | Ergänzung zum Hauptabonnement | Zusätzliche Funktionspakete (z. B. zusätzlicher Speicher) |

## Schlüsseloperationen

### plus-circle Abonnement zuweisen

Verknüpfen Sie einen Mandanten mit einer Edition mit Startdatum, Dauer, Währung, optionalem Aktionscode und automatischer Verlängerungskonfiguration.

### arrow-up Plan-Upgrade

Mandanten in eine höhere Edition verschieben. Neue Funktionen sind sofort verfügbar und die Abonnementlaufzeit kann angepasst werden.

### arrow-down Plan-Downgrade

In eine niedrigere Edition wechseln. Das System bietet eine vollständige Auswirkungsanalyse, die zeigt, welche Funktionen vor der Bestätigung verloren gehen.

### alert-triangle Auswirkungsanalyse

Vor jedem Downgrade liefert die API eine detaillierte Analyse der betroffenen Funktionen und der aktuellen Nutzung — um überraschenden Datenverlust zu vermeiden.

## Ablaufverhalten

| Richtlinie | Verhalten | Anwendungsfall |
| --- | --- | --- |
| Nachfrist (Grace Period) | Funktionen bleiben nach Ablauf für N Tage aktiv | Kunden Zeit zur Verlängerung geben |
| Sofortige Blockade | Funktionen werden deaktiviert, sobald das Abonnement abläuft | Strikte Kontingentdurchsetzung |
| Fallback-Edition | Automatisch auf die Standard-Edition (kostenlos) herabstufen | Freemium-Modelle mit kostenpflichtigen Upgrades |

## Enterprise-Abonnementverwaltung

### file-text Unveränderlicher Umsatz-Prüfpfad

Verlängerungen erstellen NEUE Abonnementzeilen statt bestehende Datensätze zu überschreiben. Jeder Abrechnungszyklus bewahrt festgeschriebene Preise für präzise MRR-Trends und Finanzprüfungen.

### clock Intelligente Aktionsablauf-Verwaltung

Zeitgebundene Aktionen werden automatisch über PromotionExpiresAt verfolgt. Bei Verlängerung werden abgelaufene Aktionen entfernt — neue Preise gelten nahtlos.

### shield Schutz vor Race Conditions

Optimistische Nebenläufigkeitsstempel auf jedem Abonnement verhindern Kollisionen zwischen parallelen Operationen. Unternehmenstaugliche Datenintegrität ohne Leistungseinbußen.

### check-circle Eingabevalidierung auf Pipeline-Ebene

Alle 8 Abonnement-Befehle sind durch FluentValidation-Validatoren mit vollständig lokalisierten Fehlermeldungen in Englisch und Arabisch geschützt.

### link Modulübergreifende Admin-Integration

Abonnement-Lebenszyklus-Ereignisse kaskadieren automatisch zur Identitätsverwaltung. Bei Aussetzung werden alle Mandanten-Admins sicher deaktiviert. Bei Wiederaufnahme werden nur aussetzungsbedingt deaktivierte Admins reaktiviert.

## API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/subscriptions` | [List all subscriptions] | Required | `Subscriptions.View` |
| `POST` | `/api/subscriptions/assign` | [Assign subscription to tenant] | Required | `Subscriptions.Create` |
| `PUT` | `/api/subscriptions/{id}/upgrade` | [Upgrade subscription edition] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/downgrade` | [Downgrade subscription edition] | Required | `Subscriptions.Update` |
| `GET` | `/api/subscriptions/{id}/downgrade-impact` | [Analyze downgrade impact] | Required | `Subscriptions.View` |
| `PUT` | `/api/subscriptions/{id}/suspend` | [Suspend subscription] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/reactivate` | [Reactivate subscription] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/cancel` | [Cancel subscription] | Required | `Subscriptions.Update` |

> [!TIP]
> Die API zur Analyse der Downgrade-Auswirkungen ist ein leistungsstarkes Tool zur Kundenbindung. Zeigen Sie Kunden genau, was sie verlieren, bevor sie ein Downgrade durchführen — so entstehen natürliche Bindungsmomente.

---

## See Also

- [Editionen & Pläne](../../commercial-docs/19-modules/entitlements)
- [Berechtigungsübersicht](../../commercial-docs/19-modules/entitlements)
- [Enterprise Mandantenfähigkeit (Multi-Tenancy)](../../commercial-docs/12-enterprise)

