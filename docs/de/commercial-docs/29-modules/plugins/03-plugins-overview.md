# Plugin- & Ökosystem-Plattform

Erweiterbarkeit auf Enterprise-Niveau: In-Process-Plugins für maximale Geschwindigkeit oder isolierte Sandbox-Plugins für den Marktplatz.

Das SCRIPE Plugin-System ermöglicht unbegrenzte funktionale Erweiterungen, ohne den Plattformkern oder die Stabilität zu gefährden.

## Strategischer Mehrwert

### puzzle Grenzenlose Skalierbarkeit

Integrieren Sie neue Funktionen – CRM-Kopplungen, KI-Assistenten, spezialisierte Widgets – ohne Quellcode-Änderungen am Kern.

### shield-check Sichere Sandbox-Isolation

Tier-2-Plugins laufen vollkommen isoliert in einem geschützten REST-Gateway ohne direkten Datenbankzugriff.

### store Bereit für Marktplätze

Integrierter Kurskatalog, Installations-Workflows und Berechtigungsprüfungen für Partner und Entwickler.

### zap Schnelle Integration

Nahtlose Einbindung von Menüeinträgen, Einstellungsseiten und Hintergrundaufgaben über ein standardisiertes SDK.

### bar-chart Detaillierte Ausführungslogs

Vollständige Protokollierung jedes API-Aufrufs mit Latenz, Statuscode und Mandantenkontext zur einfachen Fehleranalyse.

### globe Mehrsprachig & RTL-fähig

Automatische Übergabe von Sprache, LTR/RTL-Ausrichtung und Farbschemata an alle Plugin-Oberflächen.

## Tier 1 vs. Tier 2 Architektur

Tier 1 für zertifizierte Hochleistungskomponenten, Tier 2 für Drittanbieter- und Marktplatz-Plugins.

| Tier 1 — Zertifiziert & In-Process | Tier 2 — Isolierter Marktplatz |
| --- | --- |
| ✅ Ausführung im gleichen Prozess — minimale Latenz unter 1 Millisekunde | ✅ Vollständig gekapselt — kein Zugriff auf Geheimnisse des Host-Systems |
| ✅ Voller Zugriff auf Dependency Injection, Entity Framework und Domain-Events | ✅ Rate-Limiting (Standard: 60 Anfragen pro Minute je Installation) |
| ✅ Frontend-Integration über moderne Module Federation | ✅ Sichere iframe-Einbettung mit typisiertem postMessage-SDK |
| ✅ Implementiert den IPluginStartup-Lebenszyklusvertrag | ✅ Separater Key-Value-Datenspeicher pro Mandant und Installation |

## Mehrwert nach Rollen

Das Plugin-Ökosystem schafft greifbare Vorteile für alle Akteure der Plattform.

| Rolle | Vorteil |
| --- | --- |
| Plattformbetreiber | Schnelle Einführung neuer Funktionen ohne Kern-Releases und flexible Monetarisierung. |
| Mandanten-Administrator | Aktivierung maßgeschneiderter Werkzeuge für den eigenen Verein oder Betrieb in wenigen Klicks. |
| Entwickler & Partner | Entwicklung und Vermarktung eigener Lösungen auf einer stabilen, zukunftssicheren Plattform. |
| Kern-Entwickler | Klare Trennung von Basisfunktionen und Spezialanforderungen durch modulare Verträge. |

## Sicherheitsarchitektur

Sicherheit by Design: Schlüsselverschlüsselung, Ursprungsprüfung und strikte Trennung von Mandantendaten.

> [!NOTE]
> **Schutz vor Übergriffen**
> 
> Plugins berühren niemals fremde Mandantendaten; API-Schlüssel werden als SHA-256-Hashes gespeichert.

