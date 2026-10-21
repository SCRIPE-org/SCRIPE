# SCRIPE — Platform-wide Shared Foundations Adoption & Completion
## Agent A — Existing modules and features (execution directive)

**Owner intent:** Finish integrating and validating the already-built Shared Foundations across every *applicable* existing SCRIPE module and feature. Work on real code. Preserve SCRIPE architecture; produce a finite, verifiable result. This is not another open-ended cross-platform refactor or another discovery-only goal.

**Source of authority:** Read current checkout and applicable root/nested `AGENTS.md`, `.agents/rules`, accepted ADRs/decision ledger, actual architecture and source. Use the 2026-10-21 `SCRIPE_SHARED_FOUNDATIONS_FINAL_DELIVERY_2026-10-21_v3.zip`, `SCRIPE_SHARED_FOUNDATIONS_DELIVERY.zip`, the current source manifest, acceptance ledger, and Party shared-search adoption guide as *historical evidence*, not proof of the present branch state. If a named file is missing, search the code/reports once; do not endlessly block on a missing attachment. The local source is the behavioral baseline; applicable accepted ADRs and owner instructions govern changes. Resolve discrepancies explicitly.

### Mission and the meaning of “all modules”

Inspect **every currently present backend module**, its API/commands/events/search/lookup paths, and materially affected frontend/mobile clients. The previously audited inventory listed Analytics, CatalogPricing, Communication, Compliance, CustomFields, Entitlements, Finance, Hrms, Identity, Integrations, Marketplace, Media, OrganizationCore, PartyKernel, Plugins, Venue and WorkManagement. Re-discover the actual current list instead of assuming all are active or release-ready.

For each capability in each module, classify **EXISTING VERIFIED / EXISTING UNVERIFIED / REQUIRED-MISSING / NEEDS-CORRECTION / NOT APPLICABLE / DEFERRED WITH REASON**. **NOT APPLICABLE is a correct outcome** when the module/operation does not need the capability; “all modules” means complete evaluation and appropriate integration, **not** forcing every pattern on every endpoint. Preserve business-deferred modules' release boundaries. Do not turn optional infrastructure into mandatory module complexity.

### Firm architecture invariants

- Keep the existing **Modular Monolith, DDD, Clean Architecture, CQRS/AstraFlow, Result/Error conventions, public API versioning, frontend data-layer separation, DI composition, tenant isolation, PBAC, FLS, entitlements/features/quotas, audit and security rules**. No cross-module `DbContext` access or domain business logic in Core.
- Reuse existing **Core/shared contracts and services**; no competing framework, central receipt database, universal POST retry middleware, global arbitrary `IQueryable`, central PII index, or mandatory Kafka/Elasticsearch. App adapters reside with owning modules. Core supplies only policy-neutral reusable primitives/contracts.
- **Idempotency applies per meaningful mutation/business intent**, not mechanically to every command, POST, PUT, or event. GET and pure queries should not acquire receipts. Business operation semantics, fingerprint fields/version, receipt transaction, authorization, quota/outbox effects, retention and replay projection belong to their module. In-memory dedup is not durable exactly-once.
- **Search applies when a module exposes user-facing discovery / contact selection / safe cross-module lookup.** Keep canonical strings unchanged. Modules own authorized fields, query predicate, derived search storage, indexes, candidate retrieval, ranking weights, projections and migrations. Fuzzy matching proposes candidates, never establishes identity or auto-merges duplicates.
- **Outbox applies for important emitted effects/events needing durable post-commit delivery; Inbox or equivalent durable consumer dedup applies to consequential incoming at-least-once deliveries.** Neither is mandatory for a module without such interactions. Distinguish committed-effect audit from attempted-action/security audit; do not misreport rolled-back mutations as committed.
- Preserve provider portability across PostgreSQL, SQL Server and Oracle. **Prioritize actual PostgreSQL integration testing** with verified disposable targets. Where SQL Server/Oracle runtimes are unavailable, build/check migrations and translations, record **NOT_RUNTIME_VERIFIED**, and do not stall independent PostgreSQL delivery. Docker artifacts are maintained/reviewed statically when Docker is absent; do not require Docker to run normal development tests.
- **Security must be enforced before search candidate selection, match, count, rank, page and snippets**, and again at safe by-ID resolution; post-filtering only is insufficient. FLS-protected fields cannot affect match/count/rank for unauthorized actors. Tenant/platform/Own/hierarchy permissions fail closed. Use current authorization on idempotency replay. No raw credential/PII logging.
- Do not overwrite active parallel work. The owner previously authorized the local `Feature/Party` checkout, but **verify the actual checked-out branch and current changes rather than assuming a branch name**. Do not create a new worktree, reset/clean/stash, switch branches, push, merge or commit without explicit authorization. For overlapping Party-owned edits, coordinate with the Party owner; do not silently replace active Party implementation. Owner-requested platform-wide assessment includes Party, but **Party business implementation/adoption requires the explicit Party ownership boundary to be respected**.

