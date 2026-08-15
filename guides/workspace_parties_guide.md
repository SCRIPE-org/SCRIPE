# Parties Workspace

Parties workspace (top-level workspace in the primary rail, key `party-kernel`, feature flag `PartyKernel.Access`) → route `/party-kernel` (redirects to `/party-kernel/parties`). Backend module: `SCRIPE-Backend/src/Modules/PartyKernel/`. Frontend module: `SCRIPE-Frontend/src/modules/party-kernel/party-kernel/`. Backend key: **party-kernel**.

## What this is

The Parties workspace is where SCRIPE keeps track of "who" — every individual person and every organization the platform deals with, independent of which product line (Booking, Academy, Football Intelligence) eventually needs them. Here you record a person's or organization's basic identity, how to reach them (phone, email), what capacity they act in for your tenant (customer, vendor, partner, and so on), and how two of them relate to each other (a guardian and a child, an emergency contact). It also holds a manual worklist for flagging and tracking suspected duplicate records.

Under the hood, everything in this workspace revolves around one idea: a **Party**. A Party is a deliberately thin, abstract identity record — think of it as a name tag that only says "this is a Person" or "this is an Organization" and gives it a display name. On its own it doesn't hold a birth date, a legal name, a phone number, or anything else specific — those live in separate records (Party People, Party Organizations, Contact Points, ...) that each point back to a Party. The reason this exists as its own module, rather than every other product area inventing its own "Customer" table or "Member" table, is so the *same* identity can be reused everywhere: a Party can be a customer in the booking system, a guardian in the academy system, and a contact in some future CRM-style flow — all the same underlying record, instead of three different copies of "John Smith" with three different spellings. Other modules are meant to point at a Party by its id rather than re-describing a person or organization themselves. That is what makes this a "kernel": a small, shared foundation the rest of the product builds identity and relationships on top of, not a product feature in its own right.

## Sections at a glance

| Section | What it's for | Who typically uses it |
|---|---|---|
| Parties | The umbrella list — every Person/Organization identity record starts here (just a Type + a Display Name) | Ops/admin staff creating or looking up any person or org record |
| Party People | Person-specific detail (first/last name, date of birth, minor flag) for a Party of Type = Person | Front-desk/registration staff, academy/guardian-facing staff |
| Party Organizations | Organization-specific detail (legal name, tax ID) for a Party of Type = Organization | Finance/ops staff handling partner, vendor, or B2B accounts |
| Party Roles | What capacity a Party acts in for this tenant (Customer, Booker, Payer, Partner, Vendor, Academy Organization) | Ops configuring commercial/operational relationships |
| Party Relationships | Links between two Parties — Guardian or Emergency Contact | Academy/guardian-facing staff, safeguarding-sensitive workflows |
| Contact Points | Phone/email/fax/other channels attached to a Party, with a primary flag | Front-desk/support staff |
| Merge Candidates | A manual worklist for flagging and tracking suspected duplicate Parties | Data-quality/ops admin cleaning up the Parties list |

