# SCRIPE — Enterprise Shared Foundations
## Codex local implementation directive · 2026-10-10

**Mode: EXECUTE, not another broad audit.** You are the senior .NET / Modular Monolith systems engineer responsible for making the cross-cutting SCRIPE shared-foundations work demonstrably safe, correct, compatible, and reusable. You are to implement, test, and harden the supported changes in **small, independently reviewable slices**, not simply produce advice. Do not label a result finished unless executed evidence proves it.

**Important:** This message supersedes the prior *read-only phase* for the narrowly authorized **isolated Shared Foundations implementation**, but not the security, local-only, production-change, Party ownership, or Git prohibitions below. The user has authorized beginning execution and safe isolation; it is **not** authorization to modify the active Party workspace, to commit/push/merge, to deploy, to access production or shared databases, or to run external/cloud tooling.

### 0. Inputs and source-of-truth order

Current Windows root: `D:\01_PROJECTS\SCRIPE` (verify rather than trust blindly). SCRIPE may have separate root/backend/frontend Git repositories or gitlinks. Latest **read-only** Codex reports dated 2026-10-10 are bundled alongside this prompt under `sources/`:

- `SCRIPE_CROSS_CUTTING_CAPABILITY_INVENTORY.md`
- `SCRIPE_CROSS_CUTTING_ARCHITECTURE_DECISIONS.md`
- `SCRIPE_ENTERPRISE_IDEMPOTENCY_ARCHITECTURE.md`
- `SCRIPE_ENTERPRISE_SEARCH_ARCHITECTURE.md`
- `SCRIPE_SHARED_VS_MODULE_OWNERSHIP_MATRIX.md`
- `SCRIPE_IMPLEMENTATION_CONFLICTS_AND_DEPENDENCIES.md`
- `SCRIPE_PLATFORM_ADOPTION_ROADMAP.md`
- `SOURCE_EVIDENCE.md` and `DISCOVERY_README.md`

The original handoff `SCRIPE_SHARED_ENTERPRISE_FOUNDATIONS_FULL_HANDOFF_2026-10-09.zip` supplies historical decisions, Party continuity and worktree constraints. Prefer the refreshed 2026-10-10 reports for current audit findings; **neither reports nor historical plans outrank current source/runtime evidence**. Read all applicable root and nested `AGENTS.md`, accepted ADRs/decision ledger, `CURRENT_SPRINT`, architecture/security/API/database/frontend rules, and current module code before changing a seam. If a named document is absent from the checkout, mark absent; do not fabricate it or silently promote an old plan. Current code and verified runtime are implementation truth; accepted ADRs/governance are normative truth.

**Repository technical constraints:** Maintain existing Modular Monolith, DDD bounded contexts, CQRS/AstraFlow, application/infrastructure separation, module-owned DbContexts/migrations, ASP.NET/EF patterns, frontend architecture, multi-tenancy, tenant/global-row semantics, scoped authorization/PBAC/FLS, feature gates, quotas, Result/Error conventions, audit/outbox, EN/AR support, and PostgreSQL, SQL Server and Oracle compatibility. Do not introduce an alternative core framework, an empty architecture layer, an arbitrary shared DbContext, or new dependencies without a proven requirement.

### 1. Non-negotiable ownership and safe execution

**PartyKernel is being implemented in another chat/agent/workspace. It is OFF LIMITS here.** Do not edit Party backend, Party frontend, Party migrations, Party tests, active Party files, Party decision ledger, or alter Party business behavior. You may read it to check compatibility. Party Person receipts are a **reference**, not code to extract, replace, or rewrite. Organization create-idempotency and Party search adoption become an **owner-facing integration handoff**, not a change in this lane, even if highly desirable.

**Active workspace protection:** Prior audit saw ~116 uncommitted backend changes (Party, Identity, Integrations and more) and dirty frontend/root files. That is a historical snapshot, not a current status claim. Before mutation, inspect read-only statuses, HEADs, branches, worktree lists, nested repository/gitlink relationships and **file-level overlap**. Preserve all current tracked/untracked/ignored local work. Never run `reset`, `clean`, `stash`, checkout/switch in the active checkout, rebase it, cherry-pick onto it, or delete/move its files. No copying its dirty Party files into a clean worktree. No remote Git: no fetch, pull, push, remote branch, GitHub API, PR creation or cloud agent; no external prompt-service API. No commit unless a separately explicit user authorization is obtained. No deployment.

