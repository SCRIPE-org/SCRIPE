# Architecture Alternatives and Recommendation

## Summary recommendation

Start with **Alternative C: no new backend module initially**, using Identity's existing per-tenant settings boundary for organization defaults and per-admin settings for personal preferences. Reuse/adapt the Tenant Command Center presentation and keep each domain's read API authoritative. Do not extend Analytics into a universal dashboard owner. Reassess Alternative B only when minimum cross-module lifecycle requirements are concrete and cannot be met cleanly through the existing settings boundary.

This recommendation follows current ownership. There is no Dashboarding backend API/persistence today, while Identity settings and independent domain contracts already exist. A saved, published, permission-aware dashboard product may justify a new module later; it is not proven by the Analytics event foundation or a static frontend builder.

## Comparison

| Dimension | A — Analytics owns everything | B — Dashboarding + Analytics | C — No new backend module initially |
|---|---|---|---|
| Boundary correctness | Poor: Analytics would own layout, personalization, theme, cross-module widgets, dashboards and reports despite its current narrow event/projection purpose. | Strong if narrow: Dashboarding owns dashboard definitions/config/layout; source modules own calculations, alerts and reports. | Good for first slice: Identity already owns tenant settings and per-admin preferences; domain APIs stay local. Explicitly transitional. |
| Coupling | High: Analytics gains Identity, Entitlements, Finance, Compliance and UI lifecycle concerns. | Moderate: Dashboarding composes public module contracts; contracts need governance and authorization metadata. | Lowest initially: frontend composition calls existing services, configuration writes to Identity. Can become awkward if many modules need dynamic contributions. |
| Implementation effort | High, plus migration/replacement of legacy settings. | Highest upfront: new module, schema, APIs, permissions, DI/registration, migration, integration and deployment lifecycle. | Lowest: use settings APIs and presentation code with targeted server policy/schema enhancements if required. |
| Persistence ownership | Misaligned if Analytics DB stores presentation config alongside event facts. | Clear independent schema/lifecycle. | Identity tenant/admin settings own config, consistent with current deployment; broad JSON/branding coupling remains. |
| Security | Risk of entangling analytics read permissions with dashboard-edit and cross-domain access. | Clean only if Dashboarding manages visibility and source endpoints still enforce access; adds new authorization surface. | Existing Identity settings permissions and per-source APIs exist; server must validate widget choices and tenant scope. |
| Frontend integration | Existing analytics/analytics and analytics/monitoring names compound ambiguity. | Clear presentation feature/module but each source still needs typed integration. | Reuses Tenant Command Center and shared UI; minimizes migration now. |
| Migration cost | High: reassign reports/config and redefine Analytics purpose. | Moderate/high: migrate DashboardThemeJson, presets, personal layouts and builder state. | Low now; moderate later if B is justified. Keep config versioned and adapters to bound future cost. |
| Scalability | Data reads can scale, but one central owner gains unrelated lifecycle/release responsibilities. | Better independent lifecycle if many dashboards and module contributors are real. | Adequate for one organization command center and fixed source-backed widgets. |
| Maintainability | Low: Analytics becomes a catch-all and source owners lose control. | High if limited; lower if generic framework grows ahead of requirements. | High for bounded scope; declines if JSON contracts and registries proliferate without a canonical settings contract. |
| Reuse | Reuses wrong backend boundary; frontend can be reused. | Reuses layouts/read contracts but needs persistence migration. | Maximizes reuse of Identity settings and Tenant Command Center while preserving domain owners. |
| Unnecessary complexity | High. | Medium/high before multi-dashboard publishing/registry requirements are proven. | Lowest. |
| Future migration cost | High and semantically confusing. | Low after investment, but investment may be unnecessary. | Manageable if first slice introduces explicit scope/version and avoids more ad hoc blob consumers. |

## Minimum evidence that would justify B

Approve a dedicated Dashboarding backend only when product confirms several of these as release requirements, with owners and acceptance criteria:

1. Multiple independently named dashboards per organization/user, with save/copy/share/delete lifecycle beyond one default overview.
2. Organization-published defaults and separately persisted personal overrides, with precedence, reset, rollback/versioning and conflict semantics that do not fit tenant/admin settings.
3. Module-contributed widget registration discovered/validated server-side, with module release lifecycle, compatibility versioning and permission/entitlement metadata.
4. Shared dashboards spanning multiple bounded contexts where server composition is needed for authorization, partial failure and per-widget freshness—but uses module contracts rather than direct DB access.
5. Role/persona presets, publication approvals/audit, or quota enforcement requiring a distinct domain model/workflow.
6. Measured settings payload/performance/operational issues, or a clear need to deploy/scale dashboard configuration independently from Identity.

Product aspirations such as visual customization, responsive grid, charts, bilingual labels or one organization overview do not by themselves meet this threshold. Existing settings/UI can serve those requirements while data remains with current owners.

## Recommended next architecture decisions

1. Define dashboard scope and precedence: system/platform, organization default, user override and module landing page.
2. Define ownership: Identity owns current settings transport and user/tenant identity; if a Dashboarding module is approved later, specify what migrates from TenantSettings/AdminSettingsJson and what stays with Branding.
3. Specify a minimal widget contract: stable ID, source module, typed config schema/version, required permission/module/edition, data endpoint contract, empty/error/freshness states, locale keys and responsive constraints. Keep renderer and business calculation with module/frontend owner.
4. Require server-side tenant/scope validation and existing source API authorization; never trust client widget metadata.
5. Decide if tenant overview customization is organization-admin-only and which roles get personal overrides. TenantOverviewViewModel currently uses a tenant setting; per-admin settings sync is a separate channel.
6. Reconcile historic “Analytics owns dashboards” to “Analytics owns event and analytical data contracts; dashboard configuration/presentation has separate ownership.”

