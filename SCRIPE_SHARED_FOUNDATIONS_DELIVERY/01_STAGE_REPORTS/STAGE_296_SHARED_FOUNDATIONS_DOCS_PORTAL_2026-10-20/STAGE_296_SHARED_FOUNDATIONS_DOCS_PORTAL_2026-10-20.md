# Stage 296 — Shared Foundations docs portal evidence refresh

**State:** COMPLETE for the existing Shared Idempotency and Search Foundations page update and its focused docs portal checks.

## Actual stage scope and change

The page already documented ownership boundaries, module-owned idempotency, frontend intent keys, search profiles, privacy boundaries, and Party handoff semantics. Its adopter paragraph incorrectly described Identity IDN lookup as build-only/not runtime-verified after Stages 268 and 290 had added provider and real HTTP/PostgreSQL evidence. The existing `adoptionContent` was corrected in all seven locale dictionaries to state:

- Identity User/Admin IDN repository/provider coverage exists on PostgreSQL and SQL Server LocalDB (Stage 268).
- The reverse Unicode-stored/ASCII-IDNA-query direction and FLS-negative behavior are covered by a focused HTTP/PostgreSQL fact (Stage 290).
- Oracle remains runtime-unverified.

Changed files:

- `SCRIPE-Docs-Portal/src/locales/pages/infrastructure/en.ts`
- `SCRIPE-Docs-Portal/src/locales/pages/infrastructure/ar.ts`
- `SCRIPE-Docs-Portal/src/locales/pages/infrastructure/de.ts`
- `SCRIPE-Docs-Portal/src/locales/pages/infrastructure/es.ts`
- `SCRIPE-Docs-Portal/src/locales/pages/infrastructure/fr.ts`
- `SCRIPE-Docs-Portal/src/locales/pages/infrastructure/ru.ts`
- `SCRIPE-Docs-Portal/src/locales/pages/infrastructure/zh.ts`

No feature keys, layouts, navigation, lockfiles, dependencies, API contracts, or Party-owned docs/source were changed.

## Verification

From `D:\01_PROJECTS\SCRIPE`:

```powershell
pnpm --dir SCRIPE-Docs-Portal test
```

The first sandboxed run failed before assertions: all four Vitest suites encountered `EPERM` when renaming temporary SSR files. The exact command was rerun with local filesystem access; it reported **4 test files passed, 14 tests passed**, duration 18.06 seconds. No dependency install occurred.

```powershell
pnpm --dir SCRIPE-Docs-Portal build
```

The existing Next.js **16.2.5** build output reported: optimized production compilation successful (10.0 seconds), TypeScript completed (6.0 seconds), all **5/5** static pages generated, and route optimization finalized. The tool session closed before returning its numeric exit code; no exact exit code is claimed. No TypeScript or compilation error was reported.

## Architecture, security, and limits

The documentation states module ownership and avoids implying a universal contact persistence or Party adoption. The added evidence distinguishes PostgreSQL/SQL Server repository tests from the PostgreSQL HTTP test, and does not claim Oracle certification. No Party code, Party docs, databases, migrations, or Git metadata were accessed or changed. Historical strict DoD remains **2/37**.
