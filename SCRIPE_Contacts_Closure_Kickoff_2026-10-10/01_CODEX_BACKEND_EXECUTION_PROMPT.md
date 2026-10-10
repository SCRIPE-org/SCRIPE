# Prompt to send to CODEX — SCRIPE Contacts / Party Backend Closure

You are continuing existing **local/uncommitted** SCRIPE PartyKernel work, NOT starting over. The owner decided the public-facing module label will be **Contacts / جهات الاتصال**, but internal module/domain names remain `PartyKernel`, `Party`, `PartyId`, current technical API paths and permission/feature/quota keys. Do not rename internal types/tables/routes.

Read the attached `SCRIPE_CONTACTS_PARTY_COMPLETE_HANDOFF_2026-10-10.zip` if available, especially `00_START`, `01_HISTORY`, `02_CONTACTS_RENAME`, `04_PRODUCT_UX`, `05_BACKEND_FRONTEND_AND_ROADMAP`, latest `06_EVIDENCE/CODEX_REPORTS`, accepted ADR, and current repository instructions (`AGENTS.md` etc). **Current checked-out repository and tests outrank the reports.** Preserve existing changes. Your last reported branch was `codex/partykernel-p1-atomic-identity-2026-10-08`, but do NOT assume HEAD/worktree are unchanged: inspect read-only before editing.

## Strict environment/ownership rules

- NO Git remote calls, fetch, pull, push, PR, commit, branch switching, stash, clean, reset or discarding user edits. Do not touch CRM, Venue, HRMS, or Shared Foundations implementation files. Preserve shared-worktree edits; never overwrite another agent's changes. Keep all code uncommitted.
- NO database/schema writes, migration application, `db seed` (can invoke `MigrateAsync`), existing DB connection, or any DB test that alters an existing database without separate explicit approval. Existing migrations were reportedly applied. For new required schema (e.g. durable Organization receipt or PartyAddress), produce the exact per-provider migration design/diff plus approval boundary. Do all safe non-DB work first. You may use only clearly ephemeral isolated test storage where the owner has authorized it; otherwise report blocked DB-dependent evidence precisely.
- Preserve modular monolith ownership, module APIs/events, tenant safety, clean/CQRS architecture and existing project conventions. Do not build a second generic idempotency or search infrastructure alongside the parallel Shared Enterprise Foundations work. Do not invent endpoints from the handoff.

## Step 1 — short repository reality baseline, THEN implement safe work without waiting

Inspect dirty state, current code, controllers, handlers, models, repositories, DbContext/provider/migrations, route references, callers (read-only), permission/feature/quota/menu providers, seeders, API integration host, FLS configuration and tests. Diff actual implementation vs latest reports. Return a concise table: verified / unverified / blocker, exact paths, ownership and risk. No broad documentation project; proceed with actual fixes on verified P1 issues.

## Step 2 — fix P1 defects first

A. **Close legacy root-only creation from supported Party clients:** inventory `POST /api/v1/Parties` and generic `PartyService.create` usage; produce exact compatibility map for internal, unknown and external clients. Ensure all owned PartyKernel entrypoints create a typed Person or Organization (FullName vs LegalName semantics). Do **not** remove/change the legacy public endpoint before approval and consumer compatibility proof. Report remaining legacy risk explicitly; do not claim universal invariant while route still permits untyped root.

B. **Prove legacy Person FLS using successful HTTP routes:** previous test returned empty 404. Repair the test host/fixture/ID setup so it reaches a real 200 and validates restricted vs unrestricted projections, unauthorized/cross-tenant behavior, `partyId`, DOB, minor fields, and encrypted canonical ID. Default empty restricted-fields list is not privacy proof. Do not remove raw fields before consumer audit. Assert canonical `GET /api/v1/Parties/{id}/profile` is minimized and tenant-safe.

C. **Delete/restore/purge:** inspect direct subtype deletion and root delete behavior. Implement safe, narrowly scoped consistency fixes where already supported without cross-module cascades or irreversible data repair. Root deletion must never make child detail/list visible; restore consistency and usage/quota effects tested. Escalate any semantics requiring new policy or destructive migration.

D. **Retain prior fixes:** reverify quota last-slot conflict maps to controlled domain/HTTP error without swallowing unrelated EF exceptions, tenant isolation, exact Unicode Person `FullName`, immutable type, typed Organization `LegalName`, Person idempotency after full quota. Do not regress current suite.

## Step 3 — deliver the smallest CRM-usable Party Contacts API slice

Implement or complete **within Party-owned code** only what current contracts lack; first reuse existing entities/endpoints:

1. Tenant-scoped paged/sorted Person+Organization directory; create, safe read and authorized update. No client-authoritative tenant ID, no raw GUID exposure in consumer-facing canonical contracts.
2. ContactPoint read/add/edit/delete/primary semantics for multiple email/phone values, only if existing Party domain supports it; make validation vs **real verification evidence** distinct. Preserve original entered values; no global phone/email unique constraint; no automatic merge. No invented verification statuses.
3. Reusable Party-owned **find/select existing** read model suitable for a future CRM consumer, returning encrypted PartyId, type, name and minimum authorized preview. Include safe exact/partial name and authorized phone/email search **using existing primitives or Shared Foundations' approved contract**. If advanced normalization is not yet available, expose an honest limited behavior/contract rather than reimplementing a platform-wide engine. Make query bounded, stable-paged and cross-tenant/FLS safe; document ordering, indexed fields and performance assumptions. Identifier search only if already authorized and protected.
4. Person↔Organization relationship / authorized representative **link existing Person** via typed, directed Party relationship with current permission/validity semantics. Never create shadow Person or imply a Party relationship grants an Identity permission/legal signing right.
5. If structured multi-purpose addresses are required for core Contacts usability and are absent, design Party-owned model/contracts with tenant/field-access rules, and prepare additive provider-safe schema changes as a separate **approval-gated** package. Do not apply migration silently. Identifiers, tags, notes only when existing contracts justify them; no speculative framework.
6. **Organization durable create idempotency** is required before safe blind retry and final closure. Coordinate shared key-hash/replay conventions. Implement module-specific handler/UoW/receipt wiring where possible and prepare exact database migration plus concurrency/replay tests for approval. Do not assert client `Idempotency-Key` header alone makes Org idempotent; do not treat name equality as deduplication. If migration approval is pending, clearly mark Org retries blocked and continue other work.

Keep distinct results for identity create success vs secondary ContactPoint failure; stable per-intent person idempotency key on backend, and machine-readable errors. No changes to CRM consumers now; publish Party lookup contract for them.

## Step 4 — verification and deliverables

Run safe focused build and tests and full relevant regressions (existing approved test environments only). Add tests for Person+Org read/CRUD, relationships, FLS, tenant boundary, feature/permission/quota enforcement, stable search ordering, contact privacy, 409/422 retry behavior, root/subtype lifecycle. Prior agent-reported result: 310 Party application + 6 HTTP passes; rerun only if environment permits. Explicitly distinguish SQLite relational, host HTTP with mocked mediator, and **real API + real database** evidence; never label the latter verified by former. Provider-safe SQL Server/Postgres/Oracle plan/report where live verification is not authorized.

Final report MUST include: changed files and owned scope; source-backed audit findings with exact paths; per-feature status DONE / PARTIAL / BLOCKED; command outputs/exit codes; API contract examples from actual implementation; remaining migration owner-approval item(s); unknown external legacy consumers; FLS results; exact CRM prerequisite gaps. Do not claim `100%`, `production ready`, or `CRM unblocked` without the readiness checklist and actual evidence. Leave work uncommitted. Avoid changing unrelated files.
