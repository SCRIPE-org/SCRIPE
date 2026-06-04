# Kommerzielle Lizenzierung & ROI

Transparente, vorhersehbare und skalierbare Lizenzstrukturen, entwickelt für technische Gründer und massive Unternehmenseinheiten gleichermaßen.

Im Gegensatz zu SaaS-Modellen, die Ihr Wachstum mit nutzungsabhängigen Rechnungen (per-seat) bestrafen, bietet SCRIPE absolute finanzielle Vorhersehbarkeit. Sie erwerben dauerhafte Rechte am architektonischen Kern-IP, sodass Sie unendlich aufbauen und skalieren können.

## Runtime-Eigentum und Lizenzunabhängigkeit

Backend-Request-Dispatching und DTO-Projektion werden durch SCRIPE-eigenen Code umgesetzt. Produktions-Builds benötigen für Mediator- oder Mapping-Pfade keine Lucky-Penny-Lizenzschlüssel und keine Runtime-Lizenzprüfung.

| Bereich | SCRIPE-eigener Ersatz | Produktionseffekt |
| --- | --- | --- |
| Request-Dispatching | ScripeMediator mit gecachten Delegates und geordneten Behaviors | Kein Drittanbieter-Mediator-Lizenzschlüssel und kein Paketpolitik-Risiko |
| DTO-Mapping | Explizite Mapping-Regeln plus EncryptedIdMapper | Auditierbare Antwortformen und erhaltene verschlüsselte IDs |
| CLI-Scaffolding | Templates erzeugen SCRIPE-Mediator-Namespaces und Mapping-Regeln | Neue Module führen entfernte Pakete nicht wieder ein |
| Betrieb | Keine Phone-Home-Prüfungen auf diesen Kernpfaden | Sicherere Offline-, Air-Gap- und Enterprise-Deployments |

## Strategische Deployment-Stufen

Wählen Sie genau die Stufe, die zu Ihrem aktuellen Runway und der prognostizierten Enterprise-Skalierung passt.

| Lizenz | Beschreibung | Beinhaltet |
| --- | --- | --- |
| Developer | Ein Entwickler, unbegrenzte Projekte | Quellcode, Updates für 1 Jahr, Community-Support |
| Team | Bis zu 10 Entwickler, eine Organisation | Alles aus Developer + Priority E-Mail Support |
| Enterprise | Unbegrenzte Entwickler, unbegrenzte Organisationen | Alles aus Team + Custom SLA, Vor-Ort-Training |
| OEM | Weitergabe als Teil Ihres Produkts | Alles aus Enterprise + White-Label-Rechte |

## Vergleich der Lizenzstufen

| Feature | Developer | Team | Enterprise | OEM |
| --- | --- | --- | --- | --- |
| Zugang zum Quellcode | ✓ | ✓ | ✓ | ✓ |
| Kommerzielle Nutzung | ✓ | ✓ | ✓ | ✓ |
| Updates & Patches | 1 Jahr | 1 Jahr | Dauerhaft (Perpetual) | Dauerhaft (Perpetual) |
| Support-Kanäle | Community | E-Mail (24h) | Dediziert (4h) | Custom SLA |
| Benutzerdefinierte Entwicklung | ✗ | ✗ | Verfügbar | Enthalten |
| White-Label Rechte | ✗ | ✗ | ✗ | ✓ |
| Deployment-Hilfe | Nur Dokumentation | 1 Session | Unbegrenzt | Unbegrenzt |
| Training | Nur Dokumentation | 2 Sessions | Vor-Ort | Maßgeschneidertes Programm |
| SLA-Garantie | ✗ | 99.5% | 99.9% | 99.99% |
| Mandanten-Limit | 3 | Unbegrenzt | Unbegrenzt | Unbegrenzt |

## Absolute Code-Eigentümerschaft

Sie leasen SCRIPE nicht; Sie besitzen es. Sie erhalten den vollständigen, nicht obfuskierten TypeScript- und C#-Quellcode. Es steht Ihnen gesetzlich frei, das Framework zu prüfen, zu modifizieren, zu forken und direkt in Ihre proprietären, kommerziellen SaaS-Angebote einzubetten.

