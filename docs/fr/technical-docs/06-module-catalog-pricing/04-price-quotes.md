# Devis Cryptographiques & Paiement

Sceaux tarifaires HMAC-SHA256, validation anti-fraude en caisse et expiration sous 15 minutes.

Les devis verrouillent les montants calculés lors du paiement, empêchant toute falsification de prix.

> [!TIP]
> **Scellement Cryptographique de Devis**
> 
> Chaque devis génère une empreinte HMAC-SHA256 liant prix, ressource, horodatage et clé du tenant.

## Empreintes de Prix Sécurisées HMAC-SHA256

Signature numérique sur chaque devis empêchant toute altération de coût côté navigateur.

<!-- src/Modules/CatalogPricing/CatalogPricing.Domain/Entities/PriceQuote.cs -->
```csharp
public sealed class PriceQuote : TenantAggregateRoot
{
    public Guid QuotationReferenceId { get; private set; }
    public decimal SubtotalAmount { get; private set; }
    public decimal DiscountAmount { get; private set; }
    public decimal TaxAmount { get; private set; }
    public decimal FinalAmount { get; private set; }
    public string Currency { get; private set; } = "USD";
    public DateTimeOffset ExpiresAtUtc { get; private set; }
    public string CryptographicSignature { get; private set; } = string.Empty;

    public bool IsValidAt(DateTimeOffset timestamp) =>
        timestamp <= ExpiresAtUtc && !IsConsumed;
}
```

## Transmission Sécurisée à la Passerelle

La passerelle contrôle l'authenticité et l'horodatage avant de valider le prélèvement bancaire.

## APIs de Devis Tarifaires

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/pricing/quotes/calculate` | Calculer un devis en appliquant les règles dynamiques | Bearer JWT | `pricing.quotes.calculate` |
| `GET` | `/api/v1/pricing/quotes/{id}` | Récupérer un devis existant via son identifiant | Bearer JWT | `pricing.quotes.view` |

---

## See Also

- [Catalogue et Moteur de Tarification Dynamique](../../technical-docs/06-module-catalog-pricing)
- [Grilles Tarifaires & Catalogues Multi-Devises](../../technical-docs/06-module-catalog-pricing)
- [Espace de Réservation & Verrous 2-Phases](../../technical-docs/05-module-venue)