### Current reference points that must be reconciled, not reinvented

Historically documented shared APIs include `Core.Application.Search.MultilingualSearchNormalizer.TryNormalize`, `MultilingualSearchMatcher.TryMatch`/`TryScore`, `ContactSearchNormalizer`, `ContactDuplicateCandidateScorer.TryScore`, `IEntityLookupRegistry.SearchAsync`/`ResolveAsync` and `IEntityLookupProvider`. The 2026-10-21 adoption guide reports derived name normalization **profile 3** for current matching (legacy profiles retrieval-only), 256 raw UTF-16 search query bound, bounded 16-token matching, per-adopter candidate selection, a 500-candidate OrganizationCore window, and scorer limits of 200 authorized candidates / 50 returned. These are **versioned historical contract details**; inspect source and tests for the actual present implementation before using or changing them.

OrganizationCore was a working narrow fuzzy search adopter; HRMS and selected Identity paths used bounded email aliases; Party Person/Organization generic lookup providers were deliberately fail-closed pending module-owned query-scope/FLS-safe opt-in. **Never bypass Party's fail-closed state by registering a shadow provider**. Phone normalization existed as a pure helper without proven database-backed consumer; duplicate scoring was a pure authorized-candidate scorer without Party production adoption. Do not conflate a pure helper with complete contact search.

Historical acceptance included selected PostgreSQL Finance (18/18), Venue (14/14), OrganizationCore HTTP search (4/4), audit redelivery (2/2), backend Release build (0 errors/46 warnings) and frontend Vitest (2,782/2,782). These are **scope-specific dated claims**, not proof that every current module or latest checkout is green. Historical strict DoD 2/37 is **not** an overall percentage; preserve it as historical evidence without using it as an endless global gate.

### Execution plan: bounded waves, real integration, no infinite stages

**Wave A — One-time inventory and risk map (read current source, then implement)**

1. List real modules, APIs, mutating commands, background jobs, event producers/consumers, lookup/search consumers and cross-module selectors, relevant frontend/mobile call paths, and module deployment eligibility. Distinguish actively used flows from scaffolding/deferred stubs.
2. For every module, record a compact capability matrix with: requirement, owner, current implementation, actual adopter, relevant rule, risk, missing test, provider/migration impact, and decision **ADOPT / FIX / KEEP / N/A / OWNER-HANDOFF**. Link each needed fix to one named behavior, not generic “enterprise hardening.”
3. Inspect current Core/Host changes, accepted ADRs (including current module-owned outbox/inbox migration decision, historically ADR-011), existing feature/quota/FLS/lookup registrations, and recorded known defects. Stop spending time on historical worktree access once current writable checkout is safely verified. Maintain a fixed finite scope list.
4. Group actual work into **P0 integrity/security defects**, **P1 missing applicable adoption**, **P2 performance/compatibility**, and **owner/deferred certification**. Do not start a second global audit.

**Wave B — Complete durable idempotency where it matters**

