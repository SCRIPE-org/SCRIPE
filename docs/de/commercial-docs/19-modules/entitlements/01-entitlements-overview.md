# Berechtigungsübersicht

Eine vollständige, unternehmenstaugliche Berechtigungs-Engine, die Ihre Plattform in ein differenziertes SaaS-Produkt mit Editionen, Abonnements und mandantenspezifischer Funktionssteuerung verwandelt.

Hören Sie auf, Planprüfungen in Ihrer Codebasis fest zu verdrahten. Das Berechtigungsmodul von SCRIPE bietet eine Full-Stack-Feature-Gating-Engine auf API-Ebene, die automatisch durchsetzt, was jeder Mandant tun darf und was nicht — basierend auf seiner abonnierten Edition, aktiven Überschreibungen und Echtzeit-Kontingentzählern.

## Warum integrierte Berechtigungen?

Die meisten SaaS-Plattformen flanschen Feature-Flags als nachträglichen Gedanken an. SCRIPE integriert Berechtigungen über die IRequireFeature-Schnittstelle direkt in die CQRS-Pipeline, was bedeutet, dass jeder Befehl automatisch überwacht werden kann, ohne eine einzige Zeile benutzerdefinierter Middleware.

### layers Editionen (Pläne)

Benannte Funktionsbündel wie Basic, Pro, Enterprise, die definieren, was jeder Plan beinhaltet.

### refresh-cw Abonnement-Lebenszyklus

Weisen Sie Mandantenabonnements zu, stufen Sie sie hoch, stufen Sie sie herab, sperren und verlängern Sie sie mit vollständigen Audit-Trails.

### key Funktionskatalog

Boolesche, numerische und String-Funktionstypen mit systemseitig geseedeten Standards und benutzerdefinierter Erweiterbarkeit.

### sliders Mandantenspezifische Überschreibungen

Passen Sie jeden Funktionswert für einzelne Mandanten an — perfekt für Enterprise-Deals oder Beta-Zugang.

### bar-chart Kontingentdurchsetzung

Numerische Funktionen mit QuotaCounter-Entitäten werden automatisch auf Pipeline-Ebene durchgesetzt.

### git-branch Versionierung & Rollout

Stellen Sie Editionsänderungen über sofortige, Canary- oder geplante Rollout-Strategien bereit.

## Wie es funktioniert

Jeder API-Befehl, der IRequireFeature implementiert, wird von der FeatureCheckBehavior-Pipeline abgefangen. Das System ermittelt die effektiven Funktionswerte des Mandanten (Überschreibungen → Edition → Standards) und erlaubt entweder die Ausführung oder gibt eine klare 'Funktion deaktiviert'-Antwort zurück.

**Entitlements Resolution Flow**

```mermaid
graph LR
    req["API Request"]
    pipe(["AstraFlow Mediator Pipeline"])
    check(["IRequireFeature Check"])
    resolve{{"Resolve Tenant Features"}}
    allow(["Execute ✓"])
    deny["Feature Disabled ✗"]
    req --> pipe
    pipe --> check
    check --> resolve
    resolve -->|"Allowed"| allow
    resolve -->|"Blocked"| deny
```

## Auflösungspriorität

Wenn das System einen Funktionswert für einen Mandanten auflöst, prüft es die Quellen in strikter Prioritätsreihenfolge. Die erste Quelle, die einen Wert liefert, gewinnt.

| Priorität | Quelle | Anwendungsfall |
| --- | --- | --- |
| 1 (Höchste) | Mandanten-Überschreibung | Maßgeschneiderte Enterprise-Deals, Promotionen, Beta-Tests |
| 2 | Aktives Abonnement → Edition | Standardmäßiger planbasierter Funktionszugriff |
| 3 | Zusatzabonnements | Separat erworbene optionale Funktionspakete |
| 4 (Niedrigste) | Funktions-Standardwert | Fallback, wenn keine andere Quelle zutrifft |

## Geschäftswert

| Herausforderung | Ohne SCRIPE | Mit SCRIPE-Berechtigungen |
| --- | --- | --- |
| Plan-Differenzierung | Fest verdrahtete if/else-Prüfungen überall verstreut | Automatisches Pipeline-Gating pro Edition |
| Individuelle Enterprise-Deals | Code-Deployments für jeden Sonderfall | Mandantenspezifische Überschreibungen per API in Sekunden |
| Nutzungslimits | Manuelles Zählen und Validieren | Automatische QuotaCounter-Durchsetzung |
| Planänderungen | Riskante Datenbankmigrationen | Echtzeit-Upgrade/Downgrade mit Auswirkungsanalyse |
| Funktions-Rollouts | Big-Bang-Deployments, die alle Mandanten gefährden | Canary- und geplante Rollout-Strategien |

> [!TIP]
> Das Berechtigungsmodul ist vollständig in die AstraFlow mediator-Pipeline integriert. Befehle, die IRequireFeature implementieren, werden automatisch überwacht — Ihre Geschäftslogik bleibt sauber und fokussiert.

---

## See Also

- [Editionen & Pläne](../../commercial-docs/19-modules/entitlements)
- [Funktionsverwaltung (Feature Management)](../../commercial-docs/19-modules/entitlements)
- [Kommerzielle Lizenzierung & ROI](../../commercial-docs/17-pricing)

