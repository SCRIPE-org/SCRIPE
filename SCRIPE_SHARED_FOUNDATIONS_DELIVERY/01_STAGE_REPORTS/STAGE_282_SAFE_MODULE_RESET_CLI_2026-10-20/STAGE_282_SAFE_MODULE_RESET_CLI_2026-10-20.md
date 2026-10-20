# Stage 282 — Safe module-scoped database reset

**State:** COMPLETE for the SCRIPE CLI reset workflow and its unit/build verification.

## Actual stage scope

The previous `scripe db reset -m <Module>` implementation ran `dotnet ef database drop --force` through that module's context. In SCRIPE single-database mode, module contexts share one physical database, so selecting one module could erase every module schema and database. This stage changes reset to use the selected context's EF migration rollback and reapply path.

## Decisions and ownership

The SCRIPE CLI remains the database lifecycle owner. Reset now rolls the selected module's migration history back to `0` with `dotnet ef database update 0`, reapplies that module's migrations with `dotnet ef database update`, and then invokes the existing selected-module reset seeder. It no longer drops the physical database. Selected module data is still intentionally destructive through that module's migration `Down` operations and reset seeder. Production reset is rejected before any process command is launched; production dry-run previews remain read-only.

## Files and behavior

- `SCRIPE-Dev-Tools/scripe-cli/src/commands/db-lifecycle.ts`: replaces the whole-database drop with module-context migration rollback; updates dry-run and confirmation text.
- `SCRIPE-Dev-Tools/scripe-cli/src/registrars/database.ts`: updates the command help description to reflect module-scoped reset behavior.
- `SCRIPE-Dev-Tools/scripe-cli/tests/db-lifecycle.reset.test.ts`: verifies rollback failure stops the operation, migration failure stops seeding, selected-module and `--all` reset order rollback/reapply/seeding without invoking `database drop`, and confirmed production resets launch no command.
- `SCRIPE-Dev-Tools/scripe-cli/README.md` and `.agents/rules/cli-tools.md`: document the selected-module reset contract.
- `.agents/rules/cli-tools.md`: describes reset as a selected module migration reset.

**Before:** resetting one module called `database drop`, which could remove unrelated module schemas on a shared physical database.

**After:** only the selected module's migration `Down` and `Up` operations run; unrelated schemas remain outside the selected context's migration operations.

## Architecture and safety

This follows module-owned EF migration history and the official SCRIPE CLI path; no migration files or SQL were authored. No Party-owned business source, migrations, UI, or tests were changed. No database command was run in this stage.

Read-only Git status/diff for `SCRIPE-Dev-Tools` could not be retrieved: access to the monorepo's nested Git metadata returned `Permission denied`. The exact status against its base and any pre-existing edits in that submodule therefore remain unverified. No Git mutation was attempted.

The test host's configured development database is PostgreSQL single-database mode at loopback port 5432, database `SCRIPE_SHARED`; it was not used. `SCRIPE_API_TEST_POSTGRESQL` is unset, and this execution host currently reports no PostgreSQL process or listener on port 5432. A CIM service inventory query was denied by the host. Therefore this stage has no PostgreSQL runtime evidence.

## Verification

All commands ran from `D:\01_PROJECTS\SCRIPE`.

| Check | Command | Result |
|---|---|---|
| Focused reset regressions (final source) | `pnpm --dir SCRIPE-Dev-Tools/scripe-cli exec vitest run tests/db-lifecycle.reset.test.ts` | Exit 0; **5 passed, 0 failed** |
| Full SCRIPE CLI suite (final source) | `pnpm --dir SCRIPE-Dev-Tools/scripe-cli test` | Exit 0; **257 passed, 0 failed**, 20 files |
| SCRIPE CLI TypeScript build | `pnpm --dir SCRIPE-Dev-Tools/scripe-cli build` | Exit 0; `tsc` passed |
| CLI dry-run integration | `node SCRIPE-Dev-Tools/scripe.js db reset --module Venue --dry-run --env development` | Exit 0; displays module-scoped rollback, reapply, and seeding steps; no database operation |
| Production reset guard | `node SCRIPE-Dev-Tools/scripe.js db reset --module Venue --confirm --env production` | Exit 1 as designed; prints reset-disabled error before launching EF or seeding |

The reset tests mock the process runner; they prove command sequencing and failure propagation, not EF provider rollback behavior. PostgreSQL migration rollback and preservation of other live module schemas remain **NOT_RUNTIME_VERIFIED**.

## Acceptance disposition

- **Implemented and verified:** CLI no longer issues a whole-database drop for a module-scoped reset and rejects production resets; focused/full CLI tests, TypeScript build, and dry-run/production command checks pass.
- **Still open:** PostgreSQL execution of module rollback/reapply and proof that unrelated module schemas remain intact on a verified disposable single-database target.
- **Do not infer:** SQL Server, Oracle, or production reset behavior from mocked CLI tests.
- Historical strict DoD remains **2/37**.

## Next action

When a local PostgreSQL listener is available, create/use a verified dedicated `SCRIPE_SHARED_SF_API_*_TEST` target, initialize it through SCRIPE CLI, and run the OrganizationCore HTTP Search integration class. Do not use `SCRIPE_SHARED` for destructive acceptance.
