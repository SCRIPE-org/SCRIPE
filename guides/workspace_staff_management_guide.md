# Staff Management Workspace

## What this is

The Staff Management workspace (backend key `hrms`) is where a tenant manages its own staff roster — coaches, instructors, front-desk staff, and other employees — as HR/operational records: identity, employment history, org-unit assignments, skills, credentials, and weekly availability. This is not the platform's own Admin accounts (that's the Administration workspace); a Staff Member here is a tenant's employee record, which can optionally be linked to a real login but isn't one itself. As of a workspace regroup done this session, this workspace also owns **Work Items**, a general-purpose task/follow-up tracker that can attach to any record anywhere in the system. Work Items lives here — rather than on its own — because no dedicated "Operations" workspace exists yet and HRMS was judged the closest operational fit.

## Sections at a glance

| Section | What it's for | Who typically uses it |
|---|---|---|
| Staff Members | The core roster — name, contact info, job title, active flag, and an optional link to a login (Identity Admin/User) | HR/ops admin onboarding or maintaining tenant staff |
| Employment Records | Employment type plus a start/end date window for a staff member | HR admin tracking employment history |
| Staff Assignments | Assigns a staff member to an organization unit for a validity period | Ops admin managing where staff are deployed |
| Staff Competencies | Skills/competencies a staff member holds, with a level | HR/training admin tracking capability |
| Qualifications | Academic/professional qualifications — title, institution, awarded date | HR admin maintaining credential records |
| Certifications | Issued certifications with issuer, issue date, and optional expiry | HR/compliance admin tracking certification currency |
| Staff Availability | Recurring weekly available time windows per staff member, per day | Ops/scheduling admin recording who's available when |
| Work Items | General task/follow-up tracking, optionally attached to any record in the system and assignable to a tenant admin | Any tenant admin doing ops/follow-up work (API requires an Admin principal — see "How it actually works") |

(Order matches the workspace's own left-nav groups: `hrms-group` then `work-management-group`, `HrmsMenuProvider.cs:46-118` and `WorkManagementMenuProvider.cs:60-74`.)

## How to use it (user guide)

### Staff Members (`/hrms/staff-members`)
This is the core roster and the record everything else in this workspace hangs off of. Creating one asks for **First Name**, **Last Name** (both required), optional **Email** and **Job Title**, an **Active** toggle, and an optional **Linked User Account** — a search-and-pick field that looks up an existing Identity Admin or User by name/username/email, so this staff profile can be tied to a real login. Leave it blank for a staff member with no system login (e.g., a part-time coach who never signs in). The list shows a **Linked**/**Not Linked** badge for that field rather than a raw id — see "How it actually works" for why that's a deliberate choice, not an oversight. Editing works the same way as creating; deleting is a soft delete, gated by its own permission.

### Employment Records (`/hrms/employment-records`)
Records an employment window for a staff member: **Staff Member ID**, **Employment Type** (free text — e.g. "Full-time," "Part-time," "Contract"; there's no fixed list), a required **Start Date**, and an optional **End Date** (leave blank while employment is ongoing).

### Staff Assignments (`/hrms/staff-assignments`)
Assigns a staff member to an organization unit for a period: **Staff Member ID**, **Organization Unit ID**, **Assignment Type** (free text, e.g. "Primary," "Cover"), a required **Valid From**, and an optional **Valid To** for an open-ended assignment.

### Staff Competencies (`/hrms/staff-competencies`)
Records a skill a staff member holds: **Staff Member ID**, **Competency Name**, and **Level** (also free text — e.g. "Beginner"/"Advanced" or a certification tier; the workspace doesn't constrain it to a fixed scale).

### Qualifications (`/hrms/qualifications`)
Academic/professional qualifications: **Staff Member ID**, a required **Title** (e.g. "BSc Sports Science"), an optional **Institution**, and an optional **Awarded On** date.

### Certifications (`/hrms/certifications`)
Certifications a staff member holds: **Staff Member ID**, a required **Name**, optional **Issuer**, a required **Issued On** date, and an optional **Expires On** date (leave blank for a certification that never expires).

### Staff Availability (`/hrms/staff-availabilities`)
A recurring weekly schedule, one row per day: **Staff Member ID**, **Day of Week** (0 = Sunday through 6 = Saturday), **Start Time**/**End Time** (24-hour "HH:mm," typed as plain text — not a time-of-day picker widget), and an **Available** toggle. To describe a full week you create up to seven rows, one per day you need a window recorded for.

Across all six sections above, **Staff Member ID** (and **Organization Unit ID** on Staff Assignments) means the target record's own id string — not a human-readable name — and every one of these six forms is a plain text box for it, not a search picker the way Staff Members' own Linked User Account field is. See "Known gaps" for what that means in practice and why.

### Work Items (`/work-items`)

This section is functionally distinct from the rest of the workspace — it isn't about staff at all, and reaching its API requires an Admin principal (it's gated `[AdminOnly]`, unlike the other seven controllers). A Work Item is a generic task/follow-up: a required **Title**, optional **Description**, **Status** (To Do / In Progress / Blocked / Done / Cancelled), **Priority** (Low / Normal / High / Critical), and an optional **Due Date**. Two more fields are where it gets genuinely confusing, so it's worth being precise:

