# SCRIPE — Agent Handoff (current)

> Last updated: 2026-08-20 · Branch `scaling/wave2` on all three repos
>
> **Read §14 first** — Wave 6 is in progress, and §14.5 supersedes §6's P-1 and P-4 entries.
>
> **This supersedes the 2026-08-11 handoff entirely.** That handoff described the Custom Fields
> 6-phase *capability* initiative (platform core → id-plumbing → engine integration → coverage
> sweep → catalog expansion → generator auto-wiring) as closed, which it is. What it does not
> know about is the **Custom Fields value-type wave programme** that started afterwards and is
> the active mission. Its "no single detailed handoff doc is current" pointer is obsolete: the
> governing documents are named below.

---

## 1. Authority stack for this mission

1. `AGENTS.md` — repository governance.
2. `CLAUDE.md` — model adapter.
3. `reports/SCRIPE_CustomFields_Value_Type_System_Design.md` — **the design spec.** §8 is the
   wave table; §9 is the open-questions list; §4.3 is the value-type catalog.
4. `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` — **the status source of truth.** One section per
   closed work package, with real commit SHAs and real test counts.
5. The per-wave pre-plan ruling documents in `reports/` (see §5 below). Each is a numbered-ruling
   document with the same standing; later waves cite earlier rulings by number.

`CLAUDE.md` §3 is explicit that current phase status lives in the ledger, not in `CLAUDE.md`.
That applies here too: **read the ledger before assuming where this programme is.**

## 2. Global goal

