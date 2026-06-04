# Présentation de la Place de Marché

Présentation de la place de marché des extensions et des applications de SCRIPE.

Le module Place de marché permet aux locataires de découvrir, d'installer et d'acheter des intégrations et des extensions tierces. Il fournit également un portail pour les développeurs pour configurer le profil, soumettre des applications, les cycles de révision et le traitement des paiements.

> [!NOTE]
> **Isolation des Locataires**
> 
> Bien que le catalogue d'applications soit partagé globalement, les installations, configurations et achats sont strictement isolés au niveau du locataire.

## Fonctionnalités Clés

Le moteur de la place de marché gère le catalogue, l'inscription des développeurs, les avis et le traitement des paiements.

### ShoppingBag Catalogue d'Apps

Recherchez, parcourez et filtrez les intégrations répertoriées globalement.

### Send Soumissions d'Apps

Inscription des développeurs, création de profils et cycle de vie des soumissions.

### CreditCard Revenus et Paiements

Définition des prix, sessions de paiement et traitement des paiements par lots.

### Star Avis et Évaluations

Commentaires des locataires, évaluations et réponses des développeurs.

## Architecture des Sous-modules

Le module Place de marché se compose de plusieurs sous-modules qui communiquent entre eux et avec le système de droits.

```mermaid
graph TD
    catalog["Fiches d'Apps et Catalogue"]
    %% catalog: Gère les détails globaux des applications, les balises et les catégories.
    submissions["Cycle de vie de la Soumission"]
    %% submissions: Gère les tests en bac à sable, les versions et les changements d'état.
    financials["Compensation Financière"]
    %% financials: Calcule les commissions de la plateforme, les soldes des développeurs et les virements.
    reviews["Avis et Évaluations"]
    %% reviews: Gère les avis des utilisateurs, les rapports d'abus et les réponses des développeurs.
    entitlements["Contrôle des Droits"]
    %% entitlements: Valide les limites de l'édition du locataire et les licences pendant l'installation.
    submissions -->|"Publie les applications approuvées"| catalog
    catalog -->|"Traite les paiements"| financials
    catalog -->|"Évalue les applications"| reviews
    entitlements -->|"Vérifie les quotas"| catalog
```

## Architecture du Backend

La place de marché s'appuie sur un DbContext dédié et des entités spécifiques.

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

### Commandes et Requêtes CQRS

Le module utilise des commandes et requêtes standard pour toutes les opérations.

| Type | Requête AstraFlow | Description du processus |
| --- | --- | --- |
| Command | CreateDeveloperProfileCommand | Enregistre un profil de développeur avec les détails de l'entreprise |
| Command | SubmitAppListingCommand | Soumet une fiche d'application pour examen dans le bac à sable |
| Command | PurchaseAppCommand | Initie le paiement pour les intégrations payantes |
| Command | SubmitAppReviewCommand | Soumet une évaluation et un commentaire pour une application |
| Query | GetAppCatalogQuery | Obtient les listes du catalogue paginées et filtrées |
| Query | GetAppDetailsQuery | Obtient les détails et les avis sur l'application |
| Query | GetDeveloperEarningsQuery | Calcule les soldes impayés et l'historique du développeur |

---

## See Also

- [Catalogue d'Apps](../../technical-docs/09-modules/marketplace)
- [Soumissions d'Apps](../../technical-docs/09-modules/marketplace)
- [Finances de la Place de Marché](../../technical-docs/09-modules/marketplace)
- [Tâches en Arrière-plan (Background Jobs)](../../technical-docs/07-infrastructure)

