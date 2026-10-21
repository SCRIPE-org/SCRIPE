# Agent Rules Changelog

- Added `.agents/rules/shared-foundations-generation.md` as the single concise source for capability decisions at module, feature/command, lookup and event-consumer creation.
- Linked it from existing `.agents/rules/cli-tools.md` and `.agents/rules/backend-architecture.md`; no new competing rule hierarchy was introduced.
- Added one row to the existing root `AGENTS.md` rules index so the shared rule is discoverable at module and feature creation time.
- Rule covers AUTOMATIC / OPT-IN / MODULE-OWNED / N/A, idempotency, safe search/lookup, event/audit transaction semantics, frontend retry boundaries, provider verification, migrations, fail-closed generated code and behavior tests.
- Updated the shared rule against current source to distinguish ADR-governed Outbox/Inbox schema and generic DDD Created/Updated event capture from workflow-specific producer semantics and consequential consumer deduplication.
- No broad root constitution rewrite was made. Existing rules instruct agents to verify current code and obey accepted ADRs; they do not claim all modules already adopt the capabilities.
- No accepted ADR was edited. Current source inspection found the new-module DbContext template does not opt into Outbox/Inbox migration ownership despite ADR-011 requiring it; the owner's newer event-only table preference conflicts with that decision. The mismatch is recorded for owner resolution, not silently changed in generated output.
- No broad boilerplate was copied into every rule or agent context. Future changes to accepted decisions should go through ADR/owner review.
