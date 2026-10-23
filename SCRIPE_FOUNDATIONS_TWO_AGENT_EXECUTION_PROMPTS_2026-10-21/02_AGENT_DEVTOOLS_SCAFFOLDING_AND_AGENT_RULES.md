# SCRIPE — Developer Tooling, Module/Feature Scaffolding & Agent Rules
## Agent B — Separate Dev Tools agent (implementation directive)

**Owner intent:** Make correct consumption of SCRIPE Shared Foundations the default, discoverable, testable development path whenever a new SCRIPE module, feature, entity, command, lookup, event producer or consumer is generated. Do this using the EXISTING CLI/templates/architecture, not a second framework. **This is a separate task from Agent A's runtime/module adoption.**

**Repository scope:** Discover the actual current tooling repo first. Historical evidence uses `SCRIPE-Dev-Tools/scripe-cli`, with scaffolding templates such as `scripe-cli/templates/backend/module/EntitySearchSpec.cs.hbs` and `scripe-cli/templates/backend/feature/FeatureSearchSpec.cs.hbs`. The user also called it `MMC-Dev-Tools`: if a distinct `MMC-Dev-Tools` checkout actually exists, clarify its role by examining the workspace; do not invent or rename repositories. Do not assume the launcher `SCRIPE-Dev-Tools/scripe.js` is available in the current checkout; inspect `package.json`, `bin`, documented invocations and built artifacts before running commands.

**Evidence and contracts:** Read current root/nested `AGENTS.md`, `.agents/rules`, accepted ADRs and CLI conventions; current Core interfaces and Agent A's published integration contract note; SCRIPE Shared Foundations acceptance/adoption docs and Party/Contacts handoff. Historical 2026-10-21 references include `IEntityLookupRegistry`, `IEntityLookupProvider`, `MultilingualSearchNormalizer`, `MultilingualSearchMatcher`, `ContactSearchNormalizer`, `ContactDuplicateCandidateScorer`, and module-owned Outbox/Inbox migration decisions (historically ADR-011). Verify current source names and versions rather than baking obsolete examples into generated code.

## Fundamental policy — make the right thing easy, never force the wrong thing

There are **three categories** for new code:

**A. Automatically inherited platform-wide:** Existing tenant resolution/filtering infrastructure, authentication/authorization pipeline, common validation/error conventions, observability hooks, shared DI/registration conventions and existing default safeguards where they already apply. The generator must **not duplicate** these per module or register conflicting handlers. Verify the real effective host composition before claiming automatic enforcement. Generated tests must catch missing/fail-open registrations.

**B. Generated/adopted when a capability is selected or the operation truly needs it:** Idempotent business mutations, entity lookup/search, multilingual derived search indexes, fuzzy/token ranking, region-aware contact matching, event producer Outbox, consequential consumer Inbox dedup, committed-effect business audit, frontend mutation intent/retry, async workflow and provider-specific migrations. Scaffold only justified pieces with explicit choice and safe defaults. In an interactive generator, show a short recommendation based on declared intent; in noninteractive mode, use deterministic documented flags/config. No automatic receipts on every POST, no search on every entity, no event tables in every module, no duplicate index on every Person field.

**C. Module/domain owned and NEVER auto-assumed:** Business fingerprint field list and canonicalization semantics, receipt retention policy, authorization and searchable-field allowlists, tenant/global visibility, field-level privacy rules, fuzzy relevance weights, duplicate decision/merge, phone region policy and contact identity, domain event semantics, provider correlation/compensation, schema/backfill/rollback. Generate constrained TODOs or compile-time/sample contracts **only when a genuine owning-module decision is required**; don't deploy permissive placeholders or misleading green tests. Refuse unsafe generation or require explicit confirmation for protected fields.

## Work scope and execution sequence

### Stage 1 — Read the actual generator and produce a short capability adoption map

1. Enumerate all relevant generator commands (module, feature, entity, command/handler, repository, lookup, frontend, migrations, tests, docs) and template resolution code. Identify existing reusable template components and current default behavior. Look at both new-module and add-feature-to-existing-module flows and noninteractive CLI options.
2. Identify what already happens automatically via runtime Core/Host and what must be generated per operation. Do not rely on aspirational docs. Record minimal `AUTOMATIC / OPT-IN / MODULE-OWNED / N/A` for **idempotency, search/normalization, fuzzy, contact matching, entity lookup, Outbox, Inbox, Audit, PBAC/FLS, feature/quota, safe frontend retry, migrations and tests**.
3. In parallel, Agent A is modifying runtime Core/modules. Ask once for the exact public contract/namespace/API version note. If unavailable, generate stable architectural templates that rely only on inspected currently accepted signatures, and mark any future runtime-dependent wiring as compatibility follow-up. Do not wait idle or modify Agent A's files.

### Stage 2 — Implement first-class conditional scaffolding