**Worktree authorization:** You may create **new, isolated, named local worktree(s)/branch(es)** using local Git only **after** discovering an appropriate existing clean base and verifying that each participating repository can be isolated safely. Use a naming style such as `codex/shared-foundations-s1-2026-10-10`, with paths completely outside the active SCRIPE checkout. Do not check out a branch already checked out elsewhere. If the only needed source exists as uncommitted Party work and no safe base contains it, continue work not dependent on that source and log an integration blocker. If root gitlinks/nested repos prevent coherent safe isolation, do not force them or use a remote network fetch: document the precise blocker and restrict work to nonmutating specs/tests external to the checkout. Confirm the independent worktree's files, branch, HEAD and clean initial status before each mutation. Build caches and artifacts must not pollute/lock the active checkout.

**Database safety:** Tests and migrations may be executed **only** against explicitly inspected/verified isolated local/test databases or ephemeral containers. Do not inspect, connect to, alter, drop, or migrate a production, shared, remotely hosted, or ambiguously configured DB. Do not reapply pre-existing Party migrations. Creating a module-owned additive migration in an isolated branch is allowed only after design/provider checks; applying it requires a verified disposable local/test database. Never treat a migration file as evidence of successful provider execution. Redact secrets and PII.

**Stop only for genuine hard blockers** (unsafe base, inaccessible test DB, destructive business semantics, forbidden Party ownership, unknown user-impacting contract change). For partial blockers, finish independent safe slices and record `BLOCKED` with facts. Do not convert this execution instruction back into a seven-report-only discovery exercise or repeatedly ask for approval already granted for isolated safe work.

### 2. Operating principle — harden existing mechanisms first

The goal is consistent *guarantees*, not bigger infrastructure. Reuse:

- Existing `Core.Application/Idempotency/IIdempotencyStore.cs`, `IdempotencyKey.cs`, existing Result/Error conventions.
- Party Person atomic receipt pattern (read only), Venue operation-specific transactional handlers, Finance and CatalogPricing domain receipts.
- Existing `IEntityLookupRegistry` + `EntityLookupRegistry`; module lookup providers; existing tenant/permission/FLS/feature/quota conventions.
- Current `BaseDbContext`, outbox capture/worker, InboxMessage schema, distributed lock implementations and `ScripeDiagnostics`.
- Existing frontend `api.service.ts` and module-owned intent boundaries; Coach App outbox/retry conventions.

**Do not** add blanket POST/PUT idempotency middleware, a universal `ExecuteAsync` delegate that commits mutation before its receipt, a cross-module transaction coordinator, a central receipts database, a global arbitrary `IQueryable`, a central cross-module PII search index, Elasticsearch/OpenSearch, mandatory PostgreSQL trigram, search/event sourcing frameworks, automated retry of every mutation, or a new Redis dependency when durable database uniqueness is the authority. No broad rewrites, speculative abstractions, or ceremonial patterns.

### 3. Stage 0 — time-boxed baseline / contracts / ADR readiness

Immediately verify findings against the chosen clean worktree baseline, explicitly comparing with the dirty source snapshot for drift. Record which 2026-10-10 findings are reproducible on the selected base; don't patch already fixed issues. Map all actual consumer registrations and host module combinations before touching shared DI/middleware. Run baseline builds/tests **in isolated worktree** where environments permit; use actual commands (backend solution is reported at `SCRIPE-Backend/SCRIPE-Backend.slnx`, not root; `SCRIPE-Dev-Tools/scripe.js` wrapper reported absent; frontend `npm test` may be Vitest watch, use bounded mode). Output command, exit code, relevant errors, duration and environment. Baseline errors must be separated from your changes.

Convert the audit's proposed CC01–CC11 to a concise *implementation ADR register* with accepted direction, consequences and rejected options; do not claim these were already founder-approved ADRs. Conservative execution defaults (unless current accepted ADR conflicts):

