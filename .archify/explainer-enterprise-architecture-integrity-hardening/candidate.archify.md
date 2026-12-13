# How does SCRIPE enforce Modular Monolith boundaries across .NET 10, Next.js 16, and CLI quality gates? {#enterprise-architecture-integrity-hardening}

SCRIPE hardens its Modular Monolith by routing cross-module dependencies through narrow contracts and eliminating all **98 intra-module barrel cycles**. Hardened `scripe arch-check` rules (`BE-050`, `BE-051`, `FE-039`–`FE-041`) run alongside backend/frontend CI test gates, while meta CI validates governance files, workflow security, JSON configs, and Compose orchestration.[](source:adr_050)

- **Backend Deep Dive (`backend`):** Removes direct infrastructure and domain cross-module coupling across modules. Locks `BE-050`/`BE-051` and cycle-free DAG checks into `ModularMonolithArchitectureTests`, while closing command idempotency classification gaps.[](source:be_arch_tests)
- **Frontend Deep Dive (`frontend`):** Separates core from module code (`FE-039`) and strips data services from presentation layers (`FE-040`). Replaces cross-module DI imports (`FE-041`) with `@core/services/module-bridges.ts` and acyclic `shared/`, `core/`, and `types.ts` barrels.[](source:fe_rules)
- **Super Full-Stack (`fullstack`):** Unifies `.agents/rules`, `ADR-050`, hardened `scripe arch-check` (`0` criticals across all stacks), and blocking CI gates. All Section 8 frozen UI/UX surfaces and read-only `SCRIPE-Coach-App` mobile baselines stay untouched.[](source:cli_scanner)

@answer scope="ADR-050 · BE-050..BE-051 · FE-039..FE-041 · Zero Cycles · CI Gates"
@meta locale=en style=editorial quality_profile=showcase
@source adr_050 title="ADR-050: Enterprise Modular Monolith Boundary Enforcement" url=https://github.com/SCRIPE-org/SCRIPE/blob/development/docs/adr/INDEX.md
@source be_arch_tests title="ModularMonolithArchitectureTests (API.UnitTests)" url=https://github.com/SCRIPE-org/SCRIPE-Backend/blob/development/tests/API.UnitTests/Architecture/ModularMonolithArchitectureTests.cs
@source be_rules title="Backend Architecture Governance Rules" url=https://github.com/SCRIPE-org/SCRIPE/blob/development/.agents/rules/backend-architecture.md
@source fe_rules title="Frontend Architecture & MVVM Rules" url=https://github.com/SCRIPE-org/SCRIPE/blob/development/.agents/rules/frontend-architecture.md
@source cli_scanner title="scripe-cli Hardened arch-check Scanner & Security Gates" url=https://github.com/SCRIPE-org/SCRIPE-Dev-Tools/blob/development/scripe-cli/src/commands/arch-check-security-rules.ts
@source ci_gates title="Backend, Frontend & Meta CI Governance Workflows" url=https://github.com/SCRIPE-org/SCRIPE/blob/development/.github/workflows/meta-ci.yml

## Super Full-Stack: How do core bridges, contracts, and CI gates hold module boundaries without microservices? {#fullstack-boundary-topology}

@architecture id=monolith-boundary-arch title="Super Full-Stack Modular Monolith Boundary & Enforcement Topology"
| fe_views | Views & ViewModels (MVVM) | frontend | source:fe_rules |
| fe_barrels | shared / core / types Barrels | frontend | source:fe_rules |
| fe_bridges | Core module-bridges & types | frontend | source:fe_rules |
| api_host | ASP.NET Core Host & Middleware | backend | source:be_rules |
| core_abs | Core.Application.Abstractions | backend | source:adr_050 |
| mod_slices | 21 Isolated 3-Project Modules | backend | source:be_arch_tests |
| arch_cli | scripe arch-check + Tests | security | source:cli_scanner |
| ci_pipe | Backend / Frontend / Meta CI | security | source:ci_gates |
| fe_views > fe_barrels | Same-module siblings (FE-018) | |
| fe_views > fe_bridges | Session & permission bridges | security |
| fe_views > api_host | REST + Encrypted Guids + PBAC | emphasis |
| fe_barrels > fe_views | 0 barrel cycles | dashed |
| api_host > mod_slices | AstraFlow CQRS (Result) | emphasis |
| mod_slices > core_abs | Contracts & Outbox Events (BE-001) | |
| arch_cli > mod_slices | BE-008/BE-050/BE-051 scans | security |
| arch_cli > fe_views | FE-018/FE-039..041 scans | security |
| ci_pipe > arch_cli | Blocking build & parity gates | emphasis |

@steps id=fullstack-topology-steps
| fs_fe | Views & ViewModels (MVVM) | Presentation layers consume their own module `di.ts`, never another module's container (`FE-041`) or data services (`FE-040`). | monolith-boundary-arch | fe_views |
| fs_bar | shared / core / types Barrels | Acyclic three-tier barrels inside `crm`, `venue`, and `billing/entitlements` eliminate all 98 root-barrel circular dependencies. | monolith-boundary-arch | fe_barrels |
| fs_brg | Core module-bridges & types | `@core/services/module-bridges.ts` and `@core/common/types` invert control so core never imports modules (`FE-039`). | monolith-boundary-arch | fe_bridges |
| fs_be | 21 Isolated 3-Project Modules | Each backend module isolates `Domain`, `Application`, and `Infrastructure`, collaborating via `Core.Application.Abstractions` and Outbox events. | monolith-boundary-arch | mod_slices |
| fs_cli | scripe arch-check + Tests | Recursive comment-stripped scanners and `ModularMonolithArchitectureTests` catch boundary bypasses, `-m` filter skips, and cycles. | monolith-boundary-arch | arch_cli |

