# Stage 308 — Frontend full regression verification

**Date:** 2026-10-20  
**Scope:** Verification only; no implementation or dependency changes.

## Result

The complete configured Vitest regression suite passed across its three repository-defined serial shards:

| Shard | Files | Tests | Exit |
|---|---:|---:|---:|
| 1/3 | 97 | 955 | 0 |
| 2/3 | 97 | 807 | 0 |
| 3/3 | 97 | 1,020 | 0 |
| **Total** | **291** | **2,782** | **0** |

Shard 3 reported 273.98 seconds. Shards 1 and 2 completed in 362.22 and 251.15 seconds respectively. All three processes ran to normal completion.

## Execution

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`  
Runtime observed: Node.js `v26.2.0`; package-manager shim `pnpm` is installed, dependencies were already present. No install or lockfile operation occurred.

Each shard was executed directly through the existing local Vitest binary, matching the repository regression script's serial shard configuration:

```powershell
.\node_modules\.bin\vitest.cmd run --no-file-parallelism --maxWorkers=1 --shard=1/3 --reporter=dot
.\node_modules\.bin\vitest.cmd run --no-file-parallelism --maxWorkers=1 --shard=2/3 --reporter=dot
.\node_modules\.bin\vitest.cmd run --no-file-parallelism --maxWorkers=1 --shard=3/3 --reporter=dot
```

All commands ran from the frontend root. Sandbox-local attempts had failed before test execution with Windows temporary-directory rename `EPERM`; the same local test execution was retried with authorized workspace access. Shards 1–3 then exited 0. This is an environment execution constraint, not a test failure.

## Scope and limits

- This verifies the frontend Vitest suite on the current source state, including Venue booking intent/retry and shared API-service tests included by the configured sharding.
- This stage did not run TypeScript, lint, or a production build. Existing Stage 300 records those checks passing after the final Axios cancellation/timeout changes; see that stage for exact commands and limits.
- Party-owned source was not changed.
- No source files, package manifest, lockfile, database, migration, or Git state were changed by this verification.
- No claim is made here about E2E browser execution, deployed runtime behavior, or Party owner adoption.

