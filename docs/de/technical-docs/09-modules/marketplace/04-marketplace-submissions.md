# App-Einreichungen

Entwicklerprofileinrichtung, Angebotserstellung und Überprüfungs-Workflow.

Drittentwickler können sich registrieren, Profile erstellen und App-Angebote zur Sandbox-Überprüfung einreichen.

## Einreichungs-Endpunkte

Entwickler-Onboarding und -Einreichungen werden von DeveloperProfileController und AppSubmissionController verwaltet.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/marketplace/developers/profile` | Entwicklerkontodetails erstellen oder aktualisieren | AdminOnly | `marketplace.developers.profile` |
| `POST` | `/api/v1/marketplace/submissions` | Einen neuen App-Einreichungsdatensatz erstellen und Assets hochladen | AdminOnly | `marketplace.listings.create` |
| `GET` | `/api/v1/marketplace/submissions` | Aktiven Einreichungsverlauf für den angemeldeten Entwickler abrufen | AdminOnly | `marketplace.listings.view` |
| `POST` | `/api/v1/marketplace/submissions/{id}/approve` | Admin-Endpunkt zum Genehmigen einer Einreichung und Veröffentlichen im Katalog | AdminOnly | `marketplace.listings.approve` |
| `POST` | `/api/v1/marketplace/submissions/{id}/reject` | Admin-Endpunkt zum Ablehnen einer Einreichung mit Feedback-Kommentaren | AdminOnly | `marketplace.listings.approve` |

## Lebenszyklus der Einreichung

Alle Angebotsabgaben durchlaufen eine geschützte Überprüfungspipeline.

### Step 1: Entwickler-Onboarding

Entwickler registrieren ein Profil, richten Auszahlungsbedingungen ein und konfigurieren Sandbox-Umgebungen.

### Step 2: Angebotsgerüst

Entwickler definieren Anwendungsname, Beschreibung, Tags, Preise, Screenshots und Sicherheitsdetails.

### Step 3: Sandbox-Überprüfung

SCRIPE-Administratoren testen die Integration in einer sicheren Mandanten-Sandbox, um die Einhaltung der Sicherheitsrichtlinien zu überprüfen.

### Step 4: Katalogveröffentlichung

Nach der Genehmigung generiert das System das Angebot, richtet Preisreferenzen ein und veröffentlicht es im globalen Katalog.

---

## See Also

- [Marktplatz-Übersicht](../../technical-docs/09-modules/marketplace)
- [App-Katalog](../../technical-docs/09-modules/marketplace)
- [Marktplatz-Finanzen](../../technical-docs/09-modules/marketplace)

