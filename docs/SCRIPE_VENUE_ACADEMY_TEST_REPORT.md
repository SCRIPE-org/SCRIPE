# SCRIPE Venue & Academy Test Report

## Focused tests executed

| Suite/command | Result |
|---|---:|
| Identity `ConcurrentSessionPersistenceTests` | 2 passed, 0 failed |
| Venue `FacilityDeletionLifecyclePersistenceTests` | 1 passed, 0 failed |
| Venue handler/resource/booking focused filter | 57 passed, 0 failed |
| SportsCore canonical seeder/contract filter | 2 passed, 0 failed |
| Academy location/branch-scope filter | 3 passed, 0 failed |
| Frontend focused Venue/Academy Vitest batch | 7 files, 27 tests passed |
| Frontend locations + seasons view tests | 2 files, 7 tests passed |
| Frontend venue-profile dialog test | 1 passed |
| Frontend TypeScript (`tsc --noEmit`) | exit 0 |
| Docs Portal Archify renderer/checker | pass; 0 errors, 0 warnings |

The frontend counts intentionally report the exact focused invocations rather than implying a full monorepo run.

## Runtime/acceptance matrix

| Scenario | Result | Evidence/limitation |
|---|---|---|
| V-1 PostgreSQL retry/concurrency | Blocked | Docker Linux engine unavailable; PostgreSQL variables absent |
| V-2 parallel HTTP sign-in | Blocked | API could not start without test JWT secret/runtime DB |
| V-3 facility/court delete lifecycle | Covered in persistence test | 1 lifecycle + 57 focused tests passed |
| V-4 60-minute and explicit 30-minute grids | Passed in frontend tests | Browser capture pending runtime |
| V-5 Venue profile/location/season validation | Passed in frontend tests | Browser capture pending runtime |
| V-6 failed court/resource delete dialog | Passed in frontend tests | Browser capture pending runtime |
| A-1 Sports Registry empty/canonical seeding | Seeder/contract passed | Target environment still needs authorized seed |
| A-2 branch authorization | 3 backend tests passed | Runtime HTTP capture pending |
| A-3 season create validation | 2 view tests passed | Runtime HTTP capture pending |
| QA-01 CORS positive/negative preflight | Test added; runtime blocked | Test fixture compile/runtime awaits API environment |

## Quality-gate observations

- `scripe health --ready --json`: `ok:false`, `fetch failed` because no API was listening.
- `scripe dev backend` is misrouted to the solution root instead of the API project.
- `scripe format backend --check` reports restore failure then misleading formatting errors.
- `scripe check` reached lint/format/build, where pnpm attempted an unavailable package bootstrap and backend restore failed; its Docker-skipped test phase did not complete before the long-running command was stopped. This gate is not claimed as passed.
- Full `scripe check`/Docker-backed acceptance is therefore recorded as blocked, never as passed.

## Screenshots

No browser screenshots are claimed: the local API and database could not be started. The final handoff lists the exact recapture matrix.
