# SCRIPE Shared Foundations — Finite Execution Objective

## Purpose and objective control

Complete the approved Shared Foundations engineering deliverables without expanding scope indefinitely. Preserve existing implementation, worktrees, evidence, and the original 37 acceptance gates.

The active Codex goal controls available in this session can create a goal or change its status, but cannot edit the active goal objective. This document is the replacement execution objective for the current session; the original goal remains intact and this does not claim the platform objective was modified.

## Completion dimensions and acceptance criteria

Track each dimension independently as **PASS**, **PARTIAL**, **NOT_VERIFIED**, **BLOCKED**, or **DEFERRED**. Do not combine them into an invented aggregate percentage. Keep the original 37-gate ledger unchanged and report each gate's actual evidence separately.

### 1. Functional Implementation Completion

PASS only when every in-scope shared contract has a real owning-module consumer, documented behavior and compatibility boundary; the concrete Finance, Venue, CatalogPricing, audit/outbox/inbox, and search requirements selected from the original execution pack have passing relevant tests; no unresolved P0/P1 correctness or security defect remains; and architecture review finds no new dependency-direction or module-persistence violation. An interface, abstraction, test file, build, or documentation statement alone is not evidence of a working capability.

### 2. PostgreSQL Release Acceptance

PASS only when applicable migrations are generated through `scripe db`, apply on verified disposable PostgreSQL targets from the intended baseline, and preserve existing data; relevant PostgreSQL integration tests pass for Finance, Venue, CatalogPricing, OrganizationCore search, audit/outbox/inbox, tenant isolation, PBAC and FLS; tests exercise meaningful retries/concurrency where required; and every command, target classification, PostgreSQL version, exit code and assertion count is recorded without credentials. Unrelated providers do not block this dimension.

### 3. SQL Server / Oracle Compatibility and Certification

PASS for runtime certification only when provider-specific migration/model paths and relevant integration suites execute against approved SQL Server and Oracle environments, including migration apply/rollback and data-preservation checks where applicable. Static model/build review is recorded as **COMPATIBILITY_REVIEWED**, not runtime-certified. Missing infrastructure is **BLOCKED** or **DEFERRED**, never PASS. Provider selection by configuration must resolve the correct context, migration assembly, schema and connection without provider-specific business logic.

### 4. Deployment and Operational Readiness

PASS for static readiness only when existing deployment artifacts and configuration are reviewed, migration ownership and rollback/data-retention procedures are explicit, background outbox/inbox work is observable and safely retryable, and operational settings have validated defaults. Docker, Oracle and Redis runtime checks are marked **DEFERRED** while those runtimes are unavailable; their absence does not block independent PostgreSQL completion. Never claim full operational certification from static inspection.

### 5. Party / Contacts Adoption Handoff

PASS for handoff when the reusable contracts and an authorized non-Party adopter are evidenced; Party-specific ownership, query-scope/PBAC/FLS requirements, privacy and normalization limits, migration/backfill responsibilities, compatibility constraints and executable owner acceptance steps are documented. Party adoption itself remains **REQUIRES PARTY OWNER ADOPTION** until Party owners approve and implement their source changes. Do not modify Party-owned business logic, identity semantics, migrations, tests or UI in this goal.

## Finite execution order

1. **Correctness and architecture:** reconcile current Finance SQL Server migration source with Stage 227 and ADR-011 through the official `scripe db` generator; preserve queue data and use only supported migration operations. Fix verified defects in their owning modules.
2. **PostgreSQL acceptance:** close only missing critical Finance, Venue, CatalogPricing, search, audit/outbox/inbox, tenant/PBAC/FLS gates using existing approved disposable targets. Do not repeat unchanged passing suites.
3. **Search and handoff:** complete bounded multilingual normalization/matching only where backed by requirements, prove an authorized non-Party adopter, and give Party owners a precise handoff without changing Party source.
4. **Frontend compatibility:** use the latest relevant build, typecheck, test and consumer-compatibility evidence; rerun only after relevant source changes or a missing final-state check.
5. **Other providers and operations:** correct verified portability defects; execute SQL Server or Oracle runtime checks only where the environment is available; statically assess existing deployment assets and mark unavailable Docker/Oracle/Redis runtime gates.

## Safety and architecture constraints

- Preserve the original 37 requirements and gate states; never inflate passes or use their ratio as total implementation progress.
- Follow Modular Monolith, DDD, Clean Architecture, CQRS/AstraFlow, Result/Error conventions, module-owned persistence, tenant isolation, PBAC/FLS, feature/quota enforcement, and accepted ADRs. ADR-011 governs module-owned outbox/inbox migrations.
- Never hand-author migration history or migration source. Generate migrations with `scripe db add-migration`, inspect the output, and test the upgrade path before claiming it is safe.
- Use only verified disposable test databases for destructive setup. Use SCRIPE CLI, application infrastructure and integration tests; do not directly manipulate business data or schema.
- Do not modify Party-owned source, access production, alter shared development data destructively, run Docker, upgrade target frameworks to .NET 11, commit, push, merge, deploy, or perform unsafe Git/worktree operations.
- Do not repeat unchanged environmental probes, speculative refactors, broad rediscovery, or report proliferation. Keep significant-stage evidence in the delivery folder.

## Closure rule

Close the engineering goal when all approved, currently executable functional and PostgreSQL-critical requirements are implemented, architecturally reviewed and verified, with no unresolved critical correctness/security defect. Report SQL Server/Oracle certification, Docker/Redis runtime, Party adoption and any provenance limits independently. If a specific external blocker remains, stop only the dependent path, state the exact owner action, and finish independent work. Preserve and disclose unfinished artifacts rather than claiming enterprise readiness.