- For each applicable create/payment/booking/pricing/workflow/webhook/side-effect command, trace business intent through HTTP/client retry, authorization, module transaction, quota, outbox, provider external effect and replay. Decide stable key requirement per operation, preserving compatible existing unkeyed clients where policy requires.
- Reuse current operation/fingerprint/version helpers. Preserve pre-existing Person receipt/key behavior and historical hashes. Ensure exact or semantic replay under current authority; same-key/different-payload conflict; concurrent winner recovery with module-owned transaction/unique DB constraint; rollback of losing business/quota/outbox effects; replay after lost response; bounded in-flight outcomes and cancellation; explicit retention/horizon decisions; proper external-provider reconciliation rather than false exactly-once promises.
- Check known Venue, Finance, CatalogPricing, Entitlements/payment-webhook, Analytics and other real adopters. **Do not attach durable receipts to every mutation without justified need**. Correct only proven gaps. Implement regression tests at the owning module; use meaningful concurrent DbContext/PostgreSQL execution for database guarantees.

**Wave C — Complete safe multilingual/contact search only in applicable modules**

- Inspect lookup/search implementation for every module offering entity pickers, people/customer/contact/product/team/branch/staff/admin discovery or similar high-value search. Align explicit supported modes: exact, prefix, token and **bounded** typo/fuzzy when appropriate. Exclude fuzzy from opaque IDs and security-sensitive identifiers; never fuzzy-match government IDs, secrets or legal identity equality.
- Reuse shared versioned Arabic/English Unicode normalization/tokenization, conservative Arabic mark and character policies, digits, and robust query-budget handling. Keep legacy profile compatibility and query/derived-index profile versioning. Do not silently collapse harmful Arabic name pairs or perform general stemming for people names.
- Build **actual module-owned query path**: allowed fields → authorized scope → indexed candidate retrieval → bounded scoring/ranking → stable unique-tie pagination → narrow safe DTO. Define behavior of capped candidates/`mayHaveMoreResults`, accurate vs bounded count semantics, and cache/permission invalidation. Where datasets justify indexed terms/derived fields, use CLI-generated module-owned provider migrations and resumable bounded backfill, tested on PostgreSQL.
- Complete contact cases **where a real owning module has phone/email fields and authorized search use cases**: region-aware phone parsing/equivalence without invented country or global uniqueness; documented email domain/IDN and local-part policy; sensitive protected-field inference tests; duplicate candidate discovery as **suggestions to review**, not automatic merges. For Party/Contacts, provide contracts and owner-approved adoption slice; do not absorb its Person/ContactPoint/CRM identity policy into Core.
- Add bilingual negative goldens, near-confusable/no-match cases, false-positive/false-negative acceptance, SQL provider behavior, query plans and representative bounded performance evidence. Do not require a global fuzzy service or third-party search engine without measured need.

**Wave D — Event reliability, audit and security adoption**

- For each real producer/consumer, verify module-owned outbox/inbox tables and migrations, reliable enqueue in the owning business transaction, at-least-once dispatch, consumer dedup in the consumer transaction, crash/retry/race handling, bounded retries/dead-letter policy where already part of infrastructure, observability and privacy-safe event payloads.
- Confirm the actual current migration sources and schema snapshot: do not trust stale historical stage IDs. Use supported `scripe db`/EF CLI workflow. On disposable, owner-confirmed local test databases you may create/reset/migrate/seed; do not manipulate shared/production data. Avoid hand-written cross-provider SQL workarounds without a correctness need and official governance review. Test provider schema ownership and startup composition; no cross-module transaction.
- Distinguish security anti-replay nonce from business idempotency keys. Test atomic claim semantics with configured cache providers available; no unsupported exactly-once claim. Verify committed-effect audit staging/rollback/replay/no PII leakage and security-attempt audit semantics. Fix material FLS/tenant/PBAC lookup leaks, host optional-module fail-closed composition and permission revocation behavior.
- Outbox/inbox/audit are not blanket mandatory in modules with no corresponding effects. Preserve older public event/DTO semantics or use approved explicit additive versioning.

**Wave E — Clients, providers, integrations, acceptance**

