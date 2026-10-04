# Personaleinsatzplanung & Kunden 360

Leitfaden für Mitarbeiterqualifikationen, Schichtplanung, Beziehungsnetzwerke und Dublettenbereinigung.

Meistern Sie Personaldisposition und Kundenbeziehungsmanagement über alle Niederlassungen hinweg.

> [!NOTE]
> **Polymorphe Identität**
> 
> Die polymorphe Architektur ermöglicht es Entitäten, gleichzeitig als Kunde, Trainer oder Geschäftskontakt zu fungieren.

## Schritt 1: Mitarbeiterverzeichnis & Qualifikationen

Erfassen Sie Mitarbeiter, verwalten Sie Lizenzen, Rollen und Trainerzertifikate.

## Schritt 2: Schichtplanung & Verfügbarkeitsmatrizen

Erstellen Sie Schichtvorlagen, bearbeiten Sie Abwesenheiten und vermeiden Sie Überlastung.

## Schritt 3: Kunden 360 & polymorphe Akteure

Führen Sie Personenprofile, Unternehmenskonten, Kommunikationsverlauf und Buchungshistorie zusammen.

## Schritt 4: Beziehungsgraphen & Firmenstrukturen

Modellieren Sie Eltern-Kind-Beziehungen, Firmensponsoren und Vertretungsbefugnisse.

<!-- Party Creation (POST /api/v1/parties) -->
```json
{
  "type": "Person",
  "displayName": "Alexander Hamilton",
  "contactPoints": [
    { "type": "Email", "value": "alex@treasury.gov", "isPrimary": true },
    { "type": "Phone", "value": "+1-212-555-0199", "isPrimary": true }
  ],
  "roles": ["Customer", "Member"],
  "relationships": [
    {
      "relatedPartyId": "org_7721a",
      "type": "EmployeeOf",
      "validFrom": "2024-01-01"
    }
  ]
}
```

## Schritt 5: Automatische Dublettenbereinigung

Identifizieren Sie doppelte Profile mit phonetischem Abgleich und führen Sie diese verlustfrei zusammen.

---

## See Also

- [HRMS-Modul](../../technical-docs/09-module-hrms)
- [Party-Kernel-Modul](../../technical-docs/10-module-party-kernel)
- [Organization-Core-Modul](../../technical-docs/11-module-organization-core)

