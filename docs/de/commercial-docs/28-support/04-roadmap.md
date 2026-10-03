# Engineering-Roadmap

Ein transparenter Überblick über unsere strategischen Architekturinitiativen, kommende Feature-Module und Meilensteine im Engineering.

SCRIPE entwickelt sich ständig weiter. Unsere Engineering-Roadmap ist öffentlich, vorhersehbar und aggressiv darauf ausgerichtet, Boilerplate für massive Enterprise-Entwicklungsteams zu eliminieren.

## Die aktuelle Epoche

| Fähigkeit / Modul | Architekturmuster & Umfang | Release-Status |
| --- | --- | --- |
| Modularer Monolith mit Clean Architecture | Domain-Driven Design mit strikten prozessinternen Transaktionsgrenzen | Produktionsbereit (v1.0) |
| Mandantenfähigkeit & Datenisolation | Diskriminatorspalten und getrennte Datenbank pro Mandant | Produktionsbereit (v1.0) |
| Multi-Datenbank-Unterstützung | EF Core Provider für PostgreSQL, SQL Server und SQLite | Produktionsbereit (v1.0) |
| Rollenbasierte Zugriffskontrolle (RBAC) | Granulare Berechtigungen, benutzerdefinierte Rollen und Vererbung | Produktionsbereit (v1.0) |
| Vollständige Internationalisierung (i18n) | 7 Sprachen (EN, AR, DE, ES, FR, RU, ZH) mit nativer RTL-Unterstützung | Produktionsbereit (v1.0) |
| Audit-Protokollierung & Sicherheits-Stream | Manipulationssicheres Nur-Anhängen-Event-Logging mit Exportfunktion | Produktionsbereit (v1.0) |
| Regulatorische Compliance-Engine | DSGVO, CCPA, RoPA-Bestand, automatisierte Betroffenenrechte (DSR) und Einwilligungen | Produktionsbereit (v1.0) |
| Abrechnungs- & Abonnement-Engine | Editionen, Mandantentarife, Benutzerabonnements und Fakturierung | Produktionsbereit (v1.0) |
| Dynamisches Plugin-System | Erweiterbare Sandbox-Iframe-Architektur mit begrenzter Token-Bridge | Produktionsbereit (v1.0) |
| Automatisierte Hintergrundjobs | Provider-unabhängige Auto-Discovery (Native, Hangfire, Quartz) | Produktionsbereit (v1.0) |

## Aktives Engineering

| Initiative | Technischer Umfang | Ziel-Meilenstein |
| --- | --- | --- |
| Verteilte Message-Broker-Zustellung | RabbitMQ- und Kafka-Integrationen als Ersatz für internen Bus bei Microservices | Q3 2026 |
| Enterprise SSO & SCIM-Verzeichnissynchronisation | Automatische Benutzerbereitstellung über Okta, Azure AD und Google Workspace | Q3 2026 |
| GraphQL Unified Schema Gateway | Föderierte GraphQL-Schicht über alle Bounded Contexts | Q4 2026 |

## Der nächste Horizont

| Horizont-Initiative | Architekturfokus | Erwartete Auslieferung |
| --- | --- | --- |
| Aktiv-Aktiv Multi-Region-Replikation | Global verteilte masterlose Topologien mit geografischem Mandanten-Routing | Horizont 2027 |
| KI-gestützte Workflow-Automatisierung | LLM-Agenten für automatische DSR-Prüfung und Support-Ticket-Routing | Horizont 2027 |
| Native Mobile SDKs | React Native- und Flutter-Wrapper für White-Label-Mandanten-Apps | Horizont 2027 |
| Zero-Trust Service Mesh | mTLS und automatisierte Service-Authentifizierung über SPIFFE/SPIRE | Horizont 2027 |
| Event Sourcing Event Store Integration | Hochdurchsatz-Ledger für lückenlose Zustandswiederherstellung | Horizont 2027 |
| Dezentrale Zertifikatsprüfung | W3C Verifiable Credentials zur Überprüfung von Trainer- und Personalnachweisen | Horizont 2027 |

## Vorhersehbarer Release-Rhythmus

| Release-Kategorie | Umfang der Änderungen | Häufigkeit |
| --- | --- | --- |
| Patch-Releases (x.y.Z) | Fehlerkorrekturen, Sicherheitsupdates, kleinere UI- und Doku-Korrekturen | Wöchentlich / Bei Bedarf |
| Minor-Releases (x.Y.0) | Neue Module, abwärtskompatible Features und Plattformfunktionen | Monatlich |
| Major-Releases (X.0.0) | Architektonische Neuerungen, Framework-Upgrades und Datenbankschemawechsel | Jährlich |

## Die langfristige Architekturvision

Wir jagen keinen Trends hinterher. Unsere Roadmap konzentriert sich ausschließlich darauf, den ROI unserer Enterprise-Partner zu vervielfachen, indem wir architektonische Komplexität automatisieren und den Katalog vorgefertigter Geschäftsdomänen erweitern.

### zap Gen-AI Modulgenerierung

Generieren Sie vollständige Full-Stack Bounded Contexts, indem Sie die Domain einfach in natürlicher Sprache beschreiben.

### globe Active-Active Multi-Region

Nativ unterstützte Architekturen für global verteilte, Masterless-Datenbank-Topologien.

### layers Dynamische Plugin-Architektur

Laden Sie vorkompilierte C#-DLLs und React-Komponenten zur Laufzeit, ohne den Host-Prozess neu zu starten.

> [!TIP]
> Haben Sie eine kritische Anforderung? Enterprise-Lizenzinhaber bestimmen die Prioritäten unseres Backlogs. Kontaktieren Sie das Architekturteam.

---

## See Also

- [FAQ](../../commercial-docs/28-support)
- [Warum SCRIPE wählen?](../../commercial-docs/20-why-scripe)

