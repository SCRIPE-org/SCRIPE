# GitHub source rebase — 2026-10-08

**Method:** Connected GitHub read of commits, submodule tree refs, changed-file comparisons, PR descriptions, workflow checks/jobs/logs, and selected current code. Static code inspection and CI observation; no source modifications.

## Exact revision pointers

| Repo/state | SHA | Evidence | Result |
|---|---|---|---|
| `SCRIPE-org/SCRIPE` main | `5939b69b48ad522deb64ef7a72809ab91e21e85d` | Main commit 2026-10-08 13:20:41Z | Monorepo tracks Git submodules |
| `SCRIPE-org/SCRIPE-Backend` main | `0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d` | Main commit 2026-10-08 13:23:14Z | Newer than previous Phase 1 audit |
| Backend SHA pinned by monorepo main | `43fe62eb79f45be2ad2ca2b3218332bab0a46089` | Root tree Git submodule entry | Exactly one commit behind backend main at observation |
| `SCRIPE-org/SCRIPE-Frontend` main | `102d521acf3946f2dbaf614d010449b7e387b613` | Main commit 2026-10-07 19:02:18Z | Does not contain open refactor PR changes |
| Frontend SHA pinned by monorepo main | `d4fd986efd49242ebeb04b5551755de6dc8ffc55` | Root tree Git submodule entry | Open PR #57/#61 head; NOT frontend/main |

**Major implication:** A checkout of monorepo main with submodules may contain a **different frontend codebase from checkout of frontend main**, and backend monorepo pin may lag backend main. A developer who compares only individual `main` branches can silently analyze the wrong snapshot. Record all three SHAs per report, not only a monorepo SHA.

## Current merge / CI gate

- Frontend PR #57 from `QA/Refactor-Venue` to `main` is open and touches **1,620 files** (size from PR metadata). PR #61 has same head but targets `Tuning/Enhance-Dashboarding`, so do not conflate PR targets.
- Latest observed PR head `d4fd986...`: Frontend CI workflow run **37783538329**, job **113332378725**, failed at **Type Check (TypeScript)**. Specific observed errors:
  - `src/core/crud/customFieldsExtension.tsx:623` **TS2345** — state setter's returned `definitions` array does not fit expected `FieldConfig[]`.
  - `src/core/crud/customFieldsExtension.tsx:647` **TS2352** — questionable conversion between `FieldConfig` and `CustomFieldColumnDefinition`.
- GitHub status `Vercel=failure`. PR lint and CodeQL on one run passed. This does NOT prove Vercel and TypeScript failures share a root cause.
- **PR #57 is NOT ready to merge** until TS, production build, tests, review and relevant deployment gate are green. 1,620 changed files deserve explicit blast-radius review even when CI turns green.
- Backend main combined status observed **pending** (`adventurous-strength - SCRIPE-Backend`); this is **not** a verified green pipeline.

## Backend-main delta since old Party audit SHA

Previous backend audit SHA `d5fc2468b3393ff35d67cb2724342eb49dd89943`; new main is 19 commits ahead. GitHub compare returned first **300 changed-file entries** (possible API page cap; do not treat as full delta); many are validators, controller changes, Core types, Venue fixes. In the returned entries **no `src/Modules/PartyKernel/` paths were changed**, but treat this only as sample metadata and re-read owning files before implementation.

Check contract behavior on the actual current ref, especially:
- `src/Modules/PartyKernel/PartyKernel.Application/Commands/{CreatePartyCommandHandler,UpdatePartyCommandHandler,CreatePartyPersonCommandHandler,CreatePartyOrganizationCommandHandler}.cs`
- `src/Modules/PartyKernel/PartyKernel.Infrastructure/Persistence/Configurations/*.cs`
- `src/Modules/Entitlements/Entitlements.Application/Commands/Leads/{SubmitContactSalesLead,ConvertLeadToTenant}/*Handler.cs`
- `src/Host/API/Controllers/Entitlements/LeadsController.cs`
- `src/Modules/Hrms/Hrms.Domain/Entities/StaffMember.cs`
- `src/Modules/Finance/Finance.Domain/Entities/{CustomerInvoice,RecordedPayment}.cs`
- Frontend `src/modules/venue/booking/src/presentation/components/CustomerSelection.tsx` and `.../CustomerPickerService.ts` on **PR head** as well as `main`.

## Verified persistent gaps relevant to critical path

At PR head, Venue booking Quick Create still accepts just name/type; the Type select is still editable in Party CRUD; Person CRUD still exposes manually entered PartyId. Backend earlier inspected code allowed changing Party.Type and had separate Party and person/organization creation requests. `PartySearchSpec` used lowercased `DisplayName.Contains` only, and the inspected MergeCandidate handler updated candidate status without canonical reference migration. Legacy `PlatformLead` is in Entitlements and its data model ties conversion to a newly created Tenant. These are **static code observations, not runtime exploit demonstrations**.

## Technology truth versus stale governance text

`src/Host/API/API.csproj` target framework is **net10.0**; frontend `package.json` contains **Next 16.2.5**, React 19.3.0, pnpm 9.15.4. Root AGENTS/CODEX docs still label the backend as .NET 9 and Next.js 15/16; real project files define actual toolchain. Record the drift instead of modifying code to fit stale version labels.

## GitHub browser references

- https://github.com/SCRIPE-org/SCRIPE/tree/5939b69b48ad522deb64ef7a72809ab91e21e85d
- https://github.com/SCRIPE-org/SCRIPE-Backend/tree/0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d
- https://github.com/SCRIPE-org/SCRIPE-Frontend/pull/57
- https://github.com/SCRIPE-org/SCRIPE-Frontend/actions/runs/37783538329
- https://github.com/SCRIPE-org/SCRIPE-Frontend/blob/d4fd986efd49242ebeb04b5551755de6dc8ffc55/src/core/crud/customFieldsExtension.tsx
