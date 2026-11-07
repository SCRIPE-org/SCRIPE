# CRM Governance, Dual-Tier Settings & Multi-Currency Engine

Dual-tier configuration architecture uniting organization tenant governance with user-specific presentation preferences, and a triple-value multi-currency FX snapshot engine.

The CRM Settings Engine provides a dual-tier configuration model: Tenant Governance Settings define organization-wide commercial policies, base currencies, and validation thresholds; User Preferences allow individual sales representatives to customize their display currencies, board view layouts, card densities, and notification thresholds.

## Dual-Tier Configuration Architecture: Tenant vs User Scope

Clean separation of organizational control and personal productivity. Tenant settings are strictly gated to administrators (crm.pipelines.manage), while user preferences are scoped to the authenticated sales professional.

| Settings Tier | Storage Entity | Target Audience | Authorization & Scope |
| --- | --- | --- | --- |
| Tenant Governance | crm.crm_tenant_settings | Entire Organization | crm.pipelines.manage (Commercial Directors & Admins). Controls base currency, FX rates, and exit policies. |
| User Presentation | crm.crm_user_preferences | Individual Sales Rep | crm.leads.read / crm.opportunities.read (Personalized display currency, board density, and notifications). |

## Triple-Value Multi-Currency FX Snapshot Architecture

To guarantee financial integrity across international commercial deals, the CRM module records three values on every transaction: Original Transaction Amount & Currency, Standardized Base Converted Amount, and the exact Exchange Rate Snapshot with UTC timestamp.

| Component | Field / Type | Financial Invariant & Purpose |
| --- | --- | --- |
| Original Transaction | EstimatedAmount (decimal) + CurrencyCode (string) | The contractually agreed currency and amount entered by the sales representative (e.g. SAR 6,120,000). |
| Base Converted Value | BaseAmount (decimal) | Standardized pipeline valuation computed against tenant's base currency (e.g. USD 1,632,000) for cross-deal rollups. |
| Audit Snapshot | FxRate (decimal) + FxTimestampUtc (DateTime) | Immutable exchange rate snapshot recorded at transaction time, immune to historical currency market fluctuations. |

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmOpportunity.cs -->
```csharp
// Triple-Value Multi-Currency FX Snapshot Architecture
public decimal EstimatedAmount { get; set; }
public string CurrencyCode { get; set; } = "SAR";

public decimal BaseEstimatedAmount { get; set; }
public decimal FxConversionRate { get; set; } = 1.0m;
public DateTime FxRateSnapshotUtc { get; set; } = DateTime.UtcNow;
```

## Settings REST Endpoints & Contracts

Unified settings endpoints providing combined retrieval, organization-wide governance mutations, and individual user preference updates.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/settings | [crm.leads.read] | Retrieve unified CRM settings payload containing tenant governance settings, custom FX rates, and user preferences. |
| PUT | /api/v1/crm/settings/tenant | [crm.pipelines.manage] | Update organization-wide governance rules, tenant base currency, exchange rates, and validation policies. |
| PUT | /api/v1/crm/settings/user | [crm.leads.read] | Persist individual sales rep preferences (display currency, default board layout, compact view, notifications). |

---

## See Also

- [Commercial CRM & Revenue Engine](../../technical-docs/4.5-module-crm)
- [Tenant Default Pipeline Administration Studio](../../technical-docs/4.5-module-crm)
- [Opportunities Lifecycle & Kanban Velocity](../../technical-docs/4.5-module-crm)

