# ADR-011 Migration Ownership Reconciliation

## Accepted decision

`.agents/memory/DECISION_LEDGER.md`, ADR-011 (ACCEPTED, 2026-10-17) states that each module's provider migration set is the authoritative Outbox/Inbox schema owner, a module context must not exclude the mapped tables, changes are generated/inspected/applied through `scripe db`, and existing queue rows must be preserved. ADR-009 is marked superseded. Neither ADR was edited.

## Generator gap and resolution

Before this change, Core `BaseDbContext.IncludeOutboxInMigrations` defaults to `false`, and the new-module DbContext template did not override it. New-module generation therefore contradicted ADR-011. The template now opts in at the module base context so all provider contexts inherit the ownership decision.

Add-feature DDD generation now checks module persistence source before writing. It accepts a true base context override, or explicit true overrides for each supported provider context; partial declarations, no readable persistence context, and absent ownership are rejected before files are created. This is a conservative migration-safety precondition and does not invent or hand-author migrations.

The owner’s desired “only event-workflow modules get tables” behavior conflicts with accepted ADR-011’s module-wide ownership rule. This implementation follows the accepted ADR. Removing the tables from modules without event workflows requires an explicit owner decision and a superseding ADR. The generator does not silently add an opt-out flag.

## Verification and remaining migration work

Two generator tests cover new-module opt-in and existing-module fail-before-write. Full CLI suite passed 33 files / 367 tests. A representative disposable generated project was not wired to the official migration command in this run; there was no approved disposable database target and no provider migration was applied. Every generated provider migration still must be created through `scripe db add-migration`, inspected for Outbox/Inbox Up/Down and queue preservation, then verified with provider acceptance. PostgreSQL is the real integration gate; SQL Server and Oracle remain runtime-specific gates.
