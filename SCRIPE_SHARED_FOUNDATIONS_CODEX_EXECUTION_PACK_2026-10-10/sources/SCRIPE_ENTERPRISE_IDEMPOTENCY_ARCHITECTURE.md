# Enterprise idempotency architecture

> Read-only architecture audit · 10 October 2026 · Proposed design, not implementation approval.
> Repository: D:/01_PROJECTS/SCRIPE. Evidence is static source inspection (E1); no builds, tests, databases, migrations, Git mutations, cloud execution, or external prompt enhancement. Refreshed reports live outside the repository. Prior audit findings were revalidated against current source on 10 October. Existing tests are identified, not claimed passing.

## Evidence and decision

Extend existing Core.Application/Idempotency/IIdempotencyStore.cs:26 and IdempotencyKey.cs:31; do not introduce a second universal framework. Person creation is the atomic database-write reference: PartyKernel.Application/Commands/CreatePersonCommandHandler.cs:56-136 and Infrastructure/Persistence/Configurations/PartyPersonCreateReceiptConfiguration.cs:16. Venue's generic wrapper (:48-61) cannot establish its interface guarantee; module lifecycle handlers already have stronger transactions. Entitlements external-payment claims require a different recovery model. See inventory for full paths.

## Contract proposal

Opt in per semantic command, never blanket every POST. Define stable OperationId and OperationVersion, trusted tenant scope, opaque bounded client key, FingerprintVersion plus request fingerprint, ReplayDescriptorVersion, terminal outcome, committed time and retention policy. Existing key permits 128 characters; Finance limits120: preserve current endpoints rather than silently homogenize. Bound operation names as well. Reject header/body key disagreement if an endpoint accepts both. Preserve old body-key contracts. Person keeps its required header and hash shape until a versioned adapter is approved; Organization can accept an optional new header initially, with unkeyed compatibility behavior explicit, then phase in a requirement for new clients.

New contracts can be additive interfaces/policy types rather than breaking ExecuteAsync. Resolve an adapter by owning operation/module; never silently use Venue's DbContext through its global registration. Domain business entities remain module-owned. Core contracts depend inward; generic EF helpers live in Infrastructure, not Application.

Fingerprint explicit semantic input fields after the operation's documented normalization, with stable serialization, null/empty rules, field ordering and version. Include target entity and mutation-relevant options. Exclude nonce, timestamp, trace ID and volatile transport fields. Hashing PII is not anonymization; do not log fingerprints or raw inputs. Store a hash of high-entropy opaque keys; consider keyed hashing for privacy/security policy where justified. Do not retrofit Person's current unversioned hash in place: historical replay must continue to work.

## Atomic database-write workflow

1. Authenticate and authorize current caller, resolve trusted tenant, validate contract and allowed fields. A receipt is not a permission grant.
2. Read receipt for tenant+operation+version+key. Compare fingerprint; conflict on reuse with different intent. Replay only a safe stable result/reference using current authorization and projection.
3. Stage mutation, quota change, receipt and outbox capture in the same owning module DbContext transaction. Person's single relational SaveChanges is a valid reference when all writes share that context. A separate receipt database commit creates a gap and is prohibited.
4. Use a database unique constraint to arbitrate concurrent attempts. On conflict roll back all losing writes; discard contaminated tracked state and read the winner safely. Bound wait for an uncommitted winner; return an explicit retryable in-flight outcome instead of running unbounded loops.
5. Return stable committed outcome. A lost-response retry reads the receipt. Multiple attempts may enter a transaction; only one business mutation commits. Do not promise literally one delegate invocation.

No cross-module transaction. Delegates inside EF execution strategies may rerun; keep external effects out or bind them to independently durable dedup. Unexpected database errors propagate through existing sanitized exception handling, not arbitrary business conflict classification.

## External side-effect workflow

Durably claim first in owning context, with attempt generation, lease expiry and optimistic compare-and-set. Execute a provider call with stable provider idempotency/correlation key. Persist outcome and reconcile ambiguous results using provider status. Fenced takeover must prevent a stale worker from completing a new generation; a local or expiring Redis lock alone is insufficient. Provider without idempotency/status recovery cannot support an exactly-once effect claim. Outbox remains at least once and each consequential consumer needs durable dedup in its own transaction. Inbox schema existence does not implement that workflow.

## Outcomes, expiration and replay

Use existing Result/Error envelope. Proposed semantic categories: invalid key (400), fingerprint conflict (409), bounded in-flight retry (409 with explicit retryable code and Retry-After; final wire choice to approve), revoked permission (403), dependency outage (503), committed success replay (existing endpoint success shape). Add localized codes without rewriting unrelated errors.

