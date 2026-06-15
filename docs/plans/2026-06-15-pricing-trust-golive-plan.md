# Pricing & Trust Go-Live Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add multi-currency price matrix to the edition admin (USD/EUR/SAR/EGP), update the edition seeder with real EGP/SAR price points, and expose a backend command for batch price updates.

**Architecture:** Backend adds `UpdateEditionCurrencyPriceCommand` (batch upsert) + `GetEditionPricesQuery`. Frontend adds a "Pricing" tab to the existing edition admin editor. Seeder update is data-only — no schema changes needed if edition prices are already stored as rows.

**Tech Stack:** .NET 10 (C#), Next.js 16, TanStack Query, Tailwind.

**Spec:** `docs/superpowers/specs/2026-06-15-pricing-trust-golive-design.md`

---

### Task 1: Verify EditionPrice schema + add GetEditionPricesQuery

**Files:**
- Read: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/Edition.cs` (or similar) to find price storage
- Read: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/EditionSeeder.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Editions/GetEditionPrices/GetEditionPricesQuery.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Editions/GetEditionPrices/GetEditionPricesQueryHandler.cs`

**Step 1: Read the edition domain entity**
Before writing anything, read the Edition entity file to understand how prices are stored:
```bash
# Find the edition entity
grep -r "class Edition" SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/ --include="*.cs" -l
```
Then read the file. Look for `EditionPrice`, `MonthlyPrice`, `AnnualPrice` fields or a related `EditionPricing` child entity.

**Step 2: Create GetEditionPricesQuery**
```csharp
// GetEditionPricesQuery.cs
public sealed record GetEditionPricesQuery(string EditionId) 
    : IQuery<Result<EditionPricesDto>>;

public sealed record EditionPriceDto(
    string Currency,
    decimal MonthlyAmount,
    decimal AnnualAmount,
    bool IsNative  // true for USD, EUR, SAR, EGP
);

public sealed record EditionPricesDto(
    string EditionId,
    string EditionName,
    IReadOnlyList<EditionPriceDto> Prices
);
```

**Step 3: Create the query handler**
Handler fetches the edition with its prices, maps to DTO. `IsNative = true` for `["USD","EUR","SAR","EGP"]`.

**Step 4: Add GET endpoint to EditionsController**
Find the existing `EditionsController.cs`. Add:
```csharp
[HttpGet("{id}/prices")]
[PermissionRequired("editions.view")]
public async Task<IActionResult> GetPrices(string id, CancellationToken ct = default)
{
    var result = await _mediator.Send(new GetEditionPricesQuery(id), ct);
    return result.IsSuccess ? Ok(result.Value) : NotFound(new { error = result.Error.Message });
}
```

**Step 5: Build + commit**
```bash
scripe build backend
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Editions/GetEditionPrices/
git add SCRIPE-Backend/src/Host/API/Controllers/Entitlements/EditionsController.cs
git commit -m "feat(editions): add GetEditionPrices query and GET /editions/{id}/prices endpoint"
```

---

### Task 2: UpdateEditionCurrencyPriceCommand

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Editions/UpdateEditionCurrencyPrice/UpdateEditionCurrencyPriceCommand.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Editions/UpdateEditionCurrencyPrice/UpdateEditionCurrencyPriceCommandHandler.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Editions/UpdateEditionCurrencyPrice/UpdateEditionCurrencyPriceCommandValidator.cs`
- Modify: `SCRIPE-Backend/src/Host/API/Controllers/Entitlements/EditionsController.cs`

**Step 1: Create command**
```csharp
public sealed record EditionCurrencyPriceEntry(
    string Currency,
    decimal MonthlyAmount,
    decimal AnnualAmount
);

public sealed record UpdateEditionCurrencyPriceCommand(
    string EditionId,
    IReadOnlyList<EditionCurrencyPriceEntry> Prices
) : ICommand<Result<Unit>>;
```

**Step 2: Create validator**
```csharp
public class UpdateEditionCurrencyPriceCommandValidator : AbstractValidator<UpdateEditionCurrencyPriceCommand>
{
    private static readonly HashSet<string> SupportedCurrencies = ["USD", "EUR", "SAR", "EGP", "GBP", "AED"];

    public UpdateEditionCurrencyPriceCommandValidator()
    {
        RuleFor(x => x.EditionId).NotEmpty();
        RuleFor(x => x.Prices).NotEmpty();
        RuleForEach(x => x.Prices).ChildRules(p =>
        {
            p.RuleFor(x => x.Currency).Must(c => SupportedCurrencies.Contains(c.ToUpper()))
             .WithMessage("Unsupported currency.");
            p.RuleFor(x => x.MonthlyAmount).GreaterThanOrEqualTo(0);
            p.RuleFor(x => x.AnnualAmount).GreaterThanOrEqualTo(0)
             .Must((cmd, annual) => true); // annual >= monthly*10 validated in handler
        });
    }
}
```

**Step 3: Create handler**
The handler does an **upsert** for each currency entry:
```csharp
public async Task<Result<Unit>> Handle(UpdateEditionCurrencyPriceCommand request, CancellationToken ct)
{
    var editionId = _idEncryption.Decrypt(request.EditionId);
    var edition = await _editionRepository.GetByIdAsync(editionId, ct);
    if (edition is null) return Error.NotFound("edition_not_found", "Edition not found.");

    foreach (var entry in request.Prices)
    {
        // Validate annual >= monthly * 10 (must represent a real discount)
        if (entry.MonthlyAmount > 0 && entry.AnnualAmount > 0 && entry.AnnualAmount < entry.MonthlyAmount * 10)
            return Error.Validation("invalid_annual_price",
                $"Annual price for {entry.Currency} must be at least 10× monthly (no discount).");

        await _editionRepository.UpsertPriceAsync(
            editionId,
            currency: entry.Currency.ToUpper(),
            monthlyAmount: entry.MonthlyAmount,
            annualAmount: entry.AnnualAmount,
            ct: ct);
    }

    await _unitOfWork.SaveChangesAsync(ct);
    return Result.Success();
}
```

**Step 4: If `IEditionRepository.UpsertPriceAsync` doesn't exist**, add it to the interface and implement it:
```csharp
// In IEditionRepository:
Task UpsertPriceAsync(Guid editionId, string currency, decimal monthlyAmount, decimal annualAmount, CancellationToken ct);

// In EditionRepository (Infrastructure):
public async Task UpsertPriceAsync(Guid editionId, string currency, decimal monthlyAmount, decimal annualAmount, CancellationToken ct)
{
    var existing = await _context.EditionPrices
        .FirstOrDefaultAsync(p => p.EditionId == editionId && p.Currency == currency, ct);
    
    if (existing is null)
    {
        _context.EditionPrices.Add(new EditionPrice 
        { 
            Id = Guid.NewGuid(), EditionId = editionId, Currency = currency,
            MonthlyAmount = monthlyAmount, AnnualAmount = annualAmount 
        });
    }
    else
    {
        existing.MonthlyAmount = monthlyAmount;
        existing.AnnualAmount = annualAmount;
    }
}
```

**Step 5: Add PUT endpoint**
```csharp
[HttpPut("{id}/prices")]
[PermissionRequired("editions.update")]
public async Task<IActionResult> UpdatePrices(string id, [FromBody] UpdateEditionCurrencyPriceCommand cmd, CancellationToken ct = default)
{
    var result = await _mediator.Send(cmd with { EditionId = id }, ct);
    return result.IsSuccess ? NoContent() : BadRequest(new { error = result.Error.Message });
}
```

**Step 6: Build + commit**
```bash
scripe build backend
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Editions/UpdateEditionCurrencyPrice/
git add SCRIPE-Backend/src/Host/API/Controllers/Entitlements/EditionsController.cs
git commit -m "feat(editions): add UpdateEditionCurrencyPrice command with upsert and PUT /editions/{id}/prices endpoint"
```

---

### Task 3: Update EditionSeeder with EGP/SAR prices

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/EditionSeeder.cs`

**Step 1: Read the current EditionSeeder**
Read the full file to understand the current price seeding pattern and all edition keys.

**Step 2: Add EGP and SAR price rows**
Find where prices are seeded. Add SAR and EGP entries for all paid editions. Use these values:

```csharp
// General vertical
("pro_general",   "SAR", monthly: 109m,  annual: 1086m),   // ~17% annual discount
("pro_general",   "EGP", monthly: 899m,  annual: 8950m),
("ultra_general", "SAR", monthly: 299m,  annual: 2979m),
("ultra_general", "EGP", monthly: 2499m, annual: 24900m),

// ERP vertical
("pro_erp",       "SAR", monthly: 185m,  annual: 1842m),
("pro_erp",       "EGP", monthly: 1499m, annual: 14929m),
("ultra_erp",     "SAR", monthly: 485m,  annual: 4827m),
("ultra_erp",     "EGP", monthly: 3999m, annual: 39830m),

// Healthcare vertical
("pro_healthcare",   "SAR", monthly: 149m,  annual: 1483m),
("pro_healthcare",   "EGP", monthly: 1199m, annual: 11936m),
("ultra_healthcare", "SAR", monthly: 375m,  annual: 3732m),
("ultra_healthcare", "EGP", monthly: 3099m, annual: 30845m),
```

The seeder must be **idempotent** — use upsert semantics (check existence before inserting).

**Step 3: Build + commit**
```bash
scripe build backend
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/EditionSeeder.cs
git commit -m "feat(pricing): seed EGP and SAR native prices for all paid editions across all verticals"
```

---

### Task 4: Frontend — Pricing Tab in Edition Admin

**Files:**
- Read first: the existing edition admin module location
  ```bash
  find SCRIPE-Frontend/src/modules/entitlements -name "*edition*" -o -name "*Edition*" | head -20
  ```
- Create: `SCRIPE-Frontend/src/modules/entitlements/editions/src/presentation/components/EditionPricingTab.tsx`
- Modify: Edition edit view (wherever the edition detail tabs live)
- Modify: Edition repository + viewmodel to add price fetch/update

**Step 1: Add price API methods to editions repository**
```typescript
async getEditionPrices(id: string): Promise<EditionPrices> {
  const res = await this.api.get<EditionPricesDto>(`/editions/${id}/prices`);
  return EditionPricesMapper.toDomain(res);
}

async updateEditionPrices(id: string, prices: PriceEntry[]): Promise<void> {
  await this.api.put(`/editions/${id}/prices`, { prices });
}
```

**Step 2: Define EditionPrices domain entity**
```typescript
export interface PriceEntry { currency: string; monthlyAmount: number; annualAmount: number; isNative: boolean; }
export interface EditionPrices { editionId: string; editionName: string; prices: PriceEntry[]; }
const NATIVE_CURRENCIES = new Set(["USD", "EUR", "SAR", "EGP"]);
const ALL_CURRENCIES = ["USD", "EUR", "SAR", "EGP"];
```

**Step 3: Create EditionPricingTab component**
```tsx
// EditionPricingTab.tsx
"use client";
import { useState, useEffect } from "react";

interface Props {
  editionId: string;
  prices: PriceEntry[];
  onSave: (prices: PriceEntry[]) => Promise<void>;
  isSaving: boolean;
  tokens: ThemeTokens;
  t: (key: string) => string;
}

export function EditionPricingTab({ editionId, prices, onSave, isSaving, tokens, t }: Props) {
  const [draft, setDraft] = useState<Record<string, { monthly: string; annual: string }>>({});
  const isDirty = Object.keys(draft).length > 0;

  // Initialize draft from prices
  useEffect(() => {
    const initial: typeof draft = {};
    for (const p of ALL_CURRENCIES) {
      const existing = prices.find(pr => pr.currency === p);
      initial[p] = { 
        monthly: existing ? String(existing.monthlyAmount) : "", 
        annual: existing ? String(existing.annualAmount) : "" 
      };
    }
    setDraft(initial);
  }, [prices]);

  function handleSave() {
    const entries: PriceEntry[] = ALL_CURRENCIES
      .filter(c => draft[c]?.monthly || draft[c]?.annual)
      .map(c => ({
        currency: c,
        monthlyAmount: parseFloat(draft[c]?.monthly || "0"),
        annualAmount: parseFloat(draft[c]?.annual || "0"),
        isNative: NATIVE_CURRENCIES.has(c),
      }));
    onSave(entries);
  }

  return (
    <div className="space-y-4">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="text-left py-2 pr-4 font-medium" style={{ color: tokens.inkMuted }}>Currency</th>
            <th className="text-left py-2 pr-4 font-medium" style={{ color: tokens.inkMuted }}>Monthly</th>
            <th className="text-left py-2 pr-4 font-medium" style={{ color: tokens.inkMuted }}>Annual</th>
            <th className="text-left py-2 font-medium" style={{ color: tokens.inkMuted }}>Savings</th>
          </tr>
        </thead>
        <tbody>
          {ALL_CURRENCIES.map(currency => {
            const m = parseFloat(draft[currency]?.monthly || "0");
            const a = parseFloat(draft[currency]?.annual || "0");
            const savings = m > 0 && a > 0 ? Math.round((1 - a / (m * 12)) * 100) : null;
            return (
              <tr key={currency} className="border-t" style={{ borderColor: tokens.border }}>
                <td className="py-2 pr-4">
                  <span className="font-mono font-medium text-xs px-2 py-0.5 rounded"
                        style={{ background: `${tokens.accent}12`, color: tokens.accent }}>
                    {currency}
                  </span>
                  {NATIVE_CURRENCIES.has(currency) && (
                    <span className="ml-1 text-[0.625rem]" style={{ color: tokens.inkFaint }}>native</span>
                  )}
                </td>
                <td className="py-2 pr-4">
                  <input
                    type="number" min="0" step="0.01"
                    value={draft[currency]?.monthly ?? ""}
                    onChange={e => setDraft(d => ({ ...d, [currency]: { ...d[currency], monthly: e.target.value } }))}
                    className="w-28 rounded-lg px-2 py-1 text-sm outline-none ring-1 focus:ring-2"
                    style={{ background: tokens.surfaceInput, color: tokens.ink, ringColor: tokens.border }}
                    placeholder="0.00"
                  />
                </td>
                <td className="py-2 pr-4">
                  <input
                    type="number" min="0" step="0.01"
                    value={draft[currency]?.annual ?? ""}
                    onChange={e => setDraft(d => ({ ...d, [currency]: { ...d[currency], annual: e.target.value } }))}
                    className="w-28 rounded-lg px-2 py-1 text-sm outline-none ring-1 focus:ring-2"
                    style={{ background: tokens.surfaceInput, color: tokens.ink, ringColor: tokens.border }}
                    placeholder="0.00"
                  />
                </td>
                <td className="py-2">
                  {savings !== null && savings > 0 && (
                    <span className="text-xs font-medium" style={{ color: "#22c55e" }}>
                      {savings}% off
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {isDirty && (
        <div className="flex items-center gap-3 pt-2">
          <div className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ background: tokens.accent }} />
          <span className="text-xs" style={{ color: tokens.inkMuted }}>Unsaved changes</span>
        </div>
      )}
      <button
        onClick={handleSave}
        disabled={isSaving || !isDirty}
        className="rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-50 transition-transform hover:-translate-y-0.5"
        style={{ background: tokens.gradientCta, color: tokens.accentContrast }}
      >
        {isSaving ? "Saving…" : "Save Prices"}
      </button>
    </div>
  );
}
```

**Step 4: Add "Pricing" tab to edition detail page**
Find where the edition edit page/tabs are defined. Add a "Pricing" tab that lazy-loads `EditionPricingTab` when clicked. The tab fetches prices on first open.

**Step 5: Build check + commit**
```bash
cd SCRIPE-Frontend && pnpm build 2>&1 | tail -20
git add SCRIPE-Frontend/src/modules/entitlements/editions/
git commit -m "feat(pricing): add multi-currency price matrix tab to edition admin editor"
```
