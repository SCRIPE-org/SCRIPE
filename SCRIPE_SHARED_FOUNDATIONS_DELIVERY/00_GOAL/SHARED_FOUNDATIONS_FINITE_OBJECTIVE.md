# SCRIPE Shared Foundations — Finite Execution Objective

## Purpose
Complete the approved Shared Foundations engineering deliverables without expanding scope indefinitely. Preserve existing implementation, worktrees, evidence, and the historical 37 acceptance gates.

## Objective-control limitation
The Codex goal controls available in this session can create a goal or change its status, but cannot edit the active goal objective. This document is the replacement execution objective for the current session; it does not claim that the platform goal objective was modified or that the original goal was deleted.

## Completion dimensions
Track these dimensions independently. Do not combine them into a fabricated percentage or replace the original 37-gate ledger.

1. **Functional Implementation Completion** — shared contracts and owning-module adopters meet approved behavior; correctness, security, tenant boundaries, architecture, and required tests pass.
2. **PostgreSQL Release Acceptance** — executable, relevant PostgreSQL acceptance tests pass against verified disposable targets; migration/schema state and critical transactions are verified. External providers do not block this dimension.
3. **SQL Server / Oracle Compatibility and Certification** — portable code and generated migration/model artifacts are assessed; runtime certification is claimed only for providers actually exercised.
4. **Deployment and Operational Readiness** — existing deployment artifacts, Docker configuration, migration operations, workers, observability, and recovery behavior are reviewed and validated where runtime exists. Docker/Oracle/Redis runtime checks are explicitly deferred while unavailable.
5. **Party/Contacts Adoption Handoff** — provide tested shared contracts, ownership/security guidance, compatibility notes, and exact adoption steps. Party-owned business logic, identity semantics, migrations, and UI remain under Party ownership.

## Execution order and finite closure
1. Correctness and architecture: reconcile Finance SQL Server migration source against Stage 227 and ADR-011 using the official `scripe db add-migration` generator only; fix verified defects in their owning modules.
2. PostgreSQL: close relevant Finance, Venue, CatalogPricing, Search, audit/outbox/inbox, tenant/PBAC/FLS acceptance gates against approved disposable databases. Do not rerun unchanged passing suites.
3. Search: close concrete shared normalization/fuzzy matching requirements and prove adoption in an authorized non-Party module; prepare Party handoff without changing Party-owned source.
4. Frontend and compatibility: verify current frontend build/typecheck/relevant suites, Axios intent lifecycle, Venue retry, and Party consumer compatibility.
5. Cross-provider and operations: fix verified portability defects; execute runtime checks only where approved environments exist; assess Docker artifacts statically while Docker runtime remains deferred.

## Safety and architecture constraints
- Preserve the original 37-gate ledger as historical acceptance requirements and report their individual states without inflating passes.
- Use SCRIPE architecture, module ownership, Clean Architecture, CQRS/AstraFlow, Result conventions, tenant isolation, PBAC/FLS, feature/quota enforcement, and accepted ADRs. ADR-011 governs module-owned outbox/inbox migrations.
- Never hand-author migration history or migration source; use the official SCRIPE migration generator.
- Use only verified disposable databases for destructive setup; use application infrastructure, integration tests, EF infrastructure, and SCRIPE CLI. Do not manipulate business data or schema by direct database access.
- No Party-owned changes, production/shared-development destructive operations, Docker runtime, .NET 11 target upgrade, commits, pushes, merges, deployments, or unsafe worktree/Git operations.
- Avoid speculative framework work, repeated unchanged environment probing, unrelated refactors, and report proliferation.

## Closure rule
Close the goal when approved, currently executable functional and PostgreSQL-critical requirements are implemented, architecturally reviewed, and verified, with no unresolved critical correctness or security defect. Mark unavailable Docker/Oracle/Redis runtime certification and Party-owner adoption explicitly; do not claim those are complete. Preserve the historical 37-gate ledger and disclose any remaining required gates.