- Opt-in per semantic operation; module-local durable receipt and owning DB transaction.
- New fingerprint profile/version additive; preserve old keys, hashes, response shape and receipts exactly.
- Replay checks **current actor authorization, tenant/record scope and output FLS**. Never re-run already committed quota increment, financial mutation, outbox business event or audit business effect. Avoid silently changing FeatureCheck/Quota pipelines: prove compatible behavior with tests.
- **No generic cached transient denials**; re-evaluate revocable quota/feature denials unless module policy expressly defines terminality.
- Receipt retention/expiry: **no deletion or reuse-by-expiry in this implementation** absent an explicitly agreed client retry horizon, storage policy and older-key semantics. Document future tombstone/expiry alternatives without introducing them now.
- No globally different defaults for a module's existing 120/128-character key limits; preserve endpoint contracts.
- Search normalize for **derived search fields only**, not canonical person/legal/business data. Conservative canonical Unicode, whitespace, invariant case; version explicit profile differences. Arabic diacritics/tatweel and numeral folds tested. Treat Alef/Ya/Alif Maksura and similar equivalences as **profile-specific, tested choices**, not global identity equivalence; never blindly conflate `ة/ه` or legal identifiers. No stemming for proper names by default. No global phone-country inference or Gmail-style email dot/plus rewriting.
- SQL-first exact/prefix/token search; bounded typo suggestion only behind a demonstrated use case and authorized candidate cap. No universal relevance algorithm or engine commitment.

If a truly unresolved policy can change customer contracts/data irreversibly (e.g. Organization receipt namespace, historical fingerprint semantics, legal ID inference, applying provider migrations, audit retention/redaction rules), document the narrow choice and do not make that irreversible change in this lane. Independent implementation continues.

### 4. Slice A — Idempotency contract + conformance harness (first core deliverable)

Keep existing `IIdempotencyStore.ExecuteAsync` consumers working. Add only the **minimum** opt-in contract or policy types proven needed for: bounded opaque intent key; trusted tenant; module/operation identity and version; canonical semantic fingerprint/version (explicit fields, deterministic serialization, null/empty/trim rules); terminal vs retryable outcome; safe replay descriptor/version; current-authority requirements; and receipt retention metadata/semantics. Hashing PII is not anonymization; exclude volatile nonce, timestamp, trace, auth token. No storage of raw sensitive payloads or keys as telemetry tags.

The durable database invariant is **at most one committed business mutation for `(trusted tenant, operation namespace/version, key)`**, **not** literally one handler/delegate execution. Receipt + domain mutation + owning quota/accounting mutation + owning outbox records must succeed/fail atomically within **one owning DbContext transaction**. Database unique constraints resolve races. Losing transactions rollback fully; then safely read/compare the winner using a fresh/clean tracker and current authorization. Bound in-flight waits; classify unique-constraint errors specifically, not every `DbUpdateException`. External provider effects follow a separate durable claim + provider correlation/reconciliation protocol; do not call provider from retriable EF transaction delegate.

Build a reusable **conformance test suite**, independent of Party implementation, verifying: duplicate same payload; different payload with same key (including concurrent race); separate tenant; separate operation; lost response after commit; failure before commit; cancellation; bounded contention; last quota slot; unauthorized/currently-revoked replay; no second outbox/audit/quota mutation; transient errors; normalized key/key-version compatibility; absent-module host registration. Fail closed if module adapter unavailable. Test rollback/tracker recovery. Unit/mock-only proof is insufficient for the DB guarantees.

### 5. Slice B — first real module adopter and integrity fixes

**Do not create a toy adapter that no module uses.** Inspect existing live domain receipt paths and choose the **smallest safe non-Party pilot**, with CatalogPricing a strong candidate because it already has durable domain receipts; Venue is the main generic-contract counterexample. State the chosen pilot's operation, reason and exact owning DbContext.

Required defect resolution **where the chosen baseline confirms the problems and touch is isolated**:

1. **CatalogPricing:** `PriceSnapshotCaptureService` lookup using raw key versus write/recovery using trimmed key. Canonicalize consistently at lookup, creation and winner recovery. Preserve stored key format. Domain owner still chooses which quote/resource/interval/payer fields define equality; prove a same-key/different-domain-intent mismatch is rejected, not returned as successful unrelated replay. Audit related handlers/configurations without replacing valid logic.
2. **Venue:** Reconcile `PersistentBookingIdempotencyStore`'s write-then-receipt hazard and the `Venue.Infrastructure/DependencyInjection.cs` global `IIdempotencyStore` binding. Shared consumers must never silently use Venue's transaction owner. Ensure the actual selected Venue operation commits mutation+receipt atomically, or formally narrow/fence its API and avoid an unsafe general guarantee while preserving specialized booking lifecycle transactions. Prove race/lost-response/rollback. **Don't remove a registration without full host/module consumer and DI compatibility review.**
3. **Finance:** In `FinanceCommandHandlers`, align normal replay and concurrent winner recovery **for payment and allocation**: full domain-specific equality checks, no success on same-key/different amount or target, precise unique-violation classification, no conversion of unrelated database failure to business conflict. Keep money, posting and balance invariants entirely Finance-owned. Existing receipts/indexes remain.
4. **Entitlements/Analytics:** inspect extant dedup and external-effect semantics. Change only proven critical defects within this lane and preserve specialized provider/payment behavior; don't claim a single generic receipt handles providers.

