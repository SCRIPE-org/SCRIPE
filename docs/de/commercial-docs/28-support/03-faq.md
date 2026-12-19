# FAQ

Häufig gestellte Fragen zu SCRIPE.

Antworten auf die am häufigsten gestellten Fragen zu Architektur, Lizenzierung, Deployment und Fähigkeiten von SCRIPE.

## Allgemein

### Was ist SCRIPE?

SCRIPE ist eine modulare Enterprise-ERP-Plattform, basierend auf .NET 10 und Vite + TanStack Router. Sie bietet ein produktionsreifes Fundament mit Clean Architecture, Mandantenfähigkeit, rollenbasierter Zugriffskontrolle (RBAC), Echtzeitfunktionen und einem wachsenden Katalog an Geschäftsmodulen – alles aus einer einzigen Codebasis, die Monolith-, Gateway- und Microservice-Deployments unterstützt.

### Für wen ist SCRIPE konzipiert?

SCRIPE wurde für Entwicklungsteams und Organisationen entwickelt, die Unternehmensanwendungen schnell auf den Markt bringen müssen, ohne die architektonische Qualität zu opfern. Egal, ob Sie ein Startup sind, das eine skalierbare Grundlage sucht, ein Softwarehaus, das Kundenprojekte liefert, oder ein Unternehmen, das Legacy-Systeme modernisiert – SCRIPE eliminiert Monate an Boilerplate-Arbeit, sodass Sie sich auf die Geschäftslogik konzentrieren können.

### Wie unterscheidet sich SCRIPE von anderen ERP-Plattformen?

Im Gegensatz zu traditionellen ERP-Systemen, die Sie an starre Workflows binden, bietet SCRIPE vollen Zugriff auf den Quellcode nach Clean Architecture-Prinzipien. Sie erhalten echte Modulisolierung (jedes Modul kann in einen eigenen Microservice extrahiert werden), integrierte Mandantenfähigkeit mit Datenisolierung auf Zeilenebene, 4 Datenbankanbieter, 7-sprachiges i18n mit voller RTL-Unterstützung und Unternehmenssicherheitsfunktionen wie das 8-Schichten-Sicherheitsmodell – alles so konzipiert, dass es erweitert und nicht nur konfiguriert wird.

### Für welche Branchen ist SCRIPE geeignet?

SCRIPE ist vom Design her branchenagnostisch. Die modulare Architektur ermöglicht es Ihnen, Lösungen für das Gesundheitswesen, Finanzen, Fertigung, Logistik, Bildung, Behörden, Einzelhandel, Immobilien und mehr zu erstellen. Die Kernplattform stellt die gemeinsame Infrastruktur (Authentifizierung, Mandanten, Audit, Berechtigungen) bereit, während geschäftsspezifische Module nach etablierten Mustern hinzugefügt oder maßgeschneidert entwickelt werden können.

### Wie lange dauert es, um loszulegen?

Sie können SCRIPE lokal in unter 15 Minuten ausführen. Klonen Sie das Repository, konfigurieren Sie Ihre Datenbankverbindung (SQL Server, Oracle, PostgreSQL oder SQLite), führen Sie die Migrationen aus und starten Sie den Entwicklungsserver. Das scripe-cli Tool beschleunigt die Entwicklung weiter, indem es neue Module, Entitäten und Boilerplate-Code in Sekunden generiert (Scaffolding). Die meisten Teams sind bereits am ersten Tag produktiv.

## Technisch

### Welchen Technologie-Stack verwendet SCRIPE?

Das Backend basiert auf ASP.NET Core (.NET 10) mit Entity Framework Core, SCRIPE mediator (CQRS) und FluentValidation. Das Frontend nutzt Vite + TanStack Router mit TypeScript, TanStack Query, Zustand und einem benutzerdefinierten Designsystem auf Basis von Radix UI. Echtzeitfunktionen werden von SignalR WebSockets betrieben, und die Plattform unterstützt die Docker-Containerisierung für Deployments.

### Kann SCRIPE vom Monolithen zu Microservices skalieren?

Ja – das ist ein zentrales Designprinzip. SCRIPE verwendet strikte Modulgrenzen ohne modulübergreifende Imports. Jedes Modul folgt der Clean Architecture mit eigenen Domain-, Daten- und Präsentationsschichten. Sie können der Einfachheit halber als Monolith beginnen, zu einer Gateway-Topologie wechseln, um Frontend/Backend zu trennen, und schließlich einzelne Module zu unabhängigen Microservices extrahieren – alles ohne Refactoring Ihres Codes.

### Welche Datenbanken werden unterstützt?

