# SCRIPE Venue & Academy Security Review

## Review result

**No security regression identified in the remediation diff.** Authorization remains backend-authoritative and branch/tenant scoped. The one observed Academy denial (A-2) is expected fail-closed behavior; the fix makes the required permission visible to the operator.

## Controls checked

- **Identity concurrency:** set-based updates avoid stale aggregate overwrites while preserving lockout, failed-attempt, password-expiry, and audit timestamps.
- **Tenant/branch scope:** `branches.scope-override` is still required for tenant-wide or out-of-branch locations; no UI fallback grants access.
- **Venue lifecycle:** active schedulable resources block facility deletion; orphaned profiles are soft-archived only after the active-resource check, preserving booking history.
- **CORS:** QA fixture allows only `http://localhost:3000` with credentials and rejects lookalike origins. This setting is test-only; production remains fail-closed.
- **Localization/error mapping:** API problem details are rendered as user feedback without exposing secrets or raw database errors.
- **Secrets:** no `.env`, JWT secret, password, or connection string was added.

## Residual risks and required gates

Runtime HTTP, CORS preflight, PostgreSQL retry, and browser evidence remain pending until Docker disk capacity, PostgreSQL, and an ephemeral test JWT secret are available. These blockers must be resolved before release approval. Do not bypass readiness checks or broaden CORS to make the tests green.

## Security test evidence

`Academy.Application.Tests` branch-scope tests: 3 passed. `Identity.Application.Tests` concurrent session tests: 2 passed. `TestingCorsConfigurationTests` is present but could not execute without the API integration environment.
