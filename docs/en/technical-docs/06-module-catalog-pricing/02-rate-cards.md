# Rate Cards & Multi-Currency Matrices

Base hourly pricing, currency rate books, seasonal coefficients, and tiered volume structures.

Rate cards establish standard unit pricing for bookable spaces, coaching sessions, and equipment rentals.

> [!TIP]
> **Multi-Currency Price Books**
> 
> Rate cards support localized currencies with automatic currency conversion or explicit fixed pricing per region.

## Rate Card Matrix Architecture

Matrix configuration defining base rates, weekend multipliers, and holiday rate adjustments.

## Unit Rates & Increments

Configure granular hourly, half-hourly, and daily rate structures for resources.

## Rate Card APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/pricing/rate-cards` | List active rate cards by facility and resource type | Bearer JWT | `pricing.ratecards.view` |
| `POST` | `/api/v1/pricing/rate-cards` | Create a new rate card with price schedule | Bearer JWT | `pricing.ratecards.create` |

---

## See Also

- [Catalog & Dynamic Pricing Engine](../../technical-docs/06-module-catalog-pricing)
- [Dynamic Pricing Rules & Surcharges](../../technical-docs/06-module-catalog-pricing)
- [Cryptographic Price Quotes & Checkouts](../../technical-docs/06-module-catalog-pricing)

