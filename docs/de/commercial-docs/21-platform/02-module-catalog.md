# Katalog der Enterprise-Module

Ein umfassendes Verzeichnis der vorgefertigten, produktionsreifen Enterprise-Bounded-Contexts, die in der SCRIPE-Plattform enthalten sind.

SCRIPE wird mit einer massiven Bibliothek an Enterprise-tauglichen, vorgetesteten Bounded Contexts ausgeliefert. Vom ersten Tag an besitzen Sie die operative Reife einer 5 Jahre alten SaaS-Anwendung.

## Das Kern-Fundament (Core Foundation)

Die Foundation-Schicht bietet das absolut Nicht-Verhandelbare: den Identity Provider, Multi-Tenant-Auflösungsstrategien, EF Core-Context-Abstraktionen und den zentralisierten SCRIPE mediator-Dispatcher. Sie ist das felsenfeste Fundament, auf dem Ihre gesamte Anwendung skaliert.

| Modul | Beschreibung | Kernfunktionen |
| --- | --- | --- |
| Identity & Auth | Vollständige Authentifizierung und Benutzerverwaltung | JWT, 2FA, Session Management, Geräte-Tracking, Social Login |
| Mandantenfähigkeit (Multi-Tenancy) | Mandantenisolierung und hierarchische Organisation | Isolierung auf Zeilenebene, Parent/Child-Mandanten, mandantenspezifische Einstellungen, White-Labeling |
| Rollen & Berechtigungen | Feingranulare Zugriffskontrolle | RBAC, Einschränkungen auf Feldebene, Berechtigungskategorien, Rollen-Klonen |
| Audit System | Umfassende Aktivitätsverfolgung | 4-Quellen-Pipeline: API, Entitätsänderungen, Sicherheitsereignisse, Geschäftsoperationen |
| Menü-System | Dynamisches Navigationsmanagement | Selbstreferenzierender Baum, Mandanten-Overrides, rollenbasierte Sichtbarkeit |
| Benutzergruppen (User Groups) | Batch-Zuweisung von Rollen & Einschränkungen | Gruppenbasierte RBAC, Feldeinschränkungen, Mitgliederverwaltung, mandantenbezogene Gruppen |
| Berechtigungen | Editionsbasiertes Feature-Gating & Planverwaltung | Funktionen, Editionen, Abonnements, Überschreibungen, Kontingentdurchsetzung, versionierte Rollouts, Reseller-Eingrenzung |

## Kommunikation & Webhooks

| Modul | Beschreibung | Kernfunktionen |
| --- | --- | --- |
| Benachrichtigungen | Echtzeit-Push-Benachrichtigungen | SignalR WebSockets, Auto-Join nach Mandant, als gelesen/ungelesen markieren, Glocken-UI |
| E-Mail-System | Transaktionale E-Mail-Pipeline | Warteschlangenbasierter Versand, Scriban-Templates, Retry mit Backoff, SMTP/SendGrid |
| Webhooks | Ereignisgesteuerte Integrationen | HMAC-SHA256 signiert, exponentieller Retry, Abonnementverwaltung, Event-Katalog |
| Nachrichtenvorlagen | Zweisprachiges Nachrichten-Rendering | Scriban-Syntax, Variablenvorschau, 6 integrierte Vorlagen, zweisprachige Entität |

## Daten & Auditing

| Modul | Beschreibung | Kernfunktionen |
| --- | --- | --- |
| Datei-Upload | Sichere Dateiverarbeitung | Bildverarbeitungs-Pipeline, Virus-Scan bereit, mandantenbezogener Speicher, 4 Backends |
| Download & Export | Datenexport und Dateiauslieferung | Fortsetzbare Downloads (Range), ETag Caching, Session-basiert, Schutz vor Path-Traversal |
| Papierkorb | Soft-Delete Management | Wiederherstellung mit Abhängigkeiten, geplante Bereinigung, kaskadierende Wiederherstellung, Richtlinien pro Entität |
| User Management | Administrative Benutzeroperationen | 27 Endpunkte, Bulk-Operationen, Enterprise-Operationen, geschützte Admin-Regeln |

## Beschleunigte Geschäftslogik

SCRIPE ist keine leere Hülle; es ist vom ersten Tag an ein funktionierendes Enterprise-Ökosystem. Nutzen Sie unsere bestehenden Geschäftsmodule – wie Benutzerverwaltung, Audit-Logging und Benachrichtigungen – als sofortige Startpunkte oder klonen Sie diese, um proprietäre Funktionen schnell aufzubauen.

> [!TIP]
> Die Datenbank-Abstraktionsschicht von SCRIPE unterstützt PostgreSQL, SQL Server und SQLite nativ ohne Änderungen am Anwendungscode.

### users Identity & Access Management

Steuern Sie granulare rollenbasierte Berechtigungen, JWT-Lebensdauern und Verzeichnissynchronisationen.

### boxes Asset Tracking Modul

Bilden Sie komplexe hierarchische Bestände ab und verfolgen Sie Statusänderungen durch strikt angewendete Domain-Events.

### bar-chart Invoicing & Billing Engine

Generieren Sie PDF-Rechnungen, verwalten Sie Steuerlokalitäten und integrieren Sie Stripe oder benutzerdefinierte Zahlungs-Gateways.

### building Headless CRM Modul

Verwalten Sie Organisationshierarchien, Kundenbeziehungen und benutzerdefinierte Attribute mit einer vollständig API-gesteuerten CRM-Architektur.

### briefcase Workflow & Project Modul

Verwalten Sie komplexe Zustandsautomaten (State Machines) und mehrstufige organisatorische Genehmigungs-Workflows.

### book Proprietäres Integrationsmodul

Eine makellose Sandbox, die exakt dieselben Clean Architecture-Grenzen nutzt, um Ihre einzigartige Branchenlogik aufzunehmen.

## Kryptographische Modulisolierung

Jedes Modul im Katalog ist streng isoliert. Das Notification-Modul teilt null Status mit dem User Management-Modul. Sie kommunizieren rein über asynchrone Events, was garantiert, dass ein katastrophaler Ausfall in einer Domain niemals auf eine andere übergreift.

<!-- Add a New Module in Seconds -->
```bash
# Scaffold a complete module with SCRIPE CLI
scripe new-module --name "ProjectManagement"

# This generates:
# ├── Backend
# │   ├── Domain/       → Entities, interfaces, domain events
# │   ├── Application/  → Commands, queries, validators
# │   └── Infrastructure/ → Repos, EF config, DI
# ├── Frontend
# │   ├── domain/       → Zod schemas, repository interfaces
# │   ├── data/         → API repos, mappers, DTOs
# │   └── presentation/ → Views, ViewModels, components
# └── Auto-registered in DI and module registry
```

---

## See Also

- [Plattform-Architektur](../../commercial-docs/21-platform)
- [Der Enterprise Technologie-Stack](../../commercial-docs/21-platform)

