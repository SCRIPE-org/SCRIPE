# SCRIPE CustomFields — Prerequisite Programme P-1 … P-4

> **Type:** Scoping and recommendation document for the four prerequisites that block value types.
> Written because the consolidated backlog's one-paragraph entries were sized by grep, and three of
> the four turned out to be a different size than that suggested — one much smaller, two larger.
>
> **Date:** 2026-08-20 · **Verified against:** `SCRIPE-Backend` `0fd9ddc2`.
>
> **Supersedes** the P-1 and P-4 entries in
> `SCRIPE_CustomFields_Programme_State_and_Prerequisite_Backlog.md` §3. P-2 and P-3 are re-verified
> and stand, with sizing added.
>
> **Relationship to the Wave 4 ruling:** `SCRIPE_CustomFields_Wave4_EntityReference_Authorization_Ruling_Supersede.md`
> already corrected P-1's *architectural* verdict. This document carries that correction into the
> backlog, prices it, and does the same exercise for the other three.

---

## 0. Summary

| | Blocks | Old verdict | Verdict now | Shape |
|---|---|---|---|---|
| **P-1** Per-record read authorization | Wave 4 entirely; 6.4's value export | "invent per-result authorization six times, stricter than anything this product enforces" | **Smaller again — see §1.2. Tenant isolation is ALREADY enforced by the ambient DbContext filter, so what remains is one plumbing contract (`IEntityLookupProvider`) plus a SEPARATE, optional functional change to honour scope overrides.** | Much smaller |
| **P-2** Media authorized per owning record | `File`, `Image` | "the mismatch becomes reachable" | **A missing linkage, not a missing check** — `MediaFile` has no owner reference to authorize against | Larger, and it is a schema change |
| **P-3** Server-side HTML sanitizer | `RichText` | "none exists" | **Stands, and it is two changes that must ship together** — a sanitizer and a middleware carve-out | As stated; the coupling is the risk |
| **P-4** Shared option-set entity | Wave 3.5; Wave 5.1's editor | "a new aggregate plus a nullable FK" | **Stands structurally, but the hard part is the version model, not the entity** | Larger than one aggregate |

**One of the four is now cheap. None of the four is a CustomFields task.** P-1 and P-2 change
shared security boundaries; P-3 changes a global input filter; P-4 changes the definition/version
model every value type reads through.

**Recommended order: P-1, then P-3, then P-4, then P-2.** Rationale in §5.

---

## 1. P-1 — Per-record read authorization

### 1.1 What is missing

Three things, all bounded:

1. **`GetPartyPeopleQueryHandler` and `GetStaffMembersQueryHandler` never call the scope service.**
   They contain no authorization code at all; a caller with the coarse `*.view` permission sees every
   record their tenant filter admits.
2. **No cross-module lookup contract.** `IEntityLookupProvider` has zero occurrences repo-wide. A
   picker needs to ask a target module "give me the records this caller may reference, matching this
   search term" and there is no interface that expresses it.
3. **The reader family carries no caller context.** `IAdminReader` and its siblings resolve by
   `(tenantId, entityId)`.

### 1.2 CORRECTION (2026-08-20, verified at `602efe23`): the gap is functional, not a security hole

**This supersedes §1.1's framing and my own earlier wording in this document, both of which read as
though the two target handlers leak data. They do not.**

Verified directly:

| Fact | Evidence |
|---|---|
| `StaffMember` is `ITenantAwareEntity` with a `TenantId` | `Hrms.Domain/Entities/StaffMember.cs:10-12` |
| `PartyPerson` is `ITenantAwareEntity` with a `TenantId` | `PartyKernel.Domain/Entities/PartyPerson.cs:9-11` |
| Both contexts apply the ambient filter | `HrmsDbContext.cs:42`, `PartyKernelDbContext.cs:43` — both call `ApplyTenantFilters` |
| The list read goes through the filtered set | `StaffMemberRepository.GetPagedAsync:32` uses the base `AsNoTracking()`, which is `DbSet.Where(!IsDeleted).AsNoTracking()` over the filtered `DbSet` |
| The endpoint is permission-gated | `StaffMembersController.cs:36-37` — `[PermissionRequired("staff-members.view")]` |

So the complete read authorization for a staff member today is:

```
[PermissionRequired("staff-members.view")]  +  TenantId == null || TenantId == CurrentTenantId  +  !IsDeleted
```

**"Zero lines of authorization code in the handler" is literally true and materially misleading.**
The authorization is at the DbContext level. There is no cross-tenant leak on these reads.