Integrate with existing CLI generator UX and config, **not** a new `SCRIPE Foundations Framework`. Prefer additive flags/config fields with versioned template schema and backwards-compatible defaults. Choose sensible names based on current CLI patterns; illustrative capability choices (not mandatory exact flags): `--idempotent`, `--searchable`, `--search-profile`, `--lookup-provider`, `--event-producer`, `--event-consumer`, `--contact-search`, `--audit-mode`. Group related choices where current CLI convention prefers feature descriptors.

For each enabled capability generate compilable/useful minimal components where a stable contract exists, with tests. Examples:

- **Idempotent command option:** typed opt-in operation/key/fingerprint policy seam, stable client-intent header handling and replay error semantics, module-owned receipt/UoW integration shape, transaction/uniqueness verification tests and documentation. Do not invent a universal receipt schema outside the owning module or generic transaction middleware. A generated TODO may be necessary for domain fingerprint fields, but the generator must not falsely claim the command is secure/complete without them; generated app must remain fail-closed or the feature generation must explicitly require the missing selection.
- **Searchable entity/lookup option:** existing `IEntityLookupProvider` registration, module-owned safe SQL projection/query and scope-before-count/ranking/paging, allowlisted fields and sorting, bounds/cancellation/unique ties, derived normalization/profile version if requested, privacy-aware safe by-ID handling, real tests. Fuzzy/token matching only for appropriate permitted fields and bounded authorized candidates; no unbounded table scan by default. Keep user-facing query mode semantics separate from the generic registry when the registry does not support them.
- **Phone/email contact search option:** region-required normalized phone keys; separate email domain/IDN and local-part policy, negative collision tests and protected-field FLS checks. No implied global phone/email uniqueness, no automatic identity merge. Contact duplicate scoring only for already-authorized bounded candidate sets and optional workflow; no storage or Party business logic in Core.
- **Event producer/consumer options:** reuse existing module-owned Outbox/Inbox and existing EF/AstraFlow/event conventions; transaction-aligned event capture for producers and receiver-side dedup for consequential handlers, with message identity, failed delivery and retry tests. Only generate schema/migrations when needed; use the official SCRIPE migration generator and verified provider-specific assembly selection rather than directly fabricating migration files or history.
- **Client/Frontend option:** if the generator actually scaffolds client paths, use existing frontend service/repository/action conventions; opt into stable business-intent keys only on server-declared safe operations and rotate transport nonce per attempt; avoid direct API calls from UI components or blanket retry on all writes. If frontend scaffolding is not part of the current tool, document this instead of inventing unrelated generator scope.
- **Security/defaults:** emit existing permissions, feature/quota checks and field allowlists via current patterns; forbidden/foreign/deleted indistinguishable not-found on lookup; no leaked counts/ranks. Do not add duplicate tenant middleware or manufacture permissions inconsistent with current modules.

### Stage 3 — Cross-cutting adoption rules for human/AI implementers

**The owner explicitly authorizes targeted additions to `AGENTS.md` and/or `.agents/rules`** to ensure future agents evaluate and implement the same patterns. Modify only the minimal authoritative rule locations and follow the existing precedence/format; never create a competing rules universe or silently rewrite an accepted ADR. Inspect any nested rules for more specific scope.

Add concise, operational rules describing:

1. A capability decision checklist at **module creation**, **feature/command creation**, and **search/lookup/event consumer creation** with AUTOMATIC vs OPT-IN vs DOMAIN-OWNED differentiation.
2. For eligible mutations: idempotency operation identity, stable key, fingerprint/version, module receipt/transaction, current-authority replay, quota/outbox effects, concurrent conflict test, external-effect ambiguity.
3. For eligible search: derived versioned Arabic/English/contacts normalization; authorized pre-query scope and searchable-field/FLS; bounded candidate indexing and fuzzy; deterministic pagination; privacy-safe duplicate review, no auto-merge; provider plan/relevance goldens.
4. For event workflows: transactional outbox, at-least-once consumer inbox/dedup, committed-effect audit semantics, transaction ownership; optional where no such workflow exists.
5. PostgreSQL-first real integration test requirement for relevant persistence changes, plus SQL Server/Oracle migration/translation compatibility and explicit runtime status; Docker runtime deferred when absent, config kept sound.
6. Generated code must be compilable, wired, fail closed where policy undecided, have negative security/regression tests, respect `Result`, DDD, CQRS/AstraFlow and module boundaries. No direct UI component API calls, universal retry middleware or bypass of scripe CLI migration governance.
7. Future improvements should be proposed via ADR/owner review rather than hidden changes to existing accepted rules; no large boilerplate added to all agents' context unnecessarily.

Prefer ONE short shared rule referenced from applicable existing rules rather than copying pages of boilerplate into many files. **Rules must instruct agents to inspect current code** and apply decisions; they must not assert every module already has certified idempotency/fuzzy search.

### Stage 4 — Prove the scaffolding on generated fixture projects

