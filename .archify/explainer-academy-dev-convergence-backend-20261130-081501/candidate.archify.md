# How do .NET 10, AstraFlow, and Core harden Academy? {#academy-dev-convergence-backend}

`SCRIPE-Backend` (`1a37ad548`) pairs `AstraFlow 2.4.7` CQRS across `33` commands and `31` queries with single-owner Core primitives, fail-closed FLS, and `3`-provider EF Core parity.

- `Academy` (`3` layers) and `SportsCore` (`3` layers) carry zero peer `<ProjectReference>` edges and talk exclusively through `ISportsCoreContract`.[](source:sports_contract)
- Core owns `SequenceGenerator`, `NotificationService`, `IQrCodeGenerator`, `AgePolicy`, `CsvFormulaGuard`, and `RegisteredModuleReceiptPurger`.[](source:purger_src)
- `AcademyWireMapping` enforces `AllowLegacyPlaintextStringFallback = false`, `SessionAttendanceService` and `AcademyAssignmentScopeGuard` preserve `PermissionScopes`, and `ExportAcademyOperationalDataQueryHandler` applies FLS and CWE-1236 neutralization.[](source:export_handler)
- `PostgreSql`, `SqlServer`, and `Oracle` ship identical migration counts for `Academy` (`9`), `SportsCore` (`2`), and `Core` (`2`), alongside idempotent `--seed-uat-academy` provisioning.[](source:uat_provisioner)

@answer scope="SCRIPE-Backend 1a37ad548 (.NET 10 + AstraFlow 2.4.7)"
@meta locale=en style=editorial quality_profile=showcase
@source sports_contract title="ISportsCoreContract Shared Kernel Abstraction" path=SCRIPE-Backend/src/Core/Core.Application/Abstractions/Sports/ISportsCoreContract.cs
@source seq_gen title="Durable Core SequenceGenerator" path=SCRIPE-Backend/src/Core/Core.Infrastructure/Services/SequenceGenerator.cs
@source notif_svc title="Core Bilingual NotificationService" path=SCRIPE-Backend/src/Core/Core.Infrastructure/Services/NotificationService.cs
@source qr_gen title="Core QrCodeGenerator (QRCoder 1.8.0)" path=SCRIPE-Backend/src/Core/Core.Infrastructure/Services/QrCodeGenerator.cs
@source age_policy title="Core AgePolicy ExactAge and IsMinor" path=SCRIPE-Backend/src/Core/Core.Domain/Utilities/AgePolicy.cs
@source branch_scope title="OperationalScopeAccessResolver Branch Scope" path=SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/OperationalScopeAccessResolver.Branch.cs
@source purger_src title="RegisteredModuleReceiptPurger" path=SCRIPE-Backend/src/Core/Core.Infrastructure/Idempotency/RegisteredModuleReceiptPurger.cs
@source wire_map title="AcademyWireMapping Fail-Closed Encryption" path=SCRIPE-Backend/src/Host/API/Controllers/Academy/AcademyWireMapping.cs
@source export_handler title="ExportAcademyOperationalDataQueryHandler FLS & CSV Guard" path=SCRIPE-Backend/src/Modules/Academy/Academy.Application/Queries/ExportAcademyOperationalDataQueryHandler.cs
@source scope_guard title="AcademyAssignmentScopeGuard" path=SCRIPE-Backend/src/Modules/Academy/Academy.Infrastructure/Security/AcademyAssignmentScopeGuard.cs
@source academy_db title="AcademyDbContext 16 DbSets" path=SCRIPE-Backend/src/Modules/Academy/Academy.Infrastructure/Persistence/AcademyDbContext.cs
@source uat_provisioner title="AcademyUatEnvironmentProvisioner" path=SCRIPE-Backend/src/Host/API/Seeding/AcademyUatEnvironmentProvisioner.cs

## How do Core contracts isolate Academy and SportsCore? {#be-core-isolation}

@architecture id=be-arch title="Core Ownership & Clean Module Boundaries"
| ctrl_layer | 15 Academy + Sports Controllers | security | source:wire_map |
| academy_app | Academy 33 Cmd / 31 Query | backend | source:export_handler |
| core_abs | Core Abstractions & AgePolicy | backend | source:sports_contract |
| sportscore_svc | SportsCore Implementation | backend | source:sports_contract |
| core_infra | Sequence, QR, Receipt Purger | backend | source:seq_gen |
| identity_infra | Branch Scope & Notifications | security | source:branch_scope |
| multi_db | PG, SQL Server, Oracle | database | source:academy_db |
| ctrl_layer > academy_app | decrypted Guid |
| academy_app > core_abs | ISportsCoreContract | emphasis |
| core_abs > sportscore_svc | DI implementation |
| academy_app > core_infra | receipts + sequences |
| core_abs > identity_infra | branch + notify | security |
| sportscore_svc > multi_db | sportscore schema |
| core_infra > multi_db | core.Sequences |
| academy_app > multi_db | academy schema | emphasis |

