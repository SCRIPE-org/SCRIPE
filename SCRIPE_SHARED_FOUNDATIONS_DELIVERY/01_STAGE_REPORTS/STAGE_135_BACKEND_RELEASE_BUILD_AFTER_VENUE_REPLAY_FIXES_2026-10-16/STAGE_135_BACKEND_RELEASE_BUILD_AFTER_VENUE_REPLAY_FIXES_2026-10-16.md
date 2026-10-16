# Stage 135 — Backend Release build after Venue replay corrections

**Date:** 2026-10-16  
**Status:** PASS — full backend solution Release build.  
**DoD:** 2/37 (5%), unchanged. Build evidence closes no runtime/provider acceptance gate.

## Verification

| Command | Working directory | Result |
|---|---|---|
| `dotnet build SCRIPE-Backend.slnx -c Release --no-restore -m:1` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; Build succeeded; 0 errors, 26 warnings; elapsed 4:20.05. |

Warnings include existing `System.Security.Cryptography.Pkcs` 9.0.11 NU1902/NU1903 advisories, Identity seeder nullability, lower-case generated migration names, and one nullable dereference warning in Finance PostgreSQL test code. The modified Venue Application and test projects compiled as part of the full solution. This does not establish runtime behavior or provider parity. No Party source changes were made; Party projects compiled as solution dependencies.

## Next acceptance work

1. Provider-backed replay tests for the updated Venue receipt paths remain open. The guarded PostgreSQL acceptance testhost failed twice before discovery at 90 seconds, so that command is not being repeated until its runner condition changes.
2. SQL Server LocalDB and Oracle status remain separate; this build does not establish either provider's behavior.
3. Strict DoD remains 2/37 (5%).
