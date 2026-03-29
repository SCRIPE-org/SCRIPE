# Customization System — Definitive Plan v4

---

## Research Findings: How Top Platforms Handle Theme Marketplaces

| Platform | Free Themes | Premium Themes | Tied to Plan? |
|---|---|---|---|
| **Shopify** | ~15 free (by Shopify) | $140-$500 one-time purchase (3rd party) | NO — any plan can buy any theme |
| **WordPress** | Thousands free | $30-$80 on ThemeForest (standalone buy) | NO — standalone purchase |
| **Squarespace** | All templates included | No paid themes | YES — all included in subscription |
| **Wix** | All templates included | No paid themes | YES — all included in subscription |
| **HubSpot** | Some free | $15-$500 standalone (marketplace) | NO — standalone purchase |

### Best Practice: **Hybrid Model (Shopify + Squarespace)**

1. **Edition-Included themes** — come FREE with your edition (tier-gated like Squarespace)
2. **Standalone purchasable themes** — one-time buy, any edition can access (like Shopify paid themes)
3. **Free themes** — available to ALL, no edition required

---

## Data Model

### Theme Pricing Types

```
┌──────────────────────────────────────────────────────────────────┐
│                         LoginTheme                              │
├──────────────────────────────────────────────────────────────────┤
│  PricingType: enum                                               │
│    ├── Free           → Available to ALL editions                │
│    ├── EditionGated   → Included with edition tier OR buyable    │
│    └── StandaloneOnly → ONLY available via purchase              │
│                                                                  │
│  MinTierLevel: int    → 0 for Free, 1-N for EditionGated        │
│  IsAlsoBuyable: bool  → true = EditionGated but also purchasable│
│  Price: decimal?      → purchase price (Standalone OR buyable)   │
│  PriceCurrency: str?  → "USD" etc.                               │
│  IsFree: bool         → convenience (= PricingType.Free)         │
└──────────────────────────────────────────────────────────────────┘

🔑 KEY INSIGHT: EditionGated themes can ALSO be bought individually.
   A tenant without the right tier can still purchase the theme.
   StandaloneOnly themes are NEVER included in any edition — purchase only.
```

### Edition TierLevel

```
┌─────────────────────────────────────────────────────┐
│                     Edition                          │
│  (Entitlements.Domain.Entities)                      │
├─────────────────────────────────────────────────────┤
│  + TierLevel: int (NEW)                              │
│    ├── 0 = Free tier                                 │
│    ├── 1 = Basic/Starter                             │
│    ├── 2 = Professional                              │
│    ├── 3 = Enterprise                                │
│    └── N = Any future tier                           │
│                                                      │
│  Admin sets TierLevel when creating/editing edition  │
└─────────────────────────────────────────────────────┘
```

### Access Resolution

```
Can tenant access theme?
  │
  ├── PricingType == Free?
  │     → ✅ YES (always)
  │
  ├── PricingType == StandaloneOnly?
  │     └── Tenant has purchased it?
  │           → ✅ YES / 🔒 Show price + "Buy" button
  │
  └── PricingType == EditionGated?
        ├── Tenant's edition TierLevel >= theme.MinTierLevel?
        │     → ✅ YES ("Included in your plan")
        │
        ├── Tenant has purchased it? (IsAlsoBuyable == true)
        │     → ✅ YES ("Purchased")
        │
        └── Neither?
              → 🔒 Show BOTH options:
                • "Upgrade to unlock" (edition path)
                • "$49.99 Buy now" (purchase path, if IsAlsoBuyable)
```

### Theme Purchases (for Standalone themes)

```
┌─────────────────────────────────────────────────────┐
│              LoginThemePurchase (NEW)                │
├─────────────────────────────────────────────────────┤
│  Id: Guid                                            │
│  TenantId: Guid                                      │
│  LoginThemeId: Guid (FK → LoginTheme)                │
│  PurchasedAt: DateTime                               │
│  PaidAmount: decimal                                 │
│  Currency: string                                    │
│  PurchasedByAdminId: Guid                            │
│  TransactionRef: string? (payment reference)         │
│  IsRefunded: bool                                    │
│  RefundedAt: DateTime?                               │
└─────────────────────────────────────────────────────┘
```

