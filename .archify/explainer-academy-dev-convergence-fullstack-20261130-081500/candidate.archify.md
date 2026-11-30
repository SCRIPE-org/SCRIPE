# How do Academy and Core converge across SCRIPE? {#academy-dev-convergence-fullstack}

SCRIPE unites `21` backend modules, `14` Academy frontend sub-modules, `SCRIPE-Coach-App`, and `SCRIPE-Dev-Tools` behind single-owner Core contracts and fail-closed security.

- Core `ISportsCoreContract` removes peer project references, while `AgePolicy`, `SequenceGenerator`, `IQrCodeGenerator`, `NotificationService`, and `RegisteredModuleReceiptPurger` eliminate cross-module duplicates.[](source:core_sports)
- Fail-closed AES-GCM wire IDs (`AllowLegacyPlaintextStringFallback = false`), `footerTokenPreview = null`, and `public-discovery` rate limits guard tenant and branch boundaries.[](source:be_wire)
- `SCRIPE-Frontend` (`9fb8ce89c`) standardizes CRUD on `TanStackCrudTable`, deletes `GenericTable`, scopes `14` Academy sub-modules with `useAcademyScope()`, and clears `FE-037 = 0`.[](source:fe_scope)
- `SCRIPE-Dev-Tools` (`5afadbc64`) enforces `BE-043`, `FE-037`, and PR-scoped `--changed` gates while `SCRIPE-Coach-App` (`c4a75d7c`) passes `326` tests with zero analyzer issues.[](source:cli_scanner)

@answer scope="SCRIPE Full-Stack Convergence (BE+FE+Mobile+CLI)"
@meta locale=en style=editorial quality_profile=showcase
@source core_sports title="ISportsCoreContract Shared Kernel Abstraction" path=SCRIPE-Backend/src/Core/Core.Application/Abstractions/Sports/ISportsCoreContract.cs
@source core_purger title="RegisteredModuleReceiptPurger Core Idempotency" path=SCRIPE-Backend/src/Core/Core.Infrastructure/Idempotency/RegisteredModuleReceiptPurger.cs
@source be_wire title="AcademyWireMapping Fail-Closed Encrypted IDs" path=SCRIPE-Backend/src/Host/API/Controllers/Academy/AcademyWireMapping.cs
@source be_opts title="IdEncryptionOptions AllowLegacyPlaintextStringFallback" path=SCRIPE-Backend/src/Core/Core.Infrastructure/Services/IdEncryptionOptions.cs
@source be_card title="AcademyAthletesController Public Card Endpoint" path=SCRIPE-Backend/src/Host/API/Controllers/Academy/AcademyAthletesController.cs
@source fe_scope title="Academy Shared Contracts & useAcademyScope" path=SCRIPE-Frontend/src/modules/academy/shared/shared-contracts.ts
@source fe_table title="TanStackCrudTable Unified Core CRUD Table" path=SCRIPE-Frontend/src/core/crud/table/TanStackCrudTable.tsx
@source fe_card title="Public Athlete QR Card Route" path=SCRIPE-Frontend/src/app/academy/card/[token]/page.tsx
@source cli_scanner title="SCRIPE CLI arch-check Scanner (FE-037 & BE-043)" path=SCRIPE-Dev-Tools/scripe-cli/src/commands/arch-check-scanner.ts
@source coach_di title="SCRIPE-Coach-App Dependency Injection" path=SCRIPE-Coach-App/lib/core/di/injection.dart

## How do the five repositories connect? {#fs-topology}

@architecture id=fs-arch title="SCRIPE Academy & Core Full-Stack Topology"
| fe_academy | Frontend 14 Sub-Modules | frontend | source:fe_scope |
| coach_app | Coach Mobile App | external | source:coach_di |
| api_edge | API Edge & Wire IDs | security | source:be_wire |
| core_contracts | Core Contracts & Policies | backend | source:core_sports |
| domain_modules | Academy & SportsCore | backend | source:be_card |
| db_stack | 3-DB PG, SQL, Oracle | database | source:core_purger |
| cli_gate | DevTools CLI Gates | external | source:cli_scanner |
| docs_hub | Docs Portal Archify | cloud | source:fe_table |
| fe_academy > api_edge | encrypted IDs |
| coach_app > api_edge | mobile auth |
| api_edge > core_contracts | PBAC + rate limit | security |
| core_contracts > domain_modules | | emphasis |
| domain_modules > db_stack | 3-TX + outbox | emphasis |
| cli_gate > docs_hub | validate + build | dashed |

@steps id=fs-arch-steps
| s_fe | Frontend 14 Sub-Modules | Next.js `16` routes (`9fb8ce89c`) mount `14` Academy sub-modules plus `card/[token]`, scoped by `useAcademyScope()` and unified on `TanStackCrudTable`. | fs-arch | fe_academy |
| s_coach | Coach Mobile App | `SCRIPE-Coach-App` (`c4a75d7c`) passes `326` Flutter tests and stays decoupled from Academy admin endpoints. | fs-arch | coach_app |
| s_edge | API Edge & Wire IDs | `15` Academy controllers and `SportsController` enforce `[Authorize]`, `EncryptedGuidModelBinder`, and `AllowLegacyPlaintextStringFallback = false`. | fs-arch | api_edge |
| s_core | Core Contracts & Policies | `Core` owns `ISportsCoreContract`, `AgePolicy`, `SequenceGenerator`, `IQrCodeGenerator`, `NotificationService`, and `RegisteredModuleReceiptPurger`. | fs-arch | core_contracts |
| s_mod | Academy & SportsCore | `Academy` (`33` commands, `31` queries) and `SportsCore` (`1a37ad548`) have zero peer `<ProjectReference>` links and depend only on `Core`. | fs-arch | domain_modules |
| s_db | 3-DB PG, SQL, Oracle | `Academy`, `SportsCore`, `Core`, and `Identity` ship matching `PostgreSql`, `SqlServer`, and `Oracle` migrations with idempotent seeding. | fs-arch | db_stack |
| s_cli | DevTools CLI Gates | `scripe arch-check`, `validate-locales`, `--changed --base`, and `db` gates (`5afadbc64`) enforce `FE-037`, `FE-034`, `BE-036`, and `BE-043`. | fs-arch | cli_gate |
| s_docs | Docs Portal Archify | `SCRIPE-Docs-Portal` hosts validated HTML explainers and native diagrams under `/archify` as the engineering Single Source of Truth. | fs-arch | docs_hub |