SCRIPE unterstützt 3 Datenbankanbieter durch Entity Framework Core: SQL Server, Oracle und PostgreSQL. Ein Anbieterwechsel erfordert lediglich eine Konfigurationsänderung. Zusätzlich steuert die Database.Mode-Einstellung die Datenbankisolierung: Der 'Single'-Modus legt alle Modultabellen in eine gemeinsame Datenbank, während der 'Multi'-Modus (Standard) jedem Modul eine eigene Datenbank mit separaten Verbindungszeichenfolgen und sogar unterschiedlichen Anbietern ermöglicht. Jeder Anbieter verfügt über einen eigenen Migrationssatz, und die Plattform verarbeitet providerspezifische Eigenheiten transparent.

### Können wir die Module von SCRIPE anpassen und erweitern?

Absolut. Sie erhalten vollen Zugriff auf den Quellcode, und jedes Modul folgt dem SOLID View/ViewModel-Muster mit klarer Trennung von Verantwortlichkeiten. Sie können bestehende Module ändern, um neue Funktionen erweitern oder völlig neue Module mithilfe des scripe-cli Scaffolding-Tools erstellen. Das Open/Closed-Prinzip stellt sicher, dass Sie das Verhalten durch Komposition erweitern können, ohne das Kern-Framework zu modifizieren.

### Wie handhabt SCRIPE Datenbankmigrationen über verschiedene Anbieter hinweg?

Jeder Datenbankanbieter hat einen eigenen, dedizierten Migrationsordner, der von EF Core verwaltet wird. Wenn Sie Entitäten hinzufügen oder ändern, generieren Sie providerspezifische Migrationen, die die Datentypen und Constraints jeder Datenbank berücksichtigen. Die Plattform enthält Migrationswerkzeuge und die CLI kann Migrationen für alle konfigurierten Anbieter gleichzeitig erstellen, was Konsistenz über Umgebungen hinweg sicherstellt.

| Datenbank | Status | Notizen |
| --- | --- | --- |
| Oracle | ✅ Voll unterstützt | Primäres Ziel, produktionsreif |
| PostgreSQL | ✅ Voll unterstützt | Vollständiger EF Core Provider |
| SQL Server | ✅ Voll unterstützt | Volle Feature-Parität |
| MySQL | 🔄 Geplant | Community-Anfrage, auf Roadmap |
| SQLite | ⚙️ Nur Dev | Für lokale Entwicklung und Tests |

## Lizenzierung

### Welche Lizenzierungsoptionen sind verfügbar?

SCRIPE bietet flexible Lizenzstufen, die mit Ihrer Organisation skalieren. Zu den Optionen gehören eine Starter-Lizenz für kleine Teams und Einzelprojekte, eine Professional-Lizenz für wachsende Unternehmen mit erweiterten Funktionen sowie eine Enterprise-Lizenz mit unbegrenzten Deployments, Priority Support und benutzerdefinierten SLAs. Alle Lizenzen umfassen vollen Quellcode-Zugang und das Recht, SCRIPE in der Produktion einzusetzen.

### Gibt es ein Preismodell pro Sitzplatz (per-seat) oder pro Benutzer?

Nein. SCRIPE verwendet ein pro-Projekt Lizenzmodell, nicht pro Sitzplatz. Dies bedeutet, dass Ihr Entwicklerteam und die Endbenutzer unbegrenzt sind. Sie zahlen für die Lizenzstufe basierend auf den Funktionen und dem Support-Level, nicht auf der Anzahl der Entwickler oder Anwendungsbenutzer. Dies macht SCRIPE besonders kosteneffizient für Organisationen mit großen Teams oder hohen Benutzerzahlen.

### Können wir SCRIPE für mehrere Kundenprojekte verwenden?

Das hängt von Ihrer Lizenzstufe ab. Die Starter-Lizenz deckt ein einzelnes Projekt ab, während Professional- und Enterprise-Lizenzen mehrere Deployments unterstützen. Die Enterprise-Stufe bietet unbegrenzte Projekt-Deployments und ist somit ideal für Softwarehäuser und Beratungsfirmen, die Lösungen für mehrere Kunden erstellen. Jedes Deployment kann unabhängig angepasst werden.

### Gibt es eine Probe- oder Evaluierungsphase?

Ja. SCRIPE bietet eine 30-tägige Evaluierungsphase mit vollem Zugriff auf die Funktionen, Dokumentationen und Community-Support der Plattform. Während des Testzeitraums können Sie einen Proof-of-Concept erstellen, die Architektur erkunden und bewerten, ob SCRIPE Ihren technischen Anforderungen entspricht. Für den Start der Evaluierung ist keine Kreditkarte erforderlich.

### Was ist der Upgrade-Pfad zwischen Lizenzstufen?

