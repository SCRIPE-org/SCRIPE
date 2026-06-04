# SCRIPE Studio

Visuelles Entwickler-Dashboard mit Echtzeit-Modulverwaltung, Code-Generatoren, Dev-Server-Steuerung und integriertem Terminal.

SCRIPE Studio ist ein visuelles Entwickler-Dashboard mit einer Echtzeit-Web-Oberfläche für Modulverwaltung, Code-Generatoren, Dev-Server-Steuerung, Datenbankoperationen, Docker-Verwaltung und mehr — alles in einem einzigen Browser-Tab.

## Studio-Architektur

Das Studio besteht aus zwei Komponenten: die Engine (Express + Socket.io + SQLite, Port 4201) für API-Anfragen, Befehlsausführung und Echtzeit-Streaming. Die UI (Next.js, Port 4200) bietet 19 Seiten für alle Aspekte des Entwicklungsworkflows.

## Sicherheitsmodell

Defense-in-Depth-Sicherheit: Token-Authentifizierung (pro Start generiert), Befehls-Whitelist-Validierung, zentralisierte Eingabesanierung, Rate Limiting (200 Req/Min pro IP), CORS-Whitelist (nur localhost) und URL-Validierung.

## Studio-Funktionen

- Dashboard — Gesundheitsscore, Aktivitäts-Feed, Modulstatistiken und Systemübersicht.
- Modul-Manager — Module erstellen, löschen, inspizieren und durchsuchen mit visueller UI und Echtzeit-Feedback.
- Code-Generatoren — Events, Spezifikationen, Validatoren, Enums, Hooks, Komponenten und Seiten über formularbasierte UI generieren.
- Dev-Server — Backend und Frontend mit Ein-Klick-Steuerung starten, stoppen und neustarten.
- Datenbank — Migrationen ausführen, Daten seeden, Migrationsstatus prüfen, Backups erstellen und Module zurücksetzen.
- Docker — Docker Compose-Dienste verwalten, Logs anzeigen, Container-Gesundheit prüfen.
- Terminal — Integriertes Terminal mit Befehlshistorie, ANSI-Ausgabe-Rendering und WebSocket-Streaming.
- Config-Editor — Umgebungsvariablen über .env, appsettings.json und scripe.config.json anzeigen und bearbeiten.
- Paket-Manager — npm- und NuGet-Pakete für Frontend und Backend hinzufügen, entfernen und aktualisieren.
- Sicherheits-Tools — JWT/AES-Schlüssel generieren, Schwachstellen-Audits durchführen und Umgebungsvollständigkeit prüfen.

## Studio-CLI-Befehle

Studio wird vollständig über die SCRIPE CLI gestartet und verwaltet. Der Befehl scripe studio unterstützt Dev-Modus (--dev), Produktionsmodus, Build-only (studio build), benutzerdefinierte Ports (--port, --engine-port) und Headless-Modus (--no-browser).

<!-- Studio Control Commands -->
```bash
# Launch Studio in production mode (auto-opens browser)
$ scripe studio

# Launch Studio in developer mode with hot-reloading enabled
$ scripe studio --dev

# Run build engine for Studio (without starting the service)
$ scripe studio build

# Start Studio with custom ports
$ scripe studio --port 4300 --engine-port 4301

# Start Studio without auto-opening the browser (headless mode)
$ scripe studio --no-browser
```

---

## See Also

- [SCRIPE CLI Tooling](../../technical-docs/07-infrastructure)
- [Übersicht](../../technical-docs/01-get-started)

