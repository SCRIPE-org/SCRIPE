# Marktplatz-Übersicht

Übersicht über das SCRIPE-Erweiterungs- und Anwendungsmarktplatzsystem.

Das Marktplatz-Modul ermöglicht es Mandanten, Integrationen und Erweiterungen von Drittanbietern zu entdecken, zu installieren und zu kaufen. Es bietet außerdem ein Entwicklerportal für die Profileinrichtung, das Einreichen von Angeboten, Überprüfungszyklen und die Auszahlungsabwicklung.

> [!NOTE]
> **Mandantenisolation**
> 
> Während der Marktplatzkatalog global geteilt wird, sind Installationen, Konfigurationszustände und Käufe auf der Ebene des Mandantenkontexts streng isoliert.

## Hauptfunktionen

Die Marktplatz-Engine orchestriert Katalog-Browsing, Entwickler-Onboarding, Bewertungen und Auszahlungs-Batching.

### ShoppingBag App-Katalog

Suchen, durchsuchen und filtern Sie global gelistete Integrationen.

### Send Angebote einreichen

Entwickler-Onboarding, Profilerstellung und Lebenszyklus von Angeboten.

### CreditCard Einnahmen & Auszahlungen

Preisdefinitionen, Checkout-Sitzungen und Auszahlungs-Batching.

### Star Bewertungen & Rezensionen

Mandanten-Feedback, Sternebewertungen und Antworten von Entwicklern.

## Architektur der Untermodule

Das Marktplatz-Modul besteht aus mehreren Untermodulen, die untereinander und mit Entitlements kommunizieren.

```mermaid
graph TD
    catalog["App-Angebote & Katalog"]
    %% catalog: Verwaltet globale App-Details, Tags und Kategoriestrukturen.
    submissions["Einreichungs-Lebenszyklus"]
    %% submissions: Orchestriert Sandbox-Prüfungen, Versionierung und Statusübergänge.
    financials["Finanzielle Abrechnung"]
    %% financials: Berechnet Plattformprovisionen, Entwicklerguthaben und Auszahlungen.
    reviews["Bewertungen & Rezensionen"]
    %% reviews: Verwaltet Benutzerbewertungen, Missbrauchsmeldungen und Entwicklerantworten.
    entitlements["Entitlements-Gate"]
    %% entitlements: Validiert Mandanteneditionslimits und Lizenzen während der Installation.
    submissions -->|"Veröffentlicht genehmigte Apps"| catalog
    catalog -->|"Rechnet Zahlungen ab"| financials
    catalog -->|"Bewertet gelistete Apps"| reviews
    entitlements -->|"Prüft Quoten"| catalog
```

## Backend-Architektur

Die Marktplatzfunktionalität wird durch einen dedizierten DbContext und Entitäten unterstützt.

<!-- MarketplaceDbContext.cs -->
<!-- highlight lines: 3, 9, 10, 14, 15 -->
```csharp
public class MarketplaceDbContext : DbContext
{
    public DbSet<AppListing> AppListings { get; set; }
    public DbSet<AppCategory> AppCategories { get; set; }
    public DbSet<AppCategoryMapping> AppCategoryMappings { get; set; }
    public DbSet<AppPricing> AppPricings { get; set; }
    public DbSet<AppPurchase> AppPurchases { get; set; }
    public DbSet<AppScreenshot> AppScreenshots { get; set; }
    public DbSet<AppSubmission> AppSubmissions { get; set; }
    public DbSet<AppReview> AppReviews { get; set; }
    public DbSet<AppReviewReply> AppReviewReplies { get; set; }
    public DbSet<AppReviewTask> AppReviewTasks { get; set; }
    public DbSet<AppInstallCount> AppInstallCounts { get; set; }
    public DbSet<DeveloperProfile> DeveloperProfiles { get; set; }
    public DbSet<DeveloperPayout> DeveloperPayouts { get; set; }
}
```

### CQRS-Befehle & Abfragen

Das Modul verwendet Standardbefehle und -abfragen für alle Aktionen.

| Typ | AstraFlow-Anforderung | Beschreibung der Operation |
| --- | --- | --- |
| Command | CreateDeveloperProfileCommand | Registriert ein Entwicklerprofil mit Unternehmensdetails |
| Command | SubmitAppListingCommand | Reicht ein App-Angebot zur Sandbox-Prüfung ein |
| Command | PurchaseAppCommand | Initiiert Checkout für kostenpflichtige Integrationen |
| Command | SubmitAppReviewCommand | Reicht Bewertung und Kommentar für eine App ein |
| Query | GetAppCatalogQuery | Ruft paginierte und gefilterte Katalogangebote ab |
| Query | GetAppDetailsQuery | Ruft detaillierte Angebotsmetadaten und Bewertungen ab |
| Query | GetDeveloperEarningsQuery | Berechnet unbezahlte Entwicklerguthaben und Verlauf |

---

## See Also

- [App-Katalog](../../technical-docs/09-modules/marketplace)
- [App-Einreichungen](../../technical-docs/09-modules/marketplace)
- [Marktplatz-Finanzen](../../technical-docs/09-modules/marketplace)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/07-infrastructure)