Finish the CustomFields wave programme end to end, then plan — but do not implement — the next
major step. The user decided on **2026-08-18** (recorded in the ledger under "Product decisions —
user, 2026-08-18"):

- **PD-1** — execute **all six waves**, no pivot.
- **PD-2** — `Percent` stores **0–100**. A user typing `25` stores `25`.
- **PD-3** — `MultiSelect` uses a **child option table**.

## 3. Repository state

| Repo | Branch | HEAD | Verified state |
|---|---|---|---|
| Superproject `D:\01_PROJECTS\SCRIPE` | `scaling/wave2` | see `git log` | Reports + ledger + submodule pointers |
| `SCRIPE-Backend` | `scaling/wave2` | `785caa09` | **3002 passed / 0 failed** |
| `SCRIPE-Frontend` | `scaling/wave2` | `1d17db28` | **884 passed / 112 files**, `tsc --noEmit` clean |

Nothing is pushed. There is one pre-existing untracked empty file named `return` in the backend
repo root — it predates this programme, is not part of any change, and should be left alone.

### Build in this environment: the reference-assembly lock, and the way around it

`scripe build backend` and `scripe test backend` both fail here with
`CSC : error CS2012` on `Identity.Domain/obj/Debug/net10.0/refint/Identity.Domain.dll` — an editor
process holds a write handle on the reference assembly (Visual Studio 18 Insiders MSBuild nodes plus
a VS Code C# Dev Kit test host). `dotnet build-server shutdown` does **not** release it: those are
not the SDK's own nodes.

Do **not** kill the editor processes and do **not** force the build. Instead:

```bash
dotnet build -p:ProduceReferenceAssembly=false
dotnet test SCRIPE-Backend.sln --verbosity normal --filter "FullyQualifiedName!~API.IntegrationTests" --no-build
```

The first stops the compiler writing `refint/` at all; the second matches the invocation the CLI
itself uses (confirmed by reading `scripe-cli/dist/src/commands/run-tests.js` — same solution, same
verbosity, and the same integration-test exclusion the CLI applies when Docker is absent). Prefer
plain `scripe` once the lock is gone.

## 4. Where the programme actually is

| Wave | State |
|---|---|
| 0 — Stabilization | Complete |
| 1 — Domain rewrite | Complete **less Step 1.5 Part B** |
| 2 — Value-type handler contract | Complete (2.1, 2.2, 2.3a, 2.4-fallback, 2.5) |
| 3.1 — Tier A | Complete — `LongText`, `Date`-as-true-date, `DateTime`+zone, `MultiSelect` |
| 3.2 — Tier B batch 1 | Complete — `Email`, `Url`, `Phone`, `Percent`, `Rating` |
| 3.3 — Tier B batch 2 | Complete — `Currency`, `Duration`, `Time`, `Color` |
| **3.4 — Tier B batch 3** | **BLOCKED** — two missing security components |
| **3.5 — Platform option sets** | **BLOCKED** — a data model that was never designed |
| **4 — Entity reference** | **BLOCKED** — a missing security abstraction, plus a handler contract that cannot express the write path |
| 5 — Admin surfaces | **In progress.** 5.6, 5.4, 5.2 and 5.5 shipped (5.2 with a backend *and* a frontend fix round); **5.3 now sequenced AFTER Tier 1 FLS** per PD-4 (see §12); 5.1 blocked on P-4 |
| **Tier 1 — custom fields join field-level security** | **COMPLETE AND VERIFIED.** All seven slices shipped (`2485fc0c`, `6c12f92d`, `72f1a73c`, `b75fea21`, `5b4a0ca8`, `3ef8947e`, `785caa09`+`1d17db28`). Backend 2928 to 3002, frontend 844 to 884, 31 mutations all killed. See the ledger's TIER 1 closure section for what it deliberately does NOT claim. |
| 6 — Projections, migration, export | Pre-plan ruling written (superproject `dcc3790`) — partial proceed |

**17 value types shipped, up from 5.** Every migration additive across PostgreSql (primary),
SqlServer and Oracle.

### Step 1.5 Part B — the one hard stop

Part B is the `DROP COLUMN` contract migration. It is **gated on operations, not on code**: real
production row counts, a full flag rollout across all 55 entity types with a real soak period, a
defined "clean" reconciliation criterion, and Docker-capable execution of the never-run
integration suites. **It must never be executed autonomously.**

## 5. The ruling documents

| Document | What it settles |
|---|---|
| `SCRIPE_CustomFields_Wave1_Closure_Feasibility_Ruling.md` | A1–A17, adversarially verified |
| `SCRIPE_CustomFields_Wave2_Step2.5_Plan_Ready_Fact_Sheet.md` | Validator kinds, R1–R13 |
| `SCRIPE_CustomFields_Wave3.1_TierA_Pre_Plan_Analysis.md` | R1–R11 |
| `SCRIPE_CustomFields_Wave3.2_TierB1_Pre_Plan_Analysis.md` | R1–R7 |
| `SCRIPE_CustomFields_Wave3.3_TierB2_Pre_Plan_Analysis.md` | R1–R6 |
| `SCRIPE_CustomFields_Wave3.4_TierB3_Pre_Plan_Analysis.md` | **BLOCKED** ruling |
| `SCRIPE_CustomFields_Wave3.5_OptionSets_Pre_Plan_Analysis.md` | **BLOCKED** ruling |
| `SCRIPE_CustomFields_Wave4_EntityReference_Pre_Plan_Analysis.md` | **BLOCKED** ruling |
| `SCRIPE_CustomFields_Wave4_Q1_HRMS_Admin_StaffMember_Finding.md` | Closes design-spec §9 Q1 |
| `SCRIPE_CustomFields_Programme_State_and_Prerequisite_Backlog.md` | **P-1 … P-8** |
| `SCRIPE_CustomFields_Wave5_AdminSurfaces_Pre_Plan_Analysis.md` | Wave 5 PROCEEDS, partially |
| `SCRIPE_CustomFields_Wave6_Projections_Migration_Export_Pre_Plan_Analysis.md` | Wave 6 partial proceed, gate rewrite, one finding against closed work |
| `SCRIPE_CustomFields_FLS_Tier1_Pre_Plan_Analysis.md` | Tier 1 PROCEEDS, R1–R12, seven slices |
| `SCRIPE_FieldLevelSecurity_Write_Path_Finding.md` | **P0** — FLS enforces reads only, product-wide |
| `SCRIPE_Impersonation_FLS_Bypass_Finding.md` | **P0 — FIXED** (`3ef8947e`); its three adjacent items remain open |
| `SCRIPE_Compliance_Screen_Resource_Drift_Finding.md` | **P1** — two Compliance screens unreachable, FLS inert; OPEN |

## 6. The prerequisite backlog — P-1 through P-8

Eight components, each blocking at least one wave and belonging to no wave. Full detail in
`SCRIPE_CustomFields_Programme_State_and_Prerequisite_Backlog.md`.

P-1 per-record read authorization · P-2 media retrieval authorized per owning record ·
P-3 a server-side HTML sanitizer · P-4 a shared option-set entity · P-5 `Ownership` scoping ·
P-6 authoritative reference data · P-7 an authorization test harness · P-8 delete-event
propagation.

**Recommendation of record: hold these as a separate, explicitly-scoped programme with its own
review.** They are product-wide architecture and testing decisions that CustomFields merely
surfaced first. Attempting them inside a value-type wave would mean changing shared security
boundaries from a feature session — `CLAUDE.md` §10 forbids exactly that.

**P-7 deserves separate emphasis.** The API integration tests never exercise the ASP.NET
authorization pipeline; they construct controllers directly with a `TestCurrentUser` whose
`HasPermission` returns `true` unconditionally. **No existing integration test in any module can
prove any authorization behaviour.** That is true today, programme-independent.

## 7. Next safe action

**The row 5.3 question is ANSWERED — see PD-4/PD-5/PD-6 in the ledger and §12 below.**

1. ~~Build Tier 1.~~ **DONE — all seven slices, complete and verified.** See the ledger's
   "TIER 1 — COMPLETE AND VERIFIED" section, including what it deliberately does *not* claim.
2. **Row 5.3 is IN PROGRESS — planned, adversarially verified, slices 1–2 shipped.**
   Pre-plan with eighteen numbered rulings and two product decisions:
   `reports/SCRIPE_CustomFields_Wave5_Row5.3_VisibilityRules_Pre_Plan_Analysis.md`
   (superproject `b827231`).

   **The P-1 blocking claim was checked and is imprecise — 5.3 is NOT blocked by it.** P-1 is
   expensive because it requires inventing cross-module per-record *authorization* in six modules that
   have none, not because answers vary per record. Operand scope is the constraint that keeps P-1 out,
   and PD-8 restricts operands to same-record custom fields. See §1 of the pre-plan.

   | Slice | Repo | Commit | State |
   |---|---|---|---|
   | 1 — payload contract + pure evaluator | Backend | `a16104bb` | done, 11 mutations / 10 killed (1 inert) |
   | 2 — tenant-scoped rule repository | Backend | `bc2d2775` | done, 6 / 5 killed (1 inert here) |
   | 3 — write-side preserve | Backend | `76332e1d` | done, 7 / 7 killed |
   | 4 — read-side nulling + rules in the contract | Backend | `6308215c` | done, 11 / 11 killed |
   | 5 — rule CRUD + the R1/R3a/R6/R7/R8/R17 guards | Backend | `eeed48ce` | done, 24 / 24 killed |
   | 6 — reverse guards on UpdateCustomField | Backend | `7b276d4f` | done, 5 / 5 killed |
   | 7 — admin UI + client honouring the contract | Frontend | — | **ONLY SLICE REMAINING** |

   **Backend totals: 3002 → 3151 unit tests, zero failures.** `API.IntegrationTests` sits at
   132 failed / 139 passed throughout, unchanged and entirely Testcontainers "Docker is either not
   running" — environmental, no Docker in this environment.

   **What slice 7 has to consume**, all already on the wire:
   `EntityCustomFieldValueResponse.IsHidden` + `VisibilityRules` (the rules travel so a CREATE form can
   re-evaluate live — the server cannot, since it has no values yet);
   `BulkEntityCustomFieldValuesResponse.HiddenKeysByOwnerId` (per record, because a column exists once
   per result set while visibility varies per row); and the admin CRUD at
   `api/v1/custom-fields/visibility-rules` under the `custom-field-visibility-rules` permission
   resource.

   **Two rulings a successor must not re-derive, because both were found by attacking the design
   rather than by reading it:**

   - **R3a is mandatory and acyclicity does not substitute for it.** A rule's operand field may not
     itself be a rule target. Without that, post-merge evaluation silently discards a submitted value
     for a field that is visible in the committed record — worked two-edge counterexample in the
     pre-plan, on a rule graph that is a DAG. Single-pass evaluation is only *correct* under R3a, and
     the evaluator's own contract says so.
   - **R2c: rule reads must NOT copy `FieldVersionRepository`'s `AsNoTrackingIgnoreFilters()`.** It
     discards the tenant filter, and a rule carries its own nullable `TenantId`, so one tenant's rule
     on a global field's version would be applied to another tenant. Already implemented correctly in
     slice 2 with a multi-tenant test; named here because the wrong pattern is the one sitting next to
     it in the same folder.
3. **The product-wide FLS write-path fix** (`reports/SCRIPE_FieldLevelSecurity_Write_Path_Finding.md`)
   is a P0 with its own review, separate from Tier 1 and from any feature wave. It touches a shared
   security boundary, so it does not ride inside a wave commit.
4. Execute whatever the Wave 6 pre-plan ruling (superproject `dcc3790`) rules buildable — noting Tier 1
   ruling R9 puts a hard restriction requirement on rows 6.1 (search projection) and 6.4 (export).
5. Then stop and plan the next major step without implementing it, per `CLAUDE.md` §19.
6. 5.1 stays deferred behind P-4 throughout.

## 8. Working rules that have been earned the hard way

Each of these came from a real failure in this programme. They are not style preferences.

- **Mutation testing is the only proof a guard is real.** Six vacuous guards have been found this
  way — a green exit gate with missing branches, a dropped interface member, two false-green
  verdict paths, an assertion that silently became `X == X` when two signals were collapsed
  into one, and (row 5.2) a sentinel asserted against a fixture the test file wrote itself, over a
  builder that only passes its caller's array through. That fourth one was found only by reading
  across two tasks; neither agent erred alone. The sixth named in its own title the behaviour it
  failed to guard, and the hook that actually owned that behaviour had no test file at all — so
  **check that the module owning a property is the module being asserted against.**
- **Repo serialization: anything that builds or tests needs its repo to itself.** File-level
  ownership is not enough. Two agents may work concurrently only in *different* repos.
- **Never use migration file-count parity as a check.** SqlServer legitimately lacks
  `SnakeCaseNamingConventionCatchup` in 14 of 14 modules. Verify all 9 artifacts per migration
  (6 files + 3 snapshots) and grep additively: every hit for
  `DropTable|DropColumn|AlterColumn|RenameTable|RenameColumn|DropIndex` must be inside `Down()`.
- **`scripe test backend` is whole-solution (~90s), has no filter flag, and must not be piped** if
  you intend to read the exit code — without `pipefail` the pipeline reports the pipe's status.
  Use the `scripe` CLI for all backend build/migration/test work, never raw `dotnet`.
- **`<Label htmlFor>` is inert** against this codebase's `div role="combobox"` trigger. Assert
  accessible names with `getByRole(..., { name })`, never `getByLabelText`.
- **Oracle landmines:** it silently drops `HasFilter` from generated DDL; it has zero native
  `DateOnly` support; `VARCHAR2` is BYTE-semantic with no `NLS_LENGTH_SEMANTICS=CHAR` anywhere,
  while `CLOB` is character-measured; `TimeOnly` renders as `NVARCHAR2(48)`.
- **Hardcoded frontend gate counts to bump on any catalog change:**
  `formatCustomFieldValue.test.tsx:574` → `toHaveLength(17)`;
  `validatorKindRegistry.test.ts:47-48` → `toHaveLength(13)` twice;
  `valueTypeRegistry.test.ts:26-28`, `:57-179` → a full byte-for-byte `toEqual` snapshot of all 17.
- **`guides/workspace_custom_fields_guide.md` is edited by multiple concurrent sessions on the
  same day.** Re-read it immediately before editing.
- Never dispatch an agent with `isolation: "worktree"` on this project.
- Never start a dev server or browser preview to verify; code-read and tests only.
- **A missing agent completion record is not a missing commit.** Row 5.5's agent was reported
  `stopped` with an empty output file after the previous session's process exited; the work was
  committed and the tree was clean. Check `git log` in the child repo before re-doing anything.
- **`npx tsc --noEmit` is now CLEAN on the frontend and must stay that way.** It used to carry one
  error (a `vi.fn()` typing in `customFieldsExtension.fetchCount.test.tsx`), fixed in `7c427078`, so
  "count the errors and check none are yours" no longer applies — any error is now yours.
- **`TimezonePicker.test.tsx` was flaky under parallel full-suite load** (3 cases hitting the 15s
  timeout, passing on re-run) because the unmocked component enumerated every IANA zone in jsdom.
  Fixed in `36ab1622` by stubbing `Intl.supportedValuesOf` to a small multi-region set in the two
  suites that render it. If timeouts reappear there, look for a *new* unmocked render, not for the
  old flake.
- **A concurrent session works in these repos on the same day.** Three defects this session
  reported as out-of-scope were picked up and fixed by another session within the hour
  (`36ab1622`, `7c427078`), and it also committed superproject pointer moves (`11f923e`). Re-read
  `git log` in both the superproject and the child repos before writing any status claim — a count or
  a HEAD you measured an hour ago may already be stale.

## 9. Security rules — non-negotiable

- **Never reference Claude, Anthropic, or any AI tool** in commit messages, code, comments, or
  docs. No `Co-Authored-By` AI footers. Commits are team work.
- **Never commit API keys, secrets, tokens, or hardcoded credentials.** Env vars / secrets vault
  only. Assume the code could be public or audited.
- **P0 stop rule** (`CLAUDE.md` §10): cross-tenant access, auth or permission bypass, raw secret
  storage, secret logging, booking double allocation, financial corruption, migration data loss,
  youth-data exposure, protected media bypass, revoked device syncing. Fix or contain before
  dependent work. Never "continue and fix later."

## 10. Open items owned elsewhere

Six latent defects were surfaced during this programme's research and deliberately **not** adopted:
`OperatingPolicy.OpensAt/ClosesAt` as lexical `NVARCHAR2(48)` on Oracle (FacilityOperations);
`ApiKeyDailyStats` model/schema divergence after Wave 3.1's Core `DateOnly` branch (Integrations);
an unverified Oracle filtered-index assertion (Analytics); `ValueOptionId`'s `ClientSetNull` never
firing for a soft-deleted option (CustomFields, latent); `VALIDATION_MAX_LENGTH` unmapped in the
frontend error handler (Frontend); `<Label htmlFor>` inert for roughly 34 `GenericSelect` sites
outside CustomFields (Frontend).

Also open: `task_a8c1d1a9` — the Postgres integration suites that have never been executed, because
this environment has no Docker. They compile clean and are excluded from `scripe test backend` by
design; the run's per-project totals confirm their absence from the count.

## 11. Design-spec questions still open

§9 Q2 (reordering at scale — no move-to-position input, no alphabetical-sort toggle, no virtualised
list anywhere in the app), Q4 (inline-create rollback), Q5 (`identity.theme` /
`marketplace.applisting` have no `TenantId`; reference types must not target them until resolved),
and Q6 (option-set versioning against standards drift). Q1 and Q3 are closed.

## 12. Row 5.3 and field security — DECIDED (2026-08-19)

The question that used to sit here ("is field visibility security or presentation?") was answered by
the user, and the answer changed the shape of the work. Ledger: **PD-4, PD-5, PD-6**.

**Both tiers, in this order:**

1. **Tier 1 — real field-level security for custom fields.** The user pointed out that Identity
   already ships per-permission restricted fields: mark a field restricted for a permission, and its
   data comes back empty and the column disappears. Custom fields are to get exactly that. Pre-plan
   with twelve numbered rulings and a slice order:
   `reports/SCRIPE_CustomFields_FLS_Tier1_Pre_Plan_Analysis.md`.
2. **Tier 2 — row 5.3 `FieldVisibilityRule` as the conditional presentation layer**, on top of Tier 1
   and labelled as presentation, never as security.

**Three facts a successor must not re-derive:**

- **P-1 does NOT block Tier 1.** The row 5.3 research costed real hiding as blocked on P-1; that
  costing holds for *record-dependent* rules and is wrong for *permission-scoped field restriction*,
  whose answer varies per caller and field only. P-7 does bind, and it is why every Tier 1 guard must
  live in a handler or pipeline behavior — middleware guards cannot be proven by any test this repo
  can run.
- **`IEntityTypeRegistry.PermissionResource` is the missing link, and it already exists.** All three
  custom-field value handlers already resolve and enforce the host resource; the restriction lookup
  goes in the same place. No new mapping, no middleware change.
- **The value save is a full replace: absent means cleared.** So read-restriction shipped before
  write-enforcement silently destroys the values a restricted caller cannot see. Slice 2 before
  slice 3, always.

**Open, not assumed (Tier 1 ruling R10):** whether impersonation can launder a restriction away. The
token-issuance chain was located, not traced. If it can, that is a P0 in its own right.

## 13. Two open findings raised by Tier 1, neither owned by CustomFields

Both were found while closing Tier 1 and both are recorded rather than fixed, because each changes a
security boundary outside this package. Neither blocks slice 7.

**P0 — impersonation bypassed field-level security. FIXED** in `3ef8947e`, on the user's explicit
instruction. `reports/SCRIPE_Impersonation_FLS_Bypass_Finding.md` §10 records what shipped: a
target-privilege ceiling with three separate checks (no super-admin target for a non-super-admin; no
permission the caller lacks; at least as restricted as the caller, field for field, with a missing
entry treated as *less* restricted). The effective-identity model is untouched — that was the wrong
fix and the finding says why.

**Impersonation is now strictly downward**, which is a visible behaviour change: a workflow that
impersonated sideways or upward is now refused.

**Three adjacent items from §8 remain OPEN** and each is a separate handler: stop-impersonation does
not verify the original admin is still active (and mints a fresh 7-day refresh token regardless),
impersonation sessions sit outside the session-revocation net, and the FLS cache fails open on a DB
error.

**P1 — two Compliance screens are unreachable and their FLS is inert.**
`reports/SCRIPE_Compliance_Screen_Resource_Drift_Finding.md`. `DsrView` and `InventoryView` declare
`resource: "compliance"`; the backend registers `compliance_dsr` / `compliance_data_inventory`. The
`canView` fallback therefore resolves to a permission that does not exist, so every admin without a
wildcard grant gets the Lock empty state — including one correctly granted `compliance_dsr.view`.
Fenced by slice 5's cross-repo pin, which also proves these are the only two drifting screens.

---

## 14. Wave 6 — where it actually stands (2026-08-20)

**Read `reports/SCRIPE_CustomFields_Wave6_Execution_Report.md` before touching Wave 6.** Summary:

| Row | State | Commit |
|---|---|---|
| 6.6 definition audit trail | **COMPLETE (backend)** — scoped read over existing audit rows, zero migration | backend `7254cfaa` |
| 6.3 usage & impact + gated deletion | **COMPLETE (backend)** — data-integrity refusal framing | backend `0fd9ddc2` |
| 6.1 projections + indexes | **CLOSED WITH NO CODE** — the indexes it was told to ship already shipped in Wave 1 | — |
| R10 classification write path | **COMPLETE** — `Sensitivity` + `IsExportable` end to end, incl. admin UI | backend `500a3a0c`, frontend `f593aaf4` |
| 6.4 definitions export | **NEXT.** R10 was its blocker and is now done. | — |
| 6.5 schema import/export | Blocked on the `FieldGroup` natural-key fork (ruling R12) | — |
| 6.2 type-change migration job | Blocked on **P-9** (prior-value store) and **P-10** (publish handler) | — |

Superproject pointer: `1dcd0fb`. Backend **3256** unit tests green (1330 CustomFields);
frontend **934** across 116 files. The 132 `API.IntegrationTests` failures are one pre-existing
cause — Docker absent for Testcontainers — verified identical across all 132.

### 14.1 Frontend work outstanding for 6.6 and 6.3

Both rows are backend-only so far. Specified in §4.2 of the execution report; the two
non-obvious requirements:

- The usage panel **must** label its counts from `isPlatformWideScope`, not assume. For a
  platform-owned field the caller-scoped and platform-wide totals differ by orders of magnitude and
  nothing about the number reveals which was returned.
- The delete-confirmation dialog **must** gate on `wouldDestroyDataOnDelete`, not re-derive the
  condition from the counts. That flag and the server's refusal are decided by one expression, so
  reading the flag makes them impossible to disagree.

### 14.2 API behaviour change already shipped

`DELETE /custom-fields/{id}` now returns **409 `ENTITY_HAS_DEPENDENT_CHILDREN`** when the definition
still holds values. Pass `?force=true` to proceed. A client that treats the 409 as an error rather
than a prompt will look broken.

### 14.3 Three bugs found and fixed while doing this — all the same shape

**Trailing optional positional parameters.** Adding one compiles everywhere, so nothing points at the
call site that needs updating.

1. **The controller never forwarded `request.OptionsAr`** to either command. Every Arabic option
   label a user typed was discarded server-side, silently, with the Wave 5 bilingual-options feature
   otherwise appearing to work.
2. **`CustomFieldMappingRule` stopped at `ValidatorParam`**, so every response property after it
   returned its DEFAULT rather than the stored value.
3. **`CustomFieldMapper.toEntity` (frontend) never copied `optionsAr`**, so the entity came back
   undefined after every round trip and the edit form cleared the labels on the next save.

Three new test files now pin these structurally rather than per-property:
`CustomFieldsControllerCommandMappingTests` (sends a distinct value in every property, compares the
captured command by reflection — **this is the one that catches the real bug shape**),
`CustomFieldPropertyForwardingTests` (weaker type-shape pins), and
`customFieldMapper.completeness.test.ts` (walks the real JSON → model → entity path).

**When adding a property to any CustomField DTO, check all four hops:** request → command →
handler/entity → mapping rule → response, plus the frontend JSON → model → mapper → entity →
initial-values. The tests above will now fail if you miss one, but knowing why is faster than
reading the failure.

### 14.4 Three Core-owned findings recorded, none adopted

- **`AuditLog.EntityId` is NOT encrypted, and its own doc comment says it is.** Load-bearing: an
  implementer who believes the comment concludes history-by-entity-id is impossible.
- **In split deployment mode, entity-change auditing does not happen for any module but Identity.**
  `AuditService.WriteLogAsync` skips the write when no `IAuditDbContext` is registered, and only
  Identity registers one. Latent in the monolith; compliance-relevant the moment the product splits.
- **A soft delete is audited as an `Update`, never a `Delete`** (D-1, confirmed at HEAD). Grouping a
  history on `EventType == "Delete"` shows nothing.

### 14.5 The prerequisite backlog has been re-priced

**`reports/SCRIPE_CustomFields_Prerequisite_Programme_P1_P4.md` supersedes the P-1 and P-4 entries in
§6 of this handoff and in the consolidated backlog.**

- **P-1 is much smaller than recorded.** Its old text said building it means inventing per-result
  authorization "stricter than anything this product enforces on any read path today" — that clause
  is false, and it was the blocker. `IDataScopeService` is live and already applied on read paths
  including `ExportAuditLogsQueryHandler`. Row 6.6's own handler is a worked example.
- **P-4 is larger than recorded.** The hard part is the version model, not the aggregate, and it
  absorbs P-5.
- **P-2 is larger:** `MediaFile` has no owning-record reference at all, so it is a missing link, not
  a missing check.
- **P-3 stands**, with the coupling named: the sanitizer and the `InputSanitizationMiddleware`
  carve-out must ship in one commit, or every existing value type loses its only global XSS guard.
- **Recommended order: P-1 → P-3 → P-4 → P-2.**
- **P-8 is no longer a missing architecture** — a transactional outbox is live (Wave 4 supersede
  ruling). **P-7 remains the largest unaddressed item** and is product-wide.

### 14.6 Wave 6 is NOT closable, and three rows being done does not change that

Its gate is about row 6.2's type-change job, and the fourth clause — *"restores the prior state
exactly"* — needs **P-9**, a prior-value store that does not exist on any provider. The standing
check adopted from the pre-plan's §4 (verify each gate clause individually, with evidence per clause)
is applied explicitly in §5 of the execution report. Do not report Wave 6 complete because its rows
are.

---

## 15. P-1 and P-3 executed (2026-08-20)

See the ledger entry appended the same day for the full record. Three points a next agent must not
rediscover:

1. **P-1 was mostly already built.** `IEntityTypeRegistry` carries every entity type's
   `PermissionResource`, and `IEntityExistenceRegistry` already dispatches per-module by key with 14
   modules implementing `IEntityExistenceChecker`. Only the paged/searchable half was missing. Read
   those two files before designing any cross-module read seam.
2. **The prerequisite programme document now contains two corrections to itself** (§1.2 and §3.2b).
   Both supersede the surrounding prose. §1.1 and §3.2 are kept for provenance, not as current truth.
3. **`InputSanitizationOptions.HtmlBearingRoutes` is a contract, not configuration.** An entry there
   removes the middleware's protection from that field, so it is only correct when the owning handler
   calls an allowlist sanitizer on it. Never add an entry without checking the handler.

**Still open after this session:** P-4 (+P-5), P-2, row 6.5's contract migration, schema IMPORT,
P-10, P-9, then row 6.2 and the Wave 6 gate. The rich-text carve-out stays deferred until the value
type exists.