**What the real gap is:** scope overrides are not honoured. A permission carrying `hierarchy` or
`all_tenants`, or an ad-hoc `ScopeGrant`, has no effect — the ambient filter only ever admits the
current tenant. An admin *entitled* to see child tenants cannot. That is a **functional** gap, and
adopting `IDataScopeService` in those handlers would *widen* access, not narrow it. It should be
sequenced and reviewed as a feature, not as a security fix.

**Two consequences that change Wave 4's size.**

1. **Wave 4's exit gate is satisfiable today.** The gate requires that a caller without the target's
   read permission cannot enumerate a record through the picker. The target's read authorization is
   the coarse permission plus the tenant filter — so a picker that requires `staff-members.view` and
   reads through the same tenant-filtered repository is **exactly as strict as the target's own list
   endpoint**. It is not possible to be stricter without inventing a rule the product does not have.

2. **"Re-run the target's own read authorization, per result" has a trivial answer**, because the
   target's authorization is not per-result. D6/D7's requirement is met by applying the same
   permission and the same filtered repository — which is what `IEntityLookupProvider` would do
   anyway.

**This does not make P-1 unnecessary.** `IEntityLookupProvider` is still needed: without it,
CustomFields has no way to ask another module for an authorized, scoped, paged projection, and
deny-by-default for unregistered entity types still has to be built. What changes is that the
contract is a **plumbing** contract rather than a new authorization model, and the two handler
changes become a separate, optional, functional improvement.

**One product question this raises, and it is genuinely the user's:** is tenant-wide the intended
read scope for people-like entities? If yes, Wave 4 proceeds now on the analysis above. If the intent
is finer — a manager sees only their own reports, say — then that rule exists nowhere in the product
today, and building it inside a picker would make the picker stricter than the list view it mirrors,
which is safe but incoherent. That is a decision to take before Wave 4, not during it.

**A second observation, recorded not adopted.** The ambient filter admits `TenantId == null` rows to
*every* tenant. For `CustomField` that is deliberate — platform-owned definitions inherited by all.
For a `StaffMember` or a `PartyPerson`, a null tenant is far more likely a data defect than a
feature, and it would make that person visible in every tenant. No such rows are known to exist; the
observation is that nothing prevents them. Owner: Hrms and PartyKernel.

### 1.3 Why the old verdict was wrong

The backlog said building this means *"inventing per-result authorization six times, in modules
CustomFields does not own, stricter than anything this product enforces on any read path today."*

**The last clause is false, and it is the clause that made the item look unaffordable.**
`IDataScopeService` is live, registered in `Core.Infrastructure/DependencyInjection.cs`, and already
applied on read paths — `GetAdminsQueryHandler`, `GetAdminByIdQueryHandler`,
`GetAdminsByTenantIdQueryHandler`, `GetAdminRolesQueryHandler`, and (directly relevant to Wave 4's
export clause) `ExportAuditLogsQueryHandler`. It resolves an effective scope per permission code from
`Permission.DefaultScope`, `RolePermission.ScopeOverride` and ad-hoc per-admin `ScopeGrant`
overrides, and `TenantHierarchyQueryExtensions.WithTenantHierarchy` applies the resulting set to an
`IQueryable`.

The earlier finding — that the two target handlers have zero authorization code — is correct and
stands. The error was concluding from it that no primitive exists. The fix is *adopt the existing
call*, not *invent a policy*.

**This document's own row 6.6 is a worked example.** `GetFieldHistoryQueryHandler` resolves
`GetAccessibleTenantIdsAsync("custom-fields.view-history")` once and passes the set into the
repository, where it is applied in SQL. Permission-code driven, one round trip, no per-result check.
That is the whole pattern, and it took a handful of lines.

### 1.4 Recommended solution

**Reuse and extend `IDataScopeService`. Do not introduce a parallel authorization architecture.**

- **Step 1 — adopt the scope call in the two target handlers.** `GetStaffMembersQueryHandler` and
  `GetPartyPeopleQueryHandler` resolve their own permission code's accessible-tenant set and pass it
  into their repositories. Owned by Hrms and PartyKernel respectively, not by CustomFields.
- **Step 2 — one new contract, `IEntityLookupProvider`.** Implemented once per referenceable entity
  type, **inside the owning module**, so the target module remains the owner of its authorization
  rules. The contract returns an authorized, scoped, paged projection — id, display label, and
  nothing else. CustomFields consumes it and never learns the target's rules.
