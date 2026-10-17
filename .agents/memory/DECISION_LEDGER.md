# SCRIPE Architecture Decision Records (ADR Ledger)

> Persistent immutable record of technical and architectural decisions for SCRIPE.

---

## ADR-001: 3-Project Module Boundary
- **Status:** ACCEPTED
- **Context:** Modular monolith architecture requires clear physical separation between Domain, Application, and Persistence logic.
- **Decision:** Every backend module must consist of `Scripe.Module.{Name}.Domain`, `Scripe.Module.{Name}.Application`, and `Scripe.Module.{Name}.Infrastructure`. Cross-module references are mediated strictly through events via Outbox or public application interfaces.

## ADR-002: Zero Business Exceptions (Result Pattern)
- **Status:** ACCEPTED
- **Context:** Exception-based flow control degrades performance and creates unpredictable stack traces.
- **Decision:** All CQRS command and query handlers return `Result<T>` or `Result`. Never throw business exceptions (`NotFoundException`, `ValidationException`) for expected logic branches.

## ADR-003: Sub-Module Structure & Zero Root Modules
- **Status:** ACCEPTED
- **Context:** Next.js frontend features were previously scattered, leading to namespace collisions and locale clutter.
- **Decision:** Every feature lives in `src/modules/{module}/{sub-module}/`. The module root contains only `di.ts`, `index.ts`, and sub-modules. No root-level `src/` or `locales/` directory is permitted in a module root.

## ADR-004: Centralized UI Primitives (@core/ui/*)
- **Status:** ACCEPTED
- **Context:** Inconsistent UI controls and form inputs reduce accessibility and visual polish.
- **Decision:** Native HTML form tags (`<input>`, `<button>`, `<select>`, `<textarea>`) are forbidden in application code. All presentation code must import from `@core/ui/*`.

## ADR-005: Multi-DB Engine Agnosticism
- **Status:** ACCEPTED
- **Context:** SCRIPE deployments must support SQL Server, Oracle, and PostgreSQL dynamically.
- **Decision:** EF Core migrations and queries must remain 100% dialect-agnostic. No raw SQL or vendor-specific column types.

## ADR-006: OrganizationCore-Owned Branch Search Projection
- **Status:** ACCEPTED
- **Date:** 2026-10-14
- **Context:** The shared Core normalizer is pure logic; it does not own module data or persistence. Branch name lookup needs a persisted normalized representation to support Unicode normalization without loading an unbounded tenant data set into application memory.
- **Decision:** Core provides only the versioned normalizer. OrganizationCore owns the nullable branch search projection, provider-neutral index, write-time maintenance, tenant-filtered reads, and a platform-operator-only bounded backfill. Existing rows retain a legacy query path until the operator backfill updates them. Search normalization applies only to branch names and is not identity equality or contact-data normalization.
- **Consequences:** Schema changes are emitted for all supported providers. PostgreSQL migration/query/backfill behavior is integration-tested; SQL Server and Oracle migration generation and model snapshots are checked, but live provider execution remains a separate verification gate.

## ADR-007: Conservative Search Normalization Profile Evolution
- **Status:** ACCEPTED
- **Date:** 2026-10-14
- **Context:** Profile 1 folds Arabic Alef Maqsura (ى) into Ya (ي). The shared-search acceptance policy requires preserving this distinction by default, while existing persisted profile-1 keys must remain searchable during a rolling upgrade.
- **Decision:** Make profile 2 current and preserve profile 1's historical output exactly. New writes and the bounded branch backfill write profile 2. OrganizationCore search dual-reads profile-1 normalized keys and profile-2 keys until backfill completes. Profile 2 preserves Alef Maqsura; neither profile changes phone, email, legal identifiers, or identity equality.
- **Consequences:** The existing branch projection schema remains unchanged. PostgreSQL integration tests verify profile-2 backfill and profile-1 dual-read during the transition. Existing profile-1 data remains compatible until manually backfilled.

## ADR-008: Entity-Change Audit Commit Semantics
- **Status:** ACCEPTED
- **Date:** 2026-10-14
- **Context:** The shared save interceptor previously wrote to the Identity audit store before the owning module save completed. A failed save or an enclosing transaction rollback could therefore leave an audit record for a mutation that never committed; retrying could emit duplicates.
- **Decision:** Capture redacted entity-change snapshots during `SavingChanges`, coalesce snapshots by tracked entity across failed saves, publish them only after the owning database transaction commits, and discard them when that transaction rolls back. Keep business persistence and the audit store owned by their respective contexts; do not claim a cross-database atomic transaction.
- **Consequences:** PostgreSQL acceptance verifies failed-save retry coalescing and explicit commit/rollback behavior. Audit writes remain best-effort after business commit because the current `IAuditService` swallows target-store failures; durable recovery through an outbox consumer and inbox deduplication remains a separate unresolved acceptance gate.

## ADR-009: Default Outbox and Inbox Table Provisioning Ownership
- **Status:** ACCEPTED
- **Date:** 2026-10-16
- **Context:** Module migration snapshots exclude Core outbox and inbox tables, while BaseDbContext reported every context as owning their migrations. OutboxTableInitializer therefore skipped table provisioning for ordinary module contexts.
- **Decision:** Exclude the shared Core outbox/inbox tables from module EF migrations by default. OutboxTableInitializer provisions them idempotently for each registered context using the existing provider-aware SQL. A context may explicitly opt into EF migration ownership; the initializer skips only opted-in contexts.
- **Consequences:** Table provisioning remains Core infrastructure while persisted messages remain scoped to each module context. PostgreSQL, SQL Server, and Oracle runtime verification remains required; Core/unit coverage alone does not close provider acceptance gates.

## ADR-010: Preserve Identity Queue History During PostgreSQL Schema Partitioning
- **Status:** ACCEPTED
- **Date:** 2026-10-16
- **Context:** PostgreSQL Identity historically created its outbox and inbox tables in `public`. The current model and Core initializer use the `identity` schema; creating empty destination tables can hide pending events and consumer deduplication history.
- **Decision:** The PostgreSQL Identity migration transfers the legacy tables and their rows into `identity`. When both schemas contain tables, it merges non-conflicting rows, rejects differing outbox payloads with the same ID, and removes the legacy source only after successful verification. A rollback moves the active tables back only when the legacy destination is absent.
- **Consequences:** A conflicting duplicate outbox ID blocks migration for explicit reconciliation. PostgreSQL execution remains an acceptance gate; SQL Server and Oracle have separate migration ownership and are not changed by this PostgreSQL-only migration.
