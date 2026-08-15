# Custom Fields Phase 4 — Coverage Sweep + Error-Visibility Fix — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn on custom fields for the 13 remaining screens whose entity-type keys already exist (Party People was Phase 3's exit gate), and close the one carry-forward risk from Phase 3 before a second screen can hit it silently.

**Architecture:** No new architecture — this phase is pure application of Phase 3's already-built, already-reviewed engine. 13 of the 14 tasks are the literal one-line integration Phase 3 was designed to enable. The 14th task closes the "error thrown after modal already closed" gap flagged by Phase 3's final review (`reports/SCRIPE_CustomFields_Platform_Capability_Design_2026-08-10.md` §6 Phase 3, and this session's handoff doc §7 item 1).

**Tech Stack:** Next.js/React/TypeScript frontend only. No backend changes.

## Global Constraints

- No cross-module imports — unchanged from Phase 3, not touched by this phase's changes.
- No backend changes. If a step seems to need one, stop and flag it.
- Verification gate is `scripe build frontend` (this phase touches frontend only). Do not run `scripe test`, `scripe db update/seed/reset`, or start a preview/dev server — same standing instruction as Phase 3, still in force. Write unit tests where a task specifies them; don't execute the suite or block on it.
- Commit messages: no Claude/Anthropic references, no `Co-Authored-By` with an AI tool name.

---

### Tasks 1–13: One-line `entityTypeKey` wiring

Each task is identical in shape to Phase 3 Task 6 (Party People, already shipped) — add one line to an existing `CrudConfig` object literal, immediately after its `resource:` line. All 13 files were located and verified this session: normal, complete `createFields`/`editFields`, no `entityTypeKey` present yet, no anomalies beyond a few files having an unrelated trailing `customTableProps` block (server-side sort) that this change does not touch.

Each of Tasks 1–13 is its own commit, its own task review, per the established rhythm — even though every one is a single line, each is an independent, mergeable unit and gets the same rigor as everything before it in this plan (task right-sizing note: these are NOT folded into one mega-task, because a reviewer must be able to independently confirm each specific screen's wiring against its own real file, not trust a batch).

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/party-kernel/party-kernel/party/src/presentation/views/PartyListView.tsx:40`
- Modify: `SCRIPE-Frontend/src/modules/party-kernel/party-kernel/party-organization/src/presentation/views/PartyOrganizationListView.tsx:35`
- Modify: `SCRIPE-Frontend/src/modules/party-kernel/party-kernel/party-role/src/presentation/views/PartyRoleListView.tsx:57`
- Modify: `SCRIPE-Frontend/src/modules/party-kernel/party-kernel/party-relationship/src/presentation/views/PartyRelationshipListView.tsx:49`
- Modify: `SCRIPE-Frontend/src/modules/party-kernel/party-kernel/contact-point/src/presentation/views/ContactPointListView.tsx:53`
- Modify: `SCRIPE-Frontend/src/modules/party-kernel/party-kernel/merge-candidate/src/presentation/views/MergeCandidateListView.tsx:55`
- Modify: `SCRIPE-Frontend/src/modules/hrms/hrms/staff-member/src/presentation/views/StaffMemberListView.tsx:30`
- Modify: `SCRIPE-Frontend/src/modules/hrms/hrms/employment-record/src/presentation/views/EmploymentRecordListView.tsx:31`
- Modify: `SCRIPE-Frontend/src/modules/hrms/hrms/staff-assignment/src/presentation/views/StaffAssignmentListView.tsx:31`
- Modify: `SCRIPE-Frontend/src/modules/hrms/hrms/staff-competency/src/presentation/views/StaffCompetencyListView.tsx:31`
- Modify: `SCRIPE-Frontend/src/modules/hrms/hrms/qualification/src/presentation/views/QualificationListView.tsx:30`
- Modify: `SCRIPE-Frontend/src/modules/hrms/hrms/certification/src/presentation/views/CertificationListView.tsx:30`
- Modify: `SCRIPE-Frontend/src/modules/hrms/hrms/staff-availability/src/presentation/views/StaffAvailabilityListView.tsx:42`

**Interfaces:** none — consumes `CrudConfig.entityTypeKey?: string`, already built and shipped in Phase 3.

For each file, at the line number given (immediately after the existing `resource: "..."` line inside the `CrudConfig` object literal), insert:

| Task | File | Insert after `resource:` line |
|---|---|---|
| 1 | `PartyListView.tsx` | `entityTypeKey: "party.party",` |
| 2 | `PartyOrganizationListView.tsx` | `entityTypeKey: "party.organization",` |
| 3 | `PartyRoleListView.tsx` | `entityTypeKey: "party.role",` |
| 4 | `PartyRelationshipListView.tsx` | `entityTypeKey: "party.relationship",` |
| 5 | `ContactPointListView.tsx` | `entityTypeKey: "party.contact-point",` |
| 6 | `MergeCandidateListView.tsx` | `entityTypeKey: "party.merge-candidate",` |
| 7 | `StaffMemberListView.tsx` | `entityTypeKey: "hrms.staff-member",` |
| 8 | `EmploymentRecordListView.tsx` | `entityTypeKey: "hrms.employment-record",` |
| 9 | `StaffAssignmentListView.tsx` | `entityTypeKey: "hrms.staff-assignment",` |
| 10 | `StaffCompetencyListView.tsx` | `entityTypeKey: "hrms.staff-competency",` |
| 11 | `QualificationListView.tsx` | `entityTypeKey: "hrms.qualification",` |
| 12 | `CertificationListView.tsx` | `entityTypeKey: "hrms.certification",` |
| 13 | `StaffAvailabilityListView.tsx` | `entityTypeKey: "hrms.staff-availability",` |

- [ ] **Step 1 (per task): Add the one line** at the exact location given, matching `PartyPersonListView.tsx`'s existing shape exactly (`resource: "...",` then `entityTypeKey: "...",` then `columns: [...]`).

- [ ] **Step 2 (per task): Verify no other line in the file changed**

Run: `git diff -- <file>`
Expected: exactly one line added, nothing else touched.

- [ ] **Step 3 (per task): Commit**

```bash
git add <file>
git commit -m "feat(<module>): enable custom fields on the <Screen> form"
```

(Use the real module/screen name per task, e.g. `feat(party-kernel): enable custom fields on the Parties form`.)

---

### Task 14: Close the error-visibility gap before a second screen depends on it

Phase 3's final review found: when `entityTypeKey` is set and a create succeeds but has no id to save custom values against, `GenericCrudView` throws a clear error — but on a screen using the standard `useCrudViewModel`, the create modal closes and a success toast fires the moment the mutation's own promise resolves, *before* the thrown error can reach `GenericForm`'s error display. Not reachable today (Party People's `createItem` reliably returns `{ id }`), but real for the next screen whose viewmodel doesn't. This phase adds 13 more screens — a good moment to close this before it's needed, not after.

**Files:**
- Read first (do not modify): `SCRIPE-Frontend/src/core/crud/hooks/useCrudViewModel.ts`, `SCRIPE-Frontend/src/core/crud/hooks/useGenericMutations.ts`, `SCRIPE-Frontend/src/core/crud/components/generic-crud-view.tsx` (the create-submit wrapper built in Phase 3 Task 4, since fixed in Phase 3's final fix wave — read the CURRENT state, not the version described in the design doc, to get exact line numbers)
- Modify: `SCRIPE-Frontend/src/core/crud/components/generic-crud-view.tsx`
- Test: extend `SCRIPE-Frontend/src/core/crud/components/generic-crud-view.customfields.test.tsx`

**Interfaces:**
- Consumes: the existing `onCreateSuccess` callback path in `useCrudViewModel`/`useGenericMutations` (read, do not modify — this hook is used by every create/update flow app-wide; Phase 3's final review explicitly flagged changing it as too broad a blast radius for that fix wave).
- Produces: no new exported interface — this is a containment fix within `GenericCrudView`'s own create-submit wrapper.

**The actual problem, precisely:** `useCrudViewModel`'s `createMutation` fires `onCreateSuccess` (which closes the modal and shows the success toast) as soon as the mutation's promise resolves — and that promise is `services.create(data)`, the SCREEN's own create call. `GenericCrudView`'s wrapper `await`s that same call, then does more work afterward (`await saveValues(...)`) — but by the time that later `await` runs or throws, the mutation has *already* fired its own `onSuccess` internally, because `viewModel.createItem(entityData)` in the wrapper is a *second*, independent call into the same `createMutation.mutateAsync`, whose internal `onSuccess` already ran before `viewModel.createItem`'s promise even returns to the wrapper.

**The fix, without touching the shared hook:** `GenericCrudView` cannot change when `useCrudViewModel`'s internal `onSuccess` fires without editing that shared file (ruled out per the final review's own scoping). What it *can* do is stop relying on the automatic close-and-toast for the `entityTypeKey` path specifically, and drive the close/toast itself only after `saveValues` has actually settled:

1. Read `config?.entityTypeKey` inside the create modal's `onSubmit` wrapper (already there from Phase 3).
2. When `entityTypeKey` is set, do NOT let this submission rely on `createMutation`'s own `onCreateSuccess`-driven modal close. Instead: after `createItem` resolves and `saveValues` either succeeds or is correctly skipped (no custom values to save), explicitly call `viewModel.setIsCreateModalOpen(false)` yourself from the wrapper — matching what `onCreateSuccess` would have done, but sequenced *after* the custom-field save, not before it.
3. When `saveValues` throws (the missing-id case, or any other failure), do NOT close the modal — let the thrown error propagate up to `GenericForm`'s existing `catch`/`setServerError`, which is only reachable while the dialog is still open.
4. This means for an `entityTypeKey` screen, the automatic toast-and-close still fires from the mutation's own `onSuccess` (unavoidable without touching the shared hook) — but the modal being *also* explicitly told to stay open on failure, and the error surfacing on a dialog the user can still see (even though a "created" toast already showed) is a real improvement over today's fully-silent loss. Note this in a comment: full correctness (suppressing the premature toast) needs `useCrudViewModel` changes, tracked separately, not this phase.

- [ ] **Step 1: Read the three files above in full** to get exact current line numbers — Phase 3's final fix wave already modified `generic-crud-view.tsx` after the design doc was written, so line numbers there have shifted since any earlier reference.

- [ ] **Step 2: Write a failing test**

Add to `generic-crud-view.customfields.test.tsx`, using the same `makeViewModel`/`registerFakeCustomFieldsExtension` helpers already in that file:

```typescript
it("keeps the create modal open and does not swallow the error when saveValues fails after createItem succeeds", async () => {
  const extension = registerFakeCustomFieldsExtension();
  vi.mocked(extension.saveValues).mockRejectedValueOnce(new Error("Custom field values could not be saved"));
  const vm = makeViewModel();
  const config: CrudConfig<{ id: string }> = {
    titleKey: "t", subtitleKey: "s",
    columns: [{ key: "id", label: "Id" }],
    createFields: [{ name: "firstName", label: "First Name", type: "text" }],
    entityTypeKey: "party.person",
  };

  render(<GenericCrudView viewModel={vm} config={config} />);
  await waitFor(() => expect(screen.getByLabelText("Nationality")).toBeInTheDocument());
  fireEvent.change(screen.getByLabelText("First Name"), { target: { value: "Jane" } });
  fireEvent.change(screen.getByLabelText("Nationality"), { target: { value: "Egyptian" } });
  fireEvent.click(screen.getByText("common.save"));

  await waitFor(() => expect(vm.createItem).toHaveBeenCalled());
  // The modal-close call driven by this wrapper must NOT fire when saveValues rejects.
  await waitFor(() => expect(screen.getByText(/could not be saved/i)).toBeInTheDocument());
  expect(vm.setIsCreateModalOpen).not.toHaveBeenCalledWith(false);
});
```

You will need to add `setIsCreateModalOpen: vi.fn()` to `makeViewModel`'s defaults if it is not already there (it likely is not, since nothing exercised it directly before this task) — check the current fixture and add it if missing, matching the other `vi.fn()` defaults already present.

- [ ] **Step 3: Run test to verify it fails**

Run: `cd SCRIPE-Frontend && pnpm vitest run src/core/crud/components/generic-crud-view.customfields.test.tsx`
Expected: FAIL — today's code has no explicit `setIsCreateModalOpen` call in the wrapper at all, and `GenericForm`'s error display for a rejected `saveValues` may or may not currently render depending on whether the modal already closed out from under it — read the actual current failure message before writing the fix, don't assume.

- [ ] **Step 4: Implement the fix** in `generic-crud-view.tsx`'s create-submit wrapper (the exact function built in Phase 3 Task 4, since modified in Phase 3's final fix wave) — per the precise description above. Keep the change contained to that one wrapper function; do not touch `useCrudViewModel.ts` or `useGenericMutations.ts`.

- [ ] **Step 5: Run test to verify it passes, then the full directory**

Run: `cd SCRIPE-Frontend && pnpm vitest run src/core/crud/components/`
Expected: all tests pass, including every pre-existing one — this touches the same wrapper Phase 3 already hardened twice, so a full-directory regression run is not optional here.

- [ ] **Step 6: Commit**

```bash
git add SCRIPE-Frontend/src/core/crud/components/generic-crud-view.tsx SCRIPE-Frontend/src/core/crud/components/generic-crud-view.customfields.test.tsx
git commit -m "fix(core): keep create modal open on custom-field save failure instead of closing silently"
```

---

### Task 15: Build verification

- [ ] **Step 1:** Run `scripe build frontend`. Expected: clean, all routes generated, matching Phase 3's own verified-clean baseline.
- [ ] **Step 2:** Report pass/fail. Do not run `scripe test`/`scripe db *`/start a preview server, per this phase's constraints.