- **Step 3 — query-level scoping only.** The provider applies its scope to the `IQueryable` before
  materialising. No load-then-filter, and no per-result loop.
- **Step 4 — deny-by-default at the seam.** An entity type with no registered provider is not
  referenceable. Absence must be a refusal, not an unfiltered read.

**On the encrypted-id boundary:** ids stay opaque on the wire, are decrypted inside the trusted
application layer, validated for existence + tenant + authorization, and the real `Guid` is persisted.
Ciphertext is never stored — AES-GCM uses a fresh nonce per call, so the ciphertext is unstable and
neither storable nor comparable.

### 1.5 Alternatives and trade-offs

| Option | Trade-off |
|---|---|
| **Recommended: extend `IDataScopeService` + `IEntityLookupProvider`** | One new interface. Authorization stays with the owning module. Query-level. Requires touching two modules CustomFields does not own. |
| Coarse permission + tenant filter only | Cheapest, and **rejected** — it is what Wave 4's exit gate explicitly forbids, and it would let a caller enumerate records they cannot open. |
| Widen the reader family (`IAdminReader` et al.) to take caller context | Reuses an existing seam, but that seam is a point-resolve-by-id contract; widening it into a search surface changes a contract many modules depend on, for a use case it was not shaped for. Wave 4's R2 already ruled against it and that ruling stands. |
| A central authorization service owning every entity's rules | Superficially tidy; **rejected** — it makes CustomFields (or Core) the owner of authorization rules for entities it does not own, which is the exact inversion the direction for this work rules out. |

### 1.6 Scope and affected modules

| Module | Change |
|---|---|
| Hrms | Adopt the scope call in `GetStaffMembersQueryHandler`; implement `IEntityLookupProvider` for staff |
| PartyKernel | Same for `GetPartyPeopleQueryHandler` / party people |
| Core.Application | Define `IEntityLookupProvider` |
| Host/API | Register providers; deny-by-default when none is present |
| CustomFields | Consume only |

**Not blocked on P-7.** P-7 (no authorization test harness) means this cannot be proven by an
*integration* test. It can be proven at the handler level, which is where every other scope-service
call site in this product is proven today. Shipping it with the same evidence standard as
`GetAdminsQueryHandler` is not a lowered bar — it is the existing bar.

---

## 2. P-2 — Media retrieval authorized per owning record

### 2.1 What is missing

Not a check. **A link.**

`MediaFile` has exactly these fields relevant here: `StoragePath`, `PublicUrl`, `FolderId`,
`TenantId`. **There is no owning-record reference of any kind** — no owner entity type, no owner id,
no association table.

Retrieval authorizes on two things:

- the `medias.view` permission (with a narrow bypass path), and
- `CanAccessFileQuery`, which is `_mediaFiles.AsNoTracking().AnyAsync(f => f.StoragePath == needle || f.PublicUrl == needle)`
  — the global tenant filter, as its own comment states.

### 2.2 Why the current architecture cannot satisfy it

A per-owning-record authorization check needs to know the owning record. Nothing in the media
subsystem records it. So this is not "wire up an existing check on a new path" — the information the
check would need does not exist in the schema.

The mismatch matters because CustomFields authorizes per owner entity: a value on a staff record is
reachable only to a caller who may read that staff record. A `File` value type would store a media
reference, and retrieving it would fall back to tenant-wide `medias.view` — so any caller who may
view any media in the tenant could fetch a file attached to a record they cannot open. For a youth
sports product that is a document about a minor.

**Not a live incident.** No custom field stores a media reference today, and this is the reason
`File`/`Image` stay blocked rather than being shipped and fixed later.

### 2.3 Recommended solution

**Add an owner reference to the media subsystem, and authorize retrieval through the owning
module — the same `IEntityLookupProvider`-style seam P-1 introduces.**

- A nullable `(OwnerEntityTypeKey, OwnerEntityId)` pair on `MediaFile`, set at registration time by
  whoever attaches the file. Nullable because the existing library-style media (folders, tenant
  assets) has no owner and must keep working.
- Retrieval: when an owner is present, the caller must be authorized for that owner record —
  delegated to the owning module, not decided in Media.
- **Deny-by-default:** an owner reference naming an entity type with no registered authorization
  provider is refused, not waved through. Otherwise adding the column makes files *less* safe than
  leaving them ownerless.

### 2.4 Alternatives and trade-offs

