# Generated Source and Fixture Tests

## Changed source and behavior

- `SCRIPE-Dev-Tools/scripe-cli/templates/backend/module/DbContext.cs.hbs` emits `IncludeOutboxInMigrations => true`, inherited by generated provider DbContexts under ADR-011.
- `SCRIPE-Dev-Tools/scripe-cli/src/generators/backend/feature-generator.ts` checks current Infrastructure persistence contexts before DDD feature writes. It accepts a base context ownership override or explicit ownership in all supported provider contexts, rejects unreadable/partial source, and reports that no files were written.
- `SCRIPE-Dev-Tools/scripe-codegen/src/templates/generated-templates.ts` is refreshed by the existing 110-template bundle step; `tests/golden.test.ts` asserts that the pure renderer emits the same ADR-011 context ownership declaration.
- `SCRIPE-Dev-Tools/scripe-cli/tests/shared-foundations-adr011.test.ts` verifies new-module ownership and pre-write refusal for an existing module lacking ownership.
- `SCRIPE-Dev-Tools/scripe-cli/tests/shared-foundations-lookup-template.test.ts` and `tests/codegen-parity.test.ts` use ADR-compliant module contexts and cover selected lookup/default behavior and renderer parity.

## Fresh commands and results

| Command (package directory) | Result |
|---|---|
| `npm run build` (`scripe-cli`) | PASS, exit 0 |
| `npm test -- --reporter=dot` (`scripe-cli`) | PASS, exit 0; **33 files / 367 tests** |
| `npm run build` (`scripe-codegen`) | PASS, exit 0; prebuild bundled **110 templates** |
| `npm test -- --reporter=dot` (`scripe-codegen`) | PASS, exit 0; **2 files / 46 tests** |
| `npm run dev -- new-module --help` (`scripe-cli`) | PASS, exit 0 |
| `npm run dev -- new-feature --help` (`scripe-cli`) | PASS, exit 0 |
| `npm run dev -- scaffold full --help` (`scripe-cli`) | PASS, exit 0 |

The full CLI run includes the generator code paths and structural/security tests, including option-off output, explicit lookup allowlists and unsupported capability rejection. The pure renderer golden assertion checks ADR-011 parity with the CLI template. No capability was promoted based only on an empty generated test.

## Compile and persistence evidence limits

The previous delivery report records a disposable lookup fixture whose Domain/Application/Infrastructure projects compiled against current Core (0 errors); its generated test assembly could not restore offline xUnit dependencies, while an isolated compiled harness ran 13 assertions. That is **historical evidence**, not a fresh compile after the migration template/preflight change. A fresh default module was generated under the writable visualization scratch root outside the repository. With SDK **10.0.400**, `dotnet restore Catalog.Infrastructure.csproj --disable-build-servers --ignore-failed-sources -v minimal` exited 1 after `Determining projects to restore...` without producing assets; no package-specific diagnostic was emitted. `dotnet build Catalog.Infrastructure.csproj --no-restore --disable-build-servers -m:1` exited 1 with `NETSDK1004` (missing `obj/project.assets.json`). Therefore no current generated .NET compile is claimed. No `scripe db add-migration` run or PostgreSQL database apply was performed; failed restore and the lack of a disposable provider target prevented the official migration integration check. SQL Server/Oracle live engines were not exercised. See `07_SCAFFOLDING_CAPABILITIES_2026-10-21/TEST_AND_COMPILE_EVIDENCE.md` for the dated original output and limitations.
