# Organization-Core-Modul

Definiert die physische und rechtliche Hierarchie der Mandanten, einschließlich Geschäftseinheiten, Niederlassungen, Standorten und Abteilungen.

Organization Core modelliert das Organigramm und die Anlagentopologie.

> [!NOTE]
> **Designprinzip**
> 
> Die Organisationsstruktur ist hierarchisch aufgebaut und ermöglicht Eltern-Kind-Beziehungen.

## Was ist Organization Core?

Es strukturiert, wo und wie Geschäfte getätigt werden.

### Building2 Organisationshierarchie

Flexible Verschachtelung von juristischen Personen, Niederlassungen und Abteilungen.

### Network Stabile Referenzen

Stabile Organisations-IDs werden von Planungs- und Buchungsmodulen referenziert.

## Datenmodell

Verwaltet Entitäten wie BusinessUnit, Branch, Site und Department.

## Berechtigungen

Verwaltet über organization.view, organization.create, organization.update und organization.delete.

---

## See Also

- [HRMS-Modul](../../technical-docs/09-modules/hrms)
- [Party-Kernel-Modul](../../technical-docs/09-modules/party-kernel)

