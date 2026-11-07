# SCRIPE Academy S5/S6 independent runtime evidence

## Preflight — 2026-11-07

| Check | Result | Evidence |
| --- | --- | --- |
| Toolchain discovery | PASS | `dotnet --version`: 10.0.403; `node --version`: 24.14.0; `pnpm --version`: 10.32.1; `scripe --version`: 4.0.0. This confirms discovery only. |
| Reserved local ports | PASS | `Get-NetTCPConnection -State Listen` showed no listener on candidate web 3106, API 5136, or scratch PostgreSQL 55436 before launch. |
| Docker engine | BLOCKED; alternate available | `docker info --format '{{.ServerVersion}}'` could not reach the Linux engine pipe. Docker Desktop's startup log reported an inaccessible ingest socket. Docker state was not reset. |
| Portable PostgreSQL | PASS | The 40.66 MB `@embedded-postgres/windows-x64@18.6.0-beta.19` registry archive SHA-512 matched npm's `dist.integrity`. Extracted the native binaries to the Codex QA directory; no npm lifecycle script, Windows service, or global install. `postgres.exe --version` returned PostgreSQL 18.6. |
| Scratch database identity | PASS | Fresh `initdb` used SCRAM-SHA-256 with a random credential; `pg_ctl` bound to `127.0.0.1:55436` only. Authenticated Npgsql query confirmed `SHOW data_directory` matched the newly created Codex QA cluster before creating `scripe_codex_qa_s5s6_20261107`. Initial query on that database returned address `127.0.0.1`, port `55436`, and **0 user tables**. Credential stored locally with Windows DPAPI; no credential in Git or evidence. |
| Browser harness | PASS | Existing Playwright 1.64.1 launched installed Edge 156.0.4314.58 in headless mode and asserted a local test heading. No browser download. This does not exercise SCRIPE. |
| PostgreSQL migration and S5 API workflow | NOT RUN | Pending S5 migrations and application readiness. Scratch server availability is not a feature test. |
| Authenticated S5 browser workflow | NOT RUN | Pending exact Codex frontend/backend builds and synthetic scoped personas. |
| S6 and Product Owner UAT | NOT RUN | S6 is gated on S5. Owner signoff requires owner execution. |

The S0–S4 recovery worktree, runtime, database and identities were not used. The Blueprint was available at `SCRIPE-Vertical/football-academy-os/mvp/SCRIPE_Multi_Sport_Academy_Operations_MVP_Execution_Blueprint.md`; the Linux `/mnt/data` path was not available on this host. The S0 ADR controls domain ownership.

## Baseline seed gate review

- `src/Host/API/Program.cs` ensures schemas and outbox tables even before explicit seed mode. The Identity `DatabaseSeeder` is a registered hosted service. Its `StartAsync` attempts Identity migrations before reading `SeedDatabase:Enabled`, which defaults to `true`. Start QA only after independently confirming the exact scratch database target and setting `SeedDatabase:Enabled=false`.
- `--seed-uat-academy` calls the provisioner with `force: true` in Development, Testing or UAT. The provisioner's database-name/host checks accept broad substrings including hosted Supabase domains and `scripe_shared`; they cannot prove that a database is dedicated to this task.
- No seed command, shared credentials reset or administrative identity provisioning was performed in preflight. Do not point the runtime at another environment as a workaround.

## S5 independent runtime checks queued

| IDs | Acceptance evidence to record |
| --- | --- |
| S5-01/02 | Authenticate a synthetic Director; create/read a real group session at an Academy location with Academy enabled and Venue disabled; assert persisted row and version. |
| S5-03 | Verify Venue-disabled rejection and manual partner reference. Approved same-tenant Venue link remains blocked if the contract is absent. |
| S5-04 | Assigned coach can see the session; unassigned coach, forbidden branch and foreign tenant cannot enumerate or mutate it. Check supervisory `view-all` and each action's effective scope, invalid qualifications and unchanged DB rows after denial. |
| S5-05/06 | Reschedule, start, complete and cancel in valid sequences; reject invalid transitions, retain terminal history and assert UTC/branch-local time behavior. |
| S5-07 | Submit overlapping/stale changes in parallel with independent connections and a shared starting version; assert outcome and final row. |
| S5-08/09/10 | Authenticate in browser on web 3106/API 5136, schedule with named selectors, inspect details, reschedule/cancel and verify persistence; test coach scope, language direction, theme and viewport. Capture redacted evidence after authentication. |