- **Owner** (**Owner Type** + **Owner Record ID**) answers *"what is this task about?"* — an optional link to one existing record anywhere in the system, e.g. a specific Staff Member or a specific Party. You set it by typing a registered type key into **Owner Type** (e.g. `hrms.staff-member`, `party.person`) and that record's id into **Owner Record ID**. Leave both blank for a standalone task that isn't about any particular record. Owner is **set once at creation and can't be changed afterward** — the edit form doesn't offer either field at all.
- **Assigned To** answers *"who is doing this task?"* — a person, picked from a real search box (type a name, username, or email; pick from the results), not typed by hand. It's optional, and unlike Owner, it stays editable after creation.

These two are independent and often point at completely different things: a task can be *about* a Staff Member (Owner) while being *assigned to* a completely different person who has to chase it up (Assigned To). The app's own field captions say this directly — Owner: *"What this task is about — an existing record such as a person or booking. Leave blank for a standalone task."* Assigned To: *"Who is responsible for doing this task. Search by name to find a tenant admin."*

**The Assigned To picker is a real, working search-and-pick field today.** Search by name, username, or email and pick a match — it no longer requires you to already know and type someone's raw id by hand. It searches tenant admins (see "Known gaps" for a caveat on that scope).

**Can I assign a Work Item to a whole team or role instead of one person?** No, not today. There is no group/role assignment anywhere in Work Items — the assignee field only ever names one individual, and no schema exists for "assign to a role" or "assign to a team." If that's needed, it doesn't exist yet and would require new data-model work — see "Known gaps."

```mermaid
flowchart LR
    WI["Work Item"]
    OWNER["Owner<br/>OwnerEntityTypeKey + OwnerEntityId<br/>optional · set once at create"]
    ASSIGNEE["Assigned To<br/>AssignedToId<br/>optional · editable anytime"]
    TARGET["Any registered entity<br/>e.g. hrms.staff-member, party.person"]
    ADMIN["One Identity actor<br/>Admin checked first, then User"]

    WI --> OWNER --> TARGET
    WI --> ASSIGNEE --> ADMIN
```

## How it actually works (technical)

### Workspace and menu wiring

HRMS's own menu and the Work Items menu group come from two separate `IModuleMenuProvider` implementations that deliberately declare the **same** workspace key:

- `SCRIPE-Backend/src/Modules/Hrms/Hrms.Infrastructure/Providers/HrmsMenuProvider.cs:25-38` declares `Workspace.Key: "hrms"` (`NameEn: "Staff Management"`, `HomeRoute: "/hrms"`, gated by feature `Hrms.Access`) and one menu group, `hrms-group` (SortOrder 1, lines 46-118), holding the 7 items covered above, each with its own `Resource` key (`staff-members`, `employment-records`, `staff-assignments`, `staff-competencies`, `qualifications`, `certifications`, `staff-availabilities` — lines 54-116) that permission checks key off.
- `WorkManagement.Infrastructure/Providers/WorkManagementMenuProvider.cs:39-51` declares an **identical** `Workspace` record (`Key: "hrms"`, matching field-for-field — its own comment at lines 16-22 calls this out as deliberately "byte-for-byte" so the shared upsert is a safe no-op) and contributes a second group, `work-management-group` (SortOrder 2, lines 60-74), holding the single `work-items` item (`Route: "/work-items"`).

This works because of how the two seeders that turn `IModuleMenuProvider` registrations into database rows handle a duplicate key:

