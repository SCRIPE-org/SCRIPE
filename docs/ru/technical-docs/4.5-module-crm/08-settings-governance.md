# Управление CRM, двухуровневые настройки и движок FX

Двухуровневая архитектура настроек организации и пользователя с трехзначным мультивалютным учетом.

Разделяет глобальные политики тенанта и персональные предпочтения отображения для каждого менеджера.

## Двухуровневая архитектура: уровень тенанта и пользователя

Четкое разграничение корпоративного контроля и личной продуктивности под защитой строгих прав.

| Settings Tier | Storage Entity | Target Audience | Authorization & Scope |
| --- | --- | --- | --- |
| Tenant Governance | crm.crm_tenant_settings | Entire Organization | crm.pipelines.manage (Commercial Directors & Admins). Controls base currency, FX rates, and exit policies. |
| User Presentation | crm.crm_user_preferences | Individual Sales Rep | crm.leads.read / crm.opportunities.read (Personalized display currency, board density, and notifications). |

## Архитектура трехзначного моментального снимка курсов валют

Фиксирует по каждой сделке исходную сумму, пересчет в базовую валюту и точный моментальный снимок курса в UTC.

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

## Эндпоинты REST настроек и контракты

Единый интерфейс для комплексного запроса настроек, изменения политик и личных параметров пользователя.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/settings | [crm.leads.read] | Retrieve unified CRM settings payload containing tenant governance settings, custom FX rates, and user preferences. |
| PUT | /api/v1/crm/settings/tenant | [crm.pipelines.manage] | Update organization-wide governance rules, tenant base currency, exchange rates, and validation policies. |
| PUT | /api/v1/crm/settings/user | [crm.leads.read] | Persist individual sales rep preferences (display currency, default board layout, compact view, notifications). |

---

## See Also

- [Коммерческая CRM и Движок Доходов](../../technical-docs/4.5-module-crm)
- [Студия администрирования воронки по умолчанию](../../technical-docs/4.5-module-crm)
- [Жизненный цикл сделок и скорость канбана](../../technical-docs/4.5-module-crm)

