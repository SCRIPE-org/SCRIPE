# Shared versus module ownership

> Read-only architecture audit · 10 October 2026 · Proposed design, not implementation approval.
> Repository: D:/01_PROJECTS/SCRIPE. Evidence is static source inspection (E1); no builds, tests, databases, migrations, Git mutations, cloud execution, or external prompt enhancement. Refreshed reports live outside the repository. Prior audit findings were revalidated against current source on 10 October. Existing tests are identified, not claimed passing.

## Container and tenant boundaries

```mermaid
flowchart LR
  Web[Web portal] --> Host[Authenticated API host]
  Mobile[Coach app] --> Host
  Host --> Core[Core contracts and policies]
  Core --> Party[Party application provider]
  Core --> Venue[Venue application provider]
  Core --> Other[Other owning module providers]
  Party --> PDB[(Party DbContext)]
  Venue --> VDB[(Venue DbContext)]
  Other --> ODB[(Owning module DbContext)]
  PDB --> Outbox[Module outbox delivery]
  VDB --> Outbox
  ODB --> Outbox
```

Conceptual logical containers inside the existing modular monolith, not a proposal to split services. Physical single/split database deployments do not change ownership. Host authenticates and resolves tenant; module queries retain ambient filters plus permission scope. Shared registries route public contracts, never raw entities/DbContexts. Async cross-module consequences use existing outbox direction; recipients need transactional inbox/dedup before claims of reliable effect handling.

| Concern | Shared Core | Business module | Optional Infrastructure adapter | Must never centralize |
|---|---|---|---|---|
| Idempotency identity | Operation/key/version contracts and validation | Stable semantic operation name and domain correlation | Hash helpers | Business identity semantics |
| Fingerprint | Deterministic serialization/hash primitives | Input field selection, normalization, compatibility versions | Serialization/version adapters | Whole request/body dump without policy |
| Durable receipt | Adapter contract and outcome taxonomy | Table, entity link, retention, atomic transaction | Reusable EF mapping/error classifiers | Shared receipt DbContext writing across module transactions |
| Replay | Safe descriptor/error conventions | Authorization, result projection, response/version policy | Module resolver/storage | Stored unrestricted cross-module responses |
| External operations | Recovery vocabulary and conformance | Workflow, provider correlation, compensation | Provider client/lease mechanism | Universal takeover without effect fencing |
| Search request | Limits, token primitives, sort/filter vocabulary | Supported filters/modes and field allowlist | EF expression helpers | Arbitrary queryable/entity repository |
| Normalization | Pure versioned Unicode/token mechanics | Profile selection, identity-sensitive equivalence | Future approved phone parser | Destructive rewriting of canonical Person names |
| Ranking | Optional stable score/result vocabulary | Weights, searchable fields, explanation policy | Optional native full text | One universal relevance algorithm for all domains |
| Index/read models | No business index ownership | Schema, updates, backfill, consistency, deletion | Provider index/engine adapters | Central collection of unrestricted PII |
| Permission/data scope | Existing entity registry and scope conventions | Ownership predicate and source authorization | Existing data-scope resolver | Bypass of module permission because caller module is permitted |
| Safe lookup | Existing IEntityLookupRegistry/item/error seam | Provider narrow SQL projection and scoped count | Module repository | Returning business entities/navigation data |
| Tenant filters | Shared base conventions | Explicit module tenant/global-row policy | EF BaseDbContext mechanics | Caller-selected arbitrary tenant scope |
| Quota | Feature/counter contracts | Atomic reservation/replay semantics | Entitlements checker/counter | Replaying quota increments on receipt hit |
| Audit/metrics | Redaction, event/metric conventions | Sensitive actions and business audit | Existing AuditService/Diagnostics | Keys, raw search text, names or contacts in metric labels |
| Frontend retries | Transport mechanics + opt-in intent lifecycle contract | UI intent boundaries and module service capability | API adapter | Automatic retry of all mutations |
| Mobile sync | Durable operation envelope conventions | Operation semantics and conflict resolution | Real SyncService transport | No-op success presented as server persistence |

## Source anchors and compatibility

Core lookup: SCRIPE-Backend/src/Core/Core.Application/Services/EntityLookupRegistry.cs:40,93,214; narrow item contract Abstractions/IEntityLookupRegistry.cs:33,66. Existing providers register in PartyKernel.Application/DependencyInjection.cs:27, Hrms.Application/DependencyInjection.cs:27, Identity.Application/DependencyInjection.cs:39,45 and OrganizationCore.Application/DependencyInjection.cs:39-40. This is the reusable discovery pattern.

