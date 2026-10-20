# Stage 276 — Venue PostgreSQL migration generator reconciliation

**Outcome:** Removed the four earlier hand-edited tracked migration/snapshot differences. The official SCRIPE CLI generated a new PostgreSQL migration, but EF’s diff exposed unsafe schema-history drift. It was not applied and was removed after the SCRIPE removal command could not reach the configured PostgreSQL listener. No database data or migration history was changed.

## Exact actions and results

| Action | Command / evidence | Result |
|---|---|---|
| Restore hand-edited historical files | `git restore --worktree -- <three named PostgreSql migration files> <PostgreSqlVenueDbContextModelSnapshot.cs>` in `SCRIPE-Backend` | Exit 0. The three historical IDs and tracked snapshot now match the branch baseline. |
| Generate via official tooling | `node SCRIPE-Dev-Tools/scripe.js db add-migration ReconcileVenuePostgreSqlModel -m Venue -p PostgreSql --no-build` | First attempt exit 1 because the .NET CLI telemetry initializer was denied registry access. Retry with process-only `DOTNET_CLI_TELEMETRY_OPTOUT=1` exit 0; generated EF migration `20261019194458_ReconcileVenuePostgreSqlModel`. No database update was requested. |
| Review generated operations | Read generated C# migration only | The Up path creates a `venue.guest_reservation_accesses` table while the existing `20261005164055_AddGuestReservationAccess` migration already creates that entity/table in its earlier schema. It also performs broad table/index renames and foreign-key replacement. This is not a verified data-preserving forward migration for the existing history. It was rejected for application. |
| Remove generated migration through SCRIPE | `node SCRIPE-Dev-Tools/scripe.js db remove-migration -m Venue -p PostgreSql --no-build` | Exit 1 before source removal. EF attempted a migration-history check and PostgreSQL refused the connection at `127.0.0.1:5432`. The command did not include `--force` and did not alter database state. |
| Clean only the just-generated artifact | Removed the two exact untracked files generated in this stage and restored only their generated tracked snapshot output | Completed. No generated reconciliation migration remains; no historical migration was deleted or rewritten. |

The initial generator failure and the listener refusal are distinct conditions. The successful add-migration proves the CLI/EF generator works with telemetry disabled, but not that this migration is safe. The subsequent removal check did not reach database history, and no database migration was applied. The configured endpoint is recorded without credentials; the refusal may represent a local listener outage or sandbox network restriction and was not retried.

## Current migration status

- PostgreSQL schema/migration history for Venue remains **unverified in this stage**.
- The manually edited `EnhanceFlow`, `FixVenueIssues`, `AddVenueConcurrencyTokens`, and PostgreSQL model snapshot content was restored to tracked baseline.
- There is no new PostgreSQL reconciliation migration to apply.
- The model/snapshot mismatch remains a release blocker. The generated diff is not acceptable as-is; it would need a verified source-of-truth migration sequence and database-backed acceptance before a safe correction can be produced.
- No SQL Server or Oracle migration was generated in this stage.
- No Party source, database schema/data, active branch, or historical migration ID was changed.

## Next safe action

Restore access to the already approved local PostgreSQL test listener on `127.0.0.1:5432`, then use the SCRIPE CLI’s non-forced removal/status workflow to verify the actual applied migration head before generating any replacement. Do not run a migration update, `--force`, or apply a drop/recreate diff against the shared development database. Once applied history and the live Venue schema agree, generate the required forward migration through SCRIPE and review its Up/Down behavior against the disposable Venue acceptance database.

## Completion state

The Release build for `Venue.Application.Tests` succeeded with **65 warnings / 0 errors**, and the final Release-filtered Venue catalog tests passed **12/12** after updating the legacy checker-key assertion. The focused frontend backend-contract test passed **9/9** after the catalog source filter. Stage 276 closed the hand-edit cleanup and identified the actual source of risk. It did **not** close Venue migration correctness or the PostgreSQL release gate. Strict historical DoD remains **2/37**; no overall completion percentage is asserted.