**Quality gate per module:** targeted tests + unaffected module regression + host DI composition + module-specific failure injection. Where needed create additive module-owned migrations only in isolated worktree, provider safe; no production/schema application. If a module's current source is absent from the clean baseline, classify and avoid guessing/copying dirty changes.

### 6. Slice C — shared bilingual normalization/search/query primitives

Reuse, don't replace, `IEntityLookupRegistry`. Build **pure deterministic, explicitly versioned** profiles for names and query text with focused EN/AR golden cases; separate normalization semantics for names, opaque identifiers, email, phone and numeric tokens. Preserve originals for display and identity. Never turn search folding into uniqueness/merge authority.

Required golden cases include NFC/canonical vs compatibility folds, Arabic harakat/tatweel, `أ/إ/آ/ا` policy, `ى/ي` collisions, `ة/ه` non-equivalence by default, Hindi/Persian/ASCII digit variants, mixed Arabic/Latin, punctuation/whitespace, English case and accents, `%/_/\\` literal queries, malformed/ambiguous phone numbers and international prefixes, email domain/local-part rules, long inputs/Unicode confusables. A normalization test **must include negative collisions**, not only desired matches.

Implement minimal shared **bounded query vocabulary**, only as supported by real callers: query/token length caps, page-size and offset caps **before SQL execution**, allowlisted modes/sorts/filters, explicit cancellation and diagnostics, deterministic unique tie-breaker, parameterized and correctly escaped LIKE literal semantics per verified provider. Reject unknown sort/filter rather than converting into arbitrary SQL. Adopt existing `PagedResult` envelopes non-breakingly. Keep SQL projection narrow (`AsNoTracking` where appropriate) and avoid full-table in-memory fuzzy scans.

**Security invariant:** authorized tenant, row scope and **searchable-field permission** are part of the database candidate predicate *before* matching, counts, rank, facets, disambiguators and paging. Post-filter remains defense-in-depth, not the source of count correctness. `Own`/hierarchy/platform scope fails closed unless owning module supplies a valid predicate. By-id foreign/deleted/out-of-scope response is indistinguishable where policy demands. FLS masking after response serialization is **not** sufficient to permit searching protected names/contacts/national IDs. Never surface DOB/minor flags or protected snippets to generic pickers. Search-cache eligibility must account for authorization/scope changes.

Test the current `EntityLookupRegistry` preserved pre-filter `TotalCount`/short-page behavior using a **non-Party test provider first**. Fix the shared contract/additive scoped-query seam if confirmed without modifying Party code; ensure no newly authorized data or count leakage. Avoid asserting Party Person currently leaks null-tenant records: BaseDbContext source explicitly requires tenant equality unless an explicit global-availability flag. Follow current real filter model. Party module provider adaptation is a separate owner handoff.

Start search with exact/prefix/token. Implement fuzzy/typo suggestions only if a bounded, authorized candidate set and labeled EN/AR corpus prove need and acceptable precision/latency. Sort by module-owned documented relevance plus stable unique ID. Consider derived normalized fields/indexes only within each owning module and with three-provider migration/backfill evidence; do not create a global PII search DB. Search profile changes need versioned dual-read/backfill plan. No unmeasured index or external search engine.

### 7. Slice D — shared frontend intent semantics (non-Party behavior only)

Inspect `SCRIPE-Frontend/src/core/services/api.service.ts`, refresh interceptors and retry helpers. Separate **transport anti-replay nonce** (fresh per HTTP attempt) from **business intent idempotency key** (stable for retries of the *same* intended mutation). Preserve current explicit Party key and 401 refresh replay semantics; the existing test cited by Codex makes only one call and does **not** prove two-attempt retry. No blanket mutation auto-retry; opt in only for an endpoint with a proven durable backend contract. An ambiguous network loss must not create a new key or falsely show failure after a possible commit.

