# Agent Rules Changelog

- Added `.agents/rules/shared-foundations-generation.md` as the single concise source for capability decisions at module, feature/command, lookup and event-consumer creation.
- Linked it from existing `.agents/rules/cli-tools.md` and `.agents/rules/backend-architecture.md`; no new competing rule hierarchy was introduced.
- Added one row to the existing root `AGENTS.md` rules index so the shared rule is discoverable at module and feature creation time.
- Rule covers AUTOMATIC / OPT-IN / MODULE-OWNED / N/A, idempotency, safe search/lookup, event/audit transaction semantics, frontend retry boundaries, provider verification, migrations, fail-closed generated code and behavior tests.
- Updated the shared rule against current source to distinguish ADR-governed Outbox/Inbox schema and generic DDD Created/Updated event capture from workflow-specific producer semantics and consequential consumer deduplication.
- No broad root constitution rewrite was made. Existing rules instruct agents to verify current code and obey accepted ADRs; they do not claim all modules already adopt the capabilities.
- No accepted ADR was edited. Current source inspection found the new-module DbContext template does not opt into Outbox/Inbox migration ownership despite ADR-011 requiring it; the owner's newer event-only table preference conflicts with that decision. The mismatch is recorded for owner resolution, not silently changed in generated output.
- No broad boilerplate was copied into every rule or agent context. Future changes to accepted decisions should go through ADR/owner review.
- CLI help and the Studio generator catalog link the relevant module/feature/artifact commands to the shared guide, so implementers can find these decisions at generation time.
- Search guidance explicitly forbids PII fallback into CRUD/lookup search without a module-owned FLS-aware query; generated search with no safe text field must fail closed. The existing shared rule remains the single source for this decision.
- The CLI refuses backend-only lookup-provider selection when a scaffold is explicitly frontend-only, preventing the selected capability from being silently omitted.
- The shared generation rule now requires rejecting incompatible scaffold/capability combinations before writing, rather than silently omitting a selected capability.
- A generator regression now covers blueprint-selected lookup providers in frontend-only new-module and add-feature flows, and the CLI guide states the same pre-write guard.
- The pure `@scripe/codegen` renderer now rejects implicit lookup fields and `TenantAndOwner`, matching CLI policy even when called without blueprint validation; the shared rule now requires this direct-renderer check.
- Generated lookup behavior tests now pass through the real Core registry, proving unauthorized callers are refused before scope/provider work, missing providers fail with a dependency error, default-false safety declarations fail before dispatch, and selected providers receive the resolved tenant scope. The shared rule also requires option-off and DI registration checks.
- Added disposable full-generation defaults for both new-module and add-feature flows; tests confirm disabled lookup produces no provider, repository methods, DI registration, provider tests or InMemory dependency.
- Tightened codegen blueprint parsing and the CLI blueprint entry points so unknown capability keys fail before files are written; the shared rule now makes that fail-closed validation requirement explicit.
