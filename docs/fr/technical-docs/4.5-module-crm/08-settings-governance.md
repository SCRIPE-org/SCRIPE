# Gouvernance CRM, Configuration Double Niveau & Moteur FX

Architecture de configuration double unissant gouvernance d'organisation et préférences utilisateur avec moteur FX à triple valeur.

Le moteur de configuration CRM propose un modèle à deux niveaux : les paramètres locataires régissent les politiques d'organisation, tandis que les préférences utilisateur personnalisent l'expérience du commercial.

## Architecture Double Niveau : Portée Locataire vs Utilisateur

Séparation nette entre contrôle organisationnel et productivité individuelle, protégée par des habilitations strictes.

| Settings Tier | Storage Entity | Target Audience | Authorization & Scope |
| --- | --- | --- | --- |
| Tenant Governance | crm.crm_tenant_settings | Entire Organization | crm.pipelines.manage (Commercial Directors & Admins). Controls base currency, FX rates, and exit policies. |
| User Presentation | crm.crm_user_preferences | Individual Sales Rep | crm.leads.read / crm.opportunities.read (Personalized display currency, board density, and notifications). |

## Architecture d'Instantané de Taux de Change à Triple Valeur

Chaque transaction enregistre le montant original, la conversion en devise de référence et le taux de change exact à l'instant UTC.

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

## Points de Terminaison REST Paramètres & Contrats

Interface unifiée pour la récupération combinée, les mutations de gouvernance et les préférences personnelles.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/settings | [crm.leads.read] | Retrieve unified CRM settings payload containing tenant governance settings, custom FX rates, and user preferences. |
| PUT | /api/v1/crm/settings/tenant | [crm.pipelines.manage] | Update organization-wide governance rules, tenant base currency, exchange rates, and validation policies. |
| PUT | /api/v1/crm/settings/user | [crm.leads.read] | Persist individual sales rep preferences (display currency, default board layout, compact view, notifications). |

---

## See Also

- [CRM Commercial & Moteur de Revenus](../../technical-docs/4.5-module-crm)
- [Studio d'Administration du Pipeline par Défaut](../../technical-docs/4.5-module-crm)
- [Cycle de Vie des Opportunités & Vélocité Kanban](../../technical-docs/4.5-module-crm)