Sie können Ihre Lizenzstufe jederzeit aktualisieren, indem Sie die Differenz zwischen Ihrer aktuellen Stufe und der neuen bezahlen. Upgrades erfolgen sofort – Sie erhalten Zugriff auf zusätzliche Funktionen, Support-Kanäle und Deployment-Rechte, sobald das Upgrade verarbeitet wurde. Es gibt keine Strafen oder Sperrfristen. Downgrades werden zum Verlängerungszeitpunkt abgewickelt.

## Sicherheit

### Wie geht SCRIPE mit Datenresidenzanforderungen um?

SCRIPE wird selbst gehostet (Self-hosted), was bedeutet, dass Sie die vollständige Kontrolle darüber haben, wo sich Ihre Daten befinden. Stellen Sie es auf Ihrer eigenen Infrastruktur bereit – On-Premise, in Ihrer bevorzugten Cloud-Region (AWS, Azure, GCP) oder in einem privaten Rechenzentrum. Das Multi-Tenant-System unterstützt Konfigurationen auf Mandantenebene, sodass Sie sogar verschiedene Mandanten in unterschiedlichen Regionen hosten können, um DSGVO, HIPAA oder lokale Vorschriften zur Datensouveränität einzuhalten.

### Welche Audit-Funktionen bietet SCRIPE?

SCRIPE erfasst Audit-Ereignisse aus 4 Quellen: HTTP-Request-Logs (jeder API-Aufruf mit Timing und Antwortcodes), Entity-Change-Tracking (wer hat wann was geändert, mit Vorher/Nachher-Snapshots), Sicherheitsereignisse (Anmeldeversuche, Passwortänderungen, Berechtigungsänderungen) sowie Business-Operation-Logs. Alle Audit-Daten sind in Echtzeit via SignalR streambar, in CSV/Excel exportierbar und unterstützen konfigurierbare Aufbewahrungsrichtlinien.

### Unterstützt SCRIPE SSO und externe Identitätsanbieter?

SCRIPE beinhaltet ein integriertes JWT-basiertes Authentifizierungssystem mit Unterstützung für Zwei-Faktor-Authentifizierung (2FA), Sitzungsverwaltung und konfigurierbare Passwortrichtlinien. Die Architektur ist darauf ausgelegt, externe Identitätsanbieter (OAuth2, OIDC, SAML) über standardmäßige ASP.NET Core-Authentifizierungs-Middleware zu integrieren. Enterprise-Kunden können auch mit Active Directory, Azure AD oder Okta für Single Sign-On (SSO) integrieren.

## Support

### Wie oft wird SCRIPE aktualisiert?

SCRIPE folgt einem regelmäßigen Release-Rhythmus mit kleinen Updates alle 2-4 Wochen und Hauptversions-Releases, die an die Versionszyklen von .NET und Vite + TanStack Router angepasst sind. Jeder Release enthält detaillierte Changelogs, Migrationsleitfäden und Rückwärtskompatibilitäts-Hinweise. Sicherheitspatches werden bei Bedarf veröffentlicht, in der Regel innerhalb von 48 Stunden nach Offenlegung einer Schwachstelle. Enterprise-Kunden erhalten vorab Zugriff auf Release Candidates.

### Wie geht SCRIPE mit Breaking Changes um?

Breaking Changes werden minimiert durch SCRIPE's Einhaltung des Open/Closed-Prinzips – neue Features werden über Erweiterung hinzugefügt, nicht durch Modifikation. Wenn Breaking Changes unvermeidbar sind (wie bei großen Framework-Upgrades), werden sie klar mit schrittweisen Migrationsleitfäden, wo möglich automatisierten Migrationsskripten und einer Deprecation-Phase von mindestens einem Hauptversionszyklus dokumentiert. Enterprise-Kunden erhalten dedizierte Unterstützung bei der Migration.

### Können wir Hilfe bei der Migration von einem bestehenden System bekommen?

Ja. Inhaber von Professional- und Enterprise-Lizenzen haben Zugriff auf Migrations-Consultingdienste. Das SCRIPE-Team kann bei der Planung der Datenmigration, beim Schema-Mapping, bei ETL-Skripten und bei phasenweisen Cutover-Strategien unterstützen. Für komplexe Migrationen steht dedizierter Engineering-Support zur Verfügung, um den Übergang zu beschleunigen und Ausfallzeiten zu minimieren. Community-Ressourcen und Migrationsleitfäden stehen auch für Self-Service-Migrationen zur Verfügung.

> [!TIP]
> Haben Sie eine Frage, die hier nicht behandelt wird? Kontaktieren Sie unser Team unter support@scripe.dev oder treten Sie dem Community-Discord für Echtzeithilfe bei.

---

## See Also

- [Enterprise Deployment Guide](../../commercial-docs/28-support)
- [Engineering-Roadmap](../../commercial-docs/28-support)

