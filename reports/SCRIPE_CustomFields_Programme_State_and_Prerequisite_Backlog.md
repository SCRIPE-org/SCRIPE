# SCRIPE CustomFields — Programme State and Prerequisite Backlog

> **Type:** Consolidated assessment. Written after three consecutive waves were blocked, because at
> that point the blockage is a finding about the programme's sequencing rather than about three rows.
> **Date:** 2026-08-19 · **Verified against:** `SCRIPE-Backend` `bee36309`, `SCRIPE-Frontend` `9d24323b`.

---

## 1. What shipped

| Wave | State | Evidence |
|---|---|---|
| 0 — Stabilization | Complete | 4 confirmed defects + 5 recon findings closed |
| 1 — Domain rewrite | Complete **less Step 1.5 Part B** | 1.1–1.4 and 1.5A shipped; 1.5B gated on operations, not code |
| 2 — Value-type handler contract | Complete | 2.1, 2.2, 2.3a, 2.4-fallback, 2.5 |
| 3.1 — Tier A | Complete | `LongText`, `Date`-as-true-date, `DateTime`+zone, `MultiSelect` |
| 3.2 — Tier B batch 1 | Complete | `Email`, `Url`, `Phone`, `Percent`, `Rating` |
| 3.3 — Tier B batch 2 | Complete | `Currency`, `Duration`, `Time`, `Color` |
| **3.4 — Tier B batch 3** | **BLOCKED** | Two missing security components |
| **3.5 — Platform option sets** | **BLOCKED** | A data model that was never designed |
| **4 — Entity reference** | **BLOCKED** | A security abstraction that does not exist, plus a handler contract that cannot express the write path |
| 5 — Admin surfaces | Not yet researched | |
| 6 — Projections, migration, export | Not yet researched | |

**16 value types** shipped, up from 5. Backend **2884 tests / 0 failed**. Frontend **691 / 84 files**.
Every migration additive across PostgreSql, SqlServer and Oracle.

## 2. The pattern

**Eight consecutive steps have had scope that did not survive contact with the code** — 1.5, 2.3, 2.4,
3.1, 3.3, 3.4, 3.5, 4. The first five were *correctable*: a storage-shape argument or a convention
choice that a ruling could settle, after which the wave shipped. The last three are *blocked*: they
need components that no wave owns.

The common cause is visible in the design spec's own Wave 1.1 correction note: `Ownership` scoping,
`ValueJson`, and the entity-reference columns were **deliberately deferred** in 1.1 on the reasoning
that *"none of them are needed until a later wave actually adds an entity-reference or
JSON-config-bearing value type."* That reasoning was sound at the time. The consequence is that the
later waves which do need them have no step in which to build them — each row describes the *feature*,
and none describes the *foundation*.

This is not a failure of the analysis and not a failure of the earlier waves. It is a sequencing gap
in §8's wave table.

## 3. The prerequisite backlog

Each item below blocks at least one wave and belongs to no wave. None is a value-type task.

### P-1 — Per-record read authorization (blocks Wave 4 entirely)

Wave 4's exit gate requires that a caller without a target's read permission cannot enumerate a single
record through search, resolve, definition creation or export. D6/D7 say the picker must *"re-run the
target entity's own read authorization, per result."*

**There is nothing to re-run.** A target's read authorization today is a coarse
`[PermissionRequired("<resource>.view")]` filter on its controller plus the ambient EF tenant filter.
`GetStaffMembersQueryHandler.cs:13-45` and `GetPartyPeopleQueryHandler.cs:13-43` contain **zero lines
of authorization code**. `IEntityExistenceRegistry`'s 14 checkers perform no authorization at all. The
reader family (`IAdminReader` et al.) resolves by `(tenantId, entityId)` with no caller context.

Building this means inventing per-result authorization six times, in modules CustomFields does not
own, **stricter than anything this product enforces on any read path today**. That is an
architecture decision, not an implementation task.

### P-2 — Media retrieval authorized per owning record (blocks `File` and `Image`)

The media subsystem is substantial and works. But retrieval authorizes on tenant + the flat
`medias.view` permission and never learns which record a file belongs to
(`DownloadsController.cs:79-91`, `DownloadQueries.cs:84-101`). CustomFields authorizes per owner
entity. Shipping a media-referencing value type makes that mismatch reachable.

**Not a live incident** — no custom field stores a media reference today.

### P-3 — A server-side HTML sanitizer (blocks `RichText`)