(Order matches the workspace's own left-nav group, `PartyKernelMenuProvider.cs:45-82`.)

## How to use it (user guide)

### Parties (`/party-kernel/parties`)
This is the umbrella list — every identity in this workspace starts here. Creating a Party only asks for two things: **Type** (Person or Organization) and **Display Name**. That's deliberate: a bare Party is just a labeled placeholder. It doesn't yet have a birth date, a legal name, a phone number, or anything else — you add that afterwards in the matching section below (Party People for a Person, Party Organizations for an Organization). The list itself shows a Type badge, the Display Name, and the created date; it does not show the record's underlying ID anywhere in the table or the edit screen. Keep that in mind — see the note under "Known gaps" about how that affects linking a brand-new Party to its first child record. Two fields exist on the backend but aren't on this screen's form at all: `LinkedAdminId`/`LinkedUserId`, which can optionally tie a Party to a system Admin or platform User account — today those can only be set through the API directly, not through this UI.

### Party People (`/party-kernel/party-people`)
Adds person-level detail to a Party you already created with Type = Person: **First Name**, **Last Name**, an optional **Date of Birth**, and an **Is Minor** toggle (shown as a "Minor"/"Adult" badge in the list). You link it to its Party by pasting in that Party's id. Two rules are enforced: you can only attach one Party People record per Party (a second attempt comes back as a clean "already exists" error, not a crash), and the target Party must actually be Type = Person — attaching a Party People record to a Party marked Organization is rejected.

### Party Organizations (`/party-kernel/party-organizations`)
The Organization-side mirror of Party People: **Legal Name** (required) and an optional **Tax ID**, linked to a Party of Type = Organization. Same rules apply in reverse — one Party Organizations record per Party, and the target Party must be Type = Organization.

### Party Roles (`/party-kernel/party-roles`)
A Role records what capacity a Party acts in for your tenant — not who they are, but what they're doing. The fixed list this workspace supports today is: **Customer**, **Booker**, **Payer**, **Partner**, **Vendor**, and **Academy Organization**. These names are self-explanatory and the codebase doesn't define them any further than the enum itself (`PartyRoleType.cs:3-11`), but the standard reading is: *Customer* is who the service is for, *Booker* is who actually made the booking (which can be a different party — e.g. a parent booking on behalf of a child), *Payer* is who's financially responsible, *Partner*/*Vendor* describe an external business relationship, and *Academy Organization* flags a Party as an organization in the multi-sport academy context. A single Party can hold several roles at once — the same Party being both Customer and Payer is normal. The backend also supports time-boxing a role with a Valid From/Valid To window, but the workspace's create/edit form does not currently expose those two fields — see "Known gaps."

### Party Relationships (`/party-kernel/party-relationships`)
Links two existing Parties together and says how: **Guardian** or **Emergency Contact** are the only two relationship types available today (`PartyRelationshipType.cs:3-7`). You pick a **Source** party and a **Target** party (both by pasting in their ids) and the relationship type — e.g. Guardian would link a parent/guardian's Party to a child's Party. A Party can't be linked to itself; that's rejected up front. As with Party Roles, the backend has a Valid From/Valid To window that the workspace form doesn't currently collect.

### Contact Points (`/party-kernel/contact-points`)
The phone numbers, emails, faxes, or other channels attached to a Party. Each one belongs to exactly one Party and has a **Type** (Email/Phone/Fax/Other), a **Value** (the actual number or address), and an **Is Primary** toggle. Nothing stops you from marking more than one Contact Point "primary" for the same Party — the toggle isn't mutually exclusive with the others on the same record.

### Merge Candidates (`/party-kernel/merge-candidates`)
A worklist for tracking suspected duplicate Parties — for example, you notice "John Smith" and "Jon Smith" look like the same person, entered twice by mistake. You record a Merge Candidate naming which Party is the **Primary** (the one you intend to keep), which is the **Duplicate**, a **Match Score**, an optional free-text **Reason**, and a **Status** you move along by hand: Pending → Confirmed or Rejected → Merged.

**What actually triggers a Merge Candidate today: a person.** Nothing in this workspace scans for duplicates automatically. There is no background check, no "find possible duplicates" button, and no scoring algorithm anywhere in the module — a Merge Candidate only ever comes into existence because someone (through this screen, or in principle through the API directly) decided two Parties look alike and typed in both ids and a score by hand.

**What "merging" actually does today: nothing to the underlying records.** Moving a Merge Candidate's Status to *Merged* changes exactly one column on exactly one bookkeeping row. It does not delete, deactivate, or modify the Primary or Duplicate Party, and it does not touch either Party's People/Organization/Contact Point/Role/Relationship records. Both parties stay exactly as they were before, fully active and independently editable. Treat this list as a paper trail / status tracker for a cleanup a human still has to do by hand (e.g. manually re-pointing the duplicate's contact points, then deleting the duplicate Party yourself) — not as a "click to merge" feature. See "How it actually works" below for the traced proof.

## How it actually works (technical)

### Entity model — composition through a shared `PartyId`, not inheritance

`Party` (`SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Domain/Entities/Party.cs:9-18`) is the umbrella row:

```csharp
public class Party : AuditableEntity<Guid>, ITenantAwareEntity
{
    public Guid? TenantId { get; set; }
    public PartyType Type { get; set; }         // Person = 0, Organization = 1
    public string DisplayName { get; set; }
    public Guid? LinkedAdminId { get; set; }
    public Guid? LinkedUserId { get; set; }
}
```

`PartyPerson` (`PartyKernel.Domain/Entities/PartyPerson.cs:9-21`) and `PartyOrganization` (`PartyKernel.Domain/Entities/PartyOrganization.cs:9-17`) are **ordinary, separate tables** — not an EF Core TPH/TPT/TPC inheritance hierarchy. Each holds its own `PartyId` foreign key plus a `PartyNavigation` back-reference:

```csharp
public class PartyPerson : AuditableEntity<Guid>, ITenantAwareEntity
{
    public Guid PartyId { get; set; }
    public virtual Party PartyNavigation { get; set; }
    public string FirstName { get; set; }
    public string LastName { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public bool IsMinor { get; set; }
}
```

`PartyOrganization` is the same shape with `LegalName`/`TaxId` instead. This is **composition via a shared FK, one row per Party**, not subclassing — `Party` itself has no knowledge of its children at all; nothing on `Party` points down to a `PartyPerson`/`PartyOrganization`. The one-row-per-Party rule is a real database constraint: `builder.HasIndex(e => e.PartyId).IsUnique();` on both (`PartyOrganizationConfiguration.cs:16`, `PartyPersonConfiguration.cs:16`; migrated as `IX_PartyOrganizations_PartyId`/`IX_PartyPeople_PartyId`, `unique: true`, `PartyKernel.Infrastructure/Migrations/SqlServer/20260712173856_AddPartyKernelEntities.cs:269-284`). The Person/Organization split is additionally guarded in the application layer: `CreatePartyPersonCommandHandler.cs:49-58` rejects the write unless `party.Type == PartyType.Person`, and `CreatePartyOrganizationCommandHandler.cs:49-58` requires the mirror `PartyType.Organization` — so a Person-typed Party cannot acquire an Organization child row or vice versa. Both handlers also pre-check the unique-index case explicitly (`CreatePartyPersonCommandHandler.cs:60-65`, `CreatePartyOrganizationCommandHandler.cs:60-65`) and return a clean `Error.Conflict` instead of letting a duplicate insert reach the database and throw.

The remaining four entities are all simple one/two-way references to `Party`, same shared-FK pattern:

- `PartyRole` (`PartyRole.cs:9-18`): `PartyId` → `Party`, `RoleType` (`PartyRoleType`: `Customer=0, Booker=1, Payer=2, Partner=3, Vendor=4, AcademyOrganization=5`, `PartyRoleType.cs:3-11`), `ValidFrom` (required), `ValidTo` (optional).
- `PartyRelationship` (`PartyRelationship.cs:9-20`): **two** FKs, `SourcePartyId`/`TargetPartyId` → `Party`, `RelationshipType` (`PartyRelationshipType`: `Guardian=0, EmergencyContact=1`, `PartyRelationshipType.cs:3-7`), `ValidFrom`/`ValidTo`.
- `ContactPoint` (`ContactPoint.cs:9-19`): `PartyId` → `Party`, `Type` (`ContactPointType`: `Email=0, Phone=1, Fax=2, Other=3`), `Value`, `IsPrimary` (bool — no uniqueness constraint anywhere; `CreateContactPointCommandHandler.cs:40-61` writes `IsPrimary` exactly as given, without unsetting any sibling row).
- `MergeCandidate` (`MergeCandidate.cs:9-20`): **two** FKs, `PrimaryPartyId`/`DuplicatePartyId` → `Party`, `Status` (`MergeCandidateStatus`: `Pending=0, Confirmed=1, Rejected=2, Merged=3`), `MatchScore` (`decimal`), `Reason` (`string?`, max 500).

All seven entities share the same base shape as every other module in this codebase: `AuditableEntity<Guid>` (soft-delete fields `IsDeleted`/`IsActive`/`DeletedAt`/`DeletedBy` plus audit stamps) and `ITenantAwareEntity` with a **nullable** `TenantId` (null = system/global row). `PartyKernelDbContext` applies the same reflection-based tenant filter used codebase-wide.

Deleting a `Party` never cascades to any of the above, even though four of the six child tables declare `OnDelete(DeleteBehavior.Cascade)` (`ContactPointConfiguration.cs`, `PartyOrganizationConfiguration.cs:19-22`, `PartyPersonConfiguration.cs:19-22`, `PartyRoleConfiguration.cs`) and the other two declare `Restrict` (`MergeCandidateConfiguration.cs:18-28`, `PartyRelationshipConfiguration.cs`). Those EF delete behaviors only govern a real relational `DELETE`, and this codebase never issues one: `DeletePartyCommandHandler.cs:50` calls `_repository.Delete(entity)`, and `BaseDbContext.HandleAuditableEntities()` (`SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs:393-429`, specifically the rewrite at lines 423-429) intercepts every `EntityState.Deleted` transition on an `ISoftDeletable` entity and turns it into `EntityState.Modified` with `IsDeleted = true` before `SaveChanges` runs. So a Party "delete" is always a plain `UPDATE`; the cascade/restrict rules are never evaluated. Net effect: a Party's Contact Points/Roles/Relationships/child Person-or-Organization record/Merge Candidates all stay fully active and independently visible in their own lists after the Party itself starts reporting not-found.

### The cross-module architecture — how other modules build on Party Kernel

The mechanism is a shared, code-defined catalog of stable string keys, not a database FK. `CoreEntityTypeCatalog.cs:31-37` (`SCRIPE-Backend/src/Core/Core.Application/CoreEntityTypeCatalog.cs`) registers this module's seven canonical keys into the shared `IEntityTypeRegistry`:

```csharp
registry.Register("party.party", "PartyKernel", "Party", "الطرف");
registry.Register("party.person", "PartyKernel", "Party Person", "الشخص");
registry.Register("party.organization", "PartyKernel", "Party Organization", "المؤسسة");
registry.Register("party.role", "PartyKernel", "Party Role", "دور الطرف");
registry.Register("party.relationship", "PartyKernel", "Party Relationship", "علاقة الطرف");
registry.Register("party.contact-point", "PartyKernel", "Contact Point", "نقطة الاتصال");
registry.Register("party.merge-candidate", "PartyKernel", "Merge Candidate", "مرشح الدمج");
```

This registry exists precisely so "audit logs, external references, WorkManagement links, and Analytics events" (`IEntityTypeRegistry.cs:27-31`) can refer to a Party-family entity by a stable key instead of a hard-coded string or a real foreign key. Three verified, currently-live consumers of this pattern:

1. **Resource Scheduling & Booking** (`ResourceSchedulingBooking.Domain/Entities/Reservation.cs:14,38`) stores "who the booking is for" as a bare Party id, explicitly documented as "never FK'd (no cross-module EF navigation/FK)". `CreateBookingDraftCommandHandler.cs:149-164` (`ResolvePartyAsync`) decrypts the caller-supplied party id and validates it fail-closed through `IPartyReader.GetByIdAsync` before a booking draft can be created.
2. **Work Management**: `CreateWorkItemCommandHandler.cs:13-18` validates an optional "owning entity" reference in two steps — first that the entity-type key is registered at all (`IEntityTypeRegistry`), then, if an id is also given, that a real row of that type actually exists, via `IEntityExistenceRegistry`. For any `party.*` key that second check dispatches to this module's own `PartyKernelEntityExistenceChecker` (`PartyKernel.Application/Services/PartyKernelEntityExistenceChecker.cs:24-48`), which answers `ExistsAsync` for all seven keys against the real repositories.
3. **Custom Fields**: `CustomField.EntityTypeKey` (`CustomFields.Domain/Entities/CustomField.cs:17`) — "e.g. `party.person`" per its own doc comment — lets a tenant admin define a custom field scoped to any registered type, `party.person`/`party.organization` included, validated against the same `IEntityTypeRegistry`. (See `guides/workspace_custom_fields_guide.md` for the important caveat that Custom Fields has no value-storage layer yet, so this is a definitions catalog today, not a way to actually add fields to a Party record.)

The dedicated read contract for real Party data (as opposed to a bare existence check) is `IPartyReader` (`Core.Application/Abstractions/IPartyReader.cs:20-23`):

```csharp
public interface IPartyReader
{
    Task<Result<PartySummary>> GetByIdAsync(Guid tenantId, Guid partyId, CancellationToken ct = default);
}
```

It deliberately returns a minimal `PartySummary(PartyId, TenantId, DisplayName)` (`IPartyReader.cs:9`) — never PartyKernel's real `Party` entity or table — implemented by `PartyKernel.Infrastructure/CrossModule/PartyReader.cs:16-38`, which re-checks `party.TenantId != tenantId` as defense in depth and collapses "doesn't exist" and "exists in a different tenant" into the identical `NotFound` (enumeration-safe, `PartyReader.cs:29-34`).

### The Merge Candidate flow, traced end to end

**Detection: manual only.** There is no background job, scheduled task, or matching service anywhere in `PartyKernel.Infrastructure` that computes a `MatchScore` or proposes a `MergeCandidate`. The module's only background job is `PartyKernelSoftDeleteCleanupJob` (`PartyKernel.Infrastructure/BackgroundJobs/PartyKernelSoftDeleteCleanupJob.cs:20-39`), a generic, FK-ordered hard-purge of already-soft-deleted rows past a 30-day retention window (3 AM daily, 1000-row batches per its own doc comment, lines 17-18) — it has nothing to do with duplicate detection. A repo search for `MatchScore`/`duplicate` inside this module turns up 22 files, and every one of them is part of the plain CRUD chain (Commands, DTOs, mapping rules, migrations, the entity itself) — none is a domain service or algorithm.

**Create** (`CreateMergeCandidateCommandHandler.cs:40-78`): rejects `PrimaryPartyId == DuplicatePartyId` up front (lines 45-50, "a party can never be recorded as its own merge duplicate"), confirms both the primary and duplicate Party exist and aren't soft-deleted (lines 52-62), then inserts a new `MergeCandidate` row using **exactly** the `Status`/`MatchScore`/`Reason` the caller supplied (lines 64-77) — nothing here computes or bounds those values.

**Update** (`UpdateMergeCandidateCommandHandler.cs:36-81`): the same self-reference and existence checks, then simply overwrites `PrimaryPartyId`/`DuplicatePartyId`/`Status`/`MatchScore`/`Reason` on the tracked entity (lines 73-77) and saves. This is the only mechanism that moves a candidate through Pending → Confirmed/Rejected → Merged — a caller (the UI form, or a direct API call) sets the `Status` field like any other field on any other entity in this module.

**What Status = Merged changes:** one integer column, on one row, in the `MergeCandidates` table. Nothing in `UpdateMergeCandidateCommandHandler` reads or writes `Party`, `PartyPerson`, `PartyOrganization`, `PartyRole`, `PartyRelationship`, or `ContactPoint`. No FK is repointed from the duplicate to the primary, nothing is soft-deleted, no fields are copied or reconciled. Both parties remain exactly as they were, independently listable and editable through their own screens.

**Delete** (`DeleteMergeCandidateCommandHandler.cs:33-54`): soft-deletes the `MergeCandidate` bookkeeping row itself (line 50) — again, nothing else.

**The `MatchScore` decimal, and a real cross-provider inconsistency.** `MergeCandidateConfiguration.cs:32-33` marks `MatchScore` `.IsRequired()` but never calls `.HasPrecision(...)`; `CreateMergeCandidateRequest.cs` only carries `[Required]`, no `[Range]`. The three database providers ended up with three different column types as a result:

| Provider | Column type | Source |
|---|---|---|
| SQL Server | `decimal(18,2)` | `Migrations/SqlServer/20260712173856_AddPartyKernelEntities.cs:79` |
| Oracle | `DECIMAL(18, 2)` | `Migrations/Oracle/20260712173907_AddPartyKernelEntities.cs:79` |
| PostgreSQL | `numeric` (no precision/scale — unbounded) | `Migrations/PostgreSql/20260712173918_AddPartyKernelEntities.cs:79` |

SQL Server and Oracle silently cap/round to 2 decimal places within an 18-digit envelope; PostgreSQL's bare `numeric` does not — the same tenant's data carries different storage guarantees depending which database it runs on. Separately, the frontend treats `MatchScore` as a 0–1 fraction and renders it as a percentage — `Math.round(value * 100)}%` (`MergeCandidateListView.tsx:78-88`) — but nothing server-side enforces that range. A caller who supplies `MatchScore = 85` (thinking "85%") gets a badge reading "8500%".

**Frontend forms silently drop `ValidFrom`/`ValidTo`.** Both `PartyRole` and `PartyRelationship` require `ValidFrom` end to end on the backend (`PartyRoleCommands.cs:10-15`, `PartyRelationshipCommands.cs`), but neither sub-entity's frontend `Model`/`Mapper`/`ListView` ever mentions the field: `PartyRoleJson`/`PartyRelationshipJson` (`PartyRoleModel.ts:12-18`, `PartyRelationshipModel.ts:12-19`) have no `validFrom`/`validTo` property, the create forms don't collect them (`PartyRoleListView.tsx:86-102`, `PartyRelationshipListView.tsx:88-111`), and the services POST the form data through unmodified (`PartyRoleService.ts:54-56`). Since ASP.NET Core model-binds a missing JSON property on a non-nullable `DateTime` to `default(DateTime)`, and `[Required]` is a no-op on a non-nullable value type, every Party Role and Party Relationship created through this workspace is silently stamped `ValidFrom = 0001-01-01` with no `ValidTo`.

### Permissions, features, and quotas

`PartyKernelPermissionProvider.cs` emits exactly 28 permissions — the 7 resources (`parties`, `party-people`, `party-organizations`, `party-roles`, `party-relationships`, `contact-points`, `merge-candidates`) × 4 actions (`view`/`create`/`update`/`delete`) — enforced per-action on all 7 Host controllers (`Host/API/Controllers/PartyKernel/*.cs`) via `[PermissionRequired("{resource}.{action}")]`, and mirrored front-end in `permission-constants.ts:12-54`. `PartyKernelFeatureProvider.cs:13-21` defines three tenant features: `PartyKernel.Access` (boolean, default off — gates whether the workspace shows up at all), `PartyKernel.Enabled` (boolean, default off — every Create/Update/Delete command in the module requires it via `IRequireFeature`), and `PartyKernel.Parties.MaxPerTenant` (numeric quota, default `0` = no parties allowed; `-1` = unlimited; enforced in `CreatePartyCommandHandler.cs:48-56`). All three need to be set sensibly before this workspace is usable for a tenant — see "How to test it."

Pagination is capped at the top (`pageSize = Math.Min(pageSize, 100);`, e.g. `PartiesController.cs:46`, identically in the other 6 controllers) but not at the bottom — no controller or repository clamps `page`/`pageSize` to a minimum of 1.

## How to test it

- [ ] As a tenant admin, confirm `PartyKernel.Access` and `PartyKernel.Enabled` are on and `PartyKernel.Parties.MaxPerTenant` is above `0` (or `-1`); confirm the "Parties" workspace then appears in the primary rail and `/party-kernel` redirects to `/party-kernel/parties`.
- [ ] Create a Party with Type = Person and a display name; confirm it appears in the Parties list with the right Type badge, and note that the table shows no id column.
- [ ] From Party People, create a record against that Party's id with a first/last name; confirm success, then try creating a **second** Party People record against the same Party id and confirm a clean "already exists" error rather than a server error.
- [ ] Try attaching a Party Organization record to a Party of Type = Person (or a Party People record to a Type = Organization Party); confirm both are rejected with a validation error.
- [ ] Create a Party Role against a valid Party id with any Role Type, then check its stored `validFrom` (via GetById or the database) and confirm it came back as `0001-01-01` — the create form never asks for it.
- [ ] Create two Parties, then a Party Relationship between them with type Guardian; confirm success, then try creating a relationship where Source = Target on the same Party and confirm it's rejected.
- [ ] Add two Contact Points to the same Party and mark both "Is Primary"; confirm the system allows both (no exclusivity is enforced).
- [ ] Create a Merge Candidate between two real Parties (Status = Pending, any Match Score, an optional reason), then edit it to Status = Merged; confirm both referenced Parties — and anything attached to them (Contact Points, Party People/Organization row) — are completely unchanged afterward.
- [ ] Soft-delete a Party that has at least one Contact Point or Party Role; confirm the Party disappears from the Parties list, but its Contact Point/Party Role still shows up, untouched, in their own lists.
- [ ] As a user holding only some of the 7 resource permissions (e.g. `parties.view` but not `merge-candidates.view`), confirm each nav item and each entity's actions are gated independently.

## Known gaps / things that don't fully work yet

- **Merge Candidates is a manual bookkeeping worklist, not a merge feature.** Nothing detects duplicates automatically (no job, no algorithm), and setting Status = Merged never touches the Primary/Duplicate Party or any of their child records — see the traced flow above. Anyone using this screen needs to understand that "merging" here means recording a decision, not performing one.
- **`MatchScore` has no server-side range validation** even though the UI displays it as a 0–1 fraction converted to a percentage — a caller supplying a value outside 0–1 gets a nonsensical badge (e.g. "8500%"), not a rejected request.
- **`MatchScore`'s column type differs by database provider** — constrained `decimal(18,2)`/`DECIMAL(18,2)` on SQL Server/Oracle, unconstrained `numeric` on PostgreSQL.
- **Party Role and Party Relationship silently lose their `ValidFrom`/`ValidTo` window when created through this workspace.** The fields are required/optional on the backend but absent end-to-end on the frontend (model, mapper, and form) for both entities — every role/relationship created via the UI is stamped `ValidFrom = 0001-01-01`.
- **Deleting a Party never cascades.** Its Contact Points, Party Role(s), Party Relationships, matching Party People/Organization row, and any Merge Candidates that reference it all stay active and independently visible after the Party itself reports not-found, until the shared 30-day soft-delete cleanup job eventually hard-purges them.
- **No party picker anywhere.** Every "party id" field on every create/edit form in this workspace (Party People, Party Organizations, Party Roles, Party Relationships, Contact Points, Merge Candidates) is a plain text box — you need the raw Party GUID already in hand. The Parties list itself never displays a Party's id (no id column in the table, and the edit form's id field is a hidden input), so for a brand-new Party with no child records yet, there is no in-workspace way to discover its id to link the first Party Person/Organization/Role/Contact Point/Relationship to it.
- **Contact Point's "Is Primary" flag isn't exclusive.** Nothing stops several Contact Points on the same Party from all being marked primary at once.
- **`page`/`pageSize` aren't clamped to a sane minimum** on any of the 7 list endpoints — only the upper bound (100) is enforced.
- **FK-shaped id fields in API responses are plain, unencrypted GUIDs**, while every entity's own `Id` on the same response is encrypted/opaque — `Party.LinkedAdminId`/`LinkedUserId` and every child entity's `PartyId`/`SourcePartyId`/`TargetPartyId`/`PrimaryPartyId`/`DuplicatePartyId` are the raw database primary key, visible in every list/detail response.
- **Real cross-module consumption of Party data is still narrow.** As of this document, the verified live consumers are Resource Scheduling & Booking (`IPartyReader`, for "who the booking is for") and Work Management (generic entity-type links via `IEntityTypeRegistry`/`IEntityExistenceRegistry`), plus Custom Fields' entity-type-key catalog (itself not yet backed by any value storage). HRMS and the Academy module do not reference Party Kernel directly yet — the architecture is in place and working where it's been wired up, but most of the product doesn't consume it yet.