> [!NOTE]
> The actual payment integration (Stripe, PayPal, etc.) is **v2 scope**. For now, the `LoginThemePurchase` table and the `Standalone` pricing type exist in the schema, but the "Buy" flow is **stubbed** (system admin can manually grant purchases). This future-proofs the schema without blocking current work.

---

## Component 1: Edition `TierLevel` Field

### Backend (Entitlements Module)

#### [MODIFY] [Edition.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/Edition.cs)
Add after line 32 (`IsRetired`):
```csharp
/// <summary>
/// Hierarchical tier level for feature/theme gating.
/// Higher levels automatically inherit all access from lower levels.
/// Fully dynamic: admin sets any integer value (0, 1, 2, 3, ... N).
/// No hardcoded tier names — the Edition.Name IS the tier label.
/// 0 = Free, 1+ = progressively higher premium tiers.
/// </summary>
public int TierLevel { get; set; } = 0;
```

> [!IMPORTANT]
> **TierLevel is fully dynamic.** There are NO predefined tier names (no "Starter", "Pro" labels).
> The admin types any integer (0, 1, 2, 50, 100 — any number works).
> The Edition's `DisplayNameEn`/`DisplayNameAr` IS the human label.
> When displaying "Requires Tier 2", the UI resolves: find all editions with `TierLevel >= 2` and shows their names.
> Creating a new edition with `TierLevel = 5` works instantly — no code changes.

#### Edition DTOs + Create/Update forms
- Add `TierLevel` (int) to edition create/update DTOs and commands
- Add `TierLevel` to edition create/update frontend forms (free-form number input, min 0, no max)
- Display tier level badge on edition list/detail views
- Validation: `TierLevel >= 0`

#### Cross-Module Interface
The Identity module needs to read edition `TierLevel` but can't reference Entitlements directly.
- Add method to `IFeatureChecker` or create `IEditionInfoProvider` in Core.Application:
  ```csharp
  Task<int> GetTenantTierLevelAsync(Guid tenantId, CancellationToken ct);
  ```
- Entitlements implements this: resolves active subscription → edition → TierLevel

#### Migration
```bash
nexora db add-migration AddEditionTierLevel -m Entitlements
```

### Frontend (Entitlements)
- Add `tierLevel` field to edition create/edit forms (number input, min 0, step 1)
- Show tier badge on edition list view (e.g., "Tier 2" chip)
- Tooltip on tier input: "Higher values unlock more restricted resources (themes, features). 0 = free tier."

---

## Component 2: Theme Pricing Model Changes

### Backend (Identity Module)

#### [NEW] `ThemePricingType.cs`
Path: `Identity.Domain/Enums/ThemePricingType.cs`
```csharp
public enum ThemePricingType
{
    /// <summary>Available to ALL tenants regardless of edition.</summary>
    Free = 0,

    /// <summary>
    /// Included with editions at or above MinTierLevel.
    /// Can ALSO be individually purchasable (if IsAlsoBuyable = true + Price set).
    /// </summary>
    EditionGated = 1,

    /// <summary>
    /// ONLY available via one-time purchase. Never included in any edition.
    /// </summary>
    StandaloneOnly = 2,
}
```

#### [MODIFY] [LoginTheme.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/LoginTheme.cs)
**Remove:**
- `RequiredEdition` (string) — line 130-131

**Add:**
```csharp
// ===== PRICING =====

/// <summary>Pricing model for this theme.</summary>
public ThemePricingType PricingType { get; set; } = ThemePricingType.Free;

/// <summary>
/// Minimum edition tier level required (only for EditionGated themes).
/// 0 = free tier, 1+ = higher tiers. Ignored for Free/StandaloneOnly.
/// </summary>
public int MinTierLevel { get; set; } = 0;

/// <summary>
/// Whether this EditionGated theme can ALSO be bought individually.
/// Only meaningful when PricingType == EditionGated.
/// Allows tenants without the right edition to purchase access.
/// StandaloneOnly themes are always buyable (this field is ignored for them).
/// </summary>
public bool IsAlsoBuyable { get; set; } = false;

/// <summary>
/// One-time purchase price. Required for StandaloneOnly themes and
/// EditionGated themes where IsAlsoBuyable == true. Null for Free.
/// </summary>
public decimal? Price { get; set; }

/// <summary>
/// Price currency code (e.g., "USD"). Required when Price is set.
/// </summary>
[MaxLength(3)]
public string? PriceCurrency { get; set; }
```

