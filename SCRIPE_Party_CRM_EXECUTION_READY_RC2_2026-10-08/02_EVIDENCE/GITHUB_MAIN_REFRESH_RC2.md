# GitHub refreshed state: 2026-10-08 RC2

**Evidence class:** E2 static connected GitHub source inspection; not E3 test runs, not runtime validation. Read at preparation time; re-check SHA before editing.

| Repository | main SHA | What changed from RC1 |
|---|---|---|
| `SCRIPE-org/SCRIPE` | `69a2e336a1d25be147d008e0c97e90952ad5af7a` | New merge of Frontend subproject pin via PR #32 |
| `SCRIPE-org/SCRIPE-Backend` | `0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d` | Same as RC1 last verified; newer than old audit `d5fc246...` |
| `SCRIPE-org/SCRIPE-Frontend` | `a658e5ac5a3394a541262ead426c5531157b3354` | **PR #57 already merged** to main; now no open frontend PR at time of read |

Monorepo `SCRIPE-Backend` gitlink `43fe62eb79f45be2ad2ca2b3218332bab0a46089`; frontend gitlink `1a93ef90666ea46108c01f87396ef45329fdeb57`. **Owner's instruction for this mission:** do NOT spend the agents' Party/CRM time fixing root gitlink differences or unrelated TypeScript/CI problems. When integrating a targeted feature, the relevant agent should still report exact checkout ref and necessary tests.

## Rechecked source facts on latest owning mains

- Backend: `CreatePartyCommandHandler.cs` saves only root; `UpdatePartyCommandHandler.cs` directly mutates Party.Type.
- Backend: `PartyKernelUnitOfWork` wraps one `PartyKernelDbContext`; repositories for Party and PartyPerson consume PartyKernelDbContext. This makes one SaveChanges over tracked root+child plausible, but **must prove one transactional write and rollback in tests**, not assume from DI alone.
- Backend: child configs each add unique `PartyId`, but separate creation and reassignment remain possible. Person still uses required `FirstName` and `LastName`.
- Backend: `ContactPoint` consists of TenantId, PartyId, Type, Value and IsPrimary; database config doesn't show normalization/status/primary-per-type index; no forced phone uniqueness policy.
- Backend: `PartySearchSpec` is `DisplayName.ToLower().Contains(...)`, not intelligent multilingual search.
- Backend: `MergeCandidate` `UpdateMergeCandidateCommandHandler` just updates candidate fields and status, not reference migration.
- Frontend: `PartyListView.tsx` still uses GenericCrudView, with `Type` in both create and edit fields. Person/Org subtype list screens require manual PartyId entry.
- Frontend: `CustomerPickerService.ts` still creates root-only Party via `POST /v1/Parties`, name+type.
- Legacy Entitlements leads: `PlatformLead` and conversion remain CRM legacy. Existing-tenant match rejection and partial tenant-provision-after-lead-save design are source-verified from prior reads; no claim of current runtime defect or exhaustive change analysis.

## Direct references

- `https://github.com/SCRIPE-org/SCRIPE/tree/69a2e336a1d25be147d008e0c97e90952ad5af7a`
- `https://github.com/SCRIPE-org/SCRIPE-Backend/tree/0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d`
- `https://github.com/SCRIPE-org/SCRIPE-Frontend/tree/a658e5ac5a3394a541262ead426c5531157b3354`
- `https://github.com/SCRIPE-org/SCRIPE-Frontend/pull/57`
- `src/Modules/PartyKernel/PartyKernel.Application/Commands/CreatePartyCommandHandler.cs`
- `src/Modules/PartyKernel/PartyKernel.Application/Commands/UpdatePartyCommandHandler.cs`
- `src/Modules/PartyKernel/PartyKernel.Infrastructure/Persistence/PartyKernelUnitOfWork.cs`
- `src/modules/party-kernel/party-kernel/party/src/presentation/views/PartyListView.tsx`
- `src/modules/venue/booking/src/data/services/CustomerPickerService.ts`

## Rule authority clarification

Parent `AGENTS.md` / `.agents/rules` and repo source are binding inputs. Some examples in individual rule files conflict: an older `backend-architecture.md` says throw domain exceptions, while root `AGENTS.md` explicitly says use `Result<T>` for business validation; use the stricter root constitution and actual existing verified code path. Root docs may reference .NET 9, while real Backend `API.csproj` targets .NET 10; Next `package.json` currently Next 16.2.5, React 19.3.0. Never change technical projects to match stale prose. Read all relevant current rules yourself; a prompt is not a replacement.
