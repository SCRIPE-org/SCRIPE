# Party-Kernel-Modul

Das zentrale Geschäftsverzeichnis zur Verwaltung von Personen, Organisationen, Kontaktpunkten, Beziehungen und Zusammenführungskandidaten.

Das Party-Kernel-Modul ist das primäre Register für Geschäftsentitäten wie Personen und Organisationen, deren Kontaktdaten und Beziehungen.

> [!NOTE]
> **Designprinzip**
> 
> Party Kernel verwendet ein neutrales Schema, das alle Geschäftsakteure (Kunden, Vormünder, Mitarbeiter) als generische Parteien darstellt.

## Was ist Party Kernel?

Es bildet die Grundlage für CRM und Abrechnung.

### Users2 Generische Parteien

Einheitliche Darstellung von Einzelpersonen und juristischen Personen.

### GitMerge Datenbereinigung

Identifiziert doppelte Datensätze und erleichtert deren saubere Zusammenführung.

## Datenmodell

Verwaltet Entitäten wie Party, PartyPerson, PartyOrganization, PartyRole, PartyRelationship und ContactPoint.

## Berechtigungen

Geschützt durch party.view, party.create, party.update und party.delete.

---

## See Also

- [HRMS-Modul](../../technical-docs/09-modules/hrms)
- [Organization-Core-Modul](../../technical-docs/09-modules/organization-core)

