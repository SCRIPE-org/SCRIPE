# Party versus Shared Foundations — execution boundaries

The founder opened a separate shared architecture track to audit and potentially implement reusable idempotency, Arabic/English normalization, search, safe entity lookup and consistent infrastructure across SCRIPE. The Party chat must NOT build duplicate generic frameworks on its dirty worktree while that track is active.

| Capability | Shared Platform responsibility | Party/Contacts module responsibility |
|---|---|---|
| Idempotency | Generic per-intent lifecycle, hashing/key contracts, error/replay semantics, infrastructure patterns | Which Party commands require durable receipt, Party-owned transaction/PartyId reference, Org adoption |
| Search | Unicode/Arabic/English normalization primitives, query DTO/result contracts, safe pagination, provider abstractions | Searchable fields, candidate ranking, tenant/FLS, Person/Org identity semantics and policies |
| Phone/email parsing | Shared normalization/validation utility where appropriate | ContactPoint values/primary/verification/provenance, Party-specific search surfaces |
| Entity Lookup | Generic interface and permission-aware dispatch | Party person/org provider, safe ID and Party-owned projections |
| Permissions/FLS | Framework enforcement | Party resource policies, field rules, CRUD and governance permissions |
| Features/quotas | Platform entitlement engine and UI gating patterns | Party features/defaults, quota accounting transactions, usage semantics |
| Audit/observability | Shared audit pipeline, privacy-aware logs | Party lifecycle/domain actions/events and visibility policy |
| Identity resolution | Shared scoring utilities only if reusable | **Identity decisions, candidates, human merge, reference mapping, provenance** |

## Isolation and sequencing

- Party Codex and Antigravity currently operate in different backend/frontend subrepos with many uncommitted edits. Avoid touching the same files from another agent, especially shared core/API client. A separate ChatGPT conversation alone **does not isolate Git**.
- Shared track starts read-only, then with owner-approved isolated worktree/branch; never force-stash/clean the active dirty Party tree.
- Party continues safe UX/name and data-integrity work, collects Party search/idempotency requirements and contracts. Integrate Shared Foundation only after stable published ADR/API and tests.
- Don't defer *all* Party work awaiting platform; don't localize a second generic search/idempotency engine just to continue.
- No work on CRM, Venue, HRMS or other consumers until Party closure; read-only audit of caller routes is allowed. A future consumer acceptance gate follows Party.
