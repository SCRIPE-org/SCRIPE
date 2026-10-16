# Stage 43 — Party search handoff and adoption guide

**State:** COMPLETE for the documentation deliverable; Party adoption remains owner-blocked and shared contact search is not complete.

**Actual stage scope:** Correct the Party handoff's stale PostgreSQL test status and add an implementer-facing guide to the actual current shared lookup and search contracts. No Party source, tests, migrations, frontend, branch, database, or decision record was changed.

**Decisions and ownership:** `IEntityLookupRegistry` remains the generic cross-module lookup contract. The owning provider controls its fields, permissions, query, ranking, persistence, and migration. OrganizationCore is the verified non-Party name-search adopter. Party remains owner of contact normalization, duplicate suggestions, identity resolution, and merge decisions.

**Files written:**

- `03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_COVERAGE_AND_HANDOFF.md` — replaces the outdated “test still in progress” claim with the Stage 38 PostgreSQL 18.6 evidence and marks the production backfill route as not operationally invoked.
- `03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_API_AND_ADOPTION_GUIDE.md` — documents real public symbols, provider opt-in requirements, scope/FLS/count rules, current fuzzy behavior, ownership boundaries, test evidence, Party steps, and unsupported phone/email/duplicate capabilities.
- `00_PROGRESS_DASHBOARD.md` and `02_ACCEPTANCE/SCRIPE_SHARED_FOUNDATIONS_FINAL_ACCEPTANCE_LEDGER.md` remain the status sources; no gate was promoted by documentation alone.

**Before → after:** The handoff previously claimed the current filtered PostgreSQL run had not exited. It now records the actual 4/4 PostgreSQL acceptance and 273/273 OrganizationCore suite result, while explicitly limiting the claim to OrganizationCore branch-name behavior. A new guide makes the current public API and the fail-closed Party compatibility requirements actionable without implying Party adoption.

**Production adopter / module impact:** No new consumer was added. OrganizationCore remains the only demonstrated non-Party fuzzy search adopter; Party's generic picker remains blocked before provider invocation until Party-owned query scope and FLS contracts are tested and opted in.

**Security, architecture and Party compatibility:** The guide preserves module-owned DbContext/query/migration ownership; prohibits Core cross-module persistence and duplicate/merge policy; states that tenant/permission/FLS predicates must precede match/count/rank/page; and keeps business idempotency keys separate from per-attempt transport nonces. It does not authorize or imply Party code changes.

**Verification:** Read-only source/ledger reconciliation. No build or test was needed for these Markdown changes. Stage 38 PostgreSQL evidence referenced by the documents is 4/4 filtered acceptance tests and 273/273 OrganizationCore tests on isolated PostgreSQL 18.6; this stage did not rerun them.

**Known problems and unverified claims:** Shared phone and email normalization, typed identifier search, duplicate candidate explanations, representative relevance/performance data, Party search adoption, and Party PostgreSQL negative tests remain absent or unverified. The new guide is not a substitute for those runtime gates.

**Acceptance IDs closed / still open:** No code acceptance gate closed. `PARTY-01`, `SEARCH-CONTACT`, and `SEARCH-DUP-CANDIDATE` remain incomplete/owner-dependent; `SEARCH-ADOPTER` is proven only for OrganizationCore branch-name search. Strict DoD remains **2/37 (5%)**.

**Next stage dependencies and concrete owner actions:** Implement only justified shared contact primitives after identifying an actual non-Party field owner and safe use case; otherwise keep phone/email Party-owned. Complete search relevance/performance and remaining provider tests. The Party owner should implement query-level scope and field-safe projection, add PostgreSQL negative tests, and opt into each shared lookup capability only when those gates pass.
