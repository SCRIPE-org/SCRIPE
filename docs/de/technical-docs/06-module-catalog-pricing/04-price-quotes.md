# Kryptografische Preisangebote & Checkout

HMAC-SHA256-Preissiegel, manipulationssichere Checkout-Validierung und 15-Minuten-Gültigkeit.

Preisangebote fixieren berechnete Beträge während des Bezahlvorgangs kryptografisch gegen Manipulationen.

> [!TIP]
> **Kryptografische Preissiegelung**
> 
> Jedes Angebot erzeugt eine HMAC-SHA256-Signatur über Preis, Ressource, Zeitstempel und Mandantenschlüssel.

## HMAC-SHA256 Preissiegel

Kryptografische Signierung schützt Endbeträge vor Manipulation im Browser.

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

## Übergabe an das Payment-Gateway

Zahlungsschnittstelle prüft Signatur und Zeitstempel vor Belastung des Kontos.

## Preisangebots-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/pricing/quotes/calculate` | Angebot unter Anwendung dynamischer Regeln berechnen | Bearer JWT | `pricing.quotes.calculate` |
| `GET` | `/api/v1/pricing/quotes/{id}` | Bestehendes Preisangebot anhand der ID abrufen | Bearer JWT | `pricing.quotes.view` |

---

## See Also

- [Katalog & Dynamische Preisfindung](../../technical-docs/06-module-catalog-pricing)
- [Preistabellen & Währungsmatrizen](../../technical-docs/06-module-catalog-pricing)
- [Buchungs-Workspace & 2-Phasen-Sperren](../../technical-docs/05-module-venue)

