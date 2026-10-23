# Architectural Options and Trade-offs

No direction is selected. Options are evaluated against observed code, not a speculative wishlist.

| Dimension | A. Evolve existing infrastructure | B. Replace config, reuse widgets | C. Dedicated Dashboarding Module |
|---|---|---|---|
| Product value | Clarify tenant layout ownership and fix save/cache/permission behavior with smallest scope. | Separate layout persistence/schema from broad `DashboardThemeJson`, retain current widget UI and module-owned data. | Explicit shared configuration contracts if multiple independently owned products need them. |
| Complexity/cost | Lowest; still needs scope/version semantics. Mixed JSON remains. | Medium; new API/data migration and adapters. | Highest; new module persistence, contracts, permission, entitlement, migration and operations. |
| Frontend | Adjust existing hook/editor/cache. | Add repository/service for config; bridge current grid and catalog. | Rehome shared UI or provide contracts; avoid centralizing module data ownership. |
| Backend | Keep Identity customization fields and improve contract. | New config contract; retain theme fields in Identity. | New module and integration with Identity/user/org scopes. |
| Security/scope | Must choose tenant, user, role or branch owner; existing endpoint protects tenant settings. | Can model ownership explicitly; data access still remains with domain APIs. | Formal scope model is possible but creates cross-module authorization obligations. |
| Migration | Fewest changes; JSON retained. | Transform `overviewLayout`, preserve theme/presets. | Largest migration and compatibility surface. |
| Coupling/extensibility | Hard-coded catalog remains; least abstraction. | Reusable presentation without plugin framework. | Useful only if multiple products require stable contributions and lifecycle. |
| Deliberately unsupported | Collaboration/universal widgets unless needed. | Marketplace or universal analytics engine. | Centralizing domain data/business logic merely because the frame is shared. |

## Decision criteria

A dedicated module is more compelling if owners require independent modules to publish widgets via stable contracts; user, role, tenant, organization and branch layouts with precedence; shared/published dashboard lifecycle/versioning; or separate permissions/entitlements/audit. If need is one tenant overview with a few layout preferences, smaller configuration is sufficient.

Operational, analytical and platform monitoring surfaces have different data owners and security needs, even if they reuse visual primitives. A shared module should not absorb domain data queries without evidence.

**Reasoned inference:** Direction B directly addresses the evidenced coupling between layout and `DashboardThemeJson` while preserving current UI. This is not an implementation recommendation before the owner chooses ownership semantics and verifies cross-device/sharing needs.
