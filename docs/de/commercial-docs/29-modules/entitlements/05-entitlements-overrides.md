# Mandantenspezifische Überschreibungen

Passen Sie Funktionswerte für einzelne Mandanten unabhängig von ihrem abonnierten Plan an, mit vollständigen Audit-Trails und optionalem Ablaufdatum.

Überschreibungen sind das Notventil, das Ihr Berechtigungssystem flexibel genug für die reale Welt macht. Enterprise-Deals, Werbeangebote, Beta-Tests und regulatorische Ausnahmen erfordern alle die Möglichkeit, Funktionen mandantenspezifisch anzupassen, ohne den zugrunde liegenden Plan zu ändern.

## Auflösungsprioritätskette

Überschreibungen stehen an der Spitze der Auflösungsprioritätskette. Wenn das System einen Funktionswert für einen Mandanten auflöst, gewinnt immer eine Überschreibung — unabhängig davon, was die Edition oder der Standardwert besagt.

**Feature Resolution Priority**

```mermaid
graph TD
    override["1. Tenant Override (Highest)"]
    sub{{"2. Active Subscription → Edition Features"}}
    addon(["3. Add-on Subscriptions"])
    default["4. Feature Default Value (Lowest)"]
    override -->|"Not set? →"| sub
    sub -->|"Not set? →"| addon
    addon -->|"Not set? →"| default
```

## Praxisnahe Anwendungsfälle

### briefcase Maßgeschneiderte Enterprise-Deals

Ein Fortune-500-Kunde benötigt 10.000 Benutzer in einem Pro-Plan, der normalerweise bei 500 begrenzt ist. Legen Sie eine Überschreibung fest — keine Codeänderungen, keine Custom-Builds.

### gift Promotion-Upgrades

Geben Sie einem Mandanten für 30 Tage Premium-Funktionen als Werbeangebot. Legen Sie eine ablaufende Überschreibung fest, die nach dem Aktionszeitraum automatisch zurückgesetzt wird.

### code Beta-Funktionszugang

Aktivieren Sie eine experimentelle Funktion für ausgewählte Mandanten, bevor Sie sie für alle Pläne ausrollen. Überschreiben Sie die Funktion für bestimmte Mandanten während der Beta-Phase.

### clock Zeitlich begrenzte Ausnahmen

Gesetzliche Anforderungen können einen vorübergehenden Funktionszugang erfordern. Legen Sie eine Überschreibung mit Ablaufdatum fest — das System setzt sie nach Ablauf automatisch zurück.

## Eine Überschreibung festlegen

Überschreibungen werden über einen einfachen API-Aufruf festgelegt. Jede Überschreibung umfasst die Funktion, den benutzerdefinierten Wert, ein optionales Ablaufdatum und einen Grund für Prüfzwecke.

<!-- Override Request Example -->
```json
POST /api/tenant-features/{tenantId}/override
{
  "featureId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "value": "500",
  "expiresAt": "2026-12-31T23:59:59Z",
  "reason": "Enterprise deal: Extended storage"
}
```

## Audit-Trail

Jede Überschreibungsaktion wird vollständig geprüft. Das System verfolgt, wer die Überschreibung festgelegt hat, wann sie festgelegt wurde, den vorherigen Wert und den angegebenen Grund.

| Ereignis | Verfolgte Daten | Zweck |
| --- | --- | --- |
| Überschreibung erstellt | Funktion, Mandant, Wert, Grund, Akteur, Zeitstempel | Compliance und Verantwortlichkeit |
| Überschreibung aktualisiert | Vorheriger Wert, neuer Wert, Grund, Akteur | Änderungshistorienverfolgung |
| Überschreibung abgelaufen/entfernt | Funktion, Mandant, Endwert, Akteur | Rücksetzungsprüfung |

## API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenant-features/{tenantId}/resolved` | [Get resolved features for tenant] | Required | `Features.View` |
| `POST` | `/api/tenant-features/{tenantId}/override` | [Set feature override] | Required | `Features.Update` |
| `DELETE` | `/api/tenant-features/{tenantId}/override/{featureId}` | [Remove override] | Required | `Features.Update` |
| `GET` | `/api/tenant-features/{tenantId}/overrides` | [List all overrides for tenant] | Required | `Features.View` |

> [!TIP]
> Überschreibungen sind das stärkste Werkzeug in Ihrem Vertriebsarsenal. Sie ermöglichen es Ihrem Vertriebsteam, Enterprise-Deals in Minuten abzuschließen — nicht in Engineering-Sprints.

---

## See Also

- [Funktionsverwaltung (Feature Management)](../../commercial-docs/29-modules/entitlements)
- [Abonnementverwaltung](../../commercial-docs/29-modules/entitlements)
- [Berechtigungsübersicht](../../commercial-docs/29-modules/entitlements)

