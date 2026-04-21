# Enterprise Benutzergruppen (User Groups)

Verwalten Sie mühelos Tausende von Administratoren mit hierarchischen Benutzergruppen, additiver Sicherheitszusammenführung und massiven kaskadierenden Operationen.

Individuelle Berechtigungen einer Flotte von 5.000 Unternehmensbenutzern zuzuweisen, ist ein operativer Albtraum. NEXORA löst dies mit Enterprise User Groups. Definieren Sie eine organisatorische Gruppe einmal – weisen Sie ihre aktiven Rollen zu, sperren Sie ihre spezifischen Feldeinschränkungen und fügen Sie Benutzer hinzu. Sie erben bei ihrem nächsten Login sofort eine unzerbrechliche, mathematisch kompilierte Sicherheitsmatrix.

## Sofortiges Flotten-Provisioning

Skalieren Sie Ihre Belegschaft, ohne Ihren IT-Overhead zu skalieren. Erstellen Sie eine Gruppe 'Finance Officers' mit Lese-/Schreibzugriff auf die Ledger, binden Sie 50 neue Mitarbeiter in einer einzigen Bulk-Operation an und garantieren Sie vollständig deren identische Sicherheitslage.

**User Group Assignment Flow**

```mermaid
graph TD
    group(["User Group (e.g. Finance Team)"])
    roles(["Assigned Roles (Auditor, Accountant)"])
    restrictions{{"Restrictions (Hide Salary, SSN)"}}
    admin1["Admin A"]
    admin2["Admin B"]
    roles --> group
    restrictions --> group
    group -->|"Gains all roles & restrictions instantly"| admin1
    group -->|"Gains all roles & restrictions instantly"| admin2
```

## Zusammengesetztes Maskieren auf Feldebene

Sicherheit ist streng additiv und 'Deny' (Verweigern) gewinnt immer. Wenn ein Manager direkten Zugriff auf Mitarbeiterprofile hat, aber vorübergehend in die Gruppe 'Externe Prüfer' versetzt wird, die das Anzeigen von Sozialversicherungsnummern einschränkt, macht die resultierende API-Payload die SSN-Felder nahtlos null. Das Frontend wird perfekt ohne Absturz gerendert, und die Daten verlassen niemals den Server.

| Scenario | Restriction A | Restriction B | Result |
| --- | --- | --- | --- |
| Single Group | Hide [Salary] | None | Salary hidden |
| Multiple Groups | Group 1: Hide [Salary] | Group 2: Hide [SSN] | Salary AND SSN hidden |
| Direct Role + Group | Role: Hide [Email] | Group: Hide [Phone] | Email AND Phone hidden |

## Massive Kaskadierende Operationen

Wenn eine ganze Abteilung abgewickelt oder kompromittiert wird, haben Administratoren keine Zeit, Benutzer mühsam einzeln zu deaktivieren. NEXORA User Groups unterstützen sofortige, kaskadierende Bulk-Operationen, die Statusänderungen aggressiv auf die zugehörigen Administratoren übertragen.

### trash Kaskadierende Soft-Deletions

Eliminieren Sie eine Benutzergruppe und führen Sie optional sofort einen Soft-Delete für jeden einzelnen Administrator durch, der ausschließlich auf diese Gruppe angewiesen ist.

### power Kaskadierende Sicherheits-Lockdowns

Schalten Sie den Status einer Benutzergruppe auf 'Inaktiv' und lähmen Sie optional die Anmeldefähigkeiten aller zugehörigen Mitglieder in Millisekunden.

### shield Immunität für geschützte Konten

Massive Bulk-Operationen sind gefährlich. Unsere Architektur immunisiert nativ 'geschützte' Root-Administratoren. Selbst wenn ein kaskadierendes Löschen den gesamten Mandanten trifft, bleibt der ursprüngliche Systembesitzer völlig unangetastet.

### users Architektonische Sicherheitsnetze

NEXORA verhindert, dass Sie Administratoren völlig verwaist zurücklassen. Wenn eine Gruppe gelöscht wird, werden Benutzer sicher aufgefangen und ihnen eine unveränderliche Rolle 'System_default' zugewiesen, um sicherzustellen, dass sie sich weiterhin authentifizieren können, aber null destruktive Fähigkeiten besitzen.

## Enterprise ROI & Skalierung Freigeschaltet

Hören Sie auf, teure Engineering-Zyklen für den Bau benutzerdefinierter Provisioning-Pipelines zu verschwenden. Die Implementierung von NEXORAs nativen User Groups spart Monate an architektonischen Schulden. Erleben Sie, wie der Übergang von einer flachen 1:1-Rollenzuweisung die Sicherheitslage drastisch verbessert und die operative IT-Belastung um über 90 % senkt.

| [Legacy 1:1 Provisioning] | [NEXORA Group Provisioning] |
| --- | --- |
| ❌ 1:1 Role assignments (O(N) complexity) | ✅ O(1) Role assignments via Group inheritance |
| ❌ Manual audits of 500+ individual staff profiles | ✅ Audit a single group to secure 500+ staff members instantly |
| ❌ No atomic way to instantly suspend a compromised department | ✅ One-click cascading suspension of entire organizational units |
| ❌ Custom scripts needed to determine effective overlapping permissions | ✅ Native zero-latency Additive Union calculation at login |

## Gebaut für organisatorische Governance

### activity Granulares Audit-Trailing

Jede Änderung – Mitglieder hinzufügen, Rollenschemata ändern, Einschränkungen anpassen – generiert unveränderliche, hochdetaillierte Ereignisprotokolle, die sofort via SignalR gesendet werden.

### zap Zero-Latency Evaluierung

Gruppen, Rollen und Einschränkungen werden vorkompiliert und direkt in den JWT-Payload abgeflacht, was zu null Datenbankabfragen während Laufzeit-API-Autorisierungsprüfungen führt.

### lock Absolute Mandantenisolierung

Benutzergruppen sind streng an die ID des auflösenden Mandanten gebunden. Modulübergreifende Gruppenverschmutzung ist unter den Global Query Filters von EF Core architektonisch unmöglich.

### refresh-cw Destruktive Synchronisation (Nuke-and-Pave)

Massive UI-Payload-Updates (wie das Ändern von 50 Rollen) werden mit einem gehärteten Nuke-and-Pave-Algorithmus behandelt, der den Status streng validiert, bevor er committet.

---

## See Also

- [Granulare Zugriffskontrolle](../../commercial-docs/12-enterprise)
- [Enterprise Mandantenfähigkeit (Multi-Tenancy)](../../commercial-docs/12-enterprise)

