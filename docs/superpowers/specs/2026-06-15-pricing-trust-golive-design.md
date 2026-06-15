# Pricing & Trust Go-Live Design
**Date:** 2026-06-15  
**Stream:** C

## Scope
1. Multi-currency price matrix UI in edition admin (USD/EUR/SAR/EGP per tier)
2. Seed real EGP/SAR price points into the edition seeder
3. Trust signals go-live mode is handled by Stream B (SetSignupContentModeCommand)

---

## C1: Multi-Currency Price Matrix

### Backend

**UpdateEditionCurrencyPriceCommand**  
`PUT /api/v1/admin/entitlements/editions/{id}/prices`  
Body: `{ prices: [{ currency: string, monthlyAmount: decimal, annualAmount: decimal }] }`  
- Updates all currency prices for an edition in one call  
- Validates: each `currency` is in the supported list (USD, EUR, SAR, EGP, GBP, AED)  
- Validates: `annualAmount ≥ monthlyAmount × 10` (must be a valid annual discount)  
- Validates: `monthlyAmount ≥ 0`, `annualAmount ≥ 0`  
- Uses `IUnitOfWork` + `IEditionRepository`  
- `[AdminOnly]`  

**GetEditionPricesQuery**  
`GET /api/v1/admin/entitlements/editions/{id}/prices`  
Returns: `{ editionId, editionName, prices: [{ currency, monthlyAmount, annualAmount, isNative }] }`  
`isNative = true` for USD, EUR, SAR, EGP (seeded native prices); false = FX-converted  

### Frontend

Add a "Pricing" tab to the existing edition edit/detail admin page (wherever `/entitlements/editions/{id}` renders).

**PricingTab component:**  
- Table: rows = billing cycles (Monthly, Annual), columns = USD / EUR / SAR / EGP  
- Each cell: click to activate inline edit (input appears, blur or Enter saves)  
- Annual row shows savings % indicator: `(1 - annual/(monthly×12)) × 100`%  
- "Native" badge on USD/EUR/SAR/EGP columns; "~FX" badge on anything else  
- Currency columns are fixed (always show 4 columns)  
- `[Save All]` button fires `UpdateEditionCurrencyPrices` for the whole edition  
- Dirty state tracking: unsaved changes show a dot on the tab and disable navigation  
- Empty/zero price cells show "—" and are styled in muted color  

**Localization:**
```
entitlements.editions.pricing.tab
entitlements.editions.pricing.monthly, .annual
entitlements.editions.pricing.savings, .native, .fxConverted
entitlements.editions.pricing.save, .unsavedChanges
```

---

## C2: EGP/SAR Price Seeder Updates

Update `EditionSeeder.cs` to include real price points for EGP and SAR for all editions across all verticals.

**Pricing structure (agreed values — placeholders until confirmed by business):**

| Edition | USD/mo | EUR/mo | SAR/mo | EGP/mo |
|---------|--------|--------|--------|--------|
| Free | 0 | 0 | 0 | 0 |
| Pro (General) | 29 | 27 | 109 | 899 |
| Ultra (General) | 79 | 73 | 299 | 2,499 |
| Enterprise | custom | custom | custom | custom |
| Pro (ERP) | 49 | 45 | 185 | 1,499 |
| Ultra (ERP) | 129 | 119 | 485 | 3,999 |
| Pro (Healthcare) | 39 | 36 | 149 | 1,199 |
| Ultra (Healthcare) | 99 | 91 | 375 | 3,099 |

Annual = monthly × 12 × 0.83 (17% annual discount for all paid editions).

These values go into `EditionSeeder.cs` as the `NativePrice` rows for SAR and EGP. The seeder is idempotent (upsert on edition key + currency + cycle).

**Note:** These are initial seed values. The admin UI (C1) allows the business team to update them at any time without a deployment.

---

## Architecture Constraints
- `UpdateEditionCurrencyPriceCommand` uses upsert semantics in the repository (insert if no row, update if exists)
- Price validation happens in FluentValidation, not the handler
- Frontend tab is lazy-loaded (only fetches prices when tab is clicked)
- Dirty state uses React `useReducer` or a simple `Map<currency, {monthly, annual}>`
- No migration needed for C2 (seeder only)
- Migration needed for C1 only if price storage schema changes; if prices already stored as `EditionPrice` rows, just update seeder data