- Add golden snapshot/structural tests for old default generation, selected idempotent mutation, selected searchable Arabic/English entity, safe lookup with PBAC/FLS, bounded fuzzy matching, optional event producer/consumer, and enabled contact-search variant. Verify both **new module** and **feature added to existing module** flows if supported.
- Run actual CLI build, unit tests, and generator tests. Generate disposable fixture output OUTSIDE production repositories, and run appropriate .NET compile/static architecture checks on it when dependencies are available. No generated empty placeholder test counts as a behavior test.
- Compile a selected minimal reference module or fixture against the **actual current Core contracts**; test option-off generation leaves no redundant infrastructure and opt-in signatures/DI resolve. Use safe bounded fixture databases for real PG migration/application tests if the current tooling supports it and the user already approved local disposable targets; never reset a shared/production DB.
- Validate provider artifacts for PostgreSQL/SQL Server/Oracle; if live engines absent, mark test runtime NOT_VERIFIED rather than claiming parity from generated DDL. Keep Docker/deployment artifacts valid without requiring Docker installed locally.
- Test migration operations via official CLI commands, not arbitrary SQL. Guard invocation against mis-targeting `.env.development`/`SCRIPE_`-prefixed overrides; ensure dry-run/inspect behavior where supported. Sensitive values never printed.
- Run negative validation: disallowed raw fields, missing phone region, unauthorized lookup, unbounded fuzzy query, missing owner fingerprint policy and unexpected module consumers fail safely.

### Stage 5 — Adoption documentation & sample output

Produce an accurate small set of files within existing CLI docs:

- How to create a basic module/feature with **no unnecessary cross-cutting features**.
- How to select idempotency for a meaningful mutation and the domain decisions still required.
- How to enable safe multilingual lookup/search with module-owned fields/security/indexes/ranking and profile versions.
- How to enable Outbox/Inbox only when real event workflows exist.
- How to migrate/seed/test via real SCRIPE CLI and applicable PG provider, with SQL Server/Oracle runtime claims separate.
- How frontend generated behavior handles stable intent key versus transport nonce if it is scaffolded.
- Clear `AUTOMATIC / CONDITIONAL / DOMAIN-OWNED / N/A` table, with working CLI examples based on verified entry points.

Expose a template/capability mapping that future agents can easily follow without copying 100-page execution reports. Use the existing docs source-of-truth pattern and accepted rules; no autogenerated false claims of capabilities.

## Safety and parallel-agent file ownership

**Agent B may change:** `SCRIPE-Dev-Tools` generator sources, templates, tests and docs, plus *targeted* root/nested `AGENTS.md` / `.agents/rules` governance edits for future creation workflows after reconciling current accepted rules. If there are multiple repositories, inspect their Git boundaries independently; no new worktrees required. **Agent B must not modify existing runtime Core, Host, live business modules, Party-owned code, their migrations, or frontend runtime code.** Use disposable generated fixtures outside those trees. Agent A owns those runtime changes.

Both agents must share a **small contract handoff** with exact source file/namespace, public signatures, required module-owned decisions and minimum generated test cases. When a shared contract changes, regenerate the fixture and test against the new signature; avoid concurrent file edits and avoid copying stale snippets. If a governance file is being modified by Agent A or another active party, wait for owner coordination on that file only and keep CLI work moving.

Preserve dirty/untracked changes. Do not reset/clean/stash, commit/push/merge/deploy, use remote Git, or destructively modify unrelated user data without owner approval. Never silently modify an accepted ADR or introduce a second conflicting source of truth. Do not expose secrets or actual connection strings.

## Definition of done — finite, functional and verifiable

1. Existing generator commands and templates inventoried; each cross-cutting capability correctly categorized AUTOMATIC/OPT-IN/MODULE-OWNED/N/A.
2. In-scope new-module and feature scaffolds expose the **right conditional options** without duplicating already inherited Core behavior.
3. Selected options generate correct compilation-ready, architecture-compliant adapters/contracts/tests or **explicitly fail closed / require domain input** when safe code cannot be completed generically. Optional capabilities generate nothing when disabled.
4. Generator regression, CLI build and representative generated fixture compile/tests pass with actual commands/exit codes. PostgreSQL tests run where tooling supports them; other provider/runtime limits stated honestly.
5. Applicable agent rules/AGENTS updated minimally, with explicit rule precedence, and acceptance guidance for future agents. Accepted ADR conflicts are flagged for owner rather than overwritten.
6. Agent A receives a concise runtime contract/version compatibility note, not runtime source changes.
7. One final delivery folder includes `SCAFFOLDING_CAPABILITY_MATRIX.md`, `FILES_CHANGED.md`, `GENERATION_EXAMPLES.md`, `TEST_AND_COMPILE_EVIDENCE.md`, `AGENT_RULES_CHANGELOG.md`, `AGENT_A_CONTRACT_HANDOFF.md`, and `BLOCKERS_AND_FOLLOWUPS.md`. No endless additional reports or arbitrary progress percentage.

**Implement, generate examples, test, update rules, deliver. Do not end at planning, and do not add cross-cutting infrastructure to every feature just because it is available.**
