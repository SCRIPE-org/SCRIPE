# Evidence ledger, project policy and source map

## What this launch pack is grounded in

**Source:** Original attached `SCRIPE_CONTACTS_PARTY_COMPLETE_HANDOFF_2026-10-10.zip` carried into `99_ORIGINAL_HANDOFF` unchanged. It contains:

- `00_START` / `01_HISTORY`: accepted canonical Party design, historical decisions, branches and constraints.
- `02_CONTACTS_RENAME`: display-name vs technical rename impact and compatibility analysis.
- `03_ODOO_REFERENCE`: official-doc feature comparison and a clear statement that the live Runbot was NOT authenticated/reviewed in that prior handoff.
- `04_PRODUCT_UX`: aspirational Contacts screen architecture and UX acceptance.
- `05_BACKEND_FRONTEND_AND_ROADMAP`: the reported API contracts, shared vs Party ownership and previous agent prompts.
- `06_EVIDENCE/CODEX_REPORTS`: most recent self-reported backend test state.
- `06_EVIDENCE/ANTIGRAVITY_REPORTS`: most recent self-reported frontend state/tests and claimed screenshot filenames without uploaded images.
- `06_EVIDENCE/ADRS_AND_HANDOFFS`: accepted Unicode FullName ADR and frontend handoff.
- `08_VISUAL_REFERENCES`: original dark graphite/lime Contacts reference PNGs, not screenshots of actual implemented pages.

## Self-reported state to VERIFY at current checked-out local repo (not asserted here as final)

**Codex prior report:** 310 Party application tests + 6 HTTP tests, Person durable retry, quota mapping, root soft-delete child visibility. Organization durable receipt missing, legacy root-only `POST /api/v1/Parties` exposed, legacy Person FLS 200 HTTP proof missing, provider-runtime / actual DB proof unavailable. Old migrations reported previously applied by owner.

**Antigravity prior report:** Directory, create Person/Org, 360 pages, 22 Vitest tests and 10 Playwright Chromium tests with mocked API/auth. Screenshots allegedly saved locally in reports/screenshots but **not uploaded** in handoff; 100% match unverified. Generic Party create caller and fake verification/completeness/retry semantics require inspection.

**Owner decision in this chat:** show `Contacts / جهات الاتصال` to operators; do not rename the internal Party module. Finish essential Contacts core so CRM can start; avoid overengineering. Existing DB claim is not authoritative enough to bypass schema checks or approval.

## Odoo evidence status at launch

- Checked public Runbot URL on 2026-10-10: redirected to Login screen. **No authenticated UI exploration by the assistant.** Antigravity owns that live interactive review.
- Odoo 19 official documentation shows Person/Company contacts, optional associations, contact details, address types and related records. Documentation also describes CRM conversion with create-new or link-existing customer. This is **documentation evidence**, not proof that the supplied Runbot has those exact apps/features enabled.
- Version of supplied Runbot NOT verified; do not infer it is 19.0 from documentation URLs.

## SCRIPE ownership constitution

| Owner | Truth |
|---|---|
| PartyKernel | Canonical Person/Organization, contact points, relationships and Party identity |
| Identity | Login accounts/tenant memberships/permission grants — not each Party |
| CRM | Leads/opportunities, pipelines, sales activities and commercial lifecycle — not Party identity |
| HRMS | Staff profile and employment — not login or Party table |
| Entitlements | Platform packages/feature/quota accounting |
| Shared Enterprise Foundations | Generic normalization/idempotency/search patterns if approved |

## Known architecture guardrails

- Disciplined .NET modular monolith, module-owned DbContexts/migrations, no cross-module EF FK/nav/repo/SQL ownership leakage.
- Frontend Next.js module-owned code with typed API contracts, appropriate presentation/model separation, existing DI/repository patterns, thin route connectors, EN/AR RTL.
- Tenant-owned canonical `PartyId`, type immutable, Person FullName entered verbatim, Org LegalName separate, progressive enrichment, no universal phone/email/ID requirements, no automatic merge.
- Security: tenant scoping, encrypted public identifiers, real field-level projections/access control, feature/quota/permissions, auditable mutations, meaningful errors.
- No old migrations reapplied or DB writes without owner approval; no unapproved Git remote/commit/branch changes.

## Release scope decision (why not build all Odoo now)

Odoo is a product comparison reference. Contacts V1 must make the upcoming CRM **find/select existing and create typed new** reliably. Fully replicating Odoo activities, import/export, tags, financial tabs, Merge/Dedup pipelines and extensive address subtypes now creates time/ownership/security risks and is NOT a precondition for CRM if the first CRM flows don't use them. See `03_SCOPE_AND_PRIORITY_MATRIX.md` for conditional exceptions.