- `WorkspaceSeeder.SyncAsync` (`Identity.Infrastructure/Persistence/Seeding/WorkspaceSeeder.cs:33-37`) collects every provider's `Workspace`, groups by `Key`, and keeps only `g.First()` — confirmed directly in code: `providers.Select(p => p.Workspace).GroupBy(w => w.Key, ...).Select(g => g.First())`. So only one `hrms` workspace row is ever created, owned by whichever provider is enumerated first.
- `MenuItemSeeder.SyncFromProvidersAsync` (`MenuItemSeeder.cs:51-57`) runs **per provider**, independently resolving each provider's own `Workspace.Key` to that shared workspace's database id. So `HrmsMenuProvider`'s `hrms-group` and `WorkManagementMenuProvider`'s `work-management-group` both end up filed under the same workspace row, as sibling top-level groups, each syncing its own items by their own `Slug`.

Registration order decides which provider "wins" if the two definitions ever drift apart: `SCRIPE-Backend/src/Host/API/Extensions/ModuleRegistration.cs` registers the Hrms module (line 126) before WorkManagement (line 138) — confirmed directly in that file — so `HrmsMenuProvider`'s copy of the `hrms` workspace definition is the authoritative one today.

**This is an intentional merge, not a stray duplicate.** Before this regroup, Work Items lived in its own standalone `work-management` workspace; there's still no dedicated "Operations" workspace to move it to, so it was folded into the closest operational relative (HRMS) instead of staying orphaned on its own top-level nav entry. One visible seam remains from the move: the frontend route folder is still named `(workspace-work-management)` (`SCRIPE-Frontend/src/app/(modules)/(workspace-work-management)/work-items/page.tsx`) instead of living under `(workspace-hrms)` next to the other seven pages (`(modules)/(workspace-hrms)/hrms/*`). This is cosmetic, not functional — Next.js route groups (parenthesized folder names) never appear in the actual URL, so `/work-items` resolves identically either way. Gating stays double-scoped, too: the outer `hrms` workspace needs `Hrms.Access` to show up at all, and the nested group additionally needs its own `WorkManagement.Access` feature at the group level (`WorkManagementMenuProvider.cs:22-29`) — so a tenant can have Staff Management without Work Items, or vice versa, depending on which two flags are on.

### Staff Member creation, end to end

