# SCRIPE Execution Progress Ledger

> Required by `CLAUDE.md` §7 and §11. One row per closed work package.
>
> **Backfill scope note:** this ledger was created retroactively. Per explicit
> instruction, the backfilled range is strictly `66564fd5..feac90b5` in the
> `SCRIPE-Frontend` submodule (the commits *after* `66564fd5`, which is the
> boundary/starting commit and is itself excluded), plus the corresponding
> superproject pointer-advance commits. Waves 0-14 and earlier submodule/
> superproject history were **not** reconstructed from memory or guesswork
> and are not represented below — do not treat their absence as "nothing
> happened," only as "not yet backfilled."

## How to read this ledger

- **Repo** — `superproject` (`D:\01_PROJECTS\SCRIPE`) or `SCRIPE-Frontend` (submodule).
- **Commit** — full hash, short hash in parentheses.
- **Verification status** — taken from the commit message / associated report
  where the commit states its own gate results. Marked `unverified by this
  ledger` where this backfill pass did not independently re-run gates; it
  only recorded what the originating commit/report claimed.

---

## Range: `SCRIPE-Frontend` `66564fd5..feac90b5` (App-Wide Design-Bar Sweep, waves 16a tail → 22 → ColorTheme fix)

Boundary commit `66564fd5` (`fix(i18n): centralize the language-to-Intl-locale
mapping (28 call sites)`, 2026-07-26) is the wave-16a commit and is the
**exclusive** start of this range — not itself a row below.

