# Regulierungsprofile

Konfigurieren Sie Datenschutzbestimmungen (DSGVO, CCPA, LGPD, PDPA) für Ihre Plattform — jedes Profil definiert DSR-Fristen, Aufbewahrungsfristen und Einwilligungsvorgaben.

Regulierungsprofile bilden das Fundament des SCRIPE Compliance-Moduls. Jedes Profil repräsentiert eine Datenschutzgesetzgebung mit gesetzlichen Fristen, Aufbewahrungsregeln und aktiven Richtlinienversionen.

## Was sind Regulierungsprofile?

Profile steuern automatisiert die DSR-Ablauffristen, standardmäßige Datenhaltungszeiträume und Richtlinienversionen für jeden Mandanten.

## RegulationProfile-Entität

Jede Zeile repräsentiert ein Regelwerk mit Parametern für DSR, Einwilligung und Aufbewahrung.

| Field | Type | Description |
| --- | --- | --- |
| Code | string (max 20) | Short code identifier, e.g. "GDPR", "CCPA", "LGPD", "PDPA". |
| Name | string (max 200) | Full regulation name, e.g. "General Data Protection Regulation". |
| Jurisdiction | string? (max 50) | Region/country code, e.g. "EU", "US-CA", "BR", "TH". Null if global. |
| DsrDeadlineDays | int | Legal deadline for DSR response in days. Default 30 (GDPR). CCPA = 45. |
| DefaultRetentionJson | string? | JSON map of default retention periods per category (days). -1 = indefinite. e.g. {"UserProfile": 1095}. |
| ReferenceUrl | string? (max 500) | URL to the official regulation text or summary page shown in the compliance dashboard. |
| CurrentConsentVersion | string? (max 50) | Semantic version of the active consent text (e.g. "1.0", "2.1"). Changing this triggers re-consent for all active consents (GDPR Art. 7). |
| IsActive | bool | Whether this profile is available for tenants to select. Inactive profiles are hidden from the compliance UI. |

## Vorkonfigurierte Standards

SCRIPE initialisiert Standard-Regularien beim Systemstart, die über das Admin-Panel angepasst werden können.

| Code | Name | Jurisdiction | DSR SLA |
| --- | --- | --- | --- |
| GDPR | General Data Protection Regulation | EU/EEA | 30 days |
| CCPA | California Consumer Privacy Act | US-CA | 45 days |
| LGPD | Lei Geral de Proteção de Dados | BR | 15 days |
| POPIA | Protection of Personal Information Act | ZA | 30 days |
| PDPA | Personal Data Protection Act | SG/TH | 30 days |

## Einwilligungsversionierung

CurrentConsentVersion speichert die Version des Dokuments; Änderungen erzwingen eine erneute Einwilligung aller Nutzer.

> [!WARNING]
> Das Ändern von CurrentConsentVersion invalidiert alle aktiven Einwilligungen – Abstimmung mit der Rechtsabteilung erforderlich.

## JSON-Aufbewahrungsrichtlinien

DefaultRetentionJson speichert Standardaufbewahrungsfristen; der Wert -1 kennzeichnet unbegrenzte Aufbewahrung.

<!-- DefaultRetentionJson example -->
```json
{
  "UserProfile": 1095,
  "AuditLogs": 1825,
  "LoginHistory": 365,
  "ConsentRecords": 2190,
  "DsrRequests": 2190,
  "TransactionLogs": 2555
}
```

DefaultRetentionJson dient als Vorlage; verbindlich sind die mandantenspezifischen RetentionPolicy-Zeilen.

## Compliance-Endpunkte

API-Endpunkte zur Verwaltung und Konfiguration der aktiven regulatorischen Profile.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliances/regulations` | Alle aktiven, für den Mandanten geltenden Regulierungsprofile auflisten. | JWT | `compliance.view` |
| `GET` | `/api/v1/compliances/regulations/{id}` | Details und Fristen eines spezifischen Regulierungsprofils abrufen. | JWT | `compliance.view` |
| `POST` | `/api/v1/compliances/regulations` | Benutzerdefiniertes Regulierungsprofil für eine Jurisdiktion anlegen. | JWT | `compliance.manage` |
| `PUT` | `/api/v1/compliances/regulations/{id}` | Schwellenwerte und Benachrichtigungseinstellungen eines Profils anpassen. | JWT | `compliance.manage` |
| `DELETE` | `/api/v1/compliances/regulations/{id}` | Benutzerdefiniertes Regulierungsprofil entfernen oder archivieren. | JWT | `compliance.manage` |

## Best Practices für Regulierungsprofile

> [!TIP]
> Erhöhen Sie die Versionsnummer bei wesentlichen Richtlinienänderungen, um rechtssichere Nachweise zu erhalten.

---

## See Also

- [Compliance-Modul](../../technical-docs/18-module-compliance)
- [Betroffenenrechte (DSR)](../../technical-docs/18-module-compliance)
- [Einwilligungsverwaltung](../../technical-docs/18-module-compliance)
- [Datenaufbewahrungsrichtlinien](../../technical-docs/18-module-compliance)

