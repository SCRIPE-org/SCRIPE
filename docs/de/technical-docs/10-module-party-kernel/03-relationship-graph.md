# Beziehungsgraph & B2B-Unternehmenskonten

Hierarchische Beziehungen, B2B-Mutter-Tochter-Konten und familiäre Vormundschaften.

Der Beziehungsgraph verknüpft Parteien über gerichtete Kanten: Arbeitgeber/Mitarbeiter, Eltern/Kind, Sponsor/Team.

> [!TIP]
> **Graphbasierte Kontotopologie**
> 
> Bidirektionale Beziehungsdatensätze ermöglichen komplexe B2B-Sammelabrechnungen und Familienkonten.

## Gerichtete Beziehungsarchitektur

Typisierte Beziehungen mit Gültigkeitszeiträumen, Rollenberechtigungen und Abrechnungsdelegierung.

## B2B-Konten & Firmen-Sammelabrechnung

Verknüpfung von Einzelsportlern und Angestellten mit Firmenkonten für konsolidierte Monatsrechnungen.

## Beziehungsgraph-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/relationships` | Aktive Beziehungen für eine bestimmte Partei abfragen | Bearer JWT | `parties.relationships.view` |
| `POST` | `/api/v1/party-kernel/relationships` | Neue Beziehung zwischen zwei Parteien anlegen | Bearer JWT | `parties.relationships.manage` |

---

## See Also

- [Party-Kernel-Modul](../../technical-docs/10-module-party-kernel)
- [Polymorphes Parteimodell & Kontaktverwaltung](../../technical-docs/10-module-party-kernel)

