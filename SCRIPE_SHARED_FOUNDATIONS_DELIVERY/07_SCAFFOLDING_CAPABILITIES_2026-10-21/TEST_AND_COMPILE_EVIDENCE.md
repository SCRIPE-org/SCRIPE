# Test and Compile Evidence

Commands were run on 2026-10-21 from the package directories shown. The results below reflect the latest completed commands in this turn.

| Command | Result |
|---|---|
| `npm run build` in `SCRIPE-Dev-Tools/scripe-codegen` | PASS, exit 0; deterministic bundle regenerated from 105 templates, then TypeScript compilation passed. |
| Latest `npm test -- --reporter=dot` in `scripe-codegen` | FAIL, exit 1; 1 test failed and 24 passed. Failure is the Studio preset round-trip at `scripe-studio/ui/src/lib/blueprint.ts:588`, where `m.entities` is undefined. The codegen and Studio bridge sources are outside the lookup changes; no edit was made there. |
| Earlier `npm run build` in `SCRIPE-Dev-Tools/scripe-cli` | PASS, exit 0 after adding exact-scope lookup preflight and preserving the ordinary feature repository filter path. The final build below is authoritative for current state. |
| `npm run dev -- --help` in `scripe-cli` | PASS, exit 0; confirms the actual v5.0 package command surface. The workspace contains `scripe.js`, but it was not used. |
| `npm run dev -- new-module --help` / `new-feature --help` | PASS, exit 0; both show lookup options, including explicit display/search-field selections for feature generation. |
| Latest `npm run build` after lookup UX safety wording | PASS, exit 0. |
| Latest `npm run dev -- new-module --help` and `new-feature --help` | PASS, exit 0; both explicitly describe the opt-in provider as suitable for small reference catalogs and warn substring search can scan authorized rows. |
| `npm test -- --reporter=dot tests/shared-foundations-lookup-template.test.ts` in `scripe-cli` | PASS, exit 0; 1 file, 12 tests. Includes actual new-module and feature-addition generation into OS-temp projects and asserts provider/repository/test/DI outputs. |
| Latest `npm test -- --reporter=dot tests/shared-foundations-lookup-template.test.ts` in `scripe-cli` | PASS, exit 0; 1 file, 12 tests. Covers default-off output, both generation flows, generated exact-scope repository test source/dependency wiring, exact scope before cap, soft-delete restoration, ordinary CRUD filter preservation, FLS/provider safety declarations, and refusal when a custom DbContext `HasQueryFilter` is detected. |
| `npm test -- --reporter=dot tests/shared-foundations-lookup-template.test.ts tests/codegen-parity.test.ts` in `scripe-cli` | PASS, exit 0; 2 files, 32 tests. Covers feature/new-module lookup generation and codegen parity. |
| `npm run build` then `npm test -- --reporter=dot tests/generators-advanced.test.ts tests/codegen-parity.test.ts` in `scripe-cli` | PASS, exit 0; TypeScript build passed and focused generator/parity suite passed, 2 files and 31 tests. Includes the corrected event artifact catalog. |
| `npm test -- --reporter=dot tests/config-command.test.ts` in `scripe-cli` | PASS, exit 0; 1 file, 4 tests. Tests now use a disposable temporary config project instead of attempting to mutate the repository config. |
| Latest full `npm test -- --reporter=dot` in `scripe-cli` | PASS, exit 0; 28 files, 341 tests, after the repository integration-test template and current-signature provider tests were added. |
| Final focused lookup suite | PASS, exit 0; 1 file, 12 tests. Covers no `IsActive`, boolean and nullable boolean variants, and rejection of a non-boolean `IsActive` property. |
| Latest `npm test -- --reporter=dot tests/shared-foundations-lookup-template.test.ts` | PASS, exit 0; 1 file, 13 tests, including a regression check that both CLI option descriptions disclose the small-catalog/scan limitation. |
| Latest full `npm test -- --reporter=dot` in `scripe-cli` | PASS, exit 0; 28 files, 343 tests. |
| Final full `npm test -- --reporter=dot` in `scripe-cli` | PASS, exit 0; 28 files, 342 tests. |
| Final `npm run build` in `scripe-cli` | PASS, exit 0 after the current codegen package was rebuilt. |
| Final post-bundle CLI build and full suite | PASS, exit 0; `npm run build` passed and `npm test -- --reporter=dot` passed 28/28 files, 342/342 tests after regenerating the 105-template codegen bundle from current source. |
| `npm run typecheck` in `scripe-studio` | INTERRUPTED after prolonged silence; no completion or typecheck result was observed. |
| `dotnet build` of disposable generated fixture against current `Core.Application.csproj` | BLOCKED before C# compilation: restore could not reach NuGet (`NU1301`, `api.nuget.org` DNS/network unavailable). Fixture was outside SCRIPE repositories. |
| `dotnet build ...Core.Application.csproj --no-restore` | BLOCKED by restore/project state for the same unavailable NuGet source. |
| Final disposable generated-fixture restore/test attempt | BLOCKED before fixture compilation: the current SDK restored referenced Core projects, then reported `Access to the path is denied` opening the generated test `.csproj` under the OS temp sandbox. The generated fixture stayed outside production repositories; test execution did not start. |
| PostgreSQL migration/application or integration test | NOT RUN; no approved disposable database target was supplied. |
| SQL Server / Oracle live provider validation | NOT_VERIFIED. |
| Actual SCRIPE migration CLI help | Earlier bounded check passed for `db add-migration --help` and `db status --help`; no migration command targeted a database. |

The lookup template tests are generator-level structural/behavior-contract checks. They do not prove generated C# compiles or replace module integration tests for parent/child/foreign/deleted rows, caller permission combinations, custom filters outside the DbContext source, or database paging behavior. The latest codegen build refreshed its 105-template bundle and passed; the separate Studio preset round-trip test remains failing. Studio's tooling blueprint defaults idempotency off because the selected behavior is refused until module-owned receipt/fingerprint policy is supplied.

## Baseline/environment limits

The CLI config tests now change into a disposable test project and restore the original working directory before removing it; the repository config was not written. An earlier full run had failed because those tests targeted the discovered repository root. No root launcher was invoked; package scripts came from `scripe-cli/package.json` (`dev`, `build`, `start`, `test`).

The workspace superproject shows SCRIPE-Dev-Tools as dirty. Direct CLI-repository status succeeds but includes many concurrent CLI/codegen/Studio edits; ownership cannot be inferred from status alone. No claim of a clean worktree or complete source diff is made.