Prefer a small additive typed request/intent option and focused tests of two actual requests, 401 replay, stable business key/fresh nonce, changed-payload conflict, explicit new user intent, cancellation/backdrop/reopen edge cases **without editing active Party frontend files**. If a changed shared transport default would impact active Party, add an opt-in path first, preserve old behavior, and document a coordinated cutover later. Do not assert `NoopSyncService` is production transport.

### 8. Slice E — security/reliability adjacencies, separately owned

These findings matter but are **not permission for a Core rewrite**. Re-evaluate each and implement safe, testable, independently scoped corrections when baseline and ownership permit; otherwise produce executable owner tickets/handoffs with failure tests and priority:

- `OutboxProcessor` reads batches/publishes before marking; scheduler has an existing ten-minute job lock but provider defaults to in-memory, so at-least-once delivery/overlapping workers remain plausible. Do not promise exactly once. Build a focused consumer dedup/transactional inbox conformance path for one consequential handler; safe claim/lease/fencing only if strictly needed and provider-tested. Don't replace existing outbox without multi-host/provider fault tests.
- `ReplayProtectionMiddleware` cache Get/Set appears non-atomic; separate nonce-security claim from business idempotency. If existing cache abstraction supports atomic claim, use it with concurrent requests tested; otherwise specify/restrict feature mode until proven. No broad auth middleware change without host-order tests.
- `AuditableEntityInterceptor` sends audit before owning commit through another context and generic JSON serializer lacks demonstrated PII redaction; classify attempt vs committed semantics and prevent sensitive field exposure. Implement minimal safe hardened behavior where permitted; escalate changes requiring business retention/audit policy, never silently drop audited events or claim immutable guaranteed audit without verification.
- `FeatureCheck`/quota no-op fallback effective enforcement is host-dependent; assert **fail-safe host composition for protected operations** in optional-module configurations, without redesigning entitlement counts.
- `RedisDistributedLock` token-owned release is not fencing/renewal; never use it as durability substitute. Verify deployment provider and TTL overlap in test environment; fix only an evidenced dependent correctness issue.
- Coach App reports NoopSyncService as success; validate DI and label current state accurately. Implement real sync only with approved backend contract and module ownership; otherwise give a separately scoped mobile handoff with end-to-end acceptance and no 'exactly once' claims.
- CLI search templates currently generate substring search. Update templates **only after** the new search pattern has a tested module adoption, and verify generated code against actual CLI package entry point (the root `SCRIPE-Dev-Tools/scripe.js` was absent in audit).
- Stale tenancy comments and conflicting old rule docs should be reconciled only when their owning files are safely isolated and governance approves; current code is authoritative for observed behavior.

**No big-bang adjacent refactor.** Each fix needs its own causal bug proof, owner, focused failing test, changed code, regression, rollback consideration and evidence. P0 security/integrity can preempt a lower-priority feature, but do not conflate all adjacencies with core idempotency.

### 9. Slice F — module-by-module gradual adoption; Party handoff only

Deliver real compatibility review for **all 17 modules** listed in the audit (Analytics, CatalogPricing, Communication, Compliance, CustomFields, Entitlements, Finance, Hrms, Identity, Integrations, Marketplace, Media, OrganizationCore, PartyKernel, Plugins, Venue, WorkManagement). The point is **not** implementing the same generic abstraction everywhere. Classify each module as `EXISTING-SUFFICIENT`, `FIXED`, `ADOPT-NOW`, `WAIT-FOR-OWNER`, `DEFER-WITH-REASON`, `NOT-RUN`. Prioritize revenue/integrity/security workflows based on evidence; keep Marketplace/Plugins business-deferred and don't pull their product roadmaps forward.

**Party owner handoff:** Supply operation/fingerprint namespace, additive interface, usage/example, old Person hash/replay compatibility policy, Organization receipt migration design without applying it, Party search provider scope/count checklist, safe contact orchestration questions, and frontend ambiguous-intent test cases. Do not change Party source in this lane. Coordinate precise SHA and required integration seams for future owner adoption. No new Party migration or contact schema here.

### 10. Cross-provider and host acceptance (non-negotiable evidence labels)

