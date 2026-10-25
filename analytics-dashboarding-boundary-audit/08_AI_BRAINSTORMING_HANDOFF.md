# AI Brainstorming Handoff: Analytics and Dashboarding Boundary

## Current source reality

The Analytics backend module is an event/projection foundation: append-only tenant metric events, generic per-event/per-day count and numeric rollup, Core IAnalyticsRecorder contract, provider-specific persistence and read-only event/daily-metric APIs. It has no dashboard-definition API, layout aggregate, widget registry, saved report model, query builder, export or scheduled reporting. The frontend modules/analytics/analytics is the corresponding event-stream UI.

“Analytics” also appears under other owners. Identity provides admin monitoring dashboards, audit/security/platform health, tenant settings/theme/presets and per-admin preferences. Entitlements owns monthly subscription/revenue snapshots, forecasts, scheduled analytics digests and exports. Finance and Compliance own their operational analytics/reporting. Shared Home composes Platform and Tenant Command Centers. The monitoring frontend tree is Identity-backed and separate from the Analytics event stream.

## Working recommendation

Begin with no new backend module for the first Tenant Organization Command Center. Reuse the existing tenant dashboard grid and widget presentation where valid. Keep organization defaults in Identity tenant settings and personal preferences in Identity per-admin settings, with explicit permission and precedence. Consume existing source-owned read APIs. Analytics continues to own its events/projections; it must not become a cross-module KPI or layout engine.

Consider a dedicated Dashboarding module only if product decisions require independently named/shareable dashboards, published organization defaults plus personal overrides/versioning, server-side module widget registration, a cross-domain composition API, or separate dashboard quota/audit lifecycle that Identity settings cannot responsibly own. A responsive grid and customizable tenant overview alone do not justify it.

## Questions for product/architecture

1. Which of Platform Command Center, Organization Command Center, Module Dashboards and user-created dashboards are committed for first release versus longer-term directions?
2. Can a personal layout override the organization default? Which roles can edit/publish each, and how do reset/rollback work?
3. Are widgets fixed module-owned views or customer-composed data visualizations? Which initial widgets need cross-module aggregation?
4. Do users need to create/save reports, or only arrange existing approved cards? Are schedules/exports already satisfied by Entitlements/Compliance/Venue owners?
5. Which data must update live versus nightly, and how should each card expose freshness/partial failure?
6. Is current tenant settings JSON an acceptable bounded config store for the first slice, or is a typed Identity settings API change needed first?
7. What concrete lifecycle or operational requirement cannot be met by current Identity settings and module contracts and would justify a separate module?

## Non-goals and guardrails

Do not move domain KPI calculations, analytics events, audit/security, alerts or report ownership into Dashboarding. Do not add arbitrary SQL, generic query builders, dynamic plug-in manifests, micro-frontends or streaming infrastructure absent measured need. Dashboard widget metadata never replaces backend authorization. Organization and personal preference scope remain distinct.

## Evidence and caveat

See [01](01_ANALYTICS_AS_BUILT_INVENTORY.md) through [07](07_SOURCE_EVIDENCE_INDEX.md). Evidence comes from backend development SHA 8ee454b702cdc43c370b0a9fe661186ba4c57202 and frontend development SHA 265a17560700b7f527f47bcb8ac534c94a1bacf4. The prior dashboarding-forensic-2026-10-23 reports were read from the monorepo development snapshot and are summarized in [07](07_SOURCE_EVIDENCE_INDEX.md); local branch/submodule status, source alignment and tests remain unverified. Reconcile local source revisions before using this as a decision record.