#### [NEW] `LoginThemePurchase.cs`
Path: `Identity.Domain/Entities/LoginThemePurchase.cs`
```csharp
public class LoginThemePurchase : AuditableEntity<Guid>
{
    public Guid TenantId { get; set; }
    public Guid LoginThemeId { get; set; }
    public virtual LoginTheme LoginTheme { get; set; } = default!;
    public Guid PurchasedByAdminId { get; set; }
    public decimal PaidAmount { get; set; }
    [MaxLength(3)]
    public string Currency { get; set; } = "USD";
    [MaxLength(200)]
    public string? TransactionRef { get; set; }
    public DateTime PurchasedAt { get; set; }
    public bool IsRefunded { get; set; }
    public DateTime? RefundedAt { get; set; }
}
```

#### [MODIFY] [ThemeCommandHandlers.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/Queries/Theme/ThemeCommandHandlers.cs)
**New [IsThemeAvailable](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/Queries/Theme/ThemeCommandHandlers.cs#121-129) logic (handles dual-access):**
```csharp
private static bool IsThemeAvailable(
    LoginTheme theme, int tenantTierLevel, HashSet<Guid> purchasedThemeIds)
{
    // Purchased themes are always available regardless of pricing type
    if (purchasedThemeIds.Contains(theme.Id))
        return true;

    return theme.PricingType switch
    {
        ThemePricingType.Free => true,
        ThemePricingType.EditionGated => tenantTierLevel >= theme.MinTierLevel,
        ThemePricingType.StandaloneOnly => false, // Must purchase
        _ => false,
    };
}

// Helper: can this theme be purchased?
private static bool IsThemeBuyable(LoginTheme theme)
{
    return theme.PricingType == ThemePricingType.StandaloneOnly
        || (theme.PricingType == ThemePricingType.EditionGated && theme.IsAlsoBuyable);
}
```

**New fields in [ThemeCardDto](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/DTOs/Tenant/LoginThemeDtos.cs#11-42):**
```csharp
// Existing IsAvailable tells if tenant can USE the theme right now
// NEW: IsBuyable tells if a "Buy" button should show
public bool IsBuyable { get; init; }     // Can this be purchased?
public bool IsPurchased { get; init; }   // Has this tenant already bought it?
public bool IsIncluded { get; init; }    // Is it included via edition tier?
```

- Remove ALL [GetEditionLevel()](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/Queries/Theme/ThemeCommandHandlers.cs#293-297) methods
- Get tenant's `TierLevel` by resolving: `Tenant → ActiveSubscription → Edition → TierLevel`
- Get `purchasedThemeIds` from `LoginThemePurchase` table for the tenant

**New fields in [ThemeCardDto](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/DTOs/Tenant/LoginThemeDtos.cs#11-42):**
```csharp
public ThemePricingType PricingType { get; init; }
public int MinTierLevel { get; init; }
public decimal? Price { get; init; }
public string? PriceCurrency { get; init; }
public bool IsPurchased { get; init; }  // For standalone: has tenant bought it?
```

#### [MODIFY] [LoginThemeSeeder.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Seeding/LoginThemeSeeder.cs)
Replace all `RequiredEdition` with `PricingType` + `MinTierLevel`:
- Free themes: `PricingType = Free, MinTierLevel = 0`
- Starter themes: `PricingType = EditionGated, MinTierLevel = 1`
- Pro themes: `PricingType = EditionGated, MinTierLevel = 2`
- Enterprise themes: `PricingType = EditionGated, MinTierLevel = 3`
- Add 2-3 standalone themes: `PricingType = Standalone, Price = 49.99m, PriceCurrency = "USD"`

#### [MODIFY] DTOs
- [ThemeCardDto](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/DTOs/Tenant/LoginThemeDtos.cs#11-42): add `PricingType`, `MinTierLevel`, `Price`, `PriceCurrency`, `IsPurchased`
- [UpsertThemeRequest](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/DTOs/Tenant/LoginThemeDtos.cs#62-92): replace `RequiredEdition` with `PricingType`, `MinTierLevel`, `Price`, `PriceCurrency`

#### Migration
```bash
nexora db add-migration ThemePricingModel -m Identity
```

### Frontend

#### [MODIFY] `ThemeMarketplaceTypes.ts`
- Add `ThemePricingType` enum: `Free | EditionGated | Standalone`
- Theme card shows:
  - Free → "✨ Free" green badge
  - EditionGated (locked) → "🔒 Upgrade to unlock" amber badge
  - EditionGated (unlocked) → "✅ Included" blue badge
  - Standalone (not purchased) → "💰 $49.99" price badge + "Buy" button
  - Standalone (purchased) → "✅ Purchased" badge

---

## Component 3: System Admin Global Defaults

### How it works
- System admins (`TenantId = null, IsSystemAdmin = true`) → ALL themes available
- "Apply" writes to `SystemSettings.DraftGlobalBrandingJson`
- Global defaults = the fallback for all tenants without custom branding
- System admin's "own" LoginTheme = global defaults

### Backend

#### [MODIFY] [ApplyThemeCommandHandler](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/Queries/Theme/ThemeCommandHandlers.cs#601-612)
Line 615-616: instead of rejecting `TenantId == null`:
```csharp
if (!_currentUser.TenantId.HasValue)
{
    if (!_currentUser.IsSystemAdmin)
        return Result.Failure(Error.Forbidden("Theme.NoTenant", "No tenant context"));

    // System admin → apply to Global Defaults (their "own" theme)
    var systemSettings = await _systemSettingsRepo.GetAsync(ct);
    if (request.MergeWithCurrent && !string.IsNullOrEmpty(systemSettings.DraftGlobalBrandingJson))
        systemSettings.DraftGlobalBrandingJson = DeepMergeJson(
            systemSettings.DraftGlobalBrandingJson, theme.ThemeDataJson);
    else
        systemSettings.DraftGlobalBrandingJson = theme.ThemeDataJson;

    // Audit + usage tracking (same as tenant flow)
    theme.UsageCount++;
    _themeRepo.Update(theme);
    await _unitOfWork.SaveChangesAsync(ct);
    return Result.Success();
}
```

#### [MODIFY] [GetThemeMarketplaceQueryHandler](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/Queries/Theme/ThemeCommandHandlers.cs#19-135)
When `TenantId == null` + system admin: `IsAvailable = true` for ALL themes.

---

## Component 4: Preview All / Apply Gated (Shopify Model)

### Rules
- **Browse**: ALL users see ALL themes in the marketplace
- **Preview**: ALL users can preview ANY theme (including locked/standalone)
- **Apply to Draft**: Only if `IsAvailable == true`
- **Nothing is live until Publish**: Apply just writes to DraftBrandingJson

### Frontend Changes

#### [MODIFY] [ThemeMarketplacePanel.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/ThemeMarketplacePanel.tsx)
Preview button ALWAYS visible. Apply button gated:
```tsx
// Preview — always visible
<Button variant="ghost" size="sm" onClick={() => onPreview(theme.slug)}>
  <Eye className="h-4 w-4" /> {t("themes.preview")}
</Button>

// Apply — conditional
{theme.isAvailable ? (
  <Button variant="default" size="sm" onClick={() => onApply(theme.slug)}>
    <Paintbrush className="h-4 w-4" /> {t("themes.apply")}
  </Button>
) : theme.pricingType === "Standalone" ? (
  <Button variant="outline" size="sm" disabled>
    <ShoppingCart className="h-4 w-4" /> ${theme.price}
  </Button>
) : (
  <Badge variant="secondary">
    <Lock className="h-3 w-3" /> {t("themes.upgradeToUnlock")}
  </Badge>
)}
```

### Preview Implementation

#### [MODIFY] `useStudioViewModel.ts`
```typescript
// Preview a theme WITHOUT applying it
const previewTheme = useCallback((themeDataJson: string) => {
  // Save current draft so we can restore it
  savedDraftRef.current = draft;
  // Build temporary draft from theme data
  const tempDraft = buildDraftFromThemeData(JSON.parse(themeDataJson));
  setDraft(tempDraft);
  setIsPreviewingTheme(true);
  sendToPreview(tempDraft);
}, [draft]);

// Restore original draft after preview
const exitThemePreview = useCallback(() => {
  if (savedDraftRef.current) {
    setDraft(savedDraftRef.current);
    sendToPreview(savedDraftRef.current);
    savedDraftRef.current = null;
  }
  setIsPreviewingTheme(false);
}, []);

// Refresh draft after apply (re-fetch from server)
const refreshDraft = useCallback(async () => {
  const branding = await repository.getMyBranding();
  const newDraft = buildDraftFromBranding(branding);
  setDraft(newDraft);
  sendToPreview(newDraft);
  setIsPreviewingTheme(false);
}, [repository]);
```

---

## Component 5: Reset to Default (2 Options)

### For Tenant Admins
1. **Reset to Published** — revert draft to what's currently live (undo all draft changes)
2. **Reset to Global Default** — revert draft to the system global defaults

### For System Admins
1. **Reset to Published** — revert global draft to current live global settings
2. **Reset to NEXORA Default** — revert to the factory-shipped NEXORA Default theme (hardcoded `nexora-default` slug)

### Backend

#### [NEW] `ResetBrandingToDefaultCommand`
```csharp
public record ResetBrandingToDefaultCommand(
    ResetType Type  // Published, GlobalDefault, FactoryDefault
) : ICommand;
```

Handler:
- `Published` → copy LiveBrandingJson → DraftBrandingJson
- `GlobalDefault` → copy GlobalDefaults → DraftBrandingJson (tenant only)
- `FactoryDefault` → fetch `nexora-default` theme → copy ThemeDataJson → DraftBrandingJson

### Frontend

#### [MODIFY] Studio Toolbar
Add dropdown with reset options:
```tsx
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="outline" size="sm">
      <RotateCcw className="h-4 w-4" /> {t("studio.reset.title")}
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem onClick={resetToPublished}>
      {t("studio.resetToPublished")}
    </DropdownMenuItem>
    {isSystemAdmin ? (
      <DropdownMenuItem onClick={resetToFactory}>
        {t("studio.resetToNexoraDefault")}
      </DropdownMenuItem>
    ) : (
      <DropdownMenuItem onClick={resetToGlobal}>
        {t("studio.resetToGlobalDefault")}
      </DropdownMenuItem>
    )}
  </DropdownMenuContent>
</DropdownMenu>
```

---

## Component 6: Auth Pages (Forgot + Reset Password)

### Backend — ✅ Already Complete
- `POST /api/v1/UserAuth/request-password-reset` (sends OTP)
- `POST /api/v1/UserAuth/reset-password-with-otp` (validates OTP + sets password)

### Auth pages inherit tenant branding
- The [(auth)](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/Queries/Theme/ThemeCommandHandlers.cs#797-858) layout resolves tenant from domain/subdomain
- All auth pages (`/login`, `/forgot-password`, `/reset-password`) render with the tenant's published branding tokens (colors, fonts, layout, logo)

### Studio Preview for Auth Pages
> [!IMPORTANT]
> **Static visual mockup ONLY** — identical to how login preview works.
> The preview iframe renders the forgot-password/reset-password **page layout** with:
> - Current draft branding tokens (colors, fonts, spacing, logo)
> - Static demo content (pre-filled placeholder data)
> - **NO real API calls** — buttons are inert, forms don't submit
> - Purpose: show admin what the page LOOKS LIKE with their branding, not test functionality
>
> This matches the existing `/studio-preview` pattern for the login page.

### Frontend — New Pages

#### [NEW] `src/app/(auth)/forgot-password/page.tsx`
Server component → renders `ForgotPasswordView`
- **Functional page** (real API calls) — this is the actual user-facing page

#### [NEW] `src/app/(auth)/reset-password/page.tsx`
Server component → renders `ResetPasswordView`
- **Functional page** (real API calls)

#### Studio preview versions
- The studio preview iframe uses a `?preview=true` query param
- When `preview=true`: forms render visually but buttons are disabled, no API calls
- Same components, different mode — avoids duplicating UI code

#### [NEW] Module: `src/modules/auth/password-reset/`
Clean architecture structure (service, viewmodel, view, schema)

**ForgotPasswordView:**
- Email input → "Send Reset Code" button
- On success → show "Check your email" with OTP code input inline
- Uses `@core/ui/input`, `@core/ui/button`, `@core/ui/card`
- In preview mode: all inputs have placeholder values, button shows but is disabled

**ResetPasswordView:**
- OTP code (6-digit) input → new password → confirm password
- On success → redirect to `/login` with toast (NOT auto-login — security best practice: force manual re-authentication after password change)
- Uses `@core/ui/input-otp`, `@core/ui/password-input`, `@core/ui/button`
- In preview mode: OTP shows "• • • • • •", password fields have dots, button disabled

#### [MODIFY] Route Guard
Add `/forgot-password` and `/reset-password` to public routes whitelist

#### [MODIFY] Login Page
Add "Forgot password?" link below password field

---

## Component 7: Remove Pages Tab + Core UI Rule

### Remove
- Delete [MultiPagePanel.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/MultiPagePanel.tsx) (broken, references non-existent repo methods)
- Remove "pages" from [StudioPanel](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/domain/entities/StudioDraft.ts#321-322) type and sidebar tabs

### [NEW] Core UI Rule: `_agents/rules/ui-components.md`
- All features MUST use `@core/ui/*` components
- Exception: Customizer Studio panels MAY use native elements with `// UI-EXCEPTION:` comment if Core UI styling conflicts
- components.json: `ui → @/core/ui` (shadcn, default style)

### Apply Core UI to ThemeMarketplacePanel
Replace native `<input>`, `<select>`, `<button>` where possible without breaking the compact studio design. Use `className` overrides for compact sizing.

---

## Component 8: 36+ Seeded Themes

Expand [LoginThemeSeeder.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Seeding/LoginThemeSeeder.cs) from 12 → 36+ themes:

| # | Theme | Category | PricingType | MinTier | Layout |
|---|---|---|---|---|---|
| 1 | NEXORA Default | minimal | Free | 0 | split-right |
| 2 | Corporate Blue | corporate | Free | 0 | split-right |
| 3 | Clean Slate | minimal | Free | 0 | centered |
| 4 | Midnight | creative | Free | 0 | immersive |
| 5 | Forest Green | minimal | Free | 0 | split-left |
| 6 | Arctic White | minimal | Free | 0 | centered |
| 7 | Warm Earth | corporate | Free | 0 | split-right |
| 8 | Steel Gray | corporate | Free | 0 | centered |
| 9 | Ocean Breeze | creative | EditionGated | 1 | glass-morphism |
| 10 | Sunset Glow | creative | EditionGated | 1 | gradient-wave |
| 11 | Healthcare Pro | corporate | EditionGated | 1 | split-left |
| 12 | Coral Reef | creative | EditionGated | 1 | magazine |
| 13 | Lavender Dreams | creative | EditionGated | 1 | floating-card |
| 14 | Nordic Blue | corporate | EditionGated | 1 | split-right |
| 15 | Emerald City | creative | EditionGated | 1 | overlay |
| 16 | Rose Gold | creative | EditionGated | 1 | split-left |
| 17 | Sky Blue | minimal | EditionGated | 1 | centered |
| 18 | Peach Blossom | creative | EditionGated | 1 | corner-card |
| 19 | Enterprise Slate | corporate | EditionGated | 2 | magazine |
| 20 | Neon Pulse | creative | EditionGated | 2 | overlay |
| 21 | Executive Gold | corporate | EditionGated | 2 | split-right |
| 22 | Royal Purple | creative | EditionGated | 2 | immersive |
| 23 | Ocean Deep | corporate | EditionGated | 2 | vertical-split |
| 24 | Carbon Fiber | creative | EditionGated | 2 | overlay |
| 25 | Crimson Power | creative | EditionGated | 2 | diagonal-split |
| 26 | Sapphire Blue | corporate | EditionGated | 2 | magazine |
| 27 | Amber Glow | creative | EditionGated | 2 | glass-morphism |
| 28 | Chrome | minimal | EditionGated | 2 | centered |
| 29 | Government Secure | corporate | EditionGated | 3 | centered |
| 30 | Cinematic | creative | EditionGated | 3 | mosaic |
| 31 | Platinum | minimal | EditionGated | 3 | mosaic |
| 32 | Diamond Black | creative | EditionGated | 3 | immersive |
| 33 | Aurora Borealis | creative | EditionGated | 3 | overlay |
| 34 | Marble | minimal | EditionGated | 3 | centered |
| 35 | Signature Red | creative | StandaloneOnly | — | $79.99 | diagonal-split |
| 36 | Holographic | creative | StandaloneOnly | — | $99.99 | glass-morphism |
| 37 | Obsidian | creative | StandaloneOnly | — | $49.99 | diagonal-split |
| 38 | Luxe Noir | corporate | StandaloneOnly | — | $129.99 | immersive |

**Dual-access themes** (EditionGated + IsAlsoBuyable = true):
- Ocean Breeze (tier 1, also $29.99)
- Neon Pulse (tier 2, also $49.99)
- Enterprise Slate (tier 2, also $59.99)
- Government Secure (tier 3, also $79.99)

> [!NOTE]
> **v1**: StandaloneOnly and buyable themes show prices but "Buy" button opens a modal:
> *"Contact your system administrator to purchase this theme."*
> System admin can manually grant purchases via admin panel.
> **v2 (Stripe)**: "Buy" triggers Stripe Checkout → `LoginThemePurchase` created on webhook.
> Schema is already future-proofed for Stripe integration.

---

## Component 9: Localization

All hardcoded strings → locale keys. Both EN and AR.

---

## Edge Cases Handled

| Edge Case | Resolution |
|---|---|
| Tenant downgrades edition → loses access to applied theme | Theme stays applied (snapshot in DraftBrandingJson). Can't RE-apply from marketplace. |
| Theme deleted while tenant has it applied | Tenant keeps their snapshot. Theme removed from marketplace. |
| System admin creates new edition with TierLevel=5 | All themes with `MinTierLevel <= 5` auto-available. No code changes needed. |
| System admin creates theme for specific tier | Sets `PricingType = EditionGated` + `MinTierLevel = N`. |
| Standalone theme purchase refunded | `IsRefunded = true` on purchase record. Theme becomes unavailable. |
| Theme deprecated while applied | Tenant keeps snapshot. Can't re-apply. Shows deprecation notice. |
| System admin previews theme (no tenant) | Preview works fine (client-side only). Apply writes to Global Defaults. |
| Concurrent theme apply (race condition) | `IUnitOfWork` + optimistic concurrency on TenantSettings. |
| Multiple admins in same tenant customizing | Draft is per-tenant (not per-admin). Last-writer-wins with RowVersion. |
| EditionGated theme also buyable — tenant already on right tier | Shows "✅ Included" (no need to buy). Purchase option hidden. |
| EditionGated theme also buyable — tenant on lower tier | Shows BOTH: "Upgrade" AND "Buy for $X". Two paths to access. |
| Tenant buys EditionGated theme then upgrades to that tier | No conflict — theme is accessible via BOTH paths. Purchase stays valid. |
| Tenant buys theme, then theme price increases | Tenant keeps access. Purchase price is locked at `PaidAmount`. |
| StandaloneOnly theme — admin tries to set MinTierLevel | Validation error: StandaloneOnly ignores MinTierLevel. Force 0. |
| System admin manually grants purchase (v1 flow) | Creates `LoginThemePurchase` record with `TransactionRef = "manual-grant"`. |
| Future Stripe integration | `TransactionRef` stores Stripe PaymentIntent ID. `PaidAmount` from Stripe. |
| Auth page preview in studio | Static mockup — no real API calls. Uses `?preview=true` flag. |
| TierLevel gap (editions 0, 1, 5 exist, 2-4 don't) | Works fine — themes with MinTierLevel=3 require tier 3+. Gap doesn't matter. |

---

## Execution Order

1. Core UI rule file + delete broken Pages tab
2. Edition `TierLevel` field (Entitlements backend)
3. Theme pricing model changes (Identity backend — entity, enum, seeder, handlers, DTOs)
4. System admin global defaults (ApplyThemeCommand fix)
5. LoginThemePurchase entity + configuration (future-proofing)
6. 36+ seeded themes
7. Frontend: ThemeMarketplacePanel (Core UI, preview-all, pricing badges)
8. Frontend: useStudioViewModel (preview/refresh/reset functions)
9. Localization (all keys EN + AR)
10. Auth pages (forgot-password + reset-password)
11. Build + verify

---

## Verification

1. `nexora build backend` — 0 errors
2. `nexora build frontend` — 0 errors
3. Browser: themes tab → 36+ themes visible with correct badges
4. Browser: preview locked theme → iframe updates → exit preview restores
5. Browser: apply free theme → draft updated → publish → live login changes
6. Browser: system admin → all available → apply → global defaults updated
7. Browser: tenant with Tier 1 → only Free + Tier 1 themes available
8. Browser: forgot-password → enter email → success → enter OTP + new password → redirect
9. Browser: localization switch → all strings translated
10. Browser: reset to default dropdown → both options work