1. **UI** — `SCRIPE-Frontend/src/modules/hrms/hrms/staff-member/src/presentation/views/StaffMemberListView.tsx:83-134` defines the create form: `identityUserId` (lines 84-101, a `server-select` field wired to `searchIdentityUsers`), required `firstName`/`lastName`, optional `email`/`jobTitle`, `isActive`.
2. **ViewModel** — `useStaffMemberViewModel.ts:36-39` wires `create` straight to the repository; `searchIdentityUsers` (lines 53-59) backs the picker.
3. **Repository/Service** — `StaffMemberRepository.ts:45-48` passes through to `StaffMemberService.ts:66-68` (`POST` via `STAFF_MEMBER_ENDPOINTS.CREATE`, i.e. `POST /api/v1/staff-members`). The picker's own search (`StaffMemberService.ts:88-127`) fans out to **both** `GET /api/v1/Admins` and `GET /api/v1/Users` in parallel (`staff-member.endpoints.ts:16-17`) and merges the results, because `identityUserId` can name either kind of Identity actor.
4. **API** — `SCRIPE-Backend/src/Host/API/Controllers/Hrms/StaffMembersController.cs:74-95`, `POST /api/v1/staff-members` → `CreateStaffMemberCommand`.
5. **Handler** — `Hrms.Application/Commands/CreateStaffMemberCommandHandler.cs`:
   - lines 48-57: checks the `Hrms.Staff.MaxPerTenant` quota (feature-driven; defaults to `0` — no staff allowed — until a tenant's plan raises it; `-1` means unlimited).
   - lines 59-92: if `IdentityUserId` was supplied, decrypts it and tries `IAdminReader` first, falling back to `IUserReader` if that fails, tenant-scoped — fails closed (`NotFound`) if neither resolves it. This is the same cross-module, id-only, no-FK pattern used for Work Item's `AssignedToId` below.
   - lines 94-103: builds the `StaffMember` entity (`Hrms.Domain/Entities/StaffMember.cs:10-27`).
   - lines 105-108: persists it and returns its encrypted id.

The list's `identityUserId` column deliberately renders a **Linked**/**Not Linked** badge instead of that id (`StaffMemberListView.tsx:61-75`) — its own comment explains why: the id comes back SecureIdMapper-encrypted with no resolved display name alongside it in the list DTO, so the raw ciphertext "has no meaningful sort order" and would tell a user nothing useful if shown. That's a deliberate, documented design choice — a useful contrast with the Work Items gap below, where a raw id genuinely does get displayed with no such fallback.

### Owner vs. Assigned To on WorkItem

The two fields that caused real confusion are genuinely different in shape, not just in name. From `WorkManagement.Domain/Entities/WorkItem.cs:29-40`:

```csharp
/// Stable entity-type key of the owning entity this task is about, e.g.
/// "party.person" or "hrms.staff-member" (validated against IEntityTypeRegistry).
/// Null for a standalone task not attached to any host entity.
public string? OwnerEntityTypeKey { get; set; }

/// Id of the owning entity in its own module (no cross-module FK).
public Guid? OwnerEntityId { get; set; }

/// Identity actor id this task is assigned to (id reference, not FK). Null = unassigned.
public Guid? AssignedToId { get; set; }
```

**Owner** (`OwnerEntityTypeKey` + `OwnerEntityId`) is a generic "what is this about" reference to *any* registered entity type in the system, validated in two steps by `CreateWorkItemCommandHandler.cs:77-100`: first that `OwnerEntityTypeKey` is a key some module actually registered with `IEntityTypeRegistry` (all 7 HRMS entities are registered — e.g. `"hrms.staff-member"`, `Core.Application/CoreEntityTypeCatalog.cs:40-46`), then — only if an id was also supplied — that `OwnerEntityId` names a real, existing row of that exact type via `IEntityExistenceRegistry`, which for any `hrms.*` key dispatches to `Hrms.Application/Services/HrmsEntityExistenceChecker.cs:35-48`. Owner is immutable after creation: `UpdateWorkItemCommandHandler.cs` never assigns either field, and the edit form (`WorkItemListView.tsx:195-232`) doesn't list them at all — only create does (`WorkItemListView.tsx:159-174`).

**Assigned To** (`AssignedToId`) is a separate concept entirely — *who* is doing the work, not what it's about. It's a plain `Guid?` with **no persisted discriminator** recording whether it names an Admin or a User; both create and update resolve it the same way, trying `IAdminReader` first and falling back to `IUserReader` (`CreateWorkItemCommandHandler.cs:102-120`, `UpdateWorkItemCommandHandler.cs:75-94`, both explicitly tagged `F-29` in their comments) — the same shape as `IdentityUserId` in Staff Member creation above. Unlike Owner, it stays editable post-create (`WorkItemListView.tsx:219-230`).

**The picker itself is real and current.** `WorkItemListView.tsx:175-190` (create) and `:219-230` (edit) declare `assignedToId` as a `"server-select"` field wired to `searchAssignableAdmins` (`useWorkItemViewModel.ts:68-77`), which calls `GET /api/v1/Admins` (`work-item.endpoints.ts:9-12`, `WorkItemService.ts:64-74`) — the same endpoint the Leads module's `AssignLeadDialog` (`SCRIPE-Frontend/src/modules/billing/entitlements/leads/src/presentation/components/AssignLeadDialog.tsx:145-161`) calls directly. The two aren't just similar in spirit: the shared CRUD form (`SCRIPE-Frontend/src/core/ui/forms/generic-form.tsx:638-639`) renders any field declared `type: "server-select"` using the identical `GenericSelect` component `AssignLeadDialog` invokes by hand — one is a declarative config field, the other a hand-built dialog, and both bottom out in the same picker. A leftover comment on the old raw-GUID pattern (`WorkItemListView.tsx:34-41`) documents the switch directly: *"assignedToId used to be a raw-GUID text field too, but is now a server-searched admin picker... the picker just removes the need to already know and type the GUID by hand."*

One narrower gap worth flagging alongside that: `searchAssignableAdmins` only ever calls `GET /api/v1/Admins` (`work-item.endpoints.ts:12`) — unlike Staff Member's own picker, which queries both `/Admins` and `/Users`. So although the backend happily assigns a Work Item to either an Admin or a User (the Admin-then-User fallback above), the picker itself can only ever find and select an Admin — a plain Identity User is unreachable through this UI even though the data model supports it.

## How to test it

- [ ] Confirm `Hrms.Access`/`Hrms.Enabled` and `WorkManagement.Access`/`WorkManagement.Enabled` are on for your tenant, and `Hrms.Staff.MaxPerTenant`/`WorkManagement.Tasks.MaxPerTenant` are above `0` (or `-1`) — both quotas default to `0`, which blocks creation even with the screens visible.
- [ ] Open `/hrms`, confirm it redirects to `/hrms/staff-members`, then create a Staff Member with no Linked User Account — confirm it saves and the list shows a "Not Linked" badge.
- [ ] Create a second Staff Member, this time searching and picking a real Admin/User in **Linked User Account** — confirm the badge reads "Linked."
- [ ] Create one Employment Record, one Staff Assignment, one Staff Competency, one Qualification, one Certification, and one Staff Availability row, each pointing at a Staff Member above by pasting in its id — confirm each saves and lists correctly.
- [ ] On Staff Availability, add two rows for the same staff member with different **Day of Week** values — confirm both persist independently instead of overwriting each other.
- [ ] Go to `/work-items` and create a Work Item with a Title only (no Owner, no Assigned To) — confirm it saves as a standalone task.
- [ ] Create a second Work Item, set **Owner Type** to `hrms.staff-member` and **Owner Record ID** to a real Staff Member's id — confirm it saves, then open it in edit mode and confirm Owner Type/Owner Record ID are absent from the edit form (immutable).
- [ ] On a Work Item's create (or edit) form, use **Assigned To**: type a few letters of a real admin's name, confirm a server-searched result list appears, pick one, and save — confirm it saves without error.
- [ ] Reopen that Work Item in edit mode — confirm **Assigned To** still resolves to the admin you picked, then change it to a different admin and confirm the update saves.
- [ ] Look at the Work Items table's **Assigned To** column for the row you just assigned — confirm what actually renders (expect a raw id, not the admin's name — see "Known gaps").
- [ ] Search the Work Items create/edit form for any control to assign to a team, group, or role rather than one person — confirm none exists.
- [ ] As a user holding `staff-members.view` but not, say, `certifications.view`/`work-items.view`, confirm each nav entry and action is gated independently rather than all-or-nothing.

