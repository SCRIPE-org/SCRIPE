# SCRIPE Custom Fields — Tier 1: custom fields join Field-Level Security · Pre-Plan Analysis

> **Date:** 2026-08-19
> **Status:** PRE-PLAN. **Verdict: PROCEEDS**, with one hard prerequisite inside its own scope.
> **Decided by the user, 2026-08-19:** build **Tier 1 first**, then row 5.3 as the conditional
> presentation layer on top. The write-path hole is to be **reported and fixed product-wide**.
> **Authority:** `AGENTS.md`; `CLAUDE.md` §4 (planning), §10 (P0 stop rule);
> `reports/SCRIPE_FieldLevelSecurity_Write_Path_Finding.md`;
> `reports/SCRIPE_CustomFields_Value_Type_System_Design.md`;
> `reports/SCRIPE_CustomFields_Programme_State_and_Prerequisite_Backlog.md` (P-1, P-7).
> **Repos read at:** `SCRIPE-Backend@8ac8f921`, `SCRIPE-Frontend@048f00b8`.

---

## 0. What this work package is, and what it is not

**Goal, in the user's words:** the same behaviour Identity already has — an admin marks a field
restricted for a permission, and then that field's data comes back empty and the field disappears
from tables, forms and everywhere else — extended to **custom fields**.

**It is not row 5.3.** Row 5.3 (`FieldVisibilityRule`) is *conditional* hiding driven by a rule
("hide Other-Reason unless Type = Other"). This package is *permission-scoped* hiding driven by a
role's configuration. Every mature platform ships both as separate features — Salesforce
Field-Level Security beside Page Layouts, ServiceNow ACLs beside UI Policies — and this product
already follows that split for its static fields. Row 5.3 becomes the layout tier **on top of** this
one.

### The correction this package rests on

The Wave 5 row 5.3 research costed "real hiding" as **BLOCKED on P-1** (per-record read
authorization). That costing is right for *rule-driven, record-dependent* hiding and **wrong for
this package**. P-1 is expensive because the answer varies per record. Here the answer varies per
**caller and field only** — evaluate once per request, apply to every row. No per-record
authorization is invented, and **P-1 does not bind.**

P-7 (no integration test can prove authorization) **does** bind, and it drives R4 below.

---

## 1. Numbered rulings

### R1 — The identity problem is already solved; use the registry, not the URL

`FieldProjectionMiddleware` derives its resource from the URL path
(`FieldProjectionMiddleware.cs:215`), so every custom-field value request resolves to
`custom-fields` rather than to the host resource. That is why a restriction on `admins` cannot reach
a custom field value today, and it is also a read-around.

**But the handlers already know the right answer.** `IEntityTypeRegistry` carries
`PermissionResource` per entity type (`IEntityTypeRegistry.cs:17`, e.g. `party-people`), and all
three value handlers already resolve and enforce it:

| Handler | Line | Check |
|---|---|---|
| `GetEntityCustomFieldValuesQueryHandler` | `:98` | `{entityType.PermissionResource}.view` |
| `GetBulkEntityCustomFieldValuesQueryHandler` | `:100` | `{entityType.PermissionResource}.view` |
| `SaveEntityCustomFieldValuesCommandHandler` | `:81` | `{entityType.PermissionResource}.update` |

**Ruling:** resolve the restricted-field set **inside these handlers**, keyed on
`entityType.PermissionResource`, from `ICurrentUser.RestrictedFields`. No new mapping table, no new
concept, no change to the middleware's URL derivation. The value path stops being a read-around
because it now consults the host resource's own restriction list.

### R2 — Handler-level filtering is mandatory, not a preference: the form shape is unreachable by the middleware

The two read shapes are structurally different:

| Shape | Endpoint | JSON | Middleware can null it? |
|---|---|---|---|
| Table | `POST …/values/{entityTypeKey}/bulk` | `valuesByOwnerId[ownerId][fieldKey]` — the field's key **is** a property name (`BulkEntityCustomFieldValuesResponse.cs:30-33`) | **Yes**, by property-name match |
| Form | `GET …/values/{entityTypeKey}/{ownerId}` | an array of `EntityCustomFieldValueResponse`, where `Key` is a property **value** and the datum sits under `Value` (`EntityCustomFieldValueResponse.cs:12-24`) | **No** — the only matchable name is `Value`, and restricting that would null every field's value |

**Ruling:** enforcement lives in the handlers for both shapes. The middleware is left alone as
defence in depth for the table shape; it is never the control. This also satisfies R4.

### R3 — A restricted field disappears; it does not come back as a labelled empty

Two options for the read shapes: null the `Value` and keep the descriptor, or omit the entry
entirely.

**Ruling: omit the entry** — from `Columns` in the bulk shape and from the array in the form shape.
Rationale: Identity's behaviour is that the **column disappears** (`generic-crud-view.tsx:566`), and
this package's whole purpose is parity with it. Keeping a labelled column of blanks tells the caller
the field exists, what it is called, and that they are excluded — the "there is a Salary column and
you may not see it" leak — and would additionally require the frontend to distinguish "empty because
unset" from "empty because restricted", which is precisely the ambiguity a nulling scheme cannot
express.

**Consequence to accept explicitly:** the caller cannot tell a restricted field from a
non-existent one. That is the correct trade and matches the existing behaviour for static fields.

### R4 — Enforce where a test can reach it, because P-7 means middleware cannot be proven

P-7 is recorded programme-wide: the API integration tests construct controllers directly with a
`TestCurrentUser` whose `HasPermission` returns `true` unconditionally, so **no existing test in any
module can prove any authorization behaviour**. A guard placed only in ASP.NET middleware or an
authorization filter is therefore **unprovable by anything this repo can run** — the exact shape of
false-green the programme has been burned by six times.

**Ruling:** every guard in this package sits in a **handler or a MediatR pipeline behavior**, both of
which unit tests drive directly with a substituted `ICurrentUser`. Each guard ships with a mutation
record: revert the guard, name the tests that fail. A guard that cannot be mutation-proven does not
ship.

### R5 — Write-side enforcement is inside this package's scope, not adjacent to it

`SaveCustomFieldValuesRequest` is a **full replace**: "a key absent from the request clears that
definition's stored value" (`SaveCustomFieldValuesRequest.cs:3-8`, implemented at
`SaveEntityCustomFieldValuesCommandHandler.cs:203`). So the moment R1–R3 land, a restricted caller's
next save omits the key it was never sent and **destroys the stored value**. No attacker, no
interaction.

**Ruling:** R1–R3 **must not ship without** the write-side rules below. They are one work package.

1. **Absent-because-restricted ≠ clear.** For a key restricted to this caller, preserve the stored
   value verbatim.
2. **An explicit write to a restricted key is rejected**, not silently dropped — 403, naming the
   resource, never echoing a value. Silent stripping would tell a client its save applied as
   submitted.
3. **The required check must not fire on a restricted key that already has a stored value**
   (`SaveEntityCustomFieldValuesCommandHandler.cs:227`), or the record becomes unsavable for that
   caller — see R6.

### R6 — A required custom field may not be restricted, guarded on both paths

The user has already ruled for row 5.3 that **a required field cannot be hidden**. The same dead end
arrives here by a different route: a restricted *required* field with no stored value can never be
satisfied by a caller who cannot see it, and `:227` rejects the save.

**Ruling:** reject the configuration, not the save. A definition marked `IsRequired` may not be added
to a restricted-field set, and a restricted field may not be marked `IsRequired`. **The guard must
sit on both paths** — the `IsRequired` mutation and the restriction mutation — or it is bypassed by
performing the two operations in the other order. This is the identical trap recorded in the row 5.3
research for option (c), and it is recorded here so it is not re-derived.

### R7 — Configuration UX: free text works, discoverability does not

Restricted fields are configured through a **free-text tag input** in `PermissionConfigDialog`
(`:68-101`) — the admin types field names by hand. Because matching is by name, an admin can already
type a custom field's key today; it simply has no effect, for the R1 reason.

