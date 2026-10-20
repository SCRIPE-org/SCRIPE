# Stage 284 — OrganizationCore bounded-search completeness signal

**Date:** 2026-10-20  
**Status:** Complete for the bounded candidate truncation contract and its current OrganizationCore picker consumer.  
**Historical strict DoD:** 2/37, unchanged.

## Change

`BranchRepository.GetFuzzyLookupPagedAsync` ranks at most 500 candidates. It previously returned the match count inside that bounded candidate set as the generic `PagedResult.TotalCount`, without indicating that candidate selection might have stopped before all matches were considered. A picker could therefore stop at its last reported page without knowing that further possible results may have been omitted.

The repository now fetches one indexed candidate sentinel and one pending-index sentinel when capacity permits. It never scores or returns those sentinel rows; the in-memory ranking budget remains 500. The repository returns a `MayHaveMoreResults` flag with the bounded count. Core carries that flag through scope validation and `PagedResult.Map`. The property is omitted from JSON when false, preserving ordinary response payloads; bounded lookup results can add `mayHaveMoreResults: true`.

The entity-lookup hook retains the flag across accumulated pages. The reference picker displays a bilingual instruction to refine the search when the server indicates that its candidate window may be incomplete. This is a conservative signal: some extra candidate rows can fail fuzzy matching, so `true` means additional matches may exist, not that omitted matches are certain. The candidate cap was not raised, and Party code was not changed.

## Changed files

- Backend Core: `PagedResult<T>` adds the opt-in completeness field, omits its default value from JSON, and preserves it when mapping.
- OrganizationCore Domain/Infrastructure/Application: the branch repository contract returns completeness metadata, fetches bounded sentinels, keeps tenant/visibility predicates before candidate selection, and passes the flag through the real lookup provider.
- Backend tests: `PagedResultTests`, `EntityLookupRegistryTests`, `OrganizationBranchLookupProviderTests`, and a PostgreSQL candidate-window acceptance test cover wire omission/presence, mapping, provider propagation, indexed and pending-backfill saturation, and page 25/page 26 behavior.
- Frontend shared page type and Custom Fields entity lookup: the hook retains the optional signal; the reference picker shows EN/AR refine-search guidance.

No migration was added. No Party source, tests, schema, or UI was changed. No dependency or lockfile changed.

## Verification

| Check | Command / execution | Result |
|---|---|---|
| Core paging wire shape and lookup registry | `dotnet test SCRIPE-Backend/tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~Core.Application.Tests.Common.PagedResultTests\|FullyQualifiedName~EntityLookupRegistryTests' --logger 'console;verbosity=minimal'` | Exit 0; **41 passed, 0 failed, 0 skipped**. Ran outside the restricted testhost socket sandbox. SDK `11.0.100-rc.2.26504.105` compiled `net10.0` targets; no target-framework upgrade. NuGet vulnerability-feed timeout warning remained. |
| OrganizationCore provider and PostgreSQL saturation acceptance | `dotnet test SCRIPE-Backend/tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~OrganizationBranchLookupProviderTests\|FullyQualifiedName~Fuzzy_lookup_flags_a_truncated_authorized_candidate_window' --logger 'console;verbosity=minimal'`. A private PowerShell wrapper read the PostgreSQL connection from `SCRIPE-Backend/src/Host/API/.env.development`, verified PostgreSQL and a loopback host, replaced database `SCRIPE_SHARED` with the test harness's dedicated `SCRIPE_SHARED_SF_ORGCORE_OUTBOX_TEST`, and set the explicit approved-host guard. | Exit 0; **31 passed, 0 failed, 0 skipped**. Includes the real PostgreSQL acceptance fact. It applied/checked OrganizationCore migrations on that dedicated scratch database; inserted 501 synthetic branches, verified indexed and pending-backfill candidate windows signal truncation while returning at most 500 matches, checked page 25/page 26 behavior, and rolled back the synthetic transaction. No connection string or credential was printed. `SCRIPE_SHARED` was not connected to or modified. |
| Frontend hook and picker tests | From `SCRIPE-Frontend`: `& '.\node_modules\.bin\vitest.cmd' run 'src/modules/custom-fields/custom-fields/entity-lookup/src/presentation/hooks/useEntityLookupSearch.test.ts' 'src/modules/custom-fields/custom-fields/custom-field/src/presentation/controls/EntityReference/EntityReferenceCustomFieldControl.test.tsx' --reporter=dot` | Exit 0; **67 passed, 0 failed**. The first sandboxed invocation failed before discovery with a Vitest temporary-file rename `EPERM`; the same tests passed outside that sandbox. No dependency install was run. |
| Changed-file lint | From `SCRIPE-Frontend`: `eslint.cmd` over all 11 changed frontend TypeScript/TSX and EN/AR locale files (shared paging type, lookup hook/types/tests, picker/control/tests, locale dictionaries, and two hook-mock tests). | Exit 0; no lint output. |
| Frontend TypeScript | From `SCRIPE-Frontend`: `& '.\node_modules\.bin\tsc.cmd' --noEmit -p tsconfig.json` | Exit 0; no diagnostics. |

The project test build emitted existing preview-SDK, NuGet vulnerability-feed, and repository-wide analyzer warnings; this stage did not attempt to fix unrelated warnings. The initial test-host failure is not counted as a test result; final runs above provide the assertions and exit codes.

## Remaining limits

- The fuzzy `TotalCount` remains the number of matches in the bounded candidate window. `MayHaveMoreResults` makes possible truncation explicit; it is not an exact count beyond the cap and does not guarantee that more fuzzy matches exist.
- The test establishes PostgreSQL runtime behavior for this one repository saturation path, not the full HTTP/API contract, all search providers, production-volume latency, SQL Server, Oracle, or Party adoption.
- Full backend solution build and full frontend production build were not run for this focused slice. Relevant backend projects compiled through the focused test builds; frontend typecheck, changed-file lint, and relevant Vitest suites passed.
- Historical strict DoD remains **2/37**. This slice promotes no enterprise-wide gate by itself.
