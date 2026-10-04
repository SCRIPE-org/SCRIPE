# Mandanten-Datenisolation

Ihre Unternehmensdaten sind vollständig und kryptografisch von allen anderen Mandanten auf SCRIPE getrennt.

Ihre Daten gehören Ihnen allein. Jedes Unternehmen auf SCRIPE operiert in einem völlig isolierten, geschützten Arbeitsbereich.

## Was Datenisolation für Ihr Unternehmen bedeutet

Vergleichen Sie Ihren SCRIPE-Workspace mit einem privaten, verschlossenen Büro in einem Sicherheitsgebäude: Niemand sonst hat Zutritt oder Einblick.

### users Benutzer- und Teamdaten

Mitarbeiterprofile, Rollen und Passwörter existieren ausschließlich innerhalb Ihres geschützten Workspace.

### folder Dokumente und hochgeladene Dateien

Alle Dateien sind mandantenspezifisch gespeichert und für fremde Unternehmen technisch unerreichbar.

### settings Konfigurationen und Einstellungen

Ihre Workflows, Integrationen und Präferenzen sind absolut privat.

### bell Systembenachrichtigungen

Ereignisse und Warnungen werden strikt auf die Aktivitäten Ihres Unternehmens begrenzt.

### clipboard-list Revisionssichere Audit-Logs

Jede Transaktion wird unveränderbar protokolliert und steht nur Ihren Auditoren zur Verfügung.

### shield Rollen und Berechtigungen

Feingranulare Zugriffskontrollen greifen ausschließlich im Kontext Ihres eigenen Mandanten.

## Zwei Unternehmen, null Datenüberschneidung

Unabhängig von der Anzahl der Kunden auf der Plattform bleiben die Datenwelten strikt unabhängig.

```text
┌──────────────────────────────────────────────────────────────────┐
│                        SCRIPE Platform                           │
│                                                                  │
│  ┌───────────────────────────┐   ┌───────────────────────────┐  │
│  │      Company A Workspace  │   │      Company B Workspace  │  │
│  │  ─────────────────────── │   │  ─────────────────────── │  │
│  │  👥  Team: 42 members     │   │  👥  Team: 18 members     │  │
│  │  📁  Files: 1,200 items   │   │  📁  Files: 340 items     │  │
│  │  ⚙️   Settings: Custom    │   │  ⚙️   Settings: Custom    │  │
│  │  📋  Audit Logs: Private  │   │  📋  Audit Logs: Private  │  │
│  │  🔔  Notifications: Own   │   │  🔔  Notifications: Own   │  │
│  │                           │   │                           │  │
│  │  ❌ Cannot see Company B  │   │  ❌ Cannot see Company A  │  │
│  └───────────────────────────┘   └───────────────────────────┘  │
│                                                                  │
│              🔒 Zero Cross-Workspace Data Access 🔒              │
└──────────────────────────────────────────────────────────────────┘
```

## Zero-Trust-Architektur als Fundament

SCRIPE erzwingt die Isolation auf jeder Schicht der Software-Architektur – unumstößlich und softwaregestützt garantiert.

- Jede API-Anfrage wird kryptografisch an den Mandanten gebunden; Fremdzugriffe sind physisch unmöglich
- Authentifizierungs-Token sind tenant-gebunden, um laterale Bewegungen auszuschließen
- SCRIPE-Supportmitarbeiter greifen nur mit Ihrer ausdrücklichen Genehmigung und Auditierung zu
- Ende-zu-Ende-Verschlüsselung der Daten in Ruhe und während der Übertragung
- Isolation wird direkt auf Datenbankebene über automatische Abfragefilter durchgesetzt

> [!TIP]
> Selbst bei einem Fehler im Anwendungscode verhindert die Datenbankebene ein Ausbrechen aus dem Mandantenkontext.

## Compliance und Audit-Konformität

Die Isolationsarchitektur unterstützt Sie bei der Erfüllung strengster Vorgaben wie DSGVO/GDPR und ISO-Standards.

### file-check DSGVO- und Datenschutzkonformität

Vollständige Unterstützung von Löschanfragen und Datenexporten gemäß DSGVO.

### activity Unveränderbarer Audit-Trail

Lückenlose Nachvollziehbarkeit für interne Prüfungen und externe Wirtschaftsprüfer.

### lock Verschlüsselung nach modernsten Standards

AES-256 für gespeicherte Daten und TLS 1.3 für alle Netzwerkübertragungen.

### map-pin Geografische Datenresidenz

Auswahl des Rechenzentrumsstandorts zur Einhaltung nationaler Datenhoheitsgesetze.

| Compliance-Bereich | SCRIPE Bereitstellung | Zielgruppe |
| --- | --- | --- |
| Datenisolation | Mandantentrennung auf Datenbankebene strikt durchgesetzt | Alle Unternehmen |
| Audit-Protokollierung | Unveränderliche Protokolle jeder Aktion, für Prüfer exportierbar | Regulierte Branchen — Finanzen, Gesundheit, Behörden |
| Datenverschlüsselung | AES-256 im Ruhezustand, TLS 1.3 bei der Übertragung | Alle Unternehmen mit sensiblen Daten |
| Datenresidenz | Geografische Regionsauswahl für Datenspeicherung | Unternehmen mit lokalen Datenhoheitsanforderungen |

## Häufig gestellte Fragen zur Datenisolation

- Können SCRIPE-Mitarbeiter meine Daten einsehen? Nur mit Ihrer ausdrücklichen Autorisierung und lückenloser Protokollierung.
- Was passiert nach einer Kündigung? Daten bleiben 30 Tage für den Export verfügbar und werden dann endgültig gelöscht.
- Kann ich einen Komplett-Export anfordern? Ja, Enterprise-Kunden können jederzeit vollumfängliche Datenexporte anstoßen.
- Liegen die Daten in einer gemeinsamen Datenbank? Logische und kryptografische Trennung ist Standard; dedizierte Datenbanken sind im Enterprise-Tarif wählbar.

> [!NOTE]
> Datensicherheit ist nicht verhandelbar. Wir stellen Ihrem Sicherheits- und IT-Team gerne alle technischen Nachweise zur Verfügung.

---

## See Also

- [Enterprise Mandantenfähigkeit (Multi-Tenancy)](../../commercial-docs/22-enterprise)
- [Service Level Agreements (SLAs)](../../commercial-docs/22-enterprise)
- [Datenschutz & Privatsphäre](../../commercial-docs/23-security)

