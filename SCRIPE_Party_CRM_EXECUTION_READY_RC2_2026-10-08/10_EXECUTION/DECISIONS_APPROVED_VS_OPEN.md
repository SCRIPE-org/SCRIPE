# Decision freeze: implement what was agreed, leave real gaps visible

| Decision | State | Consequence |
|---|---|---|
| Shared reusable CRM module across ordinary tenant and SCRIPE HQ | APPROVED (ADR-001) | One CRM schema/engine scoped per TenantId; operator control plane separate |
| SCRIPE HQ as first-class internal tenant | APPROVED (ADR-001) | No ordinary tenant privilege can call cross-tenant provisioning |
| Atomic Person/Organization creation | APPROVED (ADR-002) | Party root + type-specific record persisted as one logical operation/transaction |
| Immutable Party.Type and stable PartyId | APPROVED (ADR-002) | No type-switch PATCH or subtype reassignment to a different party |
| Progressive enrichment with full-name conservation | APPROVED IN PRINCIPLE (discussion/ADR-002) | Do not invent first/last chunks; derive visible name without forcing western split |
| Contextual data readiness for transactional operations | APPROVED IN PRINCIPLE (ADR-003) | Party owns facts; consumer controls required fields; Venue deposit is future discussion |
| Venue new customer reservation needs reachable phone | AGREED for later Venue follow-up | Not a global Party hard constraint or part of first Backend PR |
| ContactPoint purpose/verification/status/normalization | OPEN | New schema/unique index rules require decision |
| National ID, Passport and commercial tax identifier model | OPEN | Must address country issuer, privacy and jurisdiction; no global unique phone |
| Fuzzy algorithm, stemming, phonetics and search engine | OPEN | First wave can deliver deterministic exact/normalized basic search only after agreement |
| Merge survivor, redirect and historical finance reference rules | OPEN | Do not mark candidate Merged without actual reference-safe operation |
| CRM Lead vs Inquiry vs Opportunity definition | OPEN | Work on evidence/spec read-only until target semantics approved |
| CRM multi-pipeline/stage permissions and effective-dated ownership | OPEN | Do not freeze ERD as if approved |
| Legacy Entitlements sales lead -> SCRIPE HQ CRM migration/backfill | TARGET APPROVED IN PRINCIPLE, DETAILS OPEN | Migration must be idempotent, lossless, reversible and preserve history |
| Existing tenant upgrade vs new tenant provisioning | TARGET PRINCIPLE ACCEPTED | Distinct fulfillment commands with server-side authority and replay protections |

## Consequence for speed

**Immediate implementation is safe within ADR-002**: protect immutable Type and relationship, add an atomic create contract, and prove tests/migration. **Not safe to silently implement now**: hard-coded CRM stages, identity document uniqueness, irreversible merge, purge policy, replacement of legacy lead ingress. Those need an owner-approved micro-ADR with a short impact table, not a month-long general workshop.

If the first Party slice exposes a schema/design question not settled by ADR-002 (especially name backfill and existing orphaned roots), stop only at that exact decision and implement the independent portions with tests; never guess or perform destructive migration.