| Option | Trade-off |
|---|---|
| **Recommended: owner columns + delegated authorization** | Additive migration on three providers. Requires P-1's seam to exist first, which is why P-1 is sequenced ahead. |
| Association table instead of columns | Supports many-to-many attachment, which nothing needs today. More joins on the hottest read path in the subsystem, for flexibility no requirement asks for. |
| Signed, short-lived download URLs scoped at issue time | Genuinely strong, and it composes with the above rather than replacing it — the *issuing* endpoint still has to decide whether this caller may have this file, which needs the owner link. Worth doing later; it does not remove this prerequisite. |
| Store the file bytes in the custom-field value | **Rejected.** Duplicates the whole media subsystem inside CustomFields, and abandons virus scanning, deduplication, quota accounting and retention. |

### 2.5 Scope and affected modules

| Module | Change |
|---|---|
| Media | `MediaFile` owner columns + migration ×3 providers; registration path sets them; retrieval enforces |
| Core.Application | Reuses P-1's authorization seam |
| Every module owning a referenceable entity | Provides the authorization decision for its own records |
| CustomFields | Consumes; `File`/`Image` handlers |

---

## 3. P-3 — A server-side HTML sanitizer

### 3.1 What is missing

Re-verified at HEAD: **zero** dependency references to HtmlSanitizer, Ganss, AngleSharp or
HtmlAgilityPack across every `.csproj`. The only HTML-touching class in the product is
`EmailHtmlSanitizer`, a small regex denylist scoped to email bodies. A denylist is the wrong shape
for untrusted rich text and must not be promoted into that role.

### 3.2 Why this is not simply "add a dependency"

`InputSanitizationMiddleware` strips every `<...>` from every JSON string body globally —
`HtmlTagRegex = new(@"<[^>]*>")` — with a configurable `ExcludedPathPrefixes` carve-out list.

Two consequences:

1. **`RichText` cannot store HTML at all today.** The markup is destroyed before any handler sees
   it.
2. **That middleware is currently the only global XSS guard on the values route.** Excluding the
   route so `RichText` can work would remove that protection from all **17** value types that route
   already serves, not just the new one.

**So the two changes are coupled and must ship in one commit.** Carving out the route without a
sanitizer in the same change is a regression for every existing type; adding a sanitizer without the
carve-out leaves the feature non-functional and hides the fact that it is.

### 3.2b CORRECTION (2026-08-20, verified by test): the victim is not rich text, it is email — today

Two facts, both verified rather than reasoned about, in
`tests/API.IntegrationTests/Middleware/InputSanitizationMiddlewareBodyShapeTests.cs`:

**1. `RichText` does not exist.** `CustomFieldValueType` runs `Text = 0` through `Color = 16` with no
rich-text member, there is no `RichTextValueTypeHandler` among the 17 handlers, and the string
"RichText" appears nowhere in the codebase. So P-3 as written is a prerequisite for a value type that
has not been designed, let alone built.

**2. Email is already the victim, and has been since S0.18 shipped.** `EmailHtmlSanitizer.Sanitize`
has six live call sites, every one of them on a request-supplied email body:

| Call site | Field |
|---|---|
| `SendBulkEmailCommand:155,159` | body, `SignatureHtml` |
| `SendManualEmailCommand:209,214` | body, `SignatureHtml` |
| `SendLeadEmailCommandHandler:81` | `request.BodyHtml` |
| `UpdateLeadStatusCommandHandler:167` | `request.EmailBodyOverride` |

`POST /api/v1/leads/{id}/send-email` is a JSON POST on a path that matches none of the four
`ExcludedPathPrefixes`. So `InputSanitizationMiddleware` rewrites the body first, and
`<p>Hello <b>Ahmed</b></p>` reaches the handler as `Hello Ahmed` — asserted against the real route
and the real property name, not against my reading of the prefix list.

Two consequences follow:

- **`EmailHtmlSanitizer` is dead defence at all six call sites.** It runs against a string from which
  every tag has already been removed. Its regex denylist has never had to hold, which is also why
  nobody has noticed that it would not have held: an unclosed `<script>` at end-of-input survives its
  pattern, and it deliberately preserves `<style>`.
- **Email bodies lose their formatting silently.** No error, no warning; the markup is simply gone by
  the time it reaches the mail transport. That is a shipped functional defect, P1 rather than P0 —
  the security posture is accidentally *stricter* than intended, not weaker.

**So P-3 acquires a real consumer today, and its shape changes accordingly.** The coupling rule in
§3.2 was right and is now satisfiable for real: the carve-out and the allowlist sanitizer can ship in
one commit, against the email routes, fixing a live defect — instead of being staged for a value type
that does not exist.

