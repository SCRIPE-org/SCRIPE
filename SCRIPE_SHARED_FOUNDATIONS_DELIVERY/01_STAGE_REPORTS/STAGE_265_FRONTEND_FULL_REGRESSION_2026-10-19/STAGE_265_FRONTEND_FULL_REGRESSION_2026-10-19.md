# Stage 265 — Frontend full regression

**Date:** 2026-10-19  
**Status:** PASS  
**Scope:** Execute the repository’s existing sequential three-shard frontend regression and capture final counts.

## Execution

- **Working directory:** `D:\01_PROJECTS\SCRIPE`
- **Command:** `pnpm --dir SCRIPE-Frontend run test:regression`
- **Exit code:** **0**
- **Environment:** Frontend Vitest **4.1.2**, Node/pnpm workspace, one worker per shard, no file parallelism.
- **Results:** shard 1: **905 tests / 90 files passed** in 483.46 s; shard 2: **758 tests / 89 files passed** in 367.18 s; shard 3: **956 tests / 89 files passed** in 459.53 s. Total **2,619 passed across 268 files**, no reported test failures.
- **Total measured shard duration:** 1,310.17 s (about 21m50s), excluding npm script overhead between shards.

The suite exercised the existing API mutation-intent/idempotency retry tests in shard 2. Expected simulated offline/HTTP/authorization warnings appeared on stderr; all associated tests passed. npm printed an `Unknown env config "dir"` warning; it did not fail the run.

This was a verification-only stage: no frontend source, dependency versions, or lockfile changed. It does not by itself certify browser E2E behavior or Party-owned feature logic.
