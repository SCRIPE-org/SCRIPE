# HRMS-Modul

Human Resource Management System zur Verwaltung von Mitarbeiterprofilen, Beschäftigungsverhältnissen, Qualifikationen, Zertifizierungen, Verfügbarkeit und Zuweisungen.

Das HRMS-Modul ist die Quelle der Wahrheit für die Belegschaftsressourcen der Plattform. Es verwaltet Mitarbeiterprofile, Beschäftigungsnachweise, Qualifikationen, professionelle Zertifizierungen, Verfügbarkeiten und Zuweisungen.

> [!NOTE]
> **Designprinzip**
> 
> HRMS-Datensätze verweisen auf Identity-Akteure über stabile ID-Referenzen, nicht über Datenbank-Fremdschlüssel.

## Was ist HRMS?

Es ist der administrative Kern für Manager, Trainer und Mitarbeiter.

### UserCheck Mitarbeiterprofile

Persönliche und berufliche Details, einschließlich Notfallkontakte und Beschäftigungsstatus.

### ShieldAlert Qualifikationen & Zertifizierungen

Zweisprachige Zertifikate, Überprüfungsdaten und Compliance-Validierung.

## Datenmodell

Verwaltet Entitäten wie StaffMember, EmploymentRecord, Qualification, Certification, StaffAvailability und StaffAssignment.

## Berechtigungen

Der Zugriff wird über Berechtigungen gesteuert: hrms.staff.view, hrms.staff.create, hrms.staff.update und hrms.staff.delete.

---

## See Also

- [Party-Kernel-Modul](../../technical-docs/09-modules/party-kernel)
- [Organization-Core-Modul](../../technical-docs/09-modules/organization-core)