**Revised P-3 scope:**

| Item | Status |
|---|---|
| `HtmlSanitizer` 9.2.995 (mganss, AngleSharp-backed allowlist) — verified reachable on nuget.org, not in the local cache | Add |
| `IHtmlSanitizer` + an allowlist implementation, with an **Email profile** (permits the inline styles and table layout email needs) and a **RichText profile** (tighter, for later) | Add |
| The six `EmailHtmlSanitizer` call sites repointed to the Email profile, and the regex denylist deleted so it cannot be reintroduced | Change |
| A narrow `ExcludedPathPrefixes` carve-out for the email routes only, **in the same commit** | Change — the security-sensitive half |
| Rich-text carve-out, `RichTextValueTypeHandler`, editor | **Deferred** until the value type is designed. Carving out the values route today would strip the global guard from all 17 existing value types in exchange for nothing. |

The one judgement call worth stating plainly: narrowing a global XSS guard is a security-boundary
change, even when what replaces it on that path is strictly stronger. The allowlist is stronger than
the denylist it supersedes, and stronger again than the tag-stripping it re-permits — but it is a
deliberate narrowing of a guard that currently covers those routes, and it should be reviewed as one.

### 3.3 Recommended solution

**An allowlist-based sanitizer, applied in the value-type handler, plus a path carve-out in the same
change.**

- Allowlist of elements and attributes — never a denylist. A denylist is a permanent race against
  browser parser quirks.
- Applied in `RichTextValueTypeHandler.Validate`/`Write`, so the stored value is already safe and no
  reader has to remember to sanitize. Sanitize on write, not on render: one write path, unbounded
  read paths.
- The carve-out narrowed to the values route only, and only for the field payload — not the whole
  controller.
- Store the sanitized output, and reject rather than silently rewrite when sanitization changes the
  meaning, so a user is told their markup was not accepted.

### 3.4 Alternatives and trade-offs

| Option | Trade-off |
|---|---|
| **Recommended: allowlist sanitizer on write + narrow carve-out** | One dependency; one middleware config change; must ship together. |
| Markdown instead of HTML | Sidesteps HTML sanitization and survives the existing middleware unchanged — but Markdown renderers emit HTML, so the escaping problem moves to render time and multiplies across every read path. Also a product change: users expect a rich-text editor. |
| Sanitize at render | **Rejected.** One write path versus every current and future read path, exporter and email template. |
| Extend `EmailHtmlSanitizer` | **Rejected.** Promotes a five-name regex denylist into a security boundary it was never built for. |

### 3.5 Scope and affected modules

| Module | Change |
|---|---|
| Core.Infrastructure | The sanitizer service + dependency |
| Host/API | `InputSanitizationMiddleware` carve-out — **the security-sensitive half** |
| CustomFields | `RichTextValueTypeHandler` |
| Frontend | Rich-text editor; render-side escaping retained as defence in depth |

---

## 4. P-4 — A shared option-set entity

### 4.1 What is missing

`FieldOption` is structurally a **private per-field list**: a required FK to one `FieldVersion`
(`.IsRequired()`), and a unique index on `(FieldVersionId, Key)`. Grep for `OptionSet` returns zero
hits in `src/`. So a shared, reusable option list — "Countries", "Age groups" — has nowhere to live.

### 4.2 Why the old sizing was too small

The backlog said this needs *"a new aggregate plus a nullable `FieldVersion.OptionSetId`."* That is
the easy half. The hard half is the **version model**, and it is not mentioned:

- A `FieldVersion` currently owns its options, so an option list is immutable exactly as long as its
  version is. A *shared* set is edited independently of every field bound to it — so either the set
  is versioned too, or editing it retroactively changes the meaning of values already stored against
  the old option list.
- `EntityFieldValue.ValueOptionId` points at a `FieldOption` row. If options move to a shared set,
  that FK either follows them (a migration of the busiest table in the module) or the two option
  models coexist (two code paths in every Select/MultiSelect read, write and validate).
- **`Ownership` scoping is genuinely absent** (P-5). A platform-provided option set that tenants may
  read but not edit has no mechanism to express that: `TenantId == null` means *"inherited by every
  tenant"*, not *"read-only to tenants"*, and no ownership check exists on any option-editing path.
  So P-4 and P-5 are one piece of work, not two.

### 4.3 Recommended solution

**A versioned `OptionSet` aggregate, bound by id, with `FieldOption` retained as the per-version
materialisation.**

