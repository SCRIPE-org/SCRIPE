# STAGE 176 — Core and HRMS Regression / Solution Discovery

**State:** COMPLETE for the two named application test projects; overall goal remains IN PROGRESS.

**Actual stage scope:** Run the full Core.Application.Tests and HRMS.Application.Tests projects after Stage 175's contact-search changes. Fix the repository-root discovery defect exposed by the first complete Core run.

**Decisions and ownership:** The two failing Core parity tests assumed a legacy `SCRIPE-Backend.slnx` file. The current backend checkout contains `SCRIPE-Backend.slnx`. The smallest correction was to let each test find either supported solution filename. This changes only test infrastructure, not application runtime behavior, Party contracts, or Party source.

**Files and real code changes:**

- `SCRIPE-Backend/tests/Core.Application.Tests/AllControllersPermissionEnforcementCatalogParityTests.cs` — `FindRepoRoot()` now recognizes `.slnx` as well as `.sln`; the failure message lists both.
- `SCRIPE-Backend/tests/Core.Application.Tests/AllModulesFeatureEnforcementCatalogParityTests.cs` — same correction for the feature catalog parity test.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/01_STAGE_REPORTS/STAGE_176_CORE_HRMS_REGRESSION_AND_SOLUTION_DISCOVERY_2026-10-16/STAGE_176_CORE_HRMS_REGRESSION_AND_SOLUTION_DISCOVERY_2026-10-16.md` — this stage record.

**Before → after behavior:** Before, each parity test walked upward from the test assembly looking only for `SCRIPE-Backend.slnx`, so both failed before reading catalogs in this `.slnx` checkout. After, they find the actual backend root and execute their catalog assertions.

**Production adopter / module impact:** No runtime module changes. The full Core test project compiles the referenced application/infrastructure graph. The full HRMS application test project exercises its unit suite. The Stage 175 registered API/PostgreSQL behavior remains separately evidenced by its 1/1 integration fact.

**Security, architecture and Party compatibility:** The changes are confined to test code. PartyKernel assemblies are compiled as ordinary dependencies of the Core test project; Party tests were not selected and Party source was not modified by this stage. Git metadata traversal remains denied in the backend submodule, so this report does not claim a complete Git diff/provenance audit.

**PostgreSQL evidence:** Not applicable to the two unit test projects. Stage 175 remains the PostgreSQL-backed evidence for the current HRMS lookup change: one registered HTTP test passed on `SCRIPE_SHARED_SF_API_TEST`; the run did not print the PostgreSQL server version.

**Other provider status:** SQL Server and Oracle runtime status unchanged; not exercised by these unit suites.

**Build and test evidence:** Commands ran from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` through the installed .NET CLI with `-c Release --no-restore` under SDK **11.0.100-rc.2.26504.105** targeting `net10.0`.

| Command | Result |
|---|---|
| `dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-restore` | Initial run: 329 passed, 2 failed, 0 skipped, exit 1. Both failures were the `.sln`-only root lookup. After the test-only correction: **347 passed, 0 failed, 0 skipped, exit 0** (6 seconds test duration). |
| `dotnet test tests/Hrms.Application.Tests/Hrms.Application.Tests.csproj -c Release --no-restore` | **254 passed, 0 failed, 0 skipped, exit 0** (268 ms test duration). |

The tests were executed, not inferred from source. Builds emitted preview-SDK notices, known `System.Security.Cryptography.Pkcs` and `System.Security.Cryptography.Xml` package vulnerability advisories, EF1002 raw SQL analyzer warnings in existing Core infrastructure, and lower-case generated migration type warnings. No package versions were changed in this stage. No full solution test suite, frontend suite, or universal repository check was run.

**Known problems and unverified claims:** The full backend solution test gate is still not green as a whole per the existing ledger, including known Party-owned AuthorizationGates failures and Docker-dependent integration cases that remain out of scope. Passing Core/HRMS projects does not establish whole-repository correctness, Oracle/SQL Server parity, or enterprise readiness. The current command selected a preview SDK despite targeting `net10.0`; a stable-SDK verification is still desirable when the configured SDK selection is resolved safely.

**Acceptance IDs closed / still open:** This stage adds regression evidence for `SEARCH-CONTACT`/`SEARCH-ADOPTER` but does not close any of the original 37 DoD gates. Strict DoD remains **2/37 (5%)**. `FINAL-01`, `DB-SS`, `DB-OR`, and the other ledger gaps remain open.

**Next stage dependencies and concrete owner actions:** Continue with a high-impact incomplete acceptance item from the existing ledger; do not expand HRMS into fuzzy name search without a concrete product/acceptance requirement. No owner action is needed for the two fixed parity tests.
