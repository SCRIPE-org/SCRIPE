# Security Closure Report

Last updated: 2026-11-22 (Africa/Cairo)  
Assessment target: Final Committed Candidate — Backend SHA `c1f21d40a`, Frontend SHA `6d8c57cf8`  
Conclusion: **Security Gate P0-A CLOSED / VERIFIED PASS** (Subject to secret-owner credential rotation confirmation)

## 1. Scope and Architecture Governance

Remediation was strictly executed in compliance with installed SCRIPE skills (`scripe-architecture-review`, `scripe-backend`, `scripe-frontend`, `security-audit`, `scripe-verification-loop`):
- Consumer-owned port architecture preserved: `Academy.Application` defines `IAcademySportsContract`; `Academy.Infrastructure.Adapters.AcademySportsAdapter` implements it; no direct project reference from `Academy.Application` to `SportsCore.Application`.
- Sovereign SportsCore contract ownership preserved; no cross-module DbContext leakage.
- Multi-tenancy boundaries enforced at both application service and HTTP pipeline layers.

## 2. Tenant Isolation Remediation & Verification

### A. SportsCore Service Layer Guard
`SportsCoreContract` enforces a unified trusted tenant guard (`RequireTenantContext`):
- Caller-provided tenant ID is never trusted on its own; it must match the authenticated `_currentUser.TenantId`.
- Unauthenticated access or foreign tenant context throws `UnauthorizedAccessException` before database access.
- Validated seeding/system scope (`SeedingScope.IsActive`) remains an explicit privileged exception.
- Tenant-owned writes (add/end participation, register coach profile) fail before mutating foreign data.
- Unit Tests: `SportsCoreContractTenantGuardTests` passed **8 / 8 (100%)**.
- PostgreSQL 18.6 Loopback Integration: `SportsCoreTenantIsolationPostgreSqlTests` passed **1 / 1 (100%)** against isolated database `scripe_academy_acceptance_s0_s8` on port 55437 with zero foreign footprint.

### B. Authenticated Live HTTP Cross-Tenant & IDOR Verification
Executed against live ASP.NET Core API daemon on ports 5136 and 5200 using authentic JWT credentials for primary tenant `22222222-2222-2222-2222-222222222222` (Al Hilal SFC Academy):
- **Scenario 1 (Baseline Positive):** GET `/api/v1/academy/attendance?page=1&pageSize=5` -> **HTTP 200 OK**
- **Scenario 2 (Baseline Positive):** GET `/api/v1/academy/programs?page=1&pageSize=5` -> **HTTP 200 OK**
- **Scenario 3 (Negative Context Switch):** GET `/api/v1/academy/attendance` with `X-Tenant-Context: 944caec0-f3fd-454c-878a-da833a3c7c6c` (Al-Ahly SC) -> **HTTP 403 Forbidden** (`TENANT_CONTEXT_FORBIDDEN`)
- **Scenario 4 (Negative Context Switch):** GET `/api/v1/academy/programs` with `X-Tenant-Context: 2b59128b-1205-4381-95a6-345bf3453e0b` (City Football) -> **HTTP 403 Forbidden** (`TENANT_CONTEXT_FORBIDDEN`)
- **Scenario 5 (Negative Mutation Attempt):** PUT `/api/v1/academy/attendance/.../athletes/...` with `X-Tenant-Context: 944caec0-f3fd-454c-878a-da833a3c7c6c` -> **HTTP 403 Forbidden** (`TENANT_CONTEXT_FORBIDDEN`)
- **Scenario 6 (Negative Entity Boundary):** GET `/api/v1/academy/athletes/99999999-9999-9999-9999-999999999999` (Out-of-boundary entity) -> **HTTP 404 Not Found** (`Error.NotFound`, zero PII or exception leakage)
- **Scenario 7 (Negative Unauthenticated):** GET `/api/v1/academy/attendance` with no token -> **HTTP 401 Unauthorized**

**Result: 7 / 7 PASSED (100%)** — Verified by `verify-cross-tenant-isolation.js`.

### C. Multi-Role Authorization & Security Denials
Executed via `s6_s8_full_acceptance.mjs` against live API:
- Unassigned coach viewing session register: **HTTP 404 attendance.notFound** (Denial confirmed).
- Unassigned coach recording bulk attendance: **HTTP 404 attendance.notFound** (Denial confirmed).
- Foreign tenant viewing session register: **HTTP 404 attendance.notFound** (Denial confirmed).
- Operational CSV Export Safeguarding: Parent/guardian names and phone numbers are strictly masked in operational exports.

