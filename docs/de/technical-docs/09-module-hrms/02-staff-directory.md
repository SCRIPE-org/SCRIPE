# Personalverzeichnis & Kompetenzrahmen

Mitarbeiter- und Trainerprofile, Qualifikationsmatrizen, Zuverlässigkeitsprüfungen und organisatorische Zuordnungen.

Das Personalverzeichnis verwaltet Mitarbeiterprofile, Qualifikationen und betriebliche Standortzugehörigkeiten.

> [!TIP]
> **Rollenbasiertes Personalmanagement**
> 
> Einheitliche Profile verknüpfen Sicherheitskonten, Arbeitsverträge und betriebliche Fähigkeits-Tags.

## Mitarbeiterprofil & Kompetenzmatrix

Erfassung von Trainerlizenzen, Ersthelferzertifikaten, Sprachkenntnissen und Sportspezialisierungen.

## Standort- & Filialzuweisungen

Zuweisung von Mitarbeitern zu primären und sekundären Sportstätten mit filialbezogenen Planungsrechten.

## Personalverzeichnis-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/hrms/staff-members` | Mitarbeiter mit Kompetenz- und Standortfiltern auflisten | Bearer JWT | `hrms.staff.view` |
| `POST` | `/api/v1/hrms/staff-members` | Neues Mitarbeiterprofil mit Vertragsparametern anlegen | Bearer JWT | `hrms.staff.manage` |

---

## See Also

- [HRMS-Modul](../../technical-docs/09-module-hrms)
- [Schichtplanung & Verfügbarkeitsmatrizen](../../technical-docs/09-module-hrms)
- [Zertifizierungs- & Compliance-Tracking](../../technical-docs/09-module-hrms)

