# App-Katalog

Durchsuchen des App-Katalogs, Kategorien, Installation und Benutzerbewertungen.

Das Katalog-Teilsystem zeigt aktive App-Angebote an. Es unterstützt Kategoriegruppierung, Textsuche, Installations-/Deinstallationsaufgaben und Benutzerbewertungen.

## Katalog-Endpunkte

Katalog-Endpunkte werden von AppCatalogController, AppCategoryController und AppReviewController verwaltet.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/catalog` | Aktiven Katalog mit Paginierung, Suche und Kategoriefiltern abrufen | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/catalog/{id}` | Vollständige Metadaten, Preise, Screenshots und Bewertungen für ein Angebot abrufen | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/categories` | Aktive Kategorien für Katalogfilterung auflisten | AdminOnly | `marketplace.catalog.view` |
| `POST` | `/api/v1/marketplace/catalog/{id}/install` | Anwendungsinstallation und Entitlement-Update auslösen | AdminOnly | `marketplace.catalog.install` |
| `POST` | `/api/v1/marketplace/catalog/{id}/uninstall` | Anwendungsdeinstallation und Bereinigung von Abhängigkeiten auslösen | AdminOnly | `marketplace.catalog.uninstall` |
| `POST` | `/api/v1/marketplace/catalog/{id}/reviews` | Bewertung und Rezension für ein bestimmtes App-Angebot hinzufügen | AdminOnly | `marketplace.reviews.create` |
| `POST` | `/api/v1/marketplace/catalog/reviews/{reviewId}/reply` | Entwicklern erlauben, auf Benutzerbewertungen zu antworten | AdminOnly | `marketplace.reviews.reply` |

## Installations-Workflow

Die Anwendungsinstallation folgt einer mehrstufigen Überprüfungssequenz.

### Step 1: Entitlement-Schutz

Das System prüft Mandanten-Abonnement-Editionen, um zu überprüfen, ob benutzerdefinierte Integrationen zulässig sind und Quoten nicht überschritten werden.

### Step 2: Zahlungsvalidierung

Wenn die Anwendung kostenpflichtig ist, überprüft das System eine aktive Lizenz oder leitet zum Checkout weiter, bevor die App als gekauft markiert wird.

### Step 3: Mandantenaktivierung

Die App wird für den Mandanten als aktiv markiert, was Webhook-Ereignishandler auslöst, um Umgebungsvariablen zu konfigurieren.

---

## See Also

- [Marktplatz-Übersicht](../../technical-docs/09-modules/marketplace)
- [App-Einreichungen](../../technical-docs/09-modules/marketplace)
- [Marktplatz-Finanzen](../../technical-docs/09-modules/marketplace)