@steps id=be-arch-steps
| st_ctrl | 15 Academy + Sports Controllers | Sealed API controllers declare `[BelongsToModule("Academy")]`, `[PermissionRequired]`, and decrypt wire IDs via `AcademyWireMapping` before dispatching. | be-arch | ctrl_layer |
| st_app | Academy 33 Cmd / 31 Query | Commands implement `ICommand<T>`, `IRequireFeature`, and `IIdempotentCommand`; queries enforce tenant, branch, and FLS rules. | be-arch | academy_app |
| st_core | Core Abstractions & AgePolicy | `ISportsCoreContract`, `ISequenceGenerator`, `IQrCodeGenerator`, `INotificationService`, and `AgePolicy` prevent module-to-module coupling (`BE-021 = 0`). | be-arch | core_abs |
| st_sc | SportsCore Implementation | `SportsCore` implements `ISportsCoreContract` over `SportsCoreDbContext` (`Sport`, `Discipline`, `AthleteProfile`, `CoachSportProfile`, `AthleteSportParticipation`). | be-arch | sportscore_svc |
| st_infra | Sequence, QR, Receipt Purger | `SequenceGenerator` (`EnsureFloorAsync`), single-reference `QrCodeGenerator` (`QRCoder 1.8.0`), and `RegisteredModuleReceiptPurger` serve every registered module. | be-arch | core_infra |
| st_id | Branch Scope & Notifications | `OperationalScopeAccessResolver.Branch` resolves `OperationalScopeTargetKind.Branch`, while `IdentityDbContext` stores `NotificationDispatches` and bilingual alerts. | be-arch | identity_infra |
| st_db | PG, SQL Server, Oracle | `AcademyDbContext` (`16` `DbSet`s, `14` entity configs) and sibling contexts apply provider-safe migrations across all `3` engines. | be-arch | multi_db |

## How does an Academy mutation enforce security, FLS, and receipts? {#be-cqrs-pipeline}

@sequence id=be-seq title="Academy Request Pipeline: Wire ID, PBAC, Branch Scope, FLS & Receipts"
| actor ctrl | Academy Controller | security | source:wire_map |
| actor af | AstraFlow Mediator | backend | source:scope_guard |
| actor fls | FLS & Scope Guards | security | source:export_handler |
| actor core | Core & Identity Services | backend | source:purger_src |
| actor db | Academy & Core DBs | database | source:academy_db |
| ctrl | af | Rate limit + TryDecrypt + dispatch ICommand | security |
| af | fls | Check Feature, Branch & Scope | security |
| fls | core | Next sequence / QR / notify |
| core | db | TX1 receipt + TX2 domain save | emphasis |
| db | af | Commit + clear FLS redacted fields |
| af | ctrl | Result<T> mapped to wire DTO | return |

@facts id=be-facts
| Academy CQRS Surface | `33` `ICommand` definitions + `31` `IQuery` definitions across `15` controllers |
| Wire ID Policy | `IdEncryptionOptions.AllowLegacyPlaintextStringFallback = false` (fail-closed) |
| Rate Limit Partitions | `per-user` (controllers), `export-heavy` (Analytics & Finance CSV), `public-discovery` (`card/{cardToken}`) |
| Audit & Secret Redaction | `[AuditRedacted]` on entities + `[AstraRedact]` on `CardToken` & `QrCodeDataUri` |
| Billing Reconciliation | `W3-CATCH-06` (`178a44db8` -> `1a37ad548`) normalized `Issued` to `Invoiced` across receivables & enrollments |

## Which CQRS, security, and rate-limit rules govern Academy? {#be-security-table}

| Control Area | Implementation in `1a37ad548` | Verification Evidence |
| --- | --- | --- |
| Encrypted Wire IDs | `EncryptedGuidModelBinder` + `AcademyWireMapping` reject plaintext GUIDs {good:Fail-closed} | `0` `Guid.TryParse` in controllers |
| Branch & Coach Scope | `SessionAttendanceService` & `AcademyAssignmentScopeGuard` read `PermissionScopes` | `AcademyAssignmentScopeGuard.cs` |
| Safeguarding & Exports | `AcademyYouthSafeguardingFieldEvaluator` + `CsvFormulaGuard.Neutralize` {good:CWE-1236 safe} | `ExportAcademyOperationalDataQueryHandler` |
| Idempotent Commands | `AddModuleReceiptContext<AcademyDbContext>("Academy")` + `RegisteredModuleReceiptPurger` | `IdempotencyStartupValidator` passes |
| Public QR Card Endpoint | `[AllowAnonymous]` + `[EnableRateLimiting("public-discovery")]` on `card/{cardToken}` | Non-PII `AthleteCardDto` only |

## How do 3-provider migrations and seeding stay idempotent? {#be-db-seeding}

@workflow id=be-wf title="3-Provider Migration & Idempotent Seeding Pipeline"
| lane schema | Schema & Migrations |
| lane seed | Idempotent Seeding |
| wf_core | Core & Identity Migrations | backend | schema |
| wf_sc | SportsCore 2 Migrations | backend | schema |
| wf_ac | Academy 9 Migrations | database | schema |
| wf_mod | AcademyModuleSeeder Floor | backend | seed |
| wf_uat | UAT Provisioner 2x Run | database | seed |
| wf_gate | 18/18 Model Drift Check | security | seed |
| wf_core > wf_sc | CoreSequenceCounters |
| wf_sc > wf_ac | 3-provider parity | emphasis |
| wf_ac > wf_mod | EnsureFloorAsync |
| wf_mod > wf_uat | --seed-uat-academy |
| wf_uat > wf_gate | 0 pending changes | emphasis |

@callout level=warning title="Known historical Oracle 21c XE boundary outside Academy"
`Academy`, `SportsCore`, `Core`, and `Identity` migration and schema checks pass cleanly across PostgreSQL, SQL Server, and Oracle (`0` pending model changes across `18/18` DbContexts). Four pre-existing historical Oracle 21c XE DDL issues remain isolated to non-Academy peer modules (`OrganizationCore`, `Hrms`, `Communication`, `Compliance`) and do not affect Academy execution.

- [ ] Run `scripe db diff --all-providers` after any entity or configuration change in `Academy`, `SportsCore`, `Core`, or `Identity`.
- [ ] Verify `--seed-uat-academy` twice on a clean target database without touching `SCRIPE_UAT`.
- [ ] Run `scripe arch-check --target backend --depth deep` to verify `BE-021`, `BE-035`, `BE-036`, `BE-040`, and `BE-043` stay at `0`.
