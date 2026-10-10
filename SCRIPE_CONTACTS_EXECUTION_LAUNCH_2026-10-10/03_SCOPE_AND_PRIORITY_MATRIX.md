# Contacts V1 — Scope, Priority, Ownership, and Stop Rules

**Business objective:** Stable canonical Contacts provider that CRM can reference, plus an operator-friendly Contacts Workspace. Not complete Odoo parity.

## P0 — Safety / correctness / CRM launch blocking

| Outcome | Backend Party owner | Frontend Contacts owner | Proof |
|---|---|---|---|
| Canonical Person + Organization creation | Atomic typed root/subtype, tenant-scoped, immutable type, stable PartyId; preserve `FullName` Unicode and distinct `LegalName` | Dedicated type-specific create forms, correct endpoints, preserve form values | Unit + HTTP + actual UI↔API create |
| Legacy untyped root risk | Inventory/mitigate existing generic create path and dependencies; no silent external breaking change | Eliminate *supported Party-owned UI* generic root create calls | Caller map + tests; never declare invariant universally closed while public create can create root-only |
| Secure canonical read / PII / FLS | Encrypted PartyId profile, no cross-tenant leaks; successful 200 FLS HTTP restricted/unrestricted with negative cases | Profile and selection depend on safe DTO only; no raw GUID assumptions; no sensitive previews | HTTP evidence, role/tenant coverage |
| Retry & duplication | Person durable idempotency verify; Org durable retry gap either close with separately approved schema or explicitly surface controlled recovery with risk classification | Stable per-intent Person key; *no blind Org retry* before server evidence; secondary-write partial save recovery | Retry/timeout/duplicate tests and UI behavior |
| Permissions/Features/Quotas | Verify actual endpoint enforcements, feature and quota keys; map quota concurrency correctly | Real status/error mapping; forbidden/disabled/full-quota states; no fake affordances | Auth 401/403, quota 422, conflict 409 and tenant cases |
| CRUD coherence | Create, read, update; soft-delete/restore semantics and subtype visibility; contact point persistence rules; no automatic merge | Successful edit/persist/display; no duplicate on contact point failure | Tests and persistence evidence |
| Selector contract for CRM | Tenant-safe Party-owned lookup + safe preview + encrypted canonical ID; clarify access/search semantics | Reusable Find Existing → Preview → Select OR Create Typed New; return one canonical Party selection shape | Contract tests and real browser flow |

## P1 — Essential Workspace (implement where supported, or specify exact dependency)

| Capability | Minimal launch behavior | Constraints |
|---|---|---|
| Contacts Directory | High-density list default, optional cards; All/People/Organizations, meaningful sort/filter/paging/search | Server truth vs client-only clearly separated; no fake global duplicate lookup |
| Person 360 / Organization 360 | Valid identity, multiple contact methods, memberships/relationships as supported, permission-aware summary | No invented timeline, authority, Verified badges or percentage |
| People ↔ Organizations / Representatives | Search and link an **existing** Person as a Person↔Org relationship, basic role if backed by real contract | Relationship != Identity role/security grant/legal authority unless verified |
| Search usable for CRM | Name/person/org search, and phone/email lookup where actual safe backend supports; handle AR/EN and normalized queries under shared-foundation contract | Never leak PII or inaccessible rows; don't build standalone Elasticsearch/trigram infrastructure prematurely |
| Contacts creation/edit | Progressive enrichment, distinguish required from optional; multiple ContactPoints and purposes if current backend supports | Phone/email not universally required, never globally unique by assumption |
| UX polish | Responsive desktop/tablet/390 mobile; AR/EN RTL; keyboard/focus/screen reader; honest skeleton/empty/error/partial state | Existing SCRIPE component/design tokens, preserve existing app styling |
| Visual evidence | Compare Odoo LIVE and current SCRIPE actual screenshot by screen and flow, prioritize operator speed | Concept reference PNGs are aspirational, not proof that UI is implemented |

## P1 conditional — *do not stop unrelated work; schema/ownership approval required*

- **Organization durable idempotency** when new persistence is required: propose exact schema, indexes, per-provider migration/upgrade/rollback and shared foundation integration; do NOT apply without approval.
- **Structured purpose-specific PartyAddress** if actual CRM launch journey requires billing/delivery address. Design product shape, privacy, schema proposal; may be outside initial gate if CRM doesn't need it yet. UI must not claim persistence that doesn't exist.
- **Phone/email AR/EN normalization/search** when shared infrastructure contract is not yet available: implement only narrow module-owned functionality supported by existing contracts, do not fork generic platform abstraction. Clearly report degraded core lookup and whether gate blocked.
- **Deletion/purge** involving historical associations and cross-module references: produce risk/invariant plan; don't introduce unapproved cascades or history loss.

## P2 / deliberately later

- Cross-module Party merge/redirect; no automatic merge; advanced duplicate governance/stewardship.
- Wide CRM lead/pipeline/activity work, Odoo chatter, accounting tabs and financial records — CRM/Finance own those truths.
- Full import/export/bulk edit, tags configurable engine, AI matching, arbitrary scoring, external national/tax registry verification.
- Full graph visualization, automatic relationship authority inference, global search engine, deep analytics/completeness percentage and unverified performance numbers.

## Explicit non-goals and protections

- No changes in CRM, Venue, HRMS or other consumers this round. Read-only caller inventory is allowed.
- No new `Contact` canonical entity, duplicate people table, or mirror of Party identities.
- No forced FirstName/LastName parsing, universal required phone, globally unique mobile/email/national ID.
- No hardcoded new theme/hex values, no rewrite of SCRIPE navigation/component architecture.
- No schema/database writes or migration rerun without separate approval.

## Definition of "CRM can start"

It means CRM teams may **consume a stable Party-owned ID & lookup/create contract**, **not** that Contacts implements all Odoo features or all future enterprise identity governance. `05_CRM_DEPENDENCY_READINESS_GATE.md` is authoritative for this handoff.
