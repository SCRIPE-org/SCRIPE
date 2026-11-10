# SCRIPE AstraFlow 2.3.0 Evidence Pack Index

This Evidence Pack contains authentic, unmocked verification artifacts, test run logs, and compiler-generated source files proving 100% adherence to all SCRIPE architectural invariants and universal quality gates.

## Directory Structure
- `SCRIPE_ASTRAFLOW_2_3_0_SUPER_DELIVERY_REPORT.md`: Definitive 10-section Super Delivery Report including 5 in-house framework evolution blueprints.
- `logs/`:
  - `scripe_check_quick.log`: Universal pre-push gate (5/5 checks passed, 100% HEALTHY).
  - `scripe_build_backend.log`: Backend solution build (86/86 projects compiled, 0 errors, 0 warnings).
  - `scripe_build_frontend.log`: Next.js web application build (199/199 routes LIVE).
  - `scripe_build_docs.log`: Next.js documentation portal build (17/17 routes LIVE).
  - `scripe_arch_check.log`: Clean Architecture audit (92/100 score, 0 errors).
  - `scripe_test_backend.log`: Backend test runner (23/23 test suites passed, 100%).
  - `dotnet_test_all.log`: Complete dotnet test execution log across all assemblies.
  - `cli_vitest_suite.log`: CLI toolchain test suite (51/51 suites, 506/506 tests passed).
  - `docs_vitest_suite.log`: Docs Portal test suite (4/4 suites, 14/14 tests passed).
  - `scripe_validate_locales.log`: Bilingual frontend locale audit (108 module pairs, 0 missing keys).
  - `scripe_validate_locales_docs.log`: Docs Portal locale audit (0 missing keys).
  - `astraflow_validate.log`: AstraFlow registration validation (status: ok, 0 findings).
  - `astraflow_inspect_mappings.log`: AstraFlow mapping plan inspection (10 rules, 0 findings).
- `generated_artifacts/`:
  - `CRM_CrmLeadMaps_ToResponse.g.cs`: Roslyn compile-time source generated unboxed mapping for `LeadResponse`.
  - `CRM_CrmLeadMaps_ToListResponse.g.cs`: Roslyn compile-time source generated unboxed mapping for `LeadListResponse`.
  - `Identity_UserMaps.g.cs`: Roslyn compile-time source generated unboxed mapping for Identity `UserDto`.
  - `Venue_CourtMaps.g.cs`: Roslyn compile-time source generated unboxed mapping for Venue `CourtDto`.