**Ruling:** after R1, typed keys begin working, which is enough for correctness and **not** enough
for a product. The picker must offer the entity type's actual custom-field keys alongside the
screen's static fields. Ruled **in scope but as the last slice**, so a UX iteration cannot hold up
the security fix. Until it lands, the operator guide documents the hand-typed key.

### R8 — Frontend: remove the documented exemption, and filter forms as well as columns

`generic-crud-view.tsx:559-563` states custom-field columns are "never themselves subject to the FLS
filter above". That comment is the specification of the current gap and must be replaced, not
deleted silently.

**Ruling:** filter custom-field columns by the host resource's restricted set. And note the finding's
§6: **form fields are not filtered today for static fields either** — `restrictedFields` is consumed
only for columns. This package fixes forms for custom fields (they are simply absent from the
handler response after R3, so nothing renders). The equivalent static-field gap belongs to the
product-wide fix, not here — recorded, not adopted.

### R9 — Wave 6's export and search paths must honour this, or the feature is decorative

Nulling happens at the HTTP boundary and now, per R2, in three handlers. Wave 6 adds two further read
paths — the search projection (6.1) and export (6.4). An export that reads values directly would emit
restricted data into a spreadsheet.

**Ruling:** Wave 6 rows 6.1 and 6.4 inherit a hard requirement to route through the same
restriction filter, and the Wave 6 plan must cite this ruling. If Tier 1 lands first, the requirement
is a gate on those rows; if a row lands first, it is a defect against it.

### R10 — Impersonation and the system-protected bypass are open questions, not assumptions

`FieldProjectionMiddleware.cs:29` exempts the system-protected admin — intentional, keep. But the
login, refresh, impersonation and stop-impersonation handlers all pass `tokenData.RestrictedFields`
(e.g. `ImpersonateAdminCommandHandler.cs:105`, `StopImpersonationCommandHandler.cs:96`), and **that
chain was located but not traced**.

**Ruling:** before this package closes, trace whether impersonation can launder a restriction away
(admin A restricted, impersonates B unrestricted, or the reverse). If it can, that is a P0 in its own
right and belongs to the product-wide fix. **Do not assume either way.**

### R11 — The middleware's name matching is blunt; do not extend it

`FilterNode` (`FieldProjectionMiddleware.cs:151-190`) nulls **any** property whose name matches,
anywhere in the response tree, case-insensitively. Restricting `notes` on one resource nulls an
unrelated nested `notes` in that same response.

**Ruling:** out of scope, and specifically **do not** widen the middleware to carry custom-field
semantics — that would deepen a blunt instrument. Recorded as a defect for the product-wide fix, with
the note that handler-level filtering (R2) is precise by construction because it filters a typed
collection by key.

### R12 — Two resource derivations must converge, but not in this package

The middleware derives `resource` from the URL (`:215`); the authorization filter derives it from a
`[Resource]` attribute or the controller name (`RestrictedFieldsAuthorizationFilter.cs:27-37`). Two
derivations of one concept will drift.

**Ruling:** convergence belongs to the product-wide fix. This package neither depends on nor changes
either derivation — R1 sidesteps both by using the registry inside the handler.

---

## 2. Slice order

Each slice is independently verifiable and leaves the tree green. The write-side slice is **not**
optional and **not** last.

| # | Slice | Repo | Why here |
|---|---|---|---|
| 1 | Restricted-set resolution helper on the custom-fields side, keyed on `PermissionResource`, plus its unit tests | Backend | Nothing else can be tested until this exists |
| 2 | **Write-side rules** (R5): absent-because-restricted preserves, explicit write rejects, required check skipped for a restricted key with a stored value | Backend | Must precede the read filter, or the first save after slice 3 destroys data |
| 3 | Read filtering in all three handlers (R1–R3), entries omitted | Backend | Read parity with Identity |
| 4 | Config-time guard: required ⇎ restricted, on both paths (R6) | Backend | Closes the unsavable-record configuration |
| 5 | Frontend: remove the exemption, filter custom-field columns; forms follow automatically from R3 (R8) | Frontend | Column parity with Identity |
| 6 | Trace impersonation (R10); report, and fix only if it lands in this package's own surface | Backend | Must not close the package on an untraced assumption |
| 7 | Restricted-field picker offers custom-field keys (R7) | Frontend | UX; last so it cannot delay slices 1–5 |

