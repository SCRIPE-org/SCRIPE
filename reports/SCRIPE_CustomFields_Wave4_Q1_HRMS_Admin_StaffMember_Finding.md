# CustomFields Wave 4 — Design-Spec §9 Q1 Answered: HRMS Already Models Admin ↔ StaffMember

> **Type:** Blocking-question resolution. Answers open question 1 in
> `reports/SCRIPE_CustomFields_Value_Type_System_Design.md` §9, which that spec states
> **must be answered before Wave 4**.
>
> **Date:** 2026-08-18 · **Method:** read-only code investigation (opus), every claim
> file:line cited. No build, no test, no edit — another agent held the repo at the time.
>
> **Verdict: YES, with high confidence.** Wave 4's *premise* survives; Wave 4's *worked
> example* does not.

---

## 1. The answer

`StaffMember.IdentityUserId` (`Hrms.Domain/Entities/StaffMember.cs:21`) is an explicit,
tenant-scoped, revocable soft link from an HRMS staff record to an Identity actor. It is
not nominal:

- **Validated on write, failing closed.** `CreateStaffMemberCommandHandler.cs:64-97`
  decrypts the id, calls `_adminReader.GetByIdAsync(tenantId, ...)` at `:85`, falls back
  to `_userReader.GetByIdAsync` at `:88`, and returns `NotFound` at `:91`. Same shape in
  `UpdateStaffMemberCommandHandler.cs:56-92`.
- **Schema-hardened.** Migrated `string` → `Guid?` with a defensive null-out of
  unparseable rows: `Hrms.Infrastructure/Migrations/SqlServer/20260803130001_ConvertStaffMemberIdentityUserIdToGuid.cs:14-40`,
  plus PostgreSql and Oracle twins.
- **Tested for the Admin case by name.**
  `tests/Hrms.Application.Tests/Commands/CreateStaffMemberCommandHandlerTests.cs:76` —
  `Handle_ShouldAssignIdentityUserId_WhenAdminExistsInCallersTenant`.
- **Surfaced in the UI.** `StaffMemberListView.tsx:69-70` (linked/not-linked badge),
  `:88-101` / `:139-143` (a `server-select` picker querying both `/v1/Admins` and
  `/v1/Users`, merged and tagged `kind` in `StaffMemberService.ts:80-120`). Shipped as F-86.
- **Architecturally sanctioned.** `reports/system-recovery/stage4/ArchitectureBoundaries.md:267-274`
  lists "Hrms reads Identity" as one of six approved cross-module reader relationships.

**The absence of a foreign key proves nothing and must not be cited as counter-evidence.**
`AGENTS.md` §6.1 forbids cross-module FKs outright, and `StaffMember.cs:8` states the
compliance directly: *"Links to an Identity actor by stable ID only (no cross-module
FK/navigation)."* The missing FK is the rule being followed.

**The blueprint did not forbid this relationship — it specified its shape.**
`SCRIPE_Ultimate_Master_Blueprint.md:357` says *"StaffMember is not automatically an Admin
or User"*, and `:358` requires that identity links be *"explicit, revocable, tenant-scoped,
and auditable."* `IdentityUserId` is exactly that link. Finding F-48
(`SCRIPE_System_Recovery_Master_Ledger.md:1559-1564`, `1628-1639`) is a recorded decision to
**keep and strengthen** it, having explicitly ruled it "a real gap, not deliberate design."

**Direction matters.** The relationship exists in data, is enforced on write, and is
surfaced — but **only from the StaffMember side**. `AdminResponse.cs` carries no staff
field; grep for `staff` under `SCRIPE-Frontend/src/modules/admin/identity/` returns zero
hits; no query handler, spec or repository method resolves a StaffMember *from* an
IdentityUserId.

---

## 2. What this means for Wave 4

**An `EntityReference` custom field on `identity.admin` targeting `hrms.staff-member` is
the WRONG mechanism for this relationship.** HRMS owns it, writes it, and validates it
tenant-scoped. A custom field would create a second, independently-writable store of the
same fact with no reconciliation — and because it would be editable from the Admin form
while HRMS's copy is editable from the staff form, the two diverge on first use. That is
precisely the second-source-of-truth failure the design spec warns about, arriving by the
exact route the spec predicted.

The spec's own stated alternative is correct: **surface the existing HRMS relationship on
the Admin form.** That is real backend work, not configuration — see §3.

**Scope consequence, stated precisely: Wave 4's premise is intact; its worked example is
not.** `EntityReference` as a capability is untouched by this finding. What breaks is that
Admin↔StaffMember is used as the illustrative pair throughout the spec's §8 — the
allowed source→target matrix (`:437`) and the whole inline-create discussion (`:443-445`,
built around "a Staff Member has HRMS onboarding fields that don't fit a listbox row").
**Those passages need a different example pair before Wave 4 implements them as written,
and any Wave 4 step whose acceptance criteria name this pair must be restated.**

**Explicitly still legitimate:** `EntityReference` fields targeting `hrms.staff-member`
from sources that do *not* already own an identity link — a Booking, a WorkItem, a Course
— are unaffected by this verdict.

---

## 3. Three new findings this investigation surfaced, each needing its own decision

**N1 — `IEntityLookupProvider` does not exist.** The design spec calls it "the real gate"
for reference targets (`SCRIPE_CustomFields_Value_Type_System_Design.md:434`). Grep returns
**zero occurrences anywhere in `src/`**. This is expected — it is Wave 4.1's deliverable —
but it means Wave 4 starts from nothing on its central abstraction, not from a partial
implementation.

**N2 — `IdentityUserId` is undiscriminated, and this is a pre-existing design weakness.**
It is a bare `Guid?` with no column recording whether the target is an Admin or a User. The
handler resolves it by *trying* `IAdminReader` and falling back to `IUserReader`
(`CreateStaffMemberCommandHandler.cs:85-93`); the frontend re-derives the kind at search
time; **the kind is never persisted.** So "show this Admin's linked staff member" cannot be
answered by a plain equality lookup — it also has to assert the row's target is an Admin
rather than a User that happens to share a GUID space. Any "just surface it on the Admin
form" fix inherits this ambiguity. Needs a decision before anything is built on top.

**N3 — the reverse lookup is not cheap, and its cardinality is undefined.** There is no
index on `StaffMembers.IdentityUserId` (`StaffMemberConfiguration.cs:14` indexes `TenantId`
only; confirmed in `SqlServerHrmsDbContextModelSnapshot.cs:584-586, 626`). And nothing
prevents two StaffMembers pointing at the same Admin. Surfacing the relationship on the
Admin form therefore needs: a reverse resolver following the established
`Core.Application.Abstractions` reader pattern, an index (a migration across all three
providers), and a cardinality ruling.

---

## 4. Status

**Design-spec §9 open question 1 is CLOSED.** Wave 4 is unblocked to plan, with the
correction in §2 applied. §9 questions 2, 4 and 6 remain open and are unaffected by this
finding.
