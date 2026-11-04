# Workforce-Management & CRM Reise

Ausführlicher Leitfaden zu Mitarbeiter-Onboarding, Trainereinsatzplänen, Gehaltsabrechnung und Kundenbeziehungsdatensätzen.

Optimieren Sie die Verwaltung von Sportpersonal, die Nachverfolgung von Trainerzertifikaten, Schichtpläne und CRM-Kundeninteraktionen.

> [!NOTE]
> **Rollenbasierte Zugriffskontrolle**
> 
> Mitarbeiterprofile und sensible Vergütungsdaten werden strikt durch granulare PBAC-Berechtigungen geschützt.

## Schritt 1: Personal-Onboarding & Profileinrichtung

Erstellen Sie Mitarbeiterdatensätze, weisen Sie Arbeitsverträge zu, erfassen Sie Ausweise und konfigurieren Sie Berechtigungsgruppen.

## Schritt 2: Trainer-Kompetenz- & Zertifizierungsmatrix

Verfolgen Sie Erste-Hilfe-Zertifikate, Trainerlizenzen, Ablaufdaten und automatisierte Verlängerungserinnerungen.

## Schritt 3: Schichtplanung & Verfügbarkeitskalender

Erstellen Sie wöchentliche Dienstpläne, bearbeiten Sie Tauschanträge und verwalten Sie die Anlagenabdeckungsanforderungen.

## Schritt 4: 360-Grad-Kundenansicht & Treueprofile

Führen Sie einheitliche Kundendatensätze mit Buchungshistorie, Mitgliedschaftsstufen, Präferenzen und Support-Tickets.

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

## Schritt 5: Gehaltsabrechnung & Provisionsberechnung

Berechnen Sie monatliche Mitarbeitervergütungen basierend auf erfassten Platzstunden, Einzelstunden und Verkaufsprovisionen.

---

## See Also

- [HRMS-Modul](../../technical-docs/09-module-hrms)
- [Party-Kernel-Modul](../../technical-docs/10-module-party-kernel)
- [Organization-Core-Modul](../../technical-docs/11-module-organization-core)