- `OptionSet` + `OptionSetVersion` + `OptionSetItem`, mirroring the definition/version model already
  in place so there is one versioning idiom in the module rather than two.
- `FieldVersion` gains a nullable `OptionSetVersionId`. **Binding to a VERSION, not to a set** — that
  is what keeps stored values meaningful when the set is later edited, and it is the decision the old
  sizing skipped.
- `FieldOption` stays as the per-version projection, so `EntityFieldValue.ValueOptionId` is untouched
  and the busiest table in the module needs no migration. Binding a set materialises its items into
  the version's own options.
- Ship the `Ownership` enum (P-5) in the same package, since a platform-owned option set is the
  primary use case and is unexpressible without it.

### 4.4 Alternatives and trade-offs

| Option | Trade-off |
|---|---|
| **Recommended: versioned set, bound by version, materialised into `FieldOption`** | Largest design surface, but leaves the value table and every existing read path untouched. |
| Unversioned shared set, referenced live | Much simpler, and **rejected** — editing a set retroactively rewrites the meaning of stored values, with no record that it happened. |
| Repoint `EntityFieldValue.ValueOptionId` at set items | Removes the duplication the recommendation accepts, at the cost of migrating the busiest table in the module across three providers, with a live dual-write. The duplication is cheaper than that migration. |
| Reference data as a value type instead (`Country`, `Currency`) | Solves the *common* cases without any of this, and is worth doing on its own merits — but it does not give tenants reusable lists of their own, which is what §4.4 of the design spec promises. Blocked separately on P-6 (no in-repo ISO 3166 / 4217 / BCP 47 source). |

### 4.5 Scope and affected modules

| Module | Change |
|---|---|
| CustomFields.Domain | `OptionSet`, `OptionSetVersion`, `OptionSetItem`, `Ownership` |
| CustomFields.Infrastructure | Configurations + migrations ×3 providers |
| CustomFields.Application | Binding, materialisation, ownership guards on every option-editing path |
| Frontend | Option-set editor (Wave 5.1) + set picker on the field editor |

**Contained entirely within CustomFields**, unlike P-1, P-2 and P-3. That makes it the largest of
the four in code and the least risky in blast radius.

---

## 5. Sequence

**P-1 → P-3 → P-4 → P-2.**

1. **P-1 first**, because it is now the cheapest of the four *and* it is the seam P-2 needs. Doing
   P-2 first would mean inventing that seam inside Media and then reconciling it.
2. **P-3 second.** Self-contained, one dependency, and it closes a real gap in the meantime: today
   the values route's only XSS guard is a global regex, which is a guard nobody chose so much as
   inherited.
3. **P-4 third.** Biggest design surface, entirely inside CustomFields, and it absorbs P-5. It
   blocks Wave 3.5 and Wave 5.1 — the last two admin-surface rows.
4. **P-2 last.** Needs P-1's seam, and needs a migration on the media subsystem. It blocks only two
   value types.

### What each unblocks

| Prerequisite | Unblocks |
|---|---|
| P-1 | Wave 4 entirely (`EntityReference`, `UserReference`); Wave 6.4's value export; Wave 6.1's cross-module projection contract |
| P-2 | `File`, `Image` |
| P-3 | `RichText` |
| P-4 (+P-5) | Wave 3.5 platform option sets; Wave 5.1's option-set editor |

**P-6, P-7, P-8 are not in this document's scope**, and two of them have moved:

- **P-8 (delete-event propagation) is no longer a missing architecture.** A transactional outbox is
  live — capture inside `BaseDbContext.SaveChanges`, `OutboxProcessorJob`, `IEventBus` with RabbitMq
  and in-process implementations, `IDomainEventPublisher` already consumed by Marketplace. The gap is
  that target modules do not publish and CustomFields does not subscribe. See the Wave 4 supersede
  ruling.
- **P-7 (authorization test harness) remains the largest unaddressed item in the programme**, and it
  is product-wide rather than CustomFields'. The API integration tests construct controllers directly
  with a `TestCurrentUser` whose `HasPermission` returns `true` unconditionally, so no existing
  integration test in any module can prove any authorization behaviour. It does not block P-1 (see
  §1.6) but it does mean every authorization guard in this product rests on handler-level evidence
  alone.

---

## 6. What this document deliberately does not do

It does not implement any of the four. Each changes a shared boundary — security, a global input
filter, or the definition/version model every value type reads through — and doing that from inside a
value-type wave is precisely what the P0 stop rule exists to prevent. They want their own scoped work
package and their own review.