- Verify relevant frontend API service, stable mutation intent key, nonce rotation on retries, auth-refresh, ambiguous failure UX, cancel/edit/reopen, and actual module use. Keep API requests in existing frontend service/repository layers. Verify integration with existing Party consumers; do not break Party UX just to adopt shared capabilities.
- Verify Coach/mobile offline queue semantics only for real sync paths: never claim server ACK from no-op; do not invent offline integration. Validate actual API contract where available.
- Use .NET stable SDK currently selected by repository; build Release and run relevant unit + PostgreSQL API/integration suites, isolated database races, migration apply/readback and security negative tests. Run frontend frozen-lockfile typecheck/build/tests and relevant Coach tests. Classify known warning/advisory relevance; don't weaken gates. Provider runtime claims only after actual provider execution.
- Record exact executed commands, environment, DB name (no connection string), exit codes, pass/fail/skips and proof against the named acceptance scenario. Differentiate live PostgreSQL from EF `ToQueryString` or SQLite tests. No direct SQL changes to arbitrary databases; use application/CLI/integration infrastructure.

### Acceptance matrix (must be finished for every applicable module)

For each module and each relevant operation/search/entity/event row require:

1. Current source and user-facing/API invocation demonstrate the behavior is **wired and reachable**, not just a helper/interface.
2. Ownership/DI/transaction/EF provider boundaries follow governance; optional module disabled path fails safely.
3. Tenant/PBAC/FLS security negative tests protect predicate, count, rank, resolution, replay and protected fields.
4. Relevant business correctness tests cover changed intent, concurrency, lost response/duplicate message when applicable.
5. PostgreSQL real integration coverage for actual persistence flows; cross-provider compiler/translation/migration review or runtime evidence where available.
6. Public-contract/old-receipt compatibility and existing frontend consumers remain stable.
7. Skipped external provider/runtime/deferred business modules are **explicitly identified and justified**, not marked passed.

One module being N/A for e.g. fuzzy search/outbox is **fully assessed**, not “missing work.” Make feature-level exceptions explicit; do not create fake framework adoption to inflate coverage.

### Parallel coordination with Agent B — Dev Tools & rules

**You own runtime Core contracts, Host, modules, associated application tests, and existing-client integration. Agent B owns `SCRIPE-Dev-Tools` scaffolding/templates/tests/docs and minimal governance files/rules.** Do not edit scaffolding templates or agent-generation rules while Agent B is active. Before changing a public shared signature that Agent B must generate, publish a tiny machine-readable or Markdown contract note: exact type/namespace, expected flags/capabilities, minimal sample, version and compatibility constraints. Do not have both agents edit the same file; exchange a handoff rather than cherry-picking unknown changes. Agent B must not alter runtime Core or module implementations.

### Bounded delivery and reporting

- Deliver **one inventory/decision matrix**, then small implementation batches with real tests. Suggested groups: (1) Financial/Venue/CatalogPricing idempotency; (2) party-facing lookups and related Identity/HRMS/OrgCore; (3) other actually applicable searchable/event-producing modules; (4) Security/Audit/Outbox/Host; (5) final integration. Reorder based on proven dependencies; no endless numbered stages.
- After **each meaningful group** append no more than one concise `.md` milestone: files/operations changed, verified scenarios, exact tests, residual exceptions, contract changes consumed by Agent B. A single final report folder and ZIP at end. Do not generate hundreds of reports.
- A blocked Oracle/Docker/Redis runtime is a **separate certification status**. If a concrete required scope is impossible, name the exact external condition, continue independent work and stop only when no permitted work remains. Do not mislabel incomplete functionality “done.”
- No invented global completion percentage or automatic declaration of enterprise-wide certification. Report **functional adoption coverage** (`eligible / implemented / verified / N/A`) as raw counts, plus separate **PostgreSQL acceptance**, **SQL Server/Oracle certification**, **Security**, **Party adoption**, **Client integration**.
- Stop when every current module/feature is explicitly assessed, every **applicable** approved functionality is implemented or documented as owner-blocked/deferred with reason, all executable critical PostgreSQL/security gates pass, current clients compile/test, and no proven P0/P1 defect in this scope remains. Otherwise deliver a finite blocker register; **never invent another indefinite platform overhaul.**

**Start from existing code and evidence. Make real changes only when warranted. Never replace evidence with optimistic claims.**
