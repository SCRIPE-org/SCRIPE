# Cotizaciones Criptográficas y Checkout

Sellos de precio HMAC-SHA256, validación segura en pasarela y caducidad a los 15 minutos.

Las cotizaciones bloquean el precio calculado durante el proceso de pago, evitando fraudes por manipulación.

> [!TIP]
> **Sellado Criptográfico de Precios**
> 
> Cada presupuesto genera una firma HMAC-SHA256 que vincula importe, recurso, fecha y clave del inquilino.

## Sellado Criptográfico HMAC-SHA256

Firma digital en cada cotización que impide modificaciones de tarifas en el navegador.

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

## Entrega Segura a la Pasarela

La pasarela valida la firma y el sello horario antes de realizar el cobro.

## APIs de Cotizaciones de Precio

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/pricing/quotes/calculate` | Calcular presupuesto aplicando las reglas dinámicas activas | Bearer JWT | `pricing.quotes.calculate` |
| `GET` | `/api/v1/pricing/quotes/{id}` | Obtener cotización existente mediante su identificador | Bearer JWT | `pricing.quotes.view` |

---

## See Also

- [Catálogo y Motor de Precios Dinámico](../../technical-docs/06-module-catalog-pricing)
- [Listas de Tarifas y Matrices Multidivisa](../../technical-docs/06-module-catalog-pricing)
- [Espacio de Reserva y Bloqueos en 2 Fases](../../technical-docs/05-module-venue)