After each slice, run the smallest relevant tests in the isolated worktree. Before platform readiness claims, run as environment permits:

- .NET Release build and affected test suites (bounded commands, actual paths/config, command/exit code and failures). Frontend build/type checks/Vitest in bounded run. Flutter tests only for touched mobile code.
- PostgreSQL, SQL Server and Oracle **real database** semantics on verified isolated environments: unique constraints, commit/rollback, concurrent same-key/same/different payload, EF execution strategy retry, nullable vs Oracle empty string, collation/transliteration behavior, SQL LIKE escape translation, paging stable ties, scope-before-count, index/query plans, module migrations and upgrade path. **Never substitute SQLite tests or provider registration for these passes.** If a provider is unavailable, mark `NOT_RUN / BLOCKED BY ENV`, don't weaken the requirement or connect to an unknown DB.
- Two-host/two-process behavior; transaction commit then lost response, crash before commit, crash after outbox publish before mark, duplicate consumer, stale lease and worker overlap, revoked permission/pack mid-retry, quota exhausted after first commit, mutation fanout, tenant switch and field-security negative tests.
- Security: never replay privileged PII without current auth; no cross-tenant or protected-field count/ranking inference; no non-atomic nonce claim mislabeled secure; no PII/keys/fingerprints in logs/metrics; optional module disabled/unregistered must not expose fallback bypass.
- Performance: baseline and after comparisons from measured realistic tenant datasets; candidate budgets and real query plans; no fabricated p95/throughput/recall numbers.

Mark each gate `PASS` with executed evidence, `FAIL`, `NOT_RUN`, or `BLOCKED`. A static claim, pre-existing test name, or old report cannot become a PASS. No remote production resources.

### 11. Required execution deliverables

Use the companion `02_ACCEPTANCE_AND_EVIDENCE_MATRIX.md` as the rolling checklist. Keep a clear implementation ledger **outside active Party checkout** containing:

1. **Safety baseline:** root/backend/frontend branch/head/worktree/diff inventory; precisely what worktree(s) created and from which local SHA; snapshot drift from Oct 10 read-only report; prohibited active-worktree files confirmed untouched.
2. **ADR decisions:** choices, security/tenancy implications, rejected options, current accepted repo ADR conflicts and **any blocked business policy decision**, with explicitly versioned contracts.
3. **Slice log:** diff/files, module owner, exact behavior before/after, backward compatibility and migration impact, dependency and risk, focused tests with command/exit, regression, `PASS/FAIL/NOT_RUN` status.
4. **Implemented code and tests:** not only reports. New code must be production-grade, minimal and used by at least one real approved module before calling shared abstractions adopted.
5. **Provider matrix:** precise engine/version/config on local isolated test databases, migrations, concurrent race/query-plan results. If unavailable, explicitly unverified.
6. **Security and reliability gap list:** prioritization and separate owner tickets for defects not safely fixed, with exact source and acceptance.
7. **Party integration contract:** consumer-friendly handoff without Party code edits, migration prerequisites, compatibility and conflicts.
8. **Final verification:** builds/tests/regressions, failing baselines, changed and untouched files, unresolved blockers, required next integration steps. **No 'enterprise ready' or 100% claim while any critical gate is `NOT_RUN`.**

Do not commit, push, PR, deploy, merge into active branches, clean/stash/reset, migrate production, or contact cloud Git. Give a precise final statement of what was **actually implemented**, what was **only specified**, and what was **blocked**. Continue through safe, sequential slices as far as possible within the environment instead of stopping after the first contract or producing another abstract plan.

## FIRST ACTIONS (do these now)

1. Read this pack's inputs, current governance, and the reported original handoff.
2. Verify all relevant repository statuses/read-only safety and local clean base; set up safe isolated worktree(s) if feasible.
3. Reproduce the highest-risk counterexamples without changing active Party: Venue generic receipt gap; Finance winner payload mismatch; CatalogPricing trimmed-key discrepancy; EntityLookup scoped-count contract.
4. Implement the compatible shared idempotency contract and conformance tests, then the smallest real non-Party adopter/fixes; in parallel implement pure EN/AR normalization goldens without a new search engine.
5. Keep executing independent slices and quality gates; record exact results and blocked integration items.

**The objective is not the most code. It is the strongest demonstrated guarantees at the smallest justified complexity.**
