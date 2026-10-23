# Single finite Contacts roadmap — new proposal, not an inherited approved PRD

## Definition of the two completion labels
**C1 — CORE CLOSED / CRM M1 DEPENDENCY READY**: the identity platform and complete everyday Contacts journeys work correctly, from real signed-in tenant UI to Postgres, without architecture/security/consistency P0/P1 blockers. CRM can start its owner-approved P0-A lead work; it must not claim corporate relationships or email/phone match until delivered.

**C2 — CONTACTS PRODUCT EXPERIENCE CLOSED**: users can perform the approved Odoo-inspired everyday workflows efficiently and accessibly without encountering raw IDs, dead-end placeholders, unsupported buttons or contradictory product messages. This is an explicit product milestone, not an indefinite quest for every Odoo option.

## Slice G0 — one-time baseline and scope freeze (must be SHORT)
- Verify real checkout, actual branches, dirty diffs by ownership, active rules/CLI, API build, DB target, seed/test auth. Inventory 7 PartyKernel backend/frontend submodules and routed callers; find actual source-of-truth paths. Record each item as implemented/working/broken/missing/deferred with evidence.
- Restore only one CURRENT Contacts spec and an execution ledger (not legacy reports). Mark old `reports.zip` historical.
- One direct initial screenshot walkthrough with keyboard/RTL/mobile and 2-tenant login. No repeating the Odoo audit.
**Exit:** a source-grounded gap board with P0/P1 and approved C1/C2 scope; coding starts in same task.

## Slice G1 — core integrity/architecture closure (release-blocking)
- Root+one correct subtype on typed creates; canonical FullName and LegalName; immutable type/link; idempotent retry and quota; contact Phone/Email add/edit/delete/read/retry; tenant/PBAC/FLS/feature guards; parent delete and cache rules; no raw GUID leak; safe failed/partial-save read-back.
- Audit controllers → commands → handlers → domain → repositories → mapping with actual AGENTS rules, not broad refactors. Standardized encrypted API IDs; distinguish root GUID, child GUID, FK GUID, separate business reference strings, row versions, entity lookup IDs. No raw-GUID fallback unless explicit documented backward-compat policy with tests.
- Enumerate ALL active generic Party creation callers (including Venue quick create and externally known consumers). Move owned first-party callers to typed contracts; legacy route managed by explicit metric/deprecation/feature-gated compatibility instead of silent deletion.
- Freeze backend/FE API contracts, including Person/Org/ContactPoint idempotency optionality, casing, error codes, field masking, linked Identity refs, allowed relationships, cache policies and persisted CRM reference semantics.
**Exit C1 backend:** targeted tests + real two-tenant isolated Postgres provider execution + documented compatibility/cutover, no P0/P1 unresolved. SQLServer/Oracle: explicitly NOT RUN and a deployment gate if those providers are in target release, not a hidden blocker for Postgres-only local readiness.

## Slice G2 — professional daily Contacts UI (release-blocking C1)
- A coherent user-facing **Contacts / جهات الاتصال** workspace (not seven exposed raw ID CRUD admins). Dense usable list and cards; row actions; permissions; powerful but honest name search; sort/filter/page/loading/empty/error; responsive desktop/tablet/mobile; EN/AR RTL; accessible keyboard/dialog/focus.
- Create Person and Company with real backend validation and graceful duplicate warnings (no fake uniqueness). Safe profile overview, detailed contact channels, legal/display names, read/mutate relationships/roles only when backed; no dangling fake counters.
- Canonical PartyPicker: selection of existing Person/Org and inline typed create; correct subtype permissions; tenant and FLS safe names, correct data after hard refresh; used by core forms, not raw ID entry. Avoid leaking raw encrypted tokens into prominent UX unless appropriate debug mode.
- ContactPoint partial save: on 201 identity + uncertain secondary write, preserve ID and stable retry key, **read-back/reconcile** before resubmit; show actual saved/missing contact state and actions.
- Showcase a comparable Odoo user journey: find/create Person, link contact, find/create Org, attach canonical contact to a consumer, edit, access activity/audit *only if real*. Conduct human-style screen-by-screen QA, not screenshot hash audit.
**Exit C1 frontend:** real unmocked browser E2E incl phone AND email persistence, negative ACL/quota, RTL/mobile/accessibility and working UI for ordinary tenants.

## Slice G3 — Odoo-inspired PRODUCT COMPLETENESS (C2; approve a bounded feature set)
All items below MUST be inventoried and given a product decision. Never present an unimplemented feature as operational. Recommended priority:
- **High-value early:** tenant/FLS-safe phone/email candidate match + normalization, explicit collision/multiple-contact UX; real corporate Person↔Organization affiliations/representatives with appropriate domain ownership (not Guardian/EmergencyContact); proper contact addresses/purposes if CRM quotes/customer operations require them; practical advanced search/filter/group/tags if current users need classification.
- **Next enterprise onboarding:** bulk import/export with permissions, preview/mapping, dry-run validation and per-row audit; safe duplicate review and reconciliation (do NOT implement cross-module merge casually).
- **When consumer-backed:** activities/chatter via canonical WorkManagement/Communication, industry/country taxonomy lookups, company hierarchy and map views, invoice/delivery addresses, configurable favorites, advanced analytics. Do not create shadow modules or fake activity metrics to imitate Odoo.
**Exit C2:** signed scope map with each approved feature live end-to-end; all deferred entries remain visibly listed with owner/why/consumer. User approves visual and task-flow quality, not just automated checks.

## Slice G4 — release handoff and CRM move
- One combined Release Gate checklist; security, provider, no secret leakage, measured/managed legacy compatibility, screenshots and tests linked to same build+DB. No giant report tree.
- Provide a clean file inventory of changes, risks, safe integration steps into active local root/backend/frontend branches; ask before commits/PR/merges.
- Freeze Party contracts and publish 1-page CRM consumption contract: typed lookup/create, canonical IDs vs logical refs, privacy, permissions, failure modes, unsupported capabilities, key rotation. CRM domain owns leads/opportunities/pipelines/affiliation decisions as signed; no Party data shadow tables.
**Exit:** separate C1/C2 verdicts and explicit CRM M1 go/no-go.

## Stop rule
No "do another audit" cycles. Every iteration must end in a tested working slice or a documented true blocker. Only P0/P1 gaps re-open C1. C2 must have a finite owner-approved list; don't hold CRM hostage to all future Odoo features.