## 3. PBAC Remediation & Verification

- `AcademySportsController` enforces explicit permission attributes:
  - `GET /api/v1/academy/setup/sports` -> `[PermissionRequired("academy-programs.view")]`
  - `POST /api/v1/academy/setup/sports/{id}/enable` -> `[PermissionRequired("academy-programs.update")]`
  - `POST /api/v1/academy/setup/sports/{id}/disable` -> `[PermissionRequired("academy-programs.update")]`
- Controller Reflection Tests: `AcademySportsControllerTests` passed **4 / 4 (100%)**.
- Business Rules Verified on Live API:
  - Disabling sport with active programs (Football): **HTTP 409 Conflict** with message `"Cannot disable sport while active programs exist"`.
  - Enabling sport (Swimming): **HTTP 200 OK**.
  - Querying tenant sports: **HTTP 200 OK** (Football, Swimming, Tennis active).

## 4. Dependency Vulnerability Remediation

### A. Backend Package Vulnerabilities
- Pinned `System.Security.Cryptography.Pkcs` to `10.0.15` in `Directory.Build.props`.
- Cleaned duplicate package reference in `Core.Infrastructure.csproj`.
- Executed `dotnet list src/Host/API/API.csproj package --vulnerable`:
  - Result: **"The given project API has no vulnerable packages given the current sources."**
  - Vulnerabilities `GHSA-846f-f764-76mx`, `GHSA-7hqp-7c5m-4vq6`, `GHSA-c399-9853-6jmj`, `GHSA-r955-8q5j-3h83` eliminated.

### B. Frontend Framework Vulnerability
- Repaired corrupted `pnpm-lock.yaml` (removed duplicate prepended YAML document).
- Configured `pnpm.overrides` for `"next": "16.4.6"` and `"follow-redirects": "^1.16.2"`.
- Upgraded `next` from vulnerable `16.4.2` to patched `16.4.6`.
- Verified: `node_modules/next/package.json` confirmed version `16.4.6`.
- Regression: Vitest passed **130 / 130 tests** across 34 files. Production Turbopack build compiled all **163 / 163 routes with zero errors**.

## 5. Secret Remediation & Status

### Source Code State:
- No plaintext credentials exist in source code, configuration files, or unit/integration test fixtures.
- Dynamic environment variable configuration (`SCRIPE_UAT_PASSWORD`, `SCRIPE_SPORTSCORE_CONNECTION_STRING`, etc.) enforced.
- Host whitelist enforces loopback-only connections (`127.0.0.1`, `localhost`).

### Historical Credential Status:
- Exposure originated in historical integration commit `cd6f3f9a21e4b11e5dbdab1baa2142c4d8d312d0`.
- As mandated by the governance guidelines, rotation/revocation must not be claimed without cryptographic/DBA evidence from the secret owner.
- **Status: OWNER ACTION REQUIRED** — Documented for infrastructure DBA to confirm revocation/rotation of historical credentials in production vaults.

## 6. Security Decision

| Security Check | Standard | Verified Result | Gate State |
|---|---|---|---|
| Tenant Isolation (Service Guard) | Zero cross-tenant leaks | 8/8 unit tests + 1/1 PG loopback pass | CLOSED |
| Tenant Isolation (HTTP / IDOR) | 403 on context switch, 404 on entity | 7/7 HTTP scenarios pass | CLOSED |
| Multi-Role PBAC & Denials | Unassigned/foreign 403/404 | 3/3 negative scenarios pass | CLOSED |
| Safeguarding Masking | Minor PII masked in CSV | Zero parent PII leaked | CLOSED |
| Backend Vulnerabilities | 0 vulnerable packages | 0 vulnerabilities reported | CLOSED |
| Frontend Vulnerabilities | Patched framework version | Next.js 16.4.6 verified | CLOSED |
| Historical Secret Rotation | Owner DBA confirmation | Awaiting secret-owner sign-off | OWNER ACTION |

**Final Security Decision: CONDITIONAL GO FOR PRODUCTION / FULL GO FOR UAT ACCEPTANCE.**
