# Aufgaben- & Arbeitsverwaltung

Integrierte Kanban-Boards, Sprints, Zeiterfassung und Meilenstein-Verfolgung.

Das Work-Management-Modul organisiert operative Aufgaben, Instandhaltungsaufträge und Team-Projekte direkt in der Plattform.

> [!NOTE]
> **Integrierter Workflow**
> 
> Verknüpfen Sie Aufgaben direkt mit Sportstätten, Kundenprofilen oder Wartungsfenstern.

## Was ist das Work-Management-Modul?

Eine universelle operative Aufgabenverwaltung zur Erfassung und Nachverfolgung von Workflows über alle Fachmodule hinweg.

### layers Polymorphe Entitätsverknüpfung

Aufgaben können an jeden beliebigen Systemdatensatz gekoppelt werden – ohne neue Datenbanktabellen anlegen zu müssen.

### shield Mandantengebunden (Tenant-Scoped)

Jedes Arbeitselement gehört einem Mandanten und ist durch den globalen Mandantenfilter isoliert; beim Erstellen wird der aktuelle Mandant automatisch hinterlegt.

### git Lebenszyklus-Status

Arbeitselemente durchlaufen die Status Todo → InProgress → Blocked und erreichen den Endstatus Done oder Cancelled, der den Abschlusszeitstempel setzt.

### users Akteurszuweisung

Eine Aufgabe kann einem Identitäts-Akteur per ID-Referenz (nicht per Fremdschlüssel) zugewiesen oder unzugewiesen bleiben.

## Datenmodell für Work Management

Enthält Entitätstyp, Identifikator, Betreff, Beschreibung, Fälligkeitsdatum, Priorität und Zuweisungshistorie.

## Mandantentrennung

Sämtliche Vorgänge und Zuweisungen sind strikt auf den Workspace des jeweiligen Mandanten begrenzt.

## Berechtigungskonfiguration

Granulare Rechte für Erstellung, Bearbeitung, Neuzuweisung und Statusänderungen von Aufgaben.

---

## See Also

- [Modul für benutzerdefinierte Felder](../../technical-docs/15-module-custom-fields)
- [Modulübergreifende Zusammenarbeit im Detail](../../architecture/cross-module-collaboration)

