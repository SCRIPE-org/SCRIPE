# SCRIPE — Dependency-Based Roadmap (Direction, Not Committed Dates)

**Founder priority, 2026-10-08:** Source Pack foundation -> Party critical readiness -> CRM -> HRMS -> Venue and Finance sequencing determined by real dependencies. Keep the rest visible in the long-term catalog without treating them as current build scope.

## Track 0 — Evidence and architecture foundations (NOW)

- Inventory old plans, original data and implementation sources. Separate feature truth from aspirations.
- Make source index, governance, decision register, gap ledger and dependency graph.
- Verify current GitHub branches/SHAs for any PRD assertion. Freeze neither old docs nor the July roadmap as an unchallengeable description of October code.
- Preserve existing completed work and active parallel Venue stream; do not silently overwrite it.
- Create a Party/CRM cross-module dependency and migration inventory before writing full code.

**Gate:** Every P0 architecture question has a named, approved ADR or an explicitly bounded deferral. No broad `PRODUCTION_READY` labels from static inspection.

## Track 1 — Party domain stabilization / CRM dependency (FIRST engineering focus)

1. Atomic CreatePerson/CreateOrganization; remove ordinary mutable Party.Type; prevent subtype reassignment; repair existing partial/inconsistent rows with safe migration.
2. Canonical name model and multilingual behavior; contact/identifier/address domain policies with purpose-and-country awareness.
3. Tenant-scoped Party lookup by multiple fields and candidate matching, ranking and ambiguity handling; explicit uniqueness classification; no false global uniqueness rules.
4. Contextual business readiness contract: Party holds facts; caller owns completion requirements; server validates before irreversible operation.
5. Strict security on sensitive identifiers and access to contact and minor-related fields, audit and logging; no broad PII in search response.
6. Protect cross-module Party identity and historical references from unsafe delete or status-only merge. Decide merge mechanism before historical data migrations.
7. Contract and provider parity tests (SQL Server/PostgreSQL/Oracle), authorization, permission, no cross-tenant leakage, import/retry behavior.

**CRM entry gate:** Party canonical IDs, type/creation integrity, tenant-scoped party candidate resolution, contact handling, security rules and safe `merge`/delete semantics designed; concrete paths for existing legacy/incomplete records. UX refinements and advanced matching can continue alongside CRM if core interfaces are stable.

## Track 2 — CRM design starts as Party contracts stabilize (overlaps Track 1)

- Complete CRM product/domain workshops and feature tree, not just `Leads CRUD`.
- Define one reusable CRM engine for SCRIPE HQ and ordinary tenants with distinct data, permissions and specific SaaS provisioning adapter.
- Sales motions: subscriptions, editions/packs, standalone systems, bespoke ERP/apps/websites, implementation, integration, consulting, partnerships, upsells/renewals.
- CRM owns Lead/Opportunity/Pipeline/Activities and their transitions, not canonical Party records, tenant subscriptions, invoicing or provisioning.
- Design CRM PRD + ARD + ERD; legacy Entitlements `PlatformLead` migration plan, idempotent public intake and tenant upgrade vs creation paths.

**CRM implementation gate:** critical Party contracts pass tests; lead migration reconciliation and security workflow approved; product journeys and rollout acceptance defined. **Do not wait** for every future Party feature to be built.

## Track 3 — CRM implementation / migration (NEXT)

- Foundation: account/contact projections referencing Party; leads/opportunities/stages/actions, differentiated by product offering and user context.
- SCRIPE HQ Contact Sales funnels and lead intake; existing tenant upgrade; customer custom project; opportunity fulfillment adapters; secure platform provisioning request.
- Tenant CRM uses the same module, its own scoped data and independent feature entitlement.
- Audit, analytics, permissions, workflow and configuration under controlled first release; no generic engine sprawl not justified by real journeys.
- Migration from Entitlements with dual-read/write or controlled cutover **only after** a source-backed rollout decision; preserve history/IDs where possible and prove rollback.

## Track 4 — HRMS alignment (AFTER initial CRM critical path; specific prerequisites may overlap)

- Define Party Person <-> StaffMember mapping, one canonical person and multiple employment/workforce contexts; Identity actor separate.
- Staff directory, employment, qualifications, assignment and availability receive full evidence-based module dossier.
- Do not force every staff member to have login; do not duplicate Party as shadow identity.

## Track 5 — Venue / Finance (DEPENDENCY ORDER NOT LOCKED)

- Keep previous Venue active refactor documented; track blockers but postpone secondary debate until CRM/Party baseline is sound.
- Determine Venue/Finance implementation sequence using actual booking, deposit, invoicing, payment and refund dependencies; finance ownership may require earlier horizontal slices.
- End-to-end verification across Party -> pricing -> reservation -> financial truth before claiming Venue closure.

## Track 6 — Expand all other horizontal and vertical dossiers (CONTINUOUS documentation; execution later)

- OrganizationCore, Identity, Entitlements, CatalogPricing, Communication, Integrations, CustomFields, Compliance, Media, Documents, WorkManagement, Workflow, Analytics, Inventory, ServiceManagement, Academy, Sports Core, Football Intelligence and future standalone solutions.
- Maintain one capability map with explicit `AS_BUILT_CODE`, `TARGET_APPROVED`, `TARGET_PROPOSED`, `DEFERRED`, `UNKNOWN` and release/priority.

## Rule for prioritization

A module's **domain integrity + scope ownership** should be designed enterprise-grade from day one. Feature breadth should be shipped in validated slices. This avoids rebuilding foundations while preventing a never-ending pre-CRM enterprise platform project.