None exists. Zero dependency hits for HtmlSanitizer / Ganss / AngleSharp / HtmlAgilityPack. The only
HTML-touching class is `EmailHtmlSanitizer`, a five-name regex denylist scoped to email.

Coupled to this: `InputSanitizationMiddleware` strips every `<...>` from every JSON string body
globally (`:52-53`, `:207`), so `RichText` cannot store HTML at all today — **and that middleware is
currently the only global XSS guard on the values route.** Excluding the route without shipping a
sanitizer in the same change would remove that protection from all 17 existing types.

### P-4 — A shared option-set entity (blocks Wave 3.5, and Wave 5.1's editor)

`FieldOption` is structurally a private per-field list: a required FK to one `FieldVersion` and a
unique index on `(FieldVersionId, Key)`. Grep for `OptionSet` returns zero real hits. The
binding-by-id concept §4.4 promises needs a new aggregate plus a nullable `FieldVersion.OptionSetId`.

### P-5 — `Ownership` scoping (blocks platform-owned anything)

`SystemOwned` / `PlatformOwned` / `TenantOwned` was deferred in Wave 1.1 and never shipped. The coarse
`TenantId == null` convention means *"inherited by every tenant"*, not *"read-only to tenants"*. No
ownership check exists on any option-editing path.

### P-6 — Authoritative reference data (blocks Wave 3.5's data half)

Three of four named standards have no in-repo source: ISO 3166, ISO 4217, BCP 47. Waves 3.2 and 3.3
each hit two of these independently and explicitly declined to fill them, falling back to shape-only
validation. Only IANA tz has a clean runtime-API precedent, and only on the frontend.

### P-7 — An authorization test harness (blocks Wave 4.7, and undermines existing coverage)

**This one matters beyond Wave 4.** The API integration tests never exercise the ASP.NET authorization
pipeline — they construct controllers directly with a `TestCurrentUser` whose `HasPermission` returns
`true` unconditionally. **No existing integration test can prove any authorization behaviour.** That is
true today, for every module, independent of CustomFields.

### P-8 — Delete-event propagation (blocks Wave 4.5)

§4.5 says target modules publish a delete event and CustomFields reacts.
`DeleteStaffMemberCommandHandler.cs:33-54` publishes nothing, and CustomFields subscribes to no delete
event from any module. Grep for `IEventBus` / `EntityDeleted` / `OwnerDeleted` in CustomFields returns
zero.

## 4. Latent defects found along the way, owned elsewhere

These were found while researching CustomFields and belong to other modules. None was adopted or
silently fixed.

| Finding | Owner |
|---|---|
| `OperatingPolicy.OpensAt/ClosesAt` store as lexical `NVARCHAR2(48)` on Oracle — will not sort or compare as times | FacilityOperations |
| `ApiKeyDailyStats.cs:13` — model and shipped Oracle schema now disagree after Wave 3.1's Core `DateOnly` convention branch | Integrations |
| `AnalyticsDailyMetricConfiguration.cs:28` asserts EF generates a filtered index on Oracle; unverified and probably wrong | Analytics |
| `ValueOptionId`'s `ClientSetNull` never fires for `FieldOptionStatus.Deleted` (a soft delete), leaving dangling references with no cleanup | CustomFields, latent |
| `VALIDATION_MAX_LENGTH` unmapped in the frontend error handler | Frontend |
| `<Label htmlFor>` inert for ~34 `GenericSelect` sites | Frontend |

## 5. What is still buildable without any prerequisite

- **Wave 5** — admin surfaces. `FieldGroup` and `FieldVisibilityRule` entities **did** ship in Wave 1.1,
  so 5.2 and 5.3 may be genuinely buildable. 5.1 (option-set editor) is blocked behind P-4. Needs
  research.
- **Wave 6** — projections, migration jobs, usage/impact, export, audit trail. Needs research; 6.4's
  export is also the missing fourth path in Wave 4's exit gate.
- The six latent defects above, each small and independently shippable.

## 6. Recommendation

The prerequisite backlog is not CustomFields work. P-1 and P-7 in particular are product-wide
architecture and testing decisions that happen to be surfaced by this module first. Attempting them
inside a value-type wave would mean changing shared security boundaries from a feature session — which
is precisely what CLAUDE.md §10's P0 rule tells us not to do.

**Recommended sequence:** research Waves 5 and 6 to establish what remains genuinely buildable, ship
that, and hold P-1 through P-8 as a separate, explicitly-scoped programme with its own review.