**Repo serialization:** slices 1–4 and 6 are backend-only; slice 5 and 7 are frontend-only. Per the
handoff's standing rule, at most one agent per repo, and the two repos may proceed concurrently only
once slice 3 has defined the response shape slice 5 consumes.

---

## 3. Exit gates

1. **Backend suite green** (`scripe test backend`, whole-solution, unpiped) with a stated count.
2. **Frontend suite green** with a stated count.
3. **Every new guard mutation-proven**, each with its mutation, the tests it kills, and the tests it
   does *not* kill recorded in the ledger. Per R4, a guard provable only through middleware does not
   count as proven.
4. **The data-destruction case has a named regression test:** a restricted caller saves a record and
   the restricted value is still there afterwards. This is the test that would have caught the
   full-replace erasure, and it must fail if slice 2 is reverted.
5. **No new migration is expected.** If one appears, all nine artifacts per migration are verified
   and every `DropTable|DropColumn|AlterColumn|RenameTable|RenameColumn|DropIndex` hit is inside
   `Down()`.
6. **Operator guide updated** with how to restrict a custom field, and with the R3 consequence stated
   plainly: a restricted field is indistinguishable from one that does not exist.
7. **R10 answered in writing**, either "traced, cannot launder" or a filed P0.

---

## 4. What this package deliberately does not do

- It does not implement `FieldVisibilityRule` (row 5.3). That is the conditional layout tier, and it
  comes after, on top of this.
- It does not fix the product-wide write-path hole for static fields. That is
  `SCRIPE_FieldLevelSecurity_Write_Path_Finding.md` §8, a shared-security-layer change with its own
  review, per the user's decision to fix it product-wide as its own piece of work.
- It does not touch `FieldDefinition.Sensitivity`, the design spec's S-12 mechanism for encryption,
  masking, log and export exclusion. That is a third, orthogonal thing, and conflating it with
  restriction would repeat the framing error this document opens by correcting.
- It does not change the middleware (R11, R12).

---

## 5. Evidence index

Every claim above is read from source, not inferred:

| Claim | Location |
|---|---|
| Host permission resource exists per entity type | `IEntityTypeRegistry.cs:17` |
| Handlers already enforce that resource | `GetEntityCustomFieldValuesQueryHandler.cs:98`, `GetBulkEntityCustomFieldValuesQueryHandler.cs:100`, `SaveEntityCustomFieldValuesCommandHandler.cs:81` |
| Table shape exposes the field key as a JSON property | `BulkEntityCustomFieldValuesResponse.cs:30-33` |
| Form shape does not | `EntityCustomFieldValueResponse.cs:12-24` |
| Save is a full replace; absent clears | `SaveCustomFieldValuesRequest.cs:3-8`, `SaveEntityCustomFieldValuesCommandHandler.cs:203` |
| Required check rejects the omitted case | `SaveEntityCustomFieldValuesCommandHandler.cs:227` |
| Middleware nulls by property name, tree-wide | `FieldProjectionMiddleware.cs:151-190` |
| Middleware resource comes from the URL | `FieldProjectionMiddleware.cs:215` |
| Filter resource comes from an attribute or controller name | `RestrictedFieldsAuthorizationFilter.cs:27-37` |
| Custom-field columns exempt from the FLS filter, by design | `generic-crud-view.tsx:559-563` |
| Forms are not filtered at all | `generic-crud-view.tsx` — `restrictedFields` used only at `:545` and `:566` |
| Restricted fields configured as free text | `PermissionConfigDialog.tsx:68-101` |