Cache only explicitly terminal outcomes. Do not persist cancellation, timeout, provider outage, CAS contention or ambiguous infrastructure failure as deterministic business denial. A quota denial may become valid after a subscription change; default to reevaluation unless operation policy deliberately freezes it. Replay must not rerun quota increments, audit business mutations, or webhooks; receipt-hit diagnostics are separate. Pipeline ordering must be reviewed because FeatureCheck runs before handler and WebhookDispatch unwinds after it: an innocent global replay behavior could block a valid committed retry at quota limit or dispatch effects twice.

Choose semantic outcome replay for Person (stored PartyId re-encrypted today), not a false byte-for-byte response promise. Byte replay, if a module needs it, requires response schema/version, media type/status and security-aware retention; never persist authentication cookies or broadly replay privileged PII. Keep current response envelopes/statuses compatible.

Retention horizon must exceed supported client/offline/provider retries. Do not delete a receipt and treat an old key as a fresh operation without explicit semantics. Options: indefinite small reference receipts; tombstones after payload purge; or bounded retry horizon followed by explicit expired-key rejection. Start with no cleanup change until policy approved. Cleanup runs through existing IAutoRegisteredJob with bounded batches and tenant-safe adapter ownership. Schema/storage quotas and per-actor rate limits protect against key churn.

## Ownership, tradeoffs and schema

Shared: key/operation policy, canonical fingerprint mechanics, error/replay classification, tracing conventions and adapter conformance tests. Module: receipt table, target linkage, transaction, quota, authorization, replay payload and retention. Optional Infrastructure: EF configuration helpers and provider error classifiers backed by engine tests. Redis is coordination/acceleration, not durable truth. Module-local receipts duplicate physical schemas but preserve atomicity and optional-module composition; this is preferable to a central business transaction service.

Future schema additions: operation/version, fingerprint version, outcome version and retention metadata where absent. Organization needs a module-owned receipt or an approved generalized Party receipt. Person's existing unique tenant/key namespace must not accidentally become shared with Organization. No migration generated/applied in this audit. Keep old receipts and keys readable during additive rollout.

## Acceptance and first sequence

Conformance: same key/payload across two hosts; different payload conflict; tenant/operation separation; lost response after commit; failure before commit; cancellation during waiter vs worker; last quota slot; current permission revocation; stable result version; transient failure retry; TTL/tombstone; bounded resources; no duplicate outbox/business audit; contaminated tracker recovery. Execute relational cases on PostgreSQL, SQL Server and Oracle, including uniqueness visibility, transaction rollback, nullable/index semantics and actual concurrency tokens. SQLite tests are useful but insufficient.

First approve contracts and replay/failure semantics, create pure conformance test specifications, then a module-local durable adapter pilot. Coordinate Party ownership before Organization adoption; retain Person implementation intact initially. Finance, Venue and Entitlements get compatibility adapters only after their own semantics are mapped. No speculative universal pipeline or centralized receipt database.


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

## Concrete additive port specification (proposal)

Core policy identifies OperationId/Version, TenantId, KeyHash, RequestFingerprint/Version, and ReplayDescriptor/Version. A module-bound adapter exposes: FindCommitted(identity), ExecuteAtomic(identity,fingerprint,owning-work), and ResolveWinner(identity,fingerprint). External-effect adapters additionally expose CompareAndSetClaim(expectedGeneration,newLease), CompleteClaim(generation,outcome), and ReconcileAmbiguous(generation). These names describe reviewable responsibilities, not files to generate now. An operation adapter must not accept an arbitrary different-module DbContext or arbitrary tenant override. Existing ExecuteAsync remains supported through explicit compatibility adapters; no universal behavior registration during the pilot.

Metrics proposal: attempt/replay/conflict/in-flight/transient-outcome counts and transaction/replay/claim duration histogram, with bounded operation/outcome tags. Trace the receipt lookup, atomic save and winner recovery under existing ActivitySource. Do not tag raw keys, tenant IDs, names, fingerprints, contact values or user IDs; avoid unbounded cardinality. Alerts require baseline replay ratio, retry exhaustion and aged ambiguous claims. Structured audit separates attempted request, committed business effect and receipt replay.

Existing CatalogPricing replay/conflict/index patterns are additional reference implementations; Finance's concurrent winner mismatch demonstrates why conformance requires different-payload races, not only duplicate happy paths. Shared helpers must not own quote/payment equality rules. Counterexample test: two simultaneous same-key requests with different amount/target must yield exactly one committed financial intent, and the loser must return conflict rather than the winner's unrelated success.