## Known gaps / things that don't fully work yet

- **No group/role assignment on Work Items.** `AssignedToId` is a single `Guid?` with no supporting schema for a team/role/group assignee. This is a design gap, not a bug, and would need new data-model work (e.g., a separate assignee-type discriminator or a many-to-many assignment table) to support. If a user asks "can I assign this to a group instead of a person," the honest answer today is no — flag it as a possible future feature, not a broken one.
- **The Work Items list table's "Assigned To" column shows a raw, unresolved id, not a name.** `WorkItemListView.tsx:115-119` renders the column as `value ?? "-"` — literally the GUID stored in `AssignedToId`. This isn't just a frontend display gap: `WorkItemListResponse` (`WorkItemListResponse.cs:8-18`) and its mapping (`WorkItemMappingRule.cs:56-68`) never enrich `AssignedToId` with a resolved name anywhere on the backend either, so there's no name available to render even if the table wanted one. The picker writes the correct id on save; only the read/display side was never wired up to turn that id back into a name.
- **The Assigned To picker only searches Admins, never Users**, even though both Create and Update accept either (`IAdminReader` then `IUserReader` fallback). `searchAssignableAdmins` (`work-item.endpoints.ts:9-12`) only calls `GET /api/v1/Admins`. In practice this narrows the picker to Admin assignees only, even though a User id would be accepted if you had one to type in directly via the API.
- **None of the six roster-detail sections (Employment Records, Staff Assignments, Staff Competencies, Qualifications, Certifications, Staff Availability) has a search picker for the Staff Member (or, on Staff Assignments, Organization Unit) it belongs to.** Every one of those id fields is a plain text box (e.g. `EmploymentRecordListView.tsx:63-69`, and the same shape repeats across the other five list views) — unlike Staff Member's own `identityUserId` field or Work Item's `assignedToId`, neither of which requires this anymore. The backend does validate the id server-side (e.g. `CreateEmploymentRecordCommandHandler.cs:42-65` decrypts it and checks it via `IStaffReader`, tenant-scoped, fail-closed), so a wrong id is rejected — but nothing in the UI helps a user find the right one.
- **Compounding the above: the Staff Members screen never displays a staff member's own id anywhere.** The table's columns are name/email/job title/active/linked-badge/created date — no id column — and the edit form's `id` field is a hidden input, never rendered (`StaffMemberListView.tsx:31-82`, `:136`). So today there is no in-app way for a non-technical user to discover a Staff Member's id in order to paste it into any of the six detail forms above; it has to come from the network response of the create call or a direct API/database lookup.
- **Employment Type, Assignment Type, and Competency Level are free-text with no fixed list.** There's no admin-configurable picklist behind any of them, so consistency across records depends entirely on whoever is typing.