| # | Repo | Commit | Date | Summary | Verification status |
|---|---|---|---|---|---|
| 1 | SCRIPE-Frontend | `134a5f59` (134a5f59b17c0986bd9e53228827a2d62fc6f76b) | 2026-07-26 | `fix(design-bar): close six real gaps found while triaging the app-wide sweep` — six real design-bar violations found while triaging the full-app grep baseline, fixed ahead of the wave-17+ package sweep. | Per commit: gated (tsc/eslint/build/locale-validate). Not independently re-run by this backfill. |
| 2 | SCRIPE-Frontend | `93f267a1` (93f267a11e98e137fb6b80acffba8083150e45e0) | 2026-07-26 | `fix(design-bar): wave 17 — core/ui foundational layer, app-wide sweep` — `core/ui` foundational shared layer (32 files) migrated to `--nx-*` token/RTL/motion/a11y bar. | Per commit: gated. Not independently re-run by this backfill. |
| 3 | SCRIPE-Frontend | `93ff6785` (93ff6785c233efc49db678be63f562a88fbba232) | 2026-07-26 | `chore(design-bar): wave 18 — billing/entitlements/editions cluster (20 files)` — `editions` (19) + `edition-categories` (1). | Per commit: gated. Not independently re-run by this backfill. |
| 4 | SCRIPE-Frontend | `b2745b12` (b2745b12434b6bd98a36432543c1f739cfd34c4f) | 2026-07-26 | `chore(design-bar): wave 19 — customization cluster (16 of 28 audited files)` — `customization/branding` presentation components, `customization/menus`, `customization/tenant-settings`. | Per commit: gated. Not independently re-run by this backfill. |
| 5 | SCRIPE-Frontend | `e304319b` (e304319bc7b82eccbc6a71316cf42408f7ac6d13) | 2026-07-26 | `chore(design-bar): wave 20 — billing/entitlements remainder (36 of 37 audited files)` — `tenant-plans`, `leads`, `billing`, `user-subscriptions`, `subscriptions`, `payment-gateways`, `commission-ledger`, `overrides`, `payment-hub`, `tenant-gateways`. | Per commit: gated. Not independently re-run by this backfill. |
| 6 | SCRIPE-Frontend | `6cbf33fe` (6cbf33fea4047f218e0b510d9eb8371d39941649) | 2026-07-26 | `chore(design-bar): wave 21 — admin/identity + integrations cluster (43 of 46 audited files)` — `identity/tenants`, `integrations/apikeys`, `identity/roles`, `identity/identity-providers`, `identity/user-groups`, `identity/admin`, `integrations/webhooks`, `identity/oauth-apps`, `identity/users`. | Per commit: gated. Not independently re-run by this backfill. |
| 7 | SCRIPE-Frontend | `f01793e3` (f01793e36a1886a8704a2c389a4388612f9ddfd3) | 2026-07-26 | `chore(design-bar): wave 22 — remainder/tail cluster (35 of 43 audited files, final wave)` — `billing/entitlements/analytics`, `admin/communication/templates`, `admin/communication/message-composer`, `shared/docs/src`, `shared/profile/core`, `shared/home/presentation`, `plugins/*`, `marketplace/*`, `analytics/analytics/events`, `admin/compliance/*`, `core/common`, `app`, `core/providers`, `core/hooks`. Final wave of the app-wide design-bar sweep (task #25). | Per commit: gated. Not independently re-run by this backfill. |
| 8 | SCRIPE-Frontend | `feac90b5` (feac90b5cfee78b5b337d421b4b744927bbedf87) | 2026-07-26 | `fix(settings): stop personal ColorTheme picker from overriding tenant brand` — resolved the open question left by the sweep (see `SCRIPE_FRONTEND_APP_WIDE_SWEEP_WAVES.md`): added `Settings.colorThemeCustomized` flag; `dom-applicator` only flips legacy `--primary` via `data-theme` when the flag is true, otherwise `--workspace-hue`/`--workspace-chroma` (tenant brand) remains the sole accent source; `appearance-group.tsx` sets the flag + adds a "reset to workspace brand color" action; `nav-icons.tsx` topbar SVGs migrated to the `var(--nx-accent, hsl(var(--primary)))` fallback chain. | Per commit message: `tsc` clean, eslint 0 errors/warnings on touched paths, build green, locale audit 0 missing/undefined (12,142 keys, +1 new key). Not independently re-run by this backfill. |

### Corresponding superproject pointer-advance commits

| # | Repo | Commit | Date | Summary | Verification status |
|---|---|---|---|---|---|
| S1 | superproject | `85d29ed0` (85d29ed00e34e062fd08895bd61f9838cc5932e4) | 2026-07-26 | `chore(submodule): advance frontend — wave 17 (core/ui, 23 files + 8 language-ternary fixes)` — advances submodule pointer to `93f267a1`. | Pointer advance; verification is the submodule commit's own gates. |
| S2 | superproject | `d60ed28a` (d60ed28afa171e1499889b021f3c06c86c3f23fb) | 2026-07-26 | `chore(submodule): advance frontend — wave 18 design-bar sweep (editions cluster)` — advances submodule pointer to `93ff6785`. | Pointer advance; verification is the submodule commit's own gates. |
| S3 | superproject | `a4d3b06c` (a4d3b06c008281b10c8d6495bb47689bf92daf7a) | 2026-07-26 | `chore(submodule): advance frontend — wave 19 design-bar sweep (customization cluster)` — advances submodule pointer to `b2745b12`. | Pointer advance; verification is the submodule commit's own gates. |
| S4 | superproject | `a445d1b1` (a445d1b1e04a8bf541e311f0450f8cbd90f81a13) | 2026-07-26 | `chore(submodule): advance frontend — wave 20 design-bar sweep (billing/entitlements remainder)` — advances submodule pointer to `e304319b`. | Pointer advance; verification is the submodule commit's own gates. |
| S5 | superproject | `88ec4c10` (88ec4c10995d3c6f5be0bc48f4d011e59b4c0db5) | 2026-07-26 | `chore(submodule): advance frontend — wave 21 design-bar sweep (admin/identity + integrations)` — advances submodule pointer to `6cbf33fe`. | Pointer advance; verification is the submodule commit's own gates. |
| S6 | superproject | `00995624` (00995624d4c54722c8983a063395ad87efe1d29a) | 2026-07-26 | `chore(submodule): advance frontend — wave 22 design-bar sweep (remainder/tail cluster, FINAL wave)` — advances submodule pointer to `f01793e3`. | Pointer advance; verification is the submodule commit's own gates. |
| S7 | superproject | `751acdf4` (751acdf42d90061ba320af81dbc3a4fce0a5c776) | 2026-07-26 | `docs: mark app-wide design-bar sweep complete (waves 16a-22)` — documentation-only commit closing out `SCRIPE_FRONTEND_APP_WIDE_SWEEP_WAVES.md` as complete. | Docs commit, no code gates apply. |
| S8 | superproject | `7aec337f` (7aec337fbad94943efe6da55b55a470cb6874e79) | 2026-07-26 | `chore(submodule): advance frontend — fix personal ColorTheme override regression` — advances submodule pointer to `feac90b5`. | Pointer advance; verification is the submodule commit's own gates. |

**Range end state:** superproject HEAD `7aec337f`, submodule HEAD `feac90b5`.

---

## Remediation session — governance/documentation cleanup

> Session addressing tracked items #35 (this ledger), #16 (stale handoff),
> #17 (stale sweep-waves doc), #34 (auth/terms/privacy exclusion rows), #19
> (eslint no-restricted-syntax rule).

| # | Repo | Commit | Date | Summary | Verification status |
|---|---|---|---|---|---|
| R1 | superproject | _pending commit_ | 2026-07-26 | Governance cleanup: created this ledger (backfilled `66564fd5..feac90b5`); updated `SCRIPE_AGENT_HANDOFF_CURRENT.md` to current baseline; updated `SCRIPE_FRONTEND_APP_WIDE_SWEEP_WAVES.md` (added `feac90b5`, resolved ColorTheme open question, narrowed "not done, deliberately" to `layout-group.tsx`, added terms/privacy exclusion rows); added one `no-restricted-syntax` ESLint rule (warn-level) to `SCRIPE-Frontend/eslint.config.mjs`. | To be filled in once this session's changes are committed — replace this row with the real commit hash/date. |

---

## Remediation session — 37-finding adversarial audit close-out

> User directive: full adversarial re-audit of the app-wide design-bar sweep
> ("make super review and detect if there are gaps"), then full delegation
> to close every confirmed finding ("trust u, make the recommended... use
> all skills"). 37 findings confirmed (3 P1 / 19 P2 / 15 P3) via independent
> review. 25-agent remediation Workflow closed 35 of 37; the adversarial
> verify phase itself caught 2 as unresolved (#14, #28 — both stalled sub-
> agents, not bad edits); those 2 were then hand-fixed directly.

| # | Repo | Commit | Date | Summary | Verification status |
|---|---|---|---|---|---|
| R2 | SCRIPE-Frontend | _pending commit_ | 2026-07-26 | Remediation Workflow (25 agents, 7 phases: regressions → P1 → P2 → P3 → tests → governance → adversarial verify) closing 35/37 confirmed audit findings. Notable: deleted dead `nexus-theme-utils.ts` (`useNexusPalette`, zero callers, superseded by direct `--nx-*` token reads); renamed `useCommissionLedgerViewModel.ts`→`.tsx` (now returns JSX to replace emoji-in-code with lucide icons, both locale keys present ar/en); gutted `getHoverEffectClasses`/`getTableHoverEffectClasses` in `core/common/utils.ts` (187 lines) to a single border-brighten treatment, closing a real §5.3 design-bar violation (`hover:scale-*`/`hover:-translate-y-*`/`hover:shadow-*`/shimmer/rotate all banned — "nothing lifts, hover = colour + hairline"); added 4 new test files (`use-permission`, `dom-applicator`, `merge-engine`, `switch`, `dialog`). | `scripe build frontend` clean, `scripe lint` 0 errors, `scripe test` 121/122 (1 pre-existing unrelated failure in frozen auth surface, confirmed via `git blame` predates this session), `scripe validate-locales` clean. |
| R3 | SCRIPE-Frontend | _pending commit_ | 2026-07-26 | Hand-fix for the 2 findings the verify phase flagged unresolved (stalled sub-agents, no bad edits made): **#14** — `getAccentColor()` (`navigation-helpers.ts`) and `WorkspaceGroup.accentColor` getter both hardcoded `oklch(0.6 …)`, theme-blind. Fixed to read `document.documentElement.classList.contains("dark")` and pick L0.68 (dark) / L0.46 (light), matching the `--nx-accent` token ladder in `globals.css` exactly. Kept the `string \| null` return contract — 6+ consumers (`nexus-app-launcher.tsx`, `nexus-primary-rail.tsx`, `use-workspace-transition.ts`, `nexus-workspace-loader.tsx`) needed no signature changes; this is per-workspace identity data (shown for *other* workspaces than the active one), not a `var(--nx-accent)` substitution candidate. **#28** — `h-screen` → `h-[100dvh]` in `dashboard-layout.tsx` (`LayoutLoadingFallback`, `LoginWelcomeLoader`) and `CustomizerStudioView.tsx` (loading state, root container) — mobile Safari viewport-jump fix, matching the pattern already used elsewhere in `dashboard-layout.tsx`. | Re-ran `scripe build frontend` / `scripe lint` / `scripe test` after both hand-fixes: same clean result as R2 (build clean, lint clean, 121/122 tests, same pre-existing unrelated failure). |

**Follow-up closed same session:** the R2 hover-effect consolidation left both hover pickers (Settings page `layout-group.tsx` + Dashboard Builder Studio `DashboardBuilderTab.tsx`) offering options that all rendered identically post-consolidation. User asked for the gap to actually be fixed rather than left tracked. Closed in R4 below.

| # | Repo | Commit | Date | Summary | Verification status |
|---|---|---|---|---|---|
| R4 | SCRIPE-Frontend | `dfc0e6ba` (dfc0e6ba) | 2026-07-27 | `fix(design-bar): close hover-picker cosmetic gap in both surfaces` — narrowed both hover-effect pickers to the two real states (`none` / `elevate`-as-default); deleted the now-fully-dead intensity controls (`HOVER_INTENSITIES`/`hoverIntensityOptions` in `layout-group.tsx`, `HOVER_INTENSITIES`/`intensityLabel` in `DashboardBuilderTab.tsx`) and the matching `settings-map.ts` search-index row. Zero-migration-risk: `HoverEffectType`/`HoverEffectIntensity` types, `defaults.ts`, `dom-applicator.ts`, `settings-provider.tsx`, `StudioDraft.ts` untouched — historical tenant values keep resolving, only future picker writes are constrained. | `tsc`/build clean, eslint 0 errors on touched files, `scripe test frontend` 121/122 (same pre-existing unrelated auth-redirect failure — `/overview` vs `/` — frozen surface, confirmed unaffected by this change). |

---

## Range: Wave 2 mega-prompt audit — workspaces / seeders / access-control (2026-08-10)

Full context: `reports/SCRIPE_Wave2_MegaPrompt_Completeness_Audit_2026-08-10.md` and
`reports/SCRIPE_CustomFields_NewChat_Handoff_2026-08-10.md`. Unlike the ranges above, this range
spans three repo scopes across one continuous session — rows are in chronological order, not
grouped by repo.

| # | Repo | Commit | Date | Summary | Verification status |
|---|---|---|---|---|---|
| W1 | SCRIPE-Frontend | `67a84d95` | 2026-08-10 | `fix: stop AdminsPage infinite-render loop` — `useManageRolesViewModel.ts`'s `resolvedExtraRoles` defaulted to a fresh `[]` literal every render, retriggering a render-phase state sync in `ManageRolesDialog` forever. Fixed with a module-level stable `EMPTY_RESOLVED_ROLES` constant. | Live-verified in browser: Admins page loads without the "Too many re-renders" crash. |
| W2 | SCRIPE-Backend | `226893cf` | 2026-08-10 | `fix(identity): superadmin bypass gap in 4 menu/route handlers` — `GetMyRoutesQueryHandler`, `GetMyMenuQueryHandler` (×2 sites), `GetMyWorkspacesQueryHandler` all had sibling gates missing the `isSuperAdmin` bypass that a 5th, correctly-gated check already had, producing false "not authorized" for the platform superadmin on tenant-context workspaces. | Live-verified in browser with superadmin credentials against `staff-management` and `parties`. |
| W3 | SCRIPE-Backend | `98ac2de9` | 2026-08-10 | `fix(seeding): wire up dead Marketplace/Plugins providers, regroup single-item workspaces` — Marketplace + Plugins `IModuleMenuProvider`/`IModulePermissionProvider`/`IModuleFeatureProvider` DI registration was fully commented out (dead workspaces). Regrouped Analytics/CustomFields/Media → `admin` workspace key, WorkManagement → `hrms` workspace key (byte-identical `Workspace` records so `WorkspaceSeeder`'s `GroupBy(w => w.Key).First()` upsert is a safe no-op; only menu items differ). | Live-verified via `/Menus/my/routes` API showing the correct merged `workspaceRouteMap`. |
| W4 | SCRIPE-Backend | `9c1af26a` | 2026-08-10 | `fix(compliance): close DSR cross-tenant leak, fix erasure stuck-state, wire real export download` — P0 cross-tenant read on `GetDsrByIdQuery` (added `TenantId` param + ownership check); erasure requests could get permanently stranded in `PartiallyCompleted` (added a skip-check for unconfirmed/not-yet-due erasures); export download pointed at a dead URL (added `ExportDataJson` persistence + a real download query/handler/controller route). 3 new EF migrations (`AddDsrExportDataJson`, all 3 providers). | Migrations generated and applied (`scripe db update -m Compliance`, had to stop a live `dotnet watch` first due to file-lock contention). Not independently re-tested live end-to-end this session beyond the build/migration-apply step. |
| W5 | SCRIPE-Frontend | `64f07bdd` | 2026-08-10 | `feat(work-items): replace raw-GUID assignedTo text field with real admin picker` — 11 files, `assignedToId` changed from `type:"text"` to `type:"server-select"`, reusing `AssignLeadDialog`'s admin-search pattern. Known follow-up gap (documented, not fixed): the list table's `assignedToId` column still renders the raw id, not a resolved name — no backend enrichment exists for it yet. | Code-reviewed against the established `server-select`/`GenericSelect` pattern; not independently live-clicked this session (build-clean only). |
| W6 | root + both submodules | `f3a0094` | 2026-08-10 | `docs: add per-workspace user+technical guides; bump backend/frontend pointers` — 7 guides added under `guides/workspace_*.md` (administration, billing_entitlements, compliance, custom_fields, parties, staff_management [includes Work Items], venue). | N/A (documentation). |
| W7 | SCRIPE-Frontend | `6a1eba2d` | 2026-08-10 | `fix(nav): tenant admins permanently stuck on welcome loader after fresh login` — 3 compounding frontend bugs, not an authorization bug despite presenting as one: (1) `navigation-provider.tsx`'s React Query `contextKey` used `user.id`, a non-deterministically-encrypted field (fresh ciphertext every response), never settling; switched to `user.username`. (2) `tenant-branding-provider.tsx`'s fetch effect had the same bug via `user.tenantId` in its dependency array; same fix. (3) `dashboard-layout.tsx`'s `isSettingsMergeSettled` gate was rAF-only with no fallback and could hang indefinitely; added a bounded 500ms `setTimeout` fallback alongside the rAF. | Live-verified: logged in as tenant admin, hard-navigated to `/hrms/staff-members`, confirmed via direct DOM/state inspection that the dashboard rendered real content instead of the stuck loader. |
| W8 | SCRIPE-Backend | `d34d3b4d` | 2026-08-10 | `fix(entitlements): harden EditionSeeder concurrent-boot retry` — root cause: `EntitlementsStartupSeeder` (`IHostedService`) reseeds unconditionally on every app boot, so a `dotnet watch` restart (triggered by editing the seeder file itself during this investigation) racing a manual `scripe db seed` run is a genuine two-writer race on the same `EditionFeature` rows. An existing reload-and-retry mitigation was conceptually correct but measured insufficient at `maxAttempts=3`; widened to 8 attempts with a short backoff. | `scripe build backend` clean (0 warnings/errors). The concurrent-boot race path itself was **not** independently re-exercised live this session — see the handoff doc §4/§7 for the caveat. |
| W9 | (investigation only, no code change) | `3ca40bec` (pre-existing, predates this session's `HEAD`) | 2026-08-10 | 3 cross-tenant IDOR leaks flagged earlier in the session (`GetUserGroupsQueryHandler`, `GetUserGroupsByTenantQueryHandler`, `GetAvailablePermissionsForTenantCreationQueryHandler`) were re-investigated via a dispatched fix agent, which found all 3 already closed by an earlier commit whose message ("replace mojibake characters...") doesn't disclose that its diff also added the real `IDataScopeService`/`CanAccessTenant` tenant-scoping guards. Re-verified directly against current file contents independent of the agent's own claim. | `git merge-base --is-ancestor 3ca40bec HEAD` confirmed; guard code confirmed live via direct grep against current files; both `Identity.Application` and `API` build clean. |
| W10 | root | `c501ae4` | 2026-08-10 | `docs: add Wave 2 mega-prompt completeness audit + gap plan` — full item-by-item audit of the session's originating mega-prompt against what was actually built/verified. | N/A (documentation). |

---

## Range: Custom Fields — make it real (Phases 1-6, 2026-08-10 to 2026-08-11)

The Wave 2 audit's "next session's main event": Custom Fields was a definitions-only registry
with zero consumers; this range made it a real, working, end-to-end capability, then extended it
to the CLI/studio tooling that scaffolds future modules. Each phase has its own detailed
implementation-plan report under `reports/SCRIPE_CustomFields_Phase*_Implementation_Plan_*.md`
with full task-by-task breakdown, review findings, and fix rounds — this ledger entry is a
summary pointer, not a replacement for those. Design authority:
`reports/SCRIPE_CustomFields_Platform_Capability_Design_2026-08-10.md` (decisions D1-D8).

| # | Repo | Range / Commit | Date | Summary | Verification status |
|---|---|---|---|---|---|
| CF1 | SCRIPE-Backend + SCRIPE-Frontend | Phases 1-2 (platform core, id-plumbing) | 2026-08-10 | Value-storage table (`CustomFieldValue`), values API (`CustomFieldValuesController`, 3 routes), cross-module `IEntityTypeCatalog`/`IEntityExistenceChecker` registry (20 initial entity types across OrganizationCore/PartyKernel/Hrms). | Per phase reports; build/test gated, subagent-driven-development task reviews. |
| CF2 | SCRIPE-Frontend | Phase 3 (engine integration + inline add) | 2026-08-10 | `entityTypeKey` on `CrudConfig`, `GenericCrudView` renders/saves custom fields, inline "+ Add custom field" dialog (D8). Core→module boundary kept via a typed extension-point registry (`src/core/crud/customFieldsExtension.ts`). | 7 tasks, each reviewed (spec+quality), final whole-branch review + 1 fix wave, re-review clean. Two real Next.js Server/Client boundary build failures and one Critical spread-crash bug caught and fixed. |
| CF3 | SCRIPE-Frontend | Phase 4 (coverage sweep) | 2026-08-11 | `entityTypeKey` wired on the remaining 13 of 14 live screens (party-kernel 7, hrms 7 total minus Party People from Phase 3). Error-visibility fix so a custom-field save failure surfaces in the dialog instead of failing silently after a success toast. | 15 tasks (13 one-liners + error-visibility fix + build verification), each reviewed. |
| CF4 | SCRIPE-Backend | Phase 5 (catalog expansion) | 2026-08-11 | `IEntityTypeCatalog`/`IEntityExistenceChecker` added for 4 more modules (WorkManagement, FacilityOperations, ResourceSchedulingBooking, Identity — 11 new entity-type keys), plus 8 new permission entries for blackouts/maintenance-blocks. Entity inclusion/exclusion scoped against real enterprise precedent (Salesforce/Dynamics customizability conventions), not guessed. | 7 tasks, each reviewed. Found and fixed: an `internal`→`public` visibility mismatch, an English-in-Arabic-field permission text bug, and a two-part gap in `EntityExistenceRegistryCompletenessTests` that made it vacuously pass for all 11 new keys until fixed. |
| CF5 | SCRIPE-Dev-Tools | Phase 6 (generator/studio auto-wiring), `657f20e..9e3f8bc` (superproject), `SCRIPE-Dev-Tools` `657f20e..5d635eb` | 2026-08-11 | `scripe new-module`/`new-feature` register generated entities with the catalog by default (`--no-custom-fields` opt-out), matching Studio UI toggles on Create Module and Add Feature, and a symmetric `remove-feature` un-wire path (added in the final-review fix wave — none of the other 8 tasks had considered the inverse operation). | 9 tasks, each reviewed (4 needed one fix round each — real bugs: a missing `using` broke generated-code compilation, a DI-registration guard was all-or-nothing against 3 real modules that falsify that assumption, `entityTypeKey` was wrong on ~100% of default `new-module` invocations). Final whole-branch review (opus) found the `remove-feature` symmetry gap, fixed in one fix wave, re-reviewed clean. Task 9 ran real end-to-end verification: actual `scripe new-module`/`new-feature` + `dotnet build`/`next build` against the real product repos, full cleanup independently re-confirmed by a second agent. Surfaced 6 pre-existing, confirmed-unrelated bugs in the base generator (`task_7b03527b`) and one narrower same-family gap (`task_2649bb86`) — both spawned separately, not fixed in this range. |

| CF6 | SCRIPE-Frontend | Post-Phase-6 polish pass, `cf2afe0d..9e4379a5` | 2026-08-11 | User-requested "make it perfect" pass, design skills applied (`ui-ux-pro-max`, `impeccable`, `frontend-design`, `design-taste-frontend` — read against the codebase's real `--nx-*` design system, not the project's stale `PRODUCT.md` "purple/glassmorphic" description, per `impeccable`'s own "use what's there" guidance). Closed all 3 previously-deferred UX gaps: inline "+ Add custom field" dialog fully translated (was hardcoded English) and shows the real screen name instead of the raw entity-type key; the create/edit success toast and modal auto-close deferred until the whole save (entity + custom fields) actually succeeds, not just the entity's own save — new `deferSuccessEffects`/`deferSuccessToast` opt-in on `useCrudViewModel`/`useGenericMutations`, on by default for all 14 entityTypeKey screens, off (unchanged) for every other screen in the app. | Full suite 199/199 (35 files, up from 199 pre-existing + this pass's own new coverage), real production build clean. New direct test suite for the deferral mechanism plus 2 new generic-crud-view cases (edit-path success/failure, previously untested). |

**Range end state:** superproject HEAD `9e3f8bc` before CF6; `SCRIPE-Frontend` HEAD `9e4379a5` after CF6 (2 commits: dialog i18n/display-name, then the toast/close deferral fix). `SCRIPE-Backend`/`SCRIPE-Dev-Tools` untouched by CF6. Nothing pushed to a remote.