## Backend Deep Dive: Which .NET 10 module reference and idempotency invariants were remediated? {#backend-deep-dive}

Targeted backend remediation slices align all 21 module assemblies with inward-only dependencies and AstraFlow CQRS contracts. All multi-DB portability rules for `SqlServer`, `PostgreSql`, and `Oracle` stay intact.[](source:be_rules)

| Rule / Invariant | Verified Finding & Remediation | Enforcement Gate |
| --- | --- | --- |
| `BE-050`: Cross-Module Leakage {#be-cross} | Eliminated cross-module `DbContext`, `Domain`, and `Infrastructure` coupling via module contracts and `Core.Application.Abstractions`. | `arch-check` + `ModularMonolithArchitectureTests` |
| `BE-051`: App -> Infra Inversion {#be-app-infra} | Stripped unauthorized `Application` to `Infrastructure` references; tracks 4 legacy DI exceptions (`CatalogPricing`, `CustomFields`, `Entitlements`, `Finance`). | `arch-check` + `ModularMonolithArchitectureTests` |
| `BE-008`: Module DAG Acyclicity {#be-cycles} | Verified zero cyclic dependencies across `Modules` project references and domain event handlers. | `ModularMonolithArchitectureTests` (`API.UnitTests`) |
| `BE-035`: Command Idempotency {#be-idemp} | Classified `TestPaymentGatewayConnectionCommand` (`NaturallyIdempotent`) and `ForwardPluginGatewayRequestCommand` (`IdempotencyExempt`). | `scripe astraflow scan` + `arch-check` |

## Frontend Deep Dive: How do Core bridges, MVVM isolation, and three-tier barrels eliminate cycles? {#frontend-deep-dive}

Refactoring cross-module shortcuts into core bridges and shared contracts resolved all **98 intra-module barrel cycles** across `crm`, `venue`, `shared/home`, and `billing/entitlements`. All **248 live Next.js 16 routes** and Section 8 frozen UI/UX surfaces remain intact.[](source:fe_rules)

@workflow id=fe-dag-flow title="Frontend Acyclic Three-Tier Intra-Module Barrel & Core Bridge Architecture"
| lane core_lane | Core Layer (Zero Module Imports) |
| lane mod_lane | Module Category (Strict 5-Layer MVVM) |
| core_types | @core/common/types | frontend | core_lane |
| core_bridge | @core/services/module-bridges | frontend | core_lane |
| mod_types | @modules/mod/types | frontend | mod_lane |
| mod_shared | @modules/mod/shared | frontend | mod_lane |
| mod_core | @modules/mod/core | frontend | mod_lane |
| mod_sub | Sub-Module View & ViewModel | frontend | mod_lane |
| mod_types > core_types | Imports shared primitives | |
| mod_shared > mod_types | Reuses pure entity types | |
| mod_core > mod_shared | Composes higher dialogs | emphasis |
| mod_sub > mod_core | Uses composite quick-create | |
| mod_sub > core_bridge | Auth / permission DI bridge | security |

@steps id=fe-dag-steps
| fe_st1 | @core/common/types | Hosts `tenant-settings.types.ts`, `login-branding.types.ts`, and `permissions.ts` without importing modules (`FE-039`). | fe-dag-flow | core_types |
| fe_st2 | @modules/mod/types | Exports leaf domain entities (`Site`, `Facility`, `VenueProfile`, `SiteQuickCreateDialog`) with zero sibling imports. | fe-dag-flow | mod_types |
| fe_st3 | @modules/mod/shared | Exports shared utilities, `CustomerSummary`, `CommercialSettlementMode`, and `VenueProfileQuickCreateDialog`. | fe-dag-flow | mod_shared |
| fe_st4 | @modules/mod/core | Exports `FacilityQuickCreateDialog` above `shared` and `types`, breaking the 3-level quick-create cycle (`FE-018`). | fe-dag-flow | mod_core |
| fe_st5 | Sub-Module View & ViewModel | Consumes local module `di.ts` and repositories only, never peer `di.ts` (`FE-041`) or data services (`FE-040`). | fe-dag-flow | mod_sub |

- [ ] Verify `scripe arch-check` exits `0` with `0` critical violations across Backend, Frontend, and Mobile.
- [ ] Verify `ModularMonolithArchitectureTests` (`API.UnitTests`) and Frontend parity Vitest suites pass in blocking CI jobs.
- [ ] Verify `0` intra-module cycles in `crm`, `venue`, `shared/home`, and `billing/entitlements` alongside `248/248` Next.js production routes.
- [ ] Verify Section 8 UI/UX frozen components (`NexusLayout`, skeletons, design tokens, customization UX) and `SCRIPE-Coach-App` stay untouched.
