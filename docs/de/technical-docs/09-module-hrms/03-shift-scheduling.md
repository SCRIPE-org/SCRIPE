# Schichtplanung & Verfügbarkeitsmatrizen

Dienstplanmuster, Überstundenvermeidung, Schichttausche und Einhaltung von Arbeitszeitgesetzen.

Die Schichtplanung koordiniert den Personaleinsatz standortübergreifend und gleicht Trainerzertifizierungen mit Kursanforderungen ab.

> [!NOTE]
> **Arbeitsrecht & gesetzliche Compliance**
> 
> Automatisierte Regeln verhindern Planungskonflikte, überschrittene Höchstarbeitszeiten und fehlende Ruhezeiten.

## Wöchentliche Dienstplanerstellung

Visuelles Planungsraster zur Abstimmung von Mitarbeiterverfügbarkeit, Öffnungszeiten und gebuchten Einheiten.

## Schichttausch & Abwesenheitsmanagement

Mitarbeiter-Self-Service für Urlaubsanträge, Verfügbarkeitsmeldungen und Schichttäusche.

## Schichtplanungs-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/hrms/staff-availabilities` | Mitarbeiterverfügbarkeit für gewünschten Zeitraum abfragen | Bearer JWT | `hrms.shifts.view` |
| `POST` | `/api/v1/hrms/staff-assignments` | Mitarbeiter einer geplanten Schicht oder Einheit zuweisen | Bearer JWT | `hrms.shifts.manage` |

---

## See Also

- [HRMS-Modul](../../technical-docs/09-module-hrms)
- [Personalverzeichnis & Kompetenzrahmen](../../technical-docs/09-module-hrms)