- Vollständiger Quellcode für Backend (.NET 10) und Frontend (Next.js 16)
- Keine Obfuskation, keine nur kompilierten Bibliotheken
- Vollständige Git-Historie zum Verständnis von Designentscheidungen
- Freiheit, alles zu modifizieren, zu erweitern und anzupassen
- Keine Laufzeit-Lizenzprüfungen oder Phone-Home-Mechanismen
- Bereitstellung überall ohne Abhängigkeit von einem Lizenzserver

## Kontinuierliche architektonische Bereitstellung

Jede Lizenz beinhaltet volle 12 Monate direkten Zugang zu unserem privaten GitHub-Repository. Sie erhalten kontinuierliche architektonische Verfeinerungen, wöchentliche Bugfixes und massive Versions-Upgrades (z.B. Migration auf .NET 10) während dieses Zeitraums absolut kostenlos.

| Aktion | Prozess | Zeitplan |
| --- | --- | --- |
| Jährliche Verlängerung | Automatisch oder manuell via Portal | 30 Tage vor Ablauf |
| Tier Upgrade | Anteiliges Guthaben wird angerechnet | Sofortige Aktivierung |
| Entwickler hinzufügen | Anpassung pro Sitzplatz (per-seat) | Am selben Werktag |
| Mengenrabatt | 25+ Sitze | Kontaktieren Sie den Vertrieb für ein Angebot |

## Klare kommerzielle Bedingungen

- Dauerhafte Fallback-Lizenz für die Version bei Ablauf der Verlängerung
- 30 Tage Geld-zurück-Garantie beim ersten Kauf
- Kein Vendor-Lock-in — Sie besitzen Ihre Daten und Anpassungen
- Übertragungsrechte für Unternehmensübernahmen verfügbar
- Rabatte für Bildungseinrichtungen und gemeinnützige Organisationen

## Berechtigungsgesteuerte Plan-Differenzierung

SCRIPEs integriertes Berechtigungsmodul steuert die eigentliche Plan-Differenzierung hinter jeder Lizenzstufe. Editionen definieren, welche Funktionen jeder Plan enthält, Abonnements verknüpfen Mandanten mit Plänen und Überschreibungen ermöglichen maßgeschneiderte Deals — alles automatisch auf API-Ebene durchgesetzt.

### layers Editionsbasierte Funktionsbündelung

Definieren Sie benannte Pläne (Basic, Pro, Enterprise), die boolesche, numerische und String-Funktionswerte bündeln. Die abonnierte Edition jedes Mandanten bestimmt automatisch seinen Funktionszugriff.

### refresh-cw Vollständiger Abonnement-Lebenszyklus

Weisen Sie Mandantenabonnements zu, stufen Sie sie hoch oder herunter, sperren und verlängern Sie sie mit vollständiger Audit-Verfolgung. Unterstützt Testversionen, Add-ons und automatisches Ablaufverhalten.

### sliders Mandantenspezifische Überschreibungen

Passen Sie Funktionswerte für einzelne Mandanten unabhängig von ihrem Plan an. Perfekt für Enterprise-Deals, Werbeaktionen oder Beta-Tests — mit vollständigen Audit-Trails.

### git-branch Versions- & Rollout-Kontrolle

Erstellen Sie Editionsversionen mit Funktions-Snapshots und stellen Sie sie über sofortige, Canary- oder geplante Rollout-Strategien bereit, ohne bestehende Mandanten zu stören.

> [!TIP]
> Das Berechtigungsmodul integriert sich direkt in die AstraFlow mediator-Pipeline — Befehle, die IRequireFeature implementieren, werden automatisch durch die aufgelösten Funktionswerte des Mandanten überwacht. Keine benutzerdefinierte Middleware erforderlich.

> [!TIP]
> Executive Action: Wenn Sie nicht sicher sind, welche Stufe zu Ihrer 3-Jahres-Roadmap passt, kontaktieren Sie unser Sales-Engineering-Team für eine maßgeschneiderte architektonische Risikobewertung.

---

## See Also

- [Executive ROI & TCO Analyse](../../commercial-docs/17-pricing)
- [Enterprise SLAs & Support](../../commercial-docs/17-pricing)

