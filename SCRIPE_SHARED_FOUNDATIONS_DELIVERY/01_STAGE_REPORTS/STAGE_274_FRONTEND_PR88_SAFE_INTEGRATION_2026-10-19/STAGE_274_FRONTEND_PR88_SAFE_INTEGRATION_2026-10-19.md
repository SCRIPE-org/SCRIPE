# Stage 274 — Frontend PR #88 safe integration

**Result:** One compatible Venue Resources locale-registration slice from PR #88 is integrated and committed locally. PR #88 itself remains open and conflicting; this is a selective local integration, not a GitHub merge.

## PR and branch provenance

- Backend PR #80 is already merged into `Feature/Party` (GitHub merge commit `d9720b2d`); this agent did not create it.
- Frontend PR #88 remains open, `mergeable: false`, based on the current frontend `Feature/Party` base `1d1e2a4e` and head `f6a9eb76`. This agent did not create it.
- Frontend local branch: `Feature/Party`; verified base was `1d1e2a4e`. New local commit: `d35f8dcf9` (`feat(venue): register resources locales`). No push was made.
- Backend local branch: `Feature/Party`; HEAD `a10e1970`. Its four pre-existing-to-this-stage uncommitted Venue PostgreSQL migration/snapshot edits remain untouched by this frontend slice.

## Changes

| File | Behavior | Verification |
|---|---|---|
| `SCRIPE-Frontend/src/core/locales/module-registry.ts` | Eagerly merges the existing Venue Resources English and Arabic locale barrels into the shared dictionaries, making those resources available on first render. | Production build and locale test passed. |
| `SCRIPE-Frontend/src/core/providers/__tests__/i18n-venue-resources-resolution.test.ts` | Asserts the registered English and Arabic `resources.title` strings resolve from the merged dictionaries. | 1 file, 2 tests passed. |

No Party-owned source or behavior changed. The other PR #88 features were not imported: the current tenant-context provider has no matching auto-discovery request to fix; calendar UI does not consume the PR’s `newBooking` query; and reviewed changes to occupancy statuses, wizard retries, overview API composition, finance fallback values, receivables pagination, and global Playwright configuration were excluded as incompatible or unsafe to adopt without further owner-module design.

## Verification

- Focused test: `node node_modules/vitest/vitest.mjs run src/core/providers/__tests__/i18n-venue-resources-resolution.test.ts --reporter=dot` from `SCRIPE-Frontend`, with process temp variables redirected to the existing `.next/cache`; exit 0, 1 file / 2 tests passed.
- `pnpm build` could not start because pnpm returned `unable to open database file` (exit 1).
- Default Next/Turbopack build failed with an internal child-process panic. The build-generated panic log was removed from the ignored `.next/cache` output.
- Supported Webpack production build: `node node_modules/next/dist/bin/next build --webpack` from `SCRIPE-Frontend`, with temp variables redirected to `.next/cache`, run with owner-authorized elevated execution after the sandboxed run hit `EPERM` creating generated `.next/types`. Exit 0; Next.js 16.2.5, optimized build compiled, TypeScript completed, and 144/144 static pages generated.
- Full frontend Vitest suite was not run in this stage. Earlier TypeScript-only invocation was stopped; its result is superseded by the successful production build’s TypeScript phase.

## Migration safety status

The backend currently has uncommitted manual edits in three generated Venue PostgreSQL migration sources and its model snapshot. They are not included in commit `a10e1970` and are not approved for delivery. An attempted `scripe db remove-migration --provider PostgreSql --env development --force` was canceled before the batch advanced because the CLI’s development configuration points to the shared `SCRIPE_SHARED` database. The subsequent read-only SCRIPE status check returned Venue PostgreSQL **9/9 applied**, confirming the migration history remained intact; Git source status also showed no migration files removed. No migration command was run against the dedicated scratch database during this stage.

The next migration operation must use the established process-scoped override targeting only `SCRIPE_SHARED_SF_VENUE_TEST`, and must be generated/removed through SCRIPE tooling. Do not use the shared development target for destructive migration operations. The attempted command’s output included a local database credential; it is intentionally omitted here and should be rotated before further database use.

## Acceptance state

- This locale-registration slice: **complete and verified**.
- Frontend PR #88: **partially integrated locally; PR unresolved/open**.
- Backend PR #80: **already merged**; prior Stage 273 Venue PostgreSQL acceptance remains **14/14 passed** on its guarded scratch database.
- Shared Foundations strict historical DoD: remains **2/37**. This stage does not promote any of the 37 gates.
- Overall completion percentage: not recalculated; this stage’s test/build evidence does not close the broader Shared Foundations acceptance criteria.

