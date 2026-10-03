# Funktionsverwaltung (Feature Management)

Definieren, kategorisieren und erzwingen Sie boolesche, numerische und String-Funktionen mit automatischer Kontingentverfolgung und hochleistungsfähigem Caching.

Funktionen sind die atomaren Bausteine Ihres Berechtigungssystems. Jede Fähigkeit, die pro Plan umgeschaltet, begrenzt oder konfiguriert werden kann, wird als Funktion definiert. Das System unterstützt drei Wertetypen, automatisches Seeding und Kontingentdurchsetzung in Echtzeit.

## Funktionswertetypen

Jede Funktion hat einen bestimmten Wertetyp, der bestimmt, wie sie über Editionen und Überschreibungen hinweg evaluiert, gespeichert und durchgesetzt wird.

| Typ | Werte | Beispiel | Durchsetzung |
| --- | --- | --- | --- |
| Boolesch | true / false | ApiAccess, CustomDomain, SSO | Feature-Gate: Zulassen oder blockieren |
| Numerisch | Ganzzahliger Wert | MaxUsers: 50, StorageGB: 100 | QuotaCounter: Automatisch ablehnen, wenn überschritten |
| String | Freitext | SupportTier: 'Priority', Theme: 'dark' | Konfigurationswert, keine Durchsetzung |

## System- vs. Benutzerdefinierte Funktionen

### lock Systemfunktionen

Beim Anwendungsstart vorab geseedet. Unveränderlich und immer vorhanden. Definieren Sie die Kernfunktionen Ihrer Plattform (z. B. MaxUsers, ApiAccess).

### edit Benutzerdefinierte Funktionen

Werden von Administratoren zur Laufzeit über die API erstellt. Perfekt für modulspezifische Funktionen, die sich mit dem Wachstum Ihres Produkts entwickeln.

## Automatische Kontingentdurchsetzung

Numerische Funktionen können zugehörige QuotaCounter-Entitäten haben, die die Nutzung in Echtzeit verfolgen. Wenn ein Befehl IRequireFeature für eine numerische Funktion implementiert, vergleicht die FeatureCheckBehavior-Pipeline automatisch die aktuelle Anzahl mit dem zulässigen Limit.

**Quota Enforcement Flow**

```mermaid
graph LR
    cmd["Create Entity Command"]
    pipe(["FeatureCheckBehavior"])
    quota(["Check QuotaCounter"])
    pass(["Execute ✓"])
    fail["Quota Exceeded ✗"]
    cmd --> pipe
    pipe --> quota
    quota -->|"Under limit"| pass
    quota -->|"At limit"| fail
```

## Hochleistungs-Feature-Caching

Aufgelöste Funktionswerte werden pro Mandant aggressiv zwischengespeichert, um Autorisierungsprüfungen ohne Latenz zu gewährleisten. Der Cache wird automatisch invalidiert, wenn sich Editionen, Abonnements oder Überschreibungen ändern.

### zap Sub-Millisekunden-Lookups

Aufgelöste Funktionen werden pro Mandant im Speicher (In-Memory) zwischengespeichert. Pipeline-Prüfungen dauern Mikrosekunden, nicht Millisekunden.

### refresh-cw Automatische Invalidierung

Jede Änderung an Editionen, Abonnements oder Überschreibungen macht den Feature-Cache des betroffenen Mandanten sofort ungültig.

## API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/features` | [List all features] | Required | `Features.View` |
| `POST` | `/api/features` | [Create custom feature] | Required | `Features.Create` |
| `PUT` | `/api/features/{id}` | [Update feature] | Required | `Features.Update` |
| `DELETE` | `/api/features/{id}` | [Delete custom feature] | Required | `Features.Delete` |
| `GET` | `/api/features/resolved` | [Get resolved features for current tenant] | Required | `Features.View` |

> [!TIP]
> Systemfunktionen werden bei jedem Anwendungsstart automatisch aus Ihrem Code geseedet. Das bedeutet, dass Ihr Funktionskatalog perfekt mit Ihrer tatsächlichen Codebasis synchronisiert bleibt — keine manuelle Datenbankverwaltung erforderlich.

---

## See Also

- [Editionen & Pläne](../../commercial-docs/29-modules/entitlements)
- [Mandantenspezifische Überschreibungen](../../commercial-docs/29-modules/entitlements)
- [Berechtigungsübersicht](../../commercial-docs/29-modules/entitlements)

