# Stripe Connect & Commissions

Documentation détaillée pour l'inscription des locataires, les comptes personnalisés, les paiements divisés et la gestion des commissions.

Le module Stripe Connect fournit des capacités de facturation multi-locataires. Il permet aux locataires de connecter leurs comptes Stripe pour facturer leurs clients, avec prise en charge d'une commission de plateforme automatisée.

## Flux d'Inscription des Locataires

Les locataires s'inscrivent dans le hub de paiement via un flux d'inscription en libre-service.

### Step 1: Début de l'Inscription

L'administrateur du locataire démarre la connexion depuis le panneau de contrôle, demandant un lien unique d'inscription.

### Step 2: Vérification de Stripe

Le locataire est redirigé vers Stripe pour vérifier ses informations commerciales, ses comptes bancaires et sa conformité.

### Step 3: Activation du Compte

Une fois terminé, Stripe redirige vers la plateforme. Le webhook traite la mise à jour et active le compte.

## Moteur de Commissions de la Plateforme

Collectez des commissions sur les ventes des locataires de manière dynamique grâce à un système comptable de transactions.

<!-- CommissionEntities.cs -->
<!-- highlight lines: 3, 11, 23 -->
```csharp
public class PlatformCommission : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal Percentage { get; set; }
    public decimal FixedFee { get; set; }
    public string Currency { get; set; } = "USD";
    public bool IsActive { get; set; } = true;
}

public class CommissionLedgerEntry : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TransactionAmount { get; set; }
    public decimal CommissionAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public string ReferenceType { get; set; } = string.Empty;
    public string ReferenceId { get; set; } = string.Empty;
    public LedgerStatus Status { get; set; } = LedgerStatus.Pending;
}

public class CommissionInvoice : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public DateTime BillingPeriodStart { get; set; }
    public DateTime BillingPeriodEnd { get; set; }
    public CommissionInvoiceStatus Status { get; set; } = CommissionInvoiceStatus.Unpaid;
}
```

## Endpoints du Hub de Paiement

Les points de terminaison de Stripe Connect et des commissions sont gérés par StripeConnectController, TenantStripeConnectController et CommissionsController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/stripe-connect/onboard` | Initie la session d'inscription Stripe Connect pour le locataire | AdminOnly | `stripe_connect.onboard` |
| `GET` | `/api/v1/stripe-connect/account-status` | Obtient l'état du compte connecté du locataire et l'état des transferts | AdminOnly | `stripe_connect.view` |
| `GET` | `/api/v1/commissions/dashboard` | Obtient des statistiques et des tendances sur les commissions perçues | AdminOnly | `commissions.view` |
| `GET` | `/api/v1/commissions/invoices` | Liste les factures de commissions générées avec des filtres d'état | AdminOnly | `commissions.view` |
| `POST` | `/api/v1/commissions/invoices/{id}/waive` | Exonère une facture de commission d'un locataire (marquée comme payée) | AdminOnly | `commissions.waive` |
| `POST` | `/api/v1/commissions/invoices/{id}/retry` | Réessaie le prélèvement manuel et immédiat d'une facture de commission | AdminOnly | `commissions.retry_charge` |

---

## See Also

- [Aperçu des Droits (Entitlements)](../../technical-docs/09-modules/entitlements)
- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)