Person: PartyKernel.Application/Commands/CreatePersonCommandHandler.cs:98-106 stages all local changes; PartyKernel.Infrastructure/Persistence/PartyKernelUnitOfWork.cs:25,28 handles usage concurrency. Venue.Infrastructure/DependencyInjection.cs:78 globally binding the shared store illustrates the ownership hazard. Keep module-specific transaction coordinators even when contract types are shared.

Additive shared contract/profile work is compatible when unused by current flows. Changing global DI, HTTP retry defaults, fingerprint formats or lookup result shapes requires active consumer review. Schema belongs to future module migrations; no schema is needed merely to approve pure interfaces/specifications. Acceptance must include optional-module host composition, absent-provider denial, tenant/permission isolation, stable encrypted IDs and module transaction atomicity.


## Current-source reconciliation — 10 October 2026

This section supersedes narrower or ambiguous descriptions in the 9 October audit. No implementation was performed.

- **Tenancy:** BaseDbContext.cs:343-345 uses an explicit global-availability flag; :371-372 otherwise strictly matches tenant. PartyKernelDbContext.cs:43-45 applies this base filter, and PartyPerson has no global flag. Comments in PartyPersonLookupProvider.cs describing null-tenant rows as available to all tenants are stale. Preserved prefilter TotalCount is a conditional shared-seam risk, not a demonstrated Party Person leak. Keep scope-before-count as the contract.
- **Normalization already exists:** Identity.Application/Queries/Auth/DiscoverWorkspacesQueryHandler.cs:66 trims/lowercases email; Identity.Infrastructure/Persistence/Repositories/AdminRepository.cs:907,916-917 normalizes login email/username; Identity.Infrastructure/Services/TenantProvisioner.cs:235 normalizes admin email. These are module-specific, not an identified versioned multilingual/contact search foundation. Missing claims concern that foundation, not all English/email normalization.
- **Worker coordination exists:** Core.Infrastructure/BackgroundJobs/NativeRecurringJobService.cs:141-146 acquires a ten-minute job lock. Default lock provider remains InMemory (Core.Infrastructure/DependencyInjection.cs:414-422); Redis release is token-owned but lacks renewal/fencing. Outbox publish-before-mark remains at least once even when the scheduler is serialized.
- **Receipt scope:** PartyPersonCreateReceiptRepository.cs:10-13 has an explicit tenant predicate plus ambient query filters; a supplied tenant cannot override absent/mismatched ambient scope. Venue BookingIdempotencyRecordRepository.cs:20 relies on ambient scope for operation/key search. New contracts must require trusted key tenant equals adapter ambient tenant.
- **Auth refresh differs from fresh retry:** frontend api.service.ts:204-208 preserves an already-present intent key; :263,282,301 reuses originalRequest for 401 replay, refreshing nonce/timestamp. A fresh unkeyed invocation gets a fresh business key. POST/PUT retry wrappers :723-731 create fresh calls and lack explicit key-header input; no outside callers found.
- **Test fidelity:** PartyRepository.test.ts:355-370 invokes createPerson once. It proves key forwarding, not stable keys across actual retry attempts. Contact test :123-155 is also single execution. Required new tests must perform two attempts and response-loss/replay.
- **Dialog lifecycle:** CreatePersonDialog.tsx:63-65,87-94,123,144 retains draft/key on backdrop/Escape; PartyDirectoryView.tsx:580-586 renders it unconditionally and core/ui/dialog.tsx:11 uses Radix Root. This is a confirmed lifecycle distinction; preserving drafts may be intentional. Changed payload following ambiguous failure still requires an explicit intent policy.
- **Tooling:** SCRIPE-Dev-Tools/scripe.js is absent. SCRIPE-Dev-Tools/scripe-cli/package.json:6-7 names dist/bin/scripe.js, :10 build tsc, :13 vitest run. No CLI build/runtime availability established. Future commands must use verified actual entry points.
- **Adjacent audit risk:** Core.Infrastructure/Persistence/AuditableEntityInterceptor.cs:33-43,88-94,149-157 logs before owning mutation commits. AuditService.cs:187-205 writes through a fresh audit context; :197-200 skips when absent; :214-224 swallows logging failures. SerializeValues at interceptor :191-199 is generic JSON, no field redaction in that helper. Thus shared audit capture exists, but transactional completeness, immutability, PII redaction and duplicate-free audit under losing idempotency attempts are not proven. Record as separate hardening work, not an authorized rewrite.

All abbreviated filenames in these reports are resolved by the inventory's source index; dependency injection anchors specify their module/Core path. Claims remain static evidence only.
