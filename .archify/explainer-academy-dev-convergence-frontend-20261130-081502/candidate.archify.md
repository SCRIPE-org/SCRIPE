# How do Next.js 16 MVVM and TanStackCrudTable unify Academy? {#academy-dev-convergence-frontend}

`SCRIPE-Frontend` (`9fb8ce89c`) enforces strict `5`-layer MVVM across `14` Academy sub-modules and `card/[token]`, retires `GenericTable` onto `TanStackCrudTable`, and passes `FE-037 = 0`.

- All `14` operational Academy sub-modules plus public `card/[token]` isolate React views from DI (`0` View-to-DI imports) and scope query keys via `useAcademyScope()`.[](source:fe_shared)
- `TanStackCrudTable` absorbs `6` parity features and accessibility fixes, migrates `stage.tsx` and `customFieldsExtension.tsx`, and permanently deletes `generic-table.tsx`.[](source:fe_table)
- Reusable UI promotions (`QrPassCard`, `WhatsAppShareButton`, `PrintActionButton`, `WeeklySchedulePicker`, `StatCard`, `DetailSheet`, `CrudStatusTabs`, `CrudCalendarSection`) live in `@core/ui/*` and `@core/crud/*`.[](source:fe_qr)
- Post-edit gates pass `563/563` Vitest files (`4,130/4,130` tests), `228/228` Next.js routes, `0` `oxlint` errors, `0` missing EN/AR keys, and `FE-037 = 0`.[](source:fe_athlete_card)

@answer scope="SCRIPE-Frontend 9fb8ce89c (Next.js 16 + React 19)"
@meta locale=en style=editorial quality_profile=showcase
@source fe_shared title="Academy Shared Contracts & useAcademyScope" path=SCRIPE-Frontend/src/modules/academy/shared/shared-contracts.ts
@source fe_table title="TanStackCrudTable Core CRUD Engine" path=SCRIPE-Frontend/src/core/crud/table/TanStackCrudTable.tsx
@source fe_stage title="Core Settings Stage View Migrated to TanStackCrudTable" path=SCRIPE-Frontend/src/core/settings/presentation/views/settings/stage.tsx
@source fe_qr title="Core QrPassCard Component" path=SCRIPE-Frontend/src/core/ui/qr-pass-card.tsx
@source fe_schedule title="Core WeeklySchedulePicker Form Control" path=SCRIPE-Frontend/src/core/ui/forms/weekly-schedule-picker.tsx
@source fe_detail title="Core DetailSheet Drawer Component" path=SCRIPE-Frontend/src/core/ui/detail-sheet.tsx
@source fe_athlete_card title="Academy AthleteCard Component" path=SCRIPE-Frontend/src/modules/academy/athletes/src/presentation/components/AthleteCard.tsx
@source fe_public_card title="Public Athlete Card Route" path=SCRIPE-Frontend/src/app/academy/card/[token]/page.tsx
@source fe_trial_rubric title="Academy-Local TrialRubricScorer" path=SCRIPE-Frontend/src/modules/academy/trials/src/presentation/components/TrialRubricScorer.tsx

## How are the 14 Academy sub-modules and Core primitives structured? {#fe-module-tree}

@tree id=fe-tree title="SCRIPE-Frontend Academy & Core Convergence Tree"
| root | SCRIPE-Frontend (9fb8ce89c) | - |
| core_crud | src/core/crud | root |
| tanstack_tbl | TanStackCrudTable.tsx (+a11y test) | core_crud |
| crud_views | GenericCrudView & CrudCalendarSection | core_crud |
| core_ui | src/core/ui | root |
| ui_qr | QrPassCard, WhatsAppShare, PrintAction | core_ui |
| ui_layout | DetailSheet, StatCard, WeeklySchedulePicker | core_ui |
| academy_root | src/modules/academy (14 + shared) | root |
| ac_ops | overview, programs, offerings, seasons, locations | academy_root |
| ac_people | athletes, trials, enrollments, groups | academy_root |
| ac_exec | sessions, attendance, fees-receivables, reports, setup | academy_root |
| app_routes | src/app/(workspace-academy) + card/[token] | root |

@facts id=fe-facts
| Operational Sub-Modules | `14` Academy sub-modules + `shared` helpers + `18` App Router pages |
| Retired Legacy Files | `generic-table.tsx`, `generic-table.a11y.test.tsx`, `AcademyEffects.tsx`, `FeesReceivablesTable.tsx`, `TrainingGroupsListView.tsx`, `WeeklyScheduleControl.tsx` |
| Academy-Local YAGNI | `TrialRubricScorer.tsx` remains strictly inside `academy/trials` (`0` refs in `src/core`) |
| Tailwind & UI Stack | `tailwindcss 3.4.17`, `@tanstack/react-table 8.21.3`, `sileo 0.1.6` |

## How does 5-layer MVVM flow from View to encrypted API? {#fe-mvvm-flow}