## How do encrypted IDs, PBAC, and QR passes flow end-to-end? {#fs-security-trace}

@sequence id=fs-seq title="Encrypted Wire ID, Idempotent Mutation, and Public QR Verification"
| actor fe | Frontend MVVM | frontend | source:fe_scope |
| actor edge | API & Rate Limit | security | source:be_wire |
| actor app | AstraFlow & Core | backend | source:core_sports |
| actor db | Academy & Identity DB | database | source:core_purger |
| phase | 1. Authenticated Academy Mutation (SEC-08 + Idempotency + FLS) |
| fe | edge | POST /academy/* + Idempotency-Key + wire ID | emphasis |
| edge | app | Decrypt wire ID + IRequireFeature + ICommand | security |
| app | db | TX1 receipt + TX2 entity + outbox | emphasis |
| db | fe | 200/201 + encrypted wire DTO | return |
| phase | 2. Public Athlete QR Card Lookup (No PII / No Bearer Preview) |
| fe | edge | GET /academy/athletes/card/{cardToken} |
| edge | app | public-discovery rate-limit check | security |
| app | db | Query active athlete + ISportsCoreContract |
| db | fe | Non-PII card + footerTokenPreview=null | return |

@callout level=note title="Why keep footerTokenPreview null on public athlete cards?"
The public `card/[token]` page already verifies the bearer `cardToken` from the URL path. Printing a token prefix in the card footer exposed credential characters without aiding scanning, so `AthleteCard.tsx` now passes `footerTokenPreview={null}`.[](source:fe_card)

## How does Core reverse-pollination align backend and frontend? {#fs-core-ownership}

Single-owner Core abstractions replaced module-specific copies across both stacks while keeping domain-specific rules local where reuse stops.[](source:core_sports)

| Domain Capability | Backend Core Owner (`1a37ad548`) | Frontend Core Owner (`9fb8ce89c`) |
| --- | --- | --- |
| Sports taxonomy & profiles | `ISportsCoreContract` in `Core.Application` {good:Zero peer refs} | Shared domain DTOs in `academy/shared` |
| Durable sequence numbering | `SequenceGenerator` + `CoreSequenceCounters` | Read-only display (`ATH-00001` format) |
| QR pass, share & print | `IQrCodeGenerator` (`QRCoder 1.8.0` in `Core`) {good:Single pkg} | `QrPassCard`, `WhatsAppShareButton`, `PrintActionButton` |
| Weekly schedule & tables | Group schedule persistence in `Academy` | `WeeklySchedulePicker` & `TanStackCrudTable` {good:GenericTable retired} |
| Calendar age & minor check | `AgePolicy.ExactAge` / `AgePolicy.IsMinor` {good:Pure Core} | `@core/utils/date.ts` + minor safeguarding |
| Idempotency & notifications | `RegisteredModuleReceiptPurger` + `NotificationService` | `Idempotency-Key` header + `useEnhancedToast` |
| Rubric scoring (YAGNI) | `TrialOverallScore` check constraint (`0..10`) | `TrialRubricScorer` kept Academy-local {caution:Module-local} |

## How are cross-module contracts and CoachApp verified? {#fs-verification-matrix}

```mermaid title="Verified automated test suites across converged SCRIPE repositories (count)"
xychart-beta
  x-axis ["Frontend Vitest", "Backend API", "Backend Core", "CoachApp Flutter", "Academy 3-DB", "DataTransfer", "SportsCore"]
  y-axis "Passing Tests" 0 --> 4300
  bar "Passed" [4130, 976, 856, 326, 280, 223, 19]
```

Counts reflect post-edit verification runs recorded at convergence closure (`SCRIPE-Backend` `1a37ad548` PR `#186`, `SCRIPE-Frontend` `9fb8ce89c` PR `#115`, `SCRIPE-Coach-App` `c4a75d7c`).[](source:be_card)

@facts id=fs-facts
| Backend Convergence SHA | `1a37ad548` (`PR #186`, `Academy` branch, `0` dirty) |
| Frontend Convergence SHA | `9fb8ce89c` (`PR #115`, `Academy` branch, `228/228` routes) |
| CoachApp & DevTools SHAs | `c4a75d7c` (`326/326` tests) & `5afadbc64` (`67/67` Vitest) |
| Cross-Tenant Live Harness | `cross-tenant-harness.ts` `20/20` + `academy-smoke` `3/3` |
| Static & Locale Health | `FE-037: 0`, `FE-034: 0`, `BE-036: 0`, `21,321` EN/AR keys |

- [ ] Confirm `SCRIPE-Backend` (`1a37ad548`), `SCRIPE-Frontend` (`9fb8ce89c`), and `SCRIPE-Coach-App` (`c4a75d7c`) stay aligned on `ISportsCoreContract`.
- [ ] Run `scripe arch-check` and `scripe check --quick` before merging `Academy` branches.
- [ ] Keep `SCRIPE-Docs-Portal/public/archify-hub/` updated whenever Core contracts or Academy schemas evolve.
