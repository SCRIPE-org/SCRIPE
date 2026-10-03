# Arbeitsaufgaben & dynamische Feldschemata

Hierarchische Aufgabenstruktur, Zuweisungen, Verknüpfung benutzerdefinierter Felder und Abhängigkeiten.

Work Management gliedert Betriebsaufgaben, Wartungsaufträge und Support-Tickets in nachverfolgbare Arbeitselemente.

> [!TIP]
> **Polymorphe Arbeitselement-Schemata**
> 
> Arbeitselemente passen sich dynamisch an ihren Typ an und laden maßgeschneiderte Zusatzfelder und Prüfregeln.

## Projektstrukturplan (WBS)

Mehrstufige Aufgabenhierarchie mit Unterstützung für Initiativen, Epics, Aufgaben, Teilaufgaben und Checklisten.

## Integration benutzerdefinierter Feldgruppen

Nahtlose Anbindung mandantenspezifischer Felder für Geräteseriennummern, Reparaturkosten und Prioritäten.

## Arbeitselement-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/work-management/work-items` | Arbeitsaufgaben mit Mehrfaktorfiltern auflisten | Bearer JWT | `work.items.view` |
| `POST` | `/api/v1/work-management/work-items` | Neues Arbeitselement mit benutzerdefinierten Feldern anlegen | Bearer JWT | `work.items.manage` |

---

## See Also

- [Aufgaben- & Arbeitsverwaltung](../../modules/work-management/work-management-overview)
- [Kanban-Boards & Workflow-Zustandsmaschinen](../../technical-docs/16-module-work-management)
- [SLA-Richtlinien & Eskalationsmanagement](../../technical-docs/16-module-work-management)