@sequence id=fe-seq title="5-Layer MVVM Data & Safeguarding Flow in Academy"
| actor view | Pure JSX View | frontend | source:fe_public_card |
| actor vm | ViewModel Hook | frontend | source:fe_shared |
| actor repo | Repository & Mapper | frontend | source:fe_shared |
| actor svc | Service & ApiService | security | source:fe_shared |
| actor api | Backend API | backend | source:fe_public_card |
| view | vm | Invoke action / filter state |
| vm | repo | Call repository with useAcademyScope() key | security |
| repo | svc | Map request + Idempotency-Key |
| svc | api | Encrypted wire ID + auth cookie | emphasis |
| api | svc | Wire DTO or Blob / CSV | return |
| svc | repo | Normalize status + decode entity | return |
| repo | vm | Update TanStack Query + useEnhancedToast | return |
| vm | view | Render @core/ui/* & Latin digits | return |

@steps id=fe-seq-steps
| st_view | Pure JSX View | Views render `@core/ui/*` primitives (`TanStackCrudTable`, `DetailSheet`, `StatCard`, `QrPassCard`) with zero direct DI or `fetch` calls. | fe-seq | view |
| st_vm | ViewModel Hook | Every Academy ViewModel scopes cache keys with `useAcademyScope()`, syncs drawer URLs via `useDetailSheetUrlState`, and notifies with `useEnhancedToast()`. | fe-seq | vm |
| st_repo | Repository & Mapper | Repositories map backend `Invoiced` / `Waived` statuses via shared `billing-status.ts` and preserve encrypted IDs without `.slice(0, 8)` wire leaks. | fe-seq | repo |
| st_svc | Service & ApiService | Mutations forward `Idempotency-Key` headers; exports use authenticated `getBlob` or CWE-1236 `downloadSanitizedCsv`; public QR uses `getPublic`. | fe-seq | svc |

@callout level=note title="Why keep TrialRubricScorer inside Academy instead of promoting it to Core?"
Only Academy trials score multi-criterion athletic rubrics today. Keeping `TrialRubricScorer.tsx` inside `src/modules/academy/trials` respects YAGNI and keeps Core free of domain-specific scoring rules.[](source:fe_trial_rubric)

## How did TanStackCrudTable replace GenericTable? {#fe-table-convergence}

| Legacy Pattern (Retired) | Unified Core Convergence (`9fb8ce89c`) | Verification Status |
| --- | --- | --- |
| `generic-table.tsx` & `generic-table.a11y.test.tsx` | `TanStackCrudTable.tsx` + `TanStackCrudTable.a11y.test.tsx` {good:Deleted 0 refs} | `0` imports across `src/` & `e2e/` |
| `stage.tsx` & `customFieldsExtension.tsx` legacy table | Migrated to `TanStackCrudTable` & `CrudColumn` {good:100% migrated} | Verified in `b2_01` / `b2_02` |
| `AcademyEffects.tsx` & `badgeStyle=` inline hexes | Deleted; uses `@core/ui/badge.tsx` Nexus tokens {good:0 badgeStyle} | `FE-037: 0` |
| `FeesReceivablesTable` & `TrainingGroupsListView` | Unified `GenericCrudView` + `TanStackCrudTable` + `CrudStatusTabs` | `Invoiced (1)` + `Waived (1)` live |
| `WeeklyScheduleControl.tsx` | Promoted to `@core/ui/forms/weekly-schedule-picker.tsx` {good:Core reusable} | Covered by unit tests |

```mermaid title="Post-final-edit Frontend quality metrics across test, build, and locale gates"
xychart-beta
  x-axis ["Vitest Tests", "Vitest Files", "LIVE Routes", "Locale Pairs", "Critical Errors"]
  y-axis "Count" 0 --> 4300
  bar "Measured" [4130, 563, 228, 126, 0]
```

Automated gates ran after the final edit on `63cf278bb` (`9fb8ce89c` PR `#115` with EGM): `563/563` Vitest files (`4,130/4,130` tests), `228/228` Next.js routes, `126` EN/AR locale pairs (`21,321` keys, `0` missing), and `0` `oxlint` or `tsc` errors.[](source:fe_table)

## How do Nexus tokens, EN/AR RTL, and safeguarding gates protect users? {#fe-ux-safeguarding}

@workflow id=fe-wf title="Frontend Contrast, RTL, Safeguarding & Multi-Persona Verification"
| lane design | Nexus & RTL |
| lane privacy | Safeguarding & UAT |
| wf_nx | FE-037 Nexus Contrast | frontend | design |
| wf_rtl | RTL & Latin Digits | frontend | design |
| wf_minor | Minor Guardian Guard | security | privacy |
| wf_card | Public QR Quiet Zone | security | privacy |
| wf_uat | 8 Personas + 3 Viewports | external | privacy |
| wf_nx > wf_rtl | bg-nx-accent-fill |
| wf_rtl > wf_minor | ar-EG-u-nu-latn |
| wf_minor > wf_card | guardianPhone minor-only | security |
| wf_card > wf_uat | footerTokenPreview=null | emphasis |

- [ ] Verify zero `GenericTable` or `badgeStyle=` references remain via `scripe arch-check --target frontend`.
- [ ] Confirm public `card/[token]` renders `bg-white` QR quiet zone with `footerTokenPreview={null}` and minor-only `guardianPhone` in `AthleteCard.tsx`.
- [ ] Run `scripe validate-locales` and `scripe build frontend` before merging `Academy`.
