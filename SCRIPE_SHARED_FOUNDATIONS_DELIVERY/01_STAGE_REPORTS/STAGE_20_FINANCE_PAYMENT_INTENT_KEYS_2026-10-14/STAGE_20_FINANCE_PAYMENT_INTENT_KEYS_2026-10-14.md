# Stage 20 — Finance Payment Intent Keys

**State:** COMPLETE for the changed frontend caller slice; server/provider behavior remains covered only by the existing Finance evidence.
**Actual stage scope:** Keep Finance payment, allocation, receipt, and refund idempotency keys stable when a client retries the same UI business intent after an ambiguous response.
**Decisions and ownership:** Reuse the existing Finance API contracts and persistent backend idempotency receipts. Keep intent-key lifecycle in the Venue Money viewmodel that owns these payment actions; add no shared framework or dependency.

| Measure | Result |
|---|---|
| Focused `usePaymentsViewModel` tests | **10 passed, 0 failed** |
| Frontend typecheck | **Exit 0** |
| Changed-file ESLint | **Exit 0** |
| PostgreSQL | NOT RUN for this frontend-only stage. Stage 19's Venue T01 runtime attempt is separately documented as NOT VERIFIED. |
| Overall DoD | **2/37 — 5%**, unchanged |

## Files and behavior

- `SCRIPE-Frontend/src/modules/venue/money/src/presentation/viewmodels/usePaymentsViewModel.ts`: replaces per-call random keys with fingerprint-scoped intent keys for manual payment creation, payment allocation, receipt issuance, refunds, and allocation recovery. The key survives a failed/ambiguous attempt while the submitted payload is unchanged; editing the payload produces a new key. On successful completion, the operation keys are retired. When allocation or receipt recovery fails, the viewmodel keeps the form and keys so the operator can safely retry the same sequence. A retry after payment commit replays the existing Finance payment receipt, then retries allocation/receipt with their own stable keys.
- `SCRIPE-Frontend/src/modules/venue/money/src/presentation/views/PaymentsView.tsx`: passes the new localized receipt-recovery message into the viewmodel.
- `SCRIPE-Frontend/src/modules/venue/money/locales/money.en.ts`, `SCRIPE-Frontend/src/modules/venue/money/locales/money.ar.ts`: explain that receipt issuance remains incomplete and that retrying the same payment finishes the operation safely.
- `SCRIPE-Frontend/src/modules/venue/money/src/presentation/viewmodels/usePaymentsViewModel.test.tsx`: covers stable key reuse after a lost payment response, allocation failure/retry, receipt failure/retry, refund response loss, and allocation recovery without recording another payment.

Before this stage, every handler invocation generated fresh UUID keys. If a payment/refund/allocation/receipt committed but its response was lost, the next click represented the same business intent with a new server key, defeating the backend's receipt replay. After this stage, the caller reuses each key for the same fingerprint and changes it when the input intent changes. Payment, allocation, and receipt remain separate operations with separate keys and existing module-owned semantics.

## Architecture and security

The change stays in the existing Venue Money MVVM flow. It uses the Money repository and Finance service path and does not access a DbContext or bypass backend authorization. The backend remains authoritative for permissions, tenant scope, and durable replay. No Party source, tests, migrations, or business rules were changed. Client refs are in-memory for the mounted view; a full page reload discards them, so durable recovery across browser reloads is not established by this stage.

## Verification evidence

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`.

```text
pnpm exec vitest run src/modules/venue/money/src/presentation/viewmodels/usePaymentsViewModel.test.tsx
Exit code 0
Test Files  1 passed (1)
Tests       10 passed (10)
```

```text
.\node_modules\.bin\tsc.cmd --noEmit --pretty false
Exit code 0
```

```text
.\node_modules\.bin\eslint.cmd src/modules/venue/money/src/presentation/viewmodels/usePaymentsViewModel.ts src/modules/venue/money/src/presentation/viewmodels/usePaymentsViewModel.test.tsx src/modules/venue/money/src/presentation/views/PaymentsView.tsx src/modules/venue/money/locales/money.en.ts src/modules/venue/money/locales/money.ar.ts
Exit code 0
```

These are executed frontend checks, not live Finance or PostgreSQL evidence. The latest Venue T01 PostgreSQL attempt failed before an inspectable test result; see `05_EVIDENCE/stage19-venue-t01-postgres-testhost.log`.

## Acceptance status

`FRNT-02` gains tested stable intent-key behavior for the Finance payment screen and Venue booking callers. The overall gate remains **PARTIAL**: all mutation consumers are not audited, browser reload recovery is not covered, Finance backend/runtime PostgreSQL behavior is historical selected evidence, and SQL Server/Oracle parity is unverified. Do not claim universal frontend idempotency or enterprise readiness.
