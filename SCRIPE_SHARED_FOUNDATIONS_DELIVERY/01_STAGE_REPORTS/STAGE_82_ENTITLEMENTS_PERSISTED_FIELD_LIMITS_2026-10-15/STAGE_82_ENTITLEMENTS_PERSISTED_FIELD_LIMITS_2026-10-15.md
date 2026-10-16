# Stage 82 — Entitlements persisted-field length limits

**Date:** 2026-10-15  
**State:** PASS — the public contact-sales validator now aligns every optional persisted field with its owning entity's maximum length.  
**Overall strict DoD:** 2/37 (5%), unchanged.

| Measure | Result |
|---|---:|
| Optional persisted-field boundary tests | ✅ 1 regression test covers 4 fields |
| Entitlements Release suite | ✅ 354 passed, 0 failed, 0 skipped |
| Database / migrations | Not run; no schema change |
| Party source/tests/data changed | No |
| Strict acceptance DoD | 2/37 (5%) |

## Correction

After Stage 79 fixed the validator's reproduced malformed-email, known disposable-domain, and phone-limit failures, source inspection found four optional command values whose validation limit was absent or exceeded their corresponding entity column: `EditionKey`, `BusinessType`, `TeamSize`, and `PrimaryPriority`. Those oversized values could pass application validation and fail later during persistence.

The Entitlements Application validator now limits these inputs to the owning `PlatformLead` model's `[MaxLength]` values: 100, 100, 50, and 100 characters respectively. A single focused regression constructs all four oversize values and asserts that validation reports every property. Existing null-optional-field behavior remains covered by the suite.

This correction is module-local, preserves the API contract, and adds no dependency, persistence abstraction, schema, or migration. Email/phone rules and their limits remain as documented in Stage 79.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE`; Release; approved local test runner.

| Command | Exit | Result |
|---|---:|---|
| `dotnet test SCRIPE-Backend\tests\Entitlements.Application.Tests\Entitlements.Application.Tests.csproj -c Release --no-restore -m:1 --logger 'console;verbosity=minimal'` | 0 | Rebuilt the changed Entitlements Application and test project; **354 passed, 0 failed, 0 skipped**, 354 total. |

The test run completed with existing NU1902/NU1903 advisories from `System.Security.Cryptography.Pkcs` 9.0.11. No provider-specific behavior is claimed from these application validation tests. The broad backend suite's independent Docker and Party authorization failures remain as documented in Stage 79. No acceptance gate is promoted; strict DoD remains **2/37 (5%)**.
