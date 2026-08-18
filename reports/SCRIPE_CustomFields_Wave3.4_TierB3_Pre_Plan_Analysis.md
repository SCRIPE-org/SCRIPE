> **CONTROLLER VERIFICATION NOTE, added before commit.** Three load-bearing claims below were
> re-verified directly against source rather than accepted:
>
> 1. **No HTML sanitizer dependency exists** — grep across every `.csproj` and `.props` returns zero
>    hits for HtmlSanitizer / Ganss / AngleSharp / HtmlAgilityPack. CONFIRMED.
> 2. **`InputSanitizationMiddleware` strips all HTML globally** — `InputSanitizationMiddleware.cs:52-53`
>    declares `Regex(@"<[^>]*>")` and `:207` applies it via `Replace(input, string.Empty)`. CONFIRMED.
> 3. **Media retrieval authorizes at tenant + flat-permission granularity** — CONFIRMED, but with one
>    correction to the analysis below. The `!IsAuthenticated => return true` branch in
>    `CanBypassMediaViewPermission` is **documented and reasoned in its own remarks block**, which
>    states that `CanAccessFileQuery`'s tenant filter admits only `TenantId == null` rows for an
>    anonymous caller — assets deliberately meant to be publicly reachable. **That branch is not the
>    finding.** The finding is the narrower one: an *authenticated* same-tenant caller holding the flat
>    `medias.view` permission can fetch any media path in that tenant, with no check against the
>    permissions of the record the file belongs to.
>
> **This is a PREREQUISITE, not a live incident.** No custom field stores a media reference today, so
> the mismatch is not currently reachable through CustomFields. It becomes a P0 the moment `File` or
> `Image` ships. Stated precisely so this document is not read as reporting an active breach.

---

# SCRIPE CustomFields Wave 3.4 — Tier B Batch 3 — Pre-Plan Analysis

> **Type:** Ruling document, same standing as every prior CustomFields pre-plan analysis.
> **Scope:** `File`, `Image`, `RichText`.
> **Date:** 2026-08-19 · **Verified against:** `SCRIPE-Backend` `bee36309`, `SCRIPE-Frontend` `9d24323b`.
> **Written to:** `D:/01_PROJECTS/SCRIPE/reports/SCRIPE_CustomFields_Wave3.4_TierB3_Pre_Plan_Analysis.md`
>
> **Headline: the scope does not hold, for the sixth consecutive step — and this time it does not hold in kind, not merely in size.** The three preceding waves' overruns were storage and convention corrections a value-type wave could still absorb. This row's overrun is two pieces of work CustomFields does not own and cannot write: a server-side HTML sanitizer that does not exist anywhere in this backend, and a per-record authorization check on media retrieval that does not exist anywhere in the Media module. **Neither is a handler. Neither is a column. Both are security components.**
>
> **RULING: Wave 3.4 must not proceed as specified.** See §1.4 for what would have to change.

---

## 1. Scope check

### 1.1 The row

`SCRIPE_CustomFields_Value_Type_System_Design.md:670` — *"Tier B batch 3 (`File`, `Image`, `RichText` — each with its §6 control)"*.

The five words "each with its §6 control" carry the entire wave. For the eleven types shipped in 3.1–3.3 the §6 control was a validation rule inside a handler. For these three it is not.

| Type | §6 control | Does that control exist? | Buildable now? |
|---|---|---|---|
| `File` | S-13 — *"Serve uploads through an authorizing endpoint"* | Endpoint exists; **its authorization is the wrong granularity** (§2 R1) | **NO — blocked on a P0** |
| `Image` | S-13, same | Same | **NO — blocked on the same P0** |
| `RichText` | S-3 — *"Server-side sanitizer on the write path"* | **Does not exist in this backend at all** (§2 R2) | **NO — blocked on a dependency decision** |

**Zero of three are buildable now.** That is a different answer from 3.1/3.2/3.3, all of which were buildable once their storage rulings were corrected.

### 1.2 File/Image — the loud statement, stated precisely

The instruction was to say loudly if File/Image require a media subsystem that does not exist. **The honest answer is more specific than that, and worse.**

**The media subsystem exists and is substantial.** Four domain entities, its own `MediaDbContext`, migrations on all three providers, permission/feature/menu providers, a soft-delete cleanup job, a four-implementation `IBlobStorage` abstraction, a nine-scheme `FileService` with extension allowlists + magic-byte validation + real SVG sanitization, a chunked-upload flow with entitlement-driven storage quotas, a `Content-Disposition: attachment` download path, and a locked-down static-file branch. Evidence: `src/Modules/Media/Media.Domain/Entities/{Medias,MediaFile,MediaFolder,MediaAccessGrant}.cs`; `Media.Infrastructure/Persistence/MediaDbContext.cs:42`; `Core.Infrastructure/Services/FileService.cs:61-116`; `Host/API/Extensions/MiddlewarePipeline.cs:161-209`.

**What does not exist is one check.** Nothing on the media byte-serving path resolves which entity a file belongs to, and nothing re-runs that entity's read policy. Retrieval authorizes on exactly two things: the flat `medias.view` permission (or a low-trust path prefix), and the EF tenant query filter.

So the loud statement is:

> **File/Image are not blocked by a missing media subsystem. They are blocked because the media subsystem that exists authorizes at tenant granularity while a custom-field value authorizes at owner-record granularity, and the value type is what makes that mismatch reachable.** Closing it means changing `DownloadsController`, `DownloadQueries` and probably `MediaAccessGrant` — three files in a module CustomFields does not own — or building a CustomFields-owned authorizing endpoint that re-runs the owner's read policy before delegating. **Either is its own numbered work item with its own review. It is not a value-type wave.**

### 1.3 RichText — mis-specified twice in the same row

1. **The control it names does not exist.** No `HtmlSanitizer`/`Ganss`/`AngleSharp`/`HtmlAgilityPack` reference in any `.csproj` or `.props` in the repository (verified: zero rows). The only class in the backend that touches HTML is `EmailHtmlSanitizer`, a five-name regex denylist scoped to email (§2 R2). Building the S-3 control means adding a third-party HTML parser — a dependency governance decision plus the ongoing patch commitment §6 S-3 itself demands.

2. **RichText cannot store HTML over HTTP today, at all.** `InputSanitizationMiddleware` strips every `<[^>]*>` match from every string in every JSON body, is registered globally, and does not exclude the CustomFields values route. This is a *functional* blocker that precedes the security question (§2 R4).

`§4.3:251`'s RichText row is additionally unusable as written: its storage column `ValueJson` **does not exist** (deliberately deferred in Wave 1.1, per the spec's own `:643`), and its cross-reference "see §6 E-4" is **dangling** — §6's identifiers run S-1..S-14 and there is no E-4. (The Tier E row at `:288` carries the same defect, "§6 E-15" against S-12.)

### 1.4 What would have to change for 3.4 to proceed

| Prerequisite | Owner | Why it cannot ride inside 3.4 |
|---|---|---|
| **P0-A** — owner-entity authorization on media retrieval, or a contained equivalent | Media + Core | A security-boundary change to a shared endpoint used by avatars, logos, email images and the media library. CLAUDE.md §10 says fix or contain **before** dependent work; File/Image **is** the dependent work |
| **P0-B** — a decision on the HTML-sanitizer dependency, then the sanitizer itself | Host/Core + dependency governance | 3.2's R1 established that re-deriving a regex/parser safety argument must not ride inside a feature wave. This is that, with a third-party parser and a patch cadence attached |
| **P0-C** — `InputSanitizationMiddleware` exclusion, shipped in the same change as P0-B | Host | Excluding the route without the sanitizer removes the only global XSS guard from all 20 value types on that route. The two must be atomic |

**Recommended reshape** (§7): 3.4 becomes **RichText only**, gated on P0-B+P0-C landing first as their own step; File/Image move to a new numbered step behind P0-A.

---

## 2. The security rulings

### R1 — YES. A media reference in a custom field is fetchable by a caller with no permission on the owning record. **This is a P0 and File/Image cannot ship without closing it.**

The question this analysis was asked to answer first, answered plainly: **the retrieval path serves on possession of an identifier plus one flat permission.** It never learns which record the file belongs to.

**The trace, three files:**

1. `Host/API/Controllers/Media/DownloadsController.cs:79-91` — `Download(filePath)` does exactly two checks and then streams: `CanBypassMediaViewPermission(filePath)` ⇒ else `Forbid()`; then `CanAccessFileQuery(filePath)` ⇒ else `NotFound()`. Nothing else.
2. `DownloadsController.cs:318-326` — `CanBypassMediaViewPermission` is `if (!_currentUser.IsAuthenticated) return true;` then `IsLowTrustMediaPath(filePath) || _currentUser.HasPermission("medias.view")`.
3. `Media.Application/Queries/DownloadQueries.cs:84-101` — `CanAccessFileQuery` is `_mediaFiles.AsNoTracking().AnyAsync(f => f.StoragePath == needle || f.PublicUrl == needle, ct)`. Its own comment at `:96-97` says it out loud: *"AsNoTracking() — NOT AsNoTrackingIgnoreFilters(): the global tenant filter is the authorization check here."*

**The asymmetry, in the codebase's own words.** `CustomFieldValuesController.cs:15-22`: *"these endpoints authorize against the OWNER entity type's own permission resource — resolved per-request from `IEntityTypeRegistry`"*. So **writing** a custom-field value requires the owner record's permission. **Reading the bytes that value points at requires only `medias.view`** — a permission whose seeded description is *"View the list of medias and their basic information."* (`MediaPermissionProvider.cs:29`).

**The concrete failure.** A `File` custom field on `party.person` or `hrms.staff-member` holding a youth medical note, an ID scan or a safeguarding document. Any tenant admin holding `medias.view` — without holding the person entity's read permission — fetches the bytes by replaying the path from a log, a shared link, a bulk custom-field read, or an export. That is CLAUDE.md §10's named **"protected media bypass"** and **"youth-data exposure"** in one trace, and §6 S-14's named P0.

**The endpoint's own remarks concede the shape** (`DownloadsController.cs:60-71`): the pre-fix state was *"possession of a path … was full authorization"*. The fix added tenant scoping and `medias.view`. It did not add owner-entity authorization, and nothing else does either.

**Two aggravating facts, both verified:**

- **The session flow is an unbound bearer capability.** `DownloadService.cs:91-114` mints `Guid.NewGuid().ToString("N")`, caches `download:session:{sessionId}` → `DownloadSession(filePath, expiresAt)` with **no principal, no tenant, no purpose**. `ExpirationHours` is caller-supplied `int?` with **no server-side clamp** (`DownloadsController.cs:229`, request record `:346`). `GET /downloads/session/{sessionId}` is `[AllowAnonymous]` (`:240-251`) and re-enters `Download()` as an in-process call, where `CanBypassMediaViewPermission` returns `true` unconditionally for an unauthenticated caller (`:318-321`).
- **Authorization is inverted on redemption.** Redeeming a leaked session id **while logged in** as a tenant user without `medias.view` returns **403**. Redeeming the same id **anonymously succeeds**. The only thing preventing anonymous cross-tenant reads is that `CurrentTenantId` is null for an anonymous caller, so the filter admits solely `TenantId == null` rows. The controller documents this reasoning at `:304-316` and calls the anonymous pass-through deliberate. It is defensible for an avatar. It is not defensible as the retrieval path for a youth-data attachment — and this is exactly the URL the frontend puts in `<img src>`, where it lands in history, `Referer` chains and any log that captures URLs.

**The one entity shaped like the fix is dead code.** `MediaAccessGrant` — per-user, per-file, expiring, with `GRANTEDTOUSERID`/`MEDIAFILEID` indexes — has exactly four references repo-wide: the entity (`MediaAccessGrant.cs:9-21`), its EF configuration, the `MediaDbContext` `DbSet` (`:42`), and a repository registration (`Media.Infrastructure/DependencyInjection.cs:61-62`). **Zero reads. Zero writes.**

**Ruling.** File and Image do not ship until one of the following lands and is tested: (a) a CustomFields-owned authorizing endpoint that resolves the owner from the value row and re-runs that owner's read policy before delegating to the byte stream; or (b) `MediaAccessGrant` revived as a real per-value grant checked on the retrieval path; or (c) an explicit, written, product-level acceptance that File/Image values are readable by any `medias.view` holder in the tenant — which directly contradicts §6 S-14 and CLAUDE.md §10 and therefore is **not** this wave's to accept.

### R2 — There is NO server-side HTML sanitizer. Storing raw HTML before one exists is NOT acceptable, and `EmailHtmlSanitizer` must not be promoted into the role.

**Absence, verified:** `grep -rniE "HtmlSanitizer|Ganss|AngleSharp|HtmlAgilityPack"` over every `.csproj`/`.props` in `SCRIPE-Backend` returns **zero rows**. The only files with "sanitiz" in the name are `Core.Application/Features/Email/EmailHtmlSanitizer.cs` and `Host/API/Middleware/InputSanitizationMiddleware.cs`.

**`EmailHtmlSanitizer` is a deny-list with holes it documents itself:**

| Line | Fact |
|---|---|
| `:18-25` | `DangerousTags` = exactly `script, iframe, embed, object, form`. `svg`, `math`, `video`, `audio`, `marquee`, `base`, `link`, `meta`, `input`, `button`, `details` all survive |
| `:12-17` | `<style>` is **intentionally** allowed — stated in the doc comment |
| `:37-47` | Tag removal is a single non-recursive `<tag …>.*?</tag>` pass plus a self-closing variant |
| `:51-56` | Event-handler strip is `\s+on\w+\s*=…` — **requires leading whitespace**, so `<svg/onload=…>` and `<img/onerror=…>` are untouched |
| `:59-64` | `javascript:` strip requires a **quote pair**; unquoted `href=javascript:…` untouched, `data:` not handled at all |
| `:38-64` | **None of the four `Regex.Replace` calls passes a `matchTimeout`**, none uses `RegexOptions.NonBacktracking` |

That last row is independently a live §6 S-1 violation on the email path — *"per-call timeout; timeout ⇒ fail closed"* — with no length precondition. **Pre-existing and not this wave's to fix**, but 3.2's R1 governs: re-deriving a regex-safety argument for a new input shape must not ride inside a feature wave. Reusing these regexes on `ValueLongText` — genuinely unbounded on all three providers — would re-open S-1 on a far larger input than Text ever allowed.

Its four call sites are all email-send paths (`SendBulkEmailCommand.cs:155,159`; `SendManualEmailCommand.cs:209,214`; `SendLeadEmailCommandHandler.cs:81`; `UpdateLeadStatusCommandHandler.cs:167`). Nothing in CustomFields references it.

**Ruling.** (a) `EmailHtmlSanitizer` is **not** the RichText control. (b) A hand-rolled allow-list is the wrong answer for HTML specifically — unlike 3.2's R3, where a bounded E.164 character scan was the *right* call, HTML parsing is where hand-rolling reliably fails. (c) **Storing raw HTML before an allow-list sanitizer exists is not acceptable**, because the value is retrievable through the values API by any caller with the owner's read permission, and any future read renderer becomes retroactively exploitable against every row written in the interim — the exact scenario 3.2's R4 built its read-time re-check to prevent. (d) The sanitizer choice is a **new third-party dependency decision plus a patch-schedule commitment** (§6 S-3, verbatim: *"Patch the sanitizer on a schedule"*) and is **escalated, not decided here**.

### R3 — The rendering contract: CustomFields has no HTML sink today. RichText creates the module's first one, and it must be exactly one, guarded at the sink, with the grid cell explicitly excluded.

**Today, verified:** `formatCustomFieldValue.tsx:457-458` — `default: return String(value);`, and `:193-195` routes `LongText`/`Text`/`Select` to `String(value)` as well. `grep -rn "dangerouslySetInnerHTML" src/modules/custom-fields/` returns **nothing**. React's own escaping is the control, sufficient because no value type has ever needed to be markup.

**The precedent is already house policy here.** Six sandboxed `srcDoc` preview surfaces sanitize with the same DOMPurify allow-list; `TemplateLivePreview.tsx:65-67` writes it down: *"one sanitization policy for every surface that renders admin-controlled HTML into a srcDoc iframe, instead of each preview inventing its own regex denylist."*

**The correct client-side tool exists and fails closed:** `core/common/sanitize.ts:227-250` — `sanitizeRichHtml`, DOMPurify allow-list (`:144-213`, `ALLOW_DATA_ATTR:false`, `FORBID_TAGS` incl. `style`/`base`/`link`/`meta`, `FORBID_ATTR` `srcdoc`/`formaction`/`ping`), with `if (typeof window === "undefined" || !DOMPurify.isSupported) return "";` at `:229`. `dompurify ^3.4.9` (`package.json:99`).

**Do NOT use `core/ui/rich-text-editor/sanitize.ts`.** Exported (`index.ts:29`), **zero callers**, materially weaker: `:64` allows `style` on every element; `:79-89` removes only nine event handlers **by name**; `:74` does `element.outerHTML = element.innerHTML`, the classic mutation-XSS re-parse pattern; `:130-143` cleans styles by substring replacement.

**Ruling.**
1. **One sink.** RichText renders as HTML in exactly one place — the detail/expanded read view — fed only by `sanitizeRichHtml`.
2. **The grid cell is not a sink.** `formatCustomFieldValue` returns **plain text** for RichText, never markup. §6 S-2 is explicit that the same value hits HTML body, `title` attribute, JS grid blob and filter querystring as four different encodings; the cheapest correct answer is that only one is ever allowed to be HTML.
3. **Belt and braces, per 3.2's R4.** Backend allow-list on write **and** frontend `sanitizeRichHtml` on read — rows written before the write-time control existed must not render dangerously.
4. **Do not modify content after sanitizing** (§6 S-3, verbatim). This forbids the canonicalisation reflex 3.3 built for Time and Color — no whitespace normalisation, no re-serialisation, no attribute lowercasing after the sanitizer runs.

### R4 — `InputSanitizationMiddleware` is a functional blocker on the write path; any exclusion must ship in the same change as the sanitizer.

| Fact | Evidence |
|---|---|
| Strips, does not encode | `InputSanitizationMiddleware.cs:52-53` `HtmlTagRegex = new(@"<[^>]*>", Compiled)`; `:198-208` |
| Every JSON string, recursively | `:154` `JsonValueKind.String => StripHtmlTags(...)`; `:163-181`, `:184-192` |
| Registered globally, no env guard, default options | `MiddlewarePipeline.cs:246` `app.UseInputSanitization();` |
| Four excluded prefixes, none matching | `:16-22` — webhooks, stripe ×2, `/connect/` |
| Target route not excluded, `application/json`, `PUT` | `CustomFieldValuesController.cs:26`, `:94`, `:102-106` |
| **Only** HTTP write path | Repo-wide grep: sole external dispatch of `SaveEntityCustomFieldValuesCommand` is `CustomFieldValuesController.cs:105` |
| >1 MiB bodies **skip** sanitization (pass, not reject) | `:28` `MaxBodySize = 1_048_576`; `:100-105` |
| In-process callers bypass it | `SaveEntityCustomFieldValuesCommand.cs:9-12` |

**Consequence:** a RichText value submitted over HTTP arrives at the handler with **all markup silently deleted**. Data loss, not a control.

**Ruling.** Middleware change and sanitizer must be **one atomic change**. Excluding `/api/v1/custom-fields/values/*` alone removes the global guard from all 20 value types on that route. Excluding by value type is impossible in middleware, which sees only JSON property names — so the per-field decision moves into the handler, which means the handler must already have a real sanitizer when the exclusion lands. **`InputSanitizationMiddleware` has zero automated tests** (no `*InputSanitization*` under `tests/`; `API.IntegrationTests` = `BaseIntegrationTest.cs`, `LocalizationTests.cs`, `TestWebApplicationFactory.cs`). Pinning tests is a prerequisite for touching it.

**Two defects in the same file. Recorded, NOT adopted:**

1. **Tenant-reachable bypass of the app's only input sanitizer.** `:163-181` skips stripping entirely for any JSON property whose **name** contains `password`, `secret` or `token`. CustomFields values are keyed by **tenant-authored field keys** (`SaveEntityCustomFieldValuesCommand.cs:14-18`), and **there is no key-format validation and no reserved-key list** — `CreateCustomFieldCommandHandler.cs` checks only entity-type registration (`:69`) and key uniqueness (`:154`); the spec's §2.2 records *"No reserved-key list"*. A tenant admin creating a field keyed `token`/`apiSecret`/`password_hint` gets a completely unsanitized write path — **today, for every existing value type**. Impact today is nil because there is no HTML sink (R3); it becomes real the moment one exists. **Triage against the P0 stop rule independently of 3.4.**
2. **`JsonValueKind.Number => element.GetRawText()`** at `:155` returns a `System.String` into an `object?` switch, which `:125` re-serializes **quoted**. No `AllowReadingFromString` configured (`ServiceExtensions.cs:55-63`; repo-wide `NumberHandling` grep over hand-written `src/` = zero). **NOT VERIFIED EMPIRICALLY — read from source, not executed.** If right, a live broad defect on every numeric DTO on every non-excluded POST/PUT. **Resolve before 3.4 builds on the middleware's behaviour** (Q1).

### R5 — Upload/content controls are split across two disjoint incomplete paths; there is no malware scanning; and the `[AdminOnly]` asymmetry reported in research is **false**.

**Path A — `POST /api/v1/uploads/{image,video}`**: `[AdminOnly]` (`UploadsController.cs:72`, `:122`); image 2 MB, 7-extension allowlist **including `.svg`** (`:28-52`, `:82-92`); routed through `FileService` — per-scheme allowlists/caps (`:61-116`), magic-byte validation (`:197-208`), real SVG sanitization (`:210-216`, `:507-545`). **No quota check at all** — no `IFeatureChecker` (`:54-64`) yet it registers `MediaFile` rows that inflate everyone's usage (`MediaStorageUsageReader.cs:8-14`). Same for avatar, tenant-logo, email-image, email-attachment.

**Path B — chunked `/medias/upload/{session,chunk}`**: quota-enforced at start and completion (`StartUploadSessionCommand.cs:76-106`; `UploadChunkCommand.cs:213-243`) — and **bypasses every content control**. `UploadChunkCommand.cs:141-190` writes with a raw `FileStream`, never touching `IFileService`: no extension allowlist, no magic bytes, no SVG sanitization. `ContentType` is caller-supplied, length-checked only. It writes **inside the web root** (`wwwroot/uploads/{tenantId}/`), which §6 S-13 forbids, and stores an **absolute filesystem path** in `StoragePath` while `PublicUrl` is `/uploads/{tenantId}/{file}` — two different shapes in the two columns `CanAccessFileQuery` compares.

**No malware scanning exists** (zero matches for `clamav|antivirus|malwarescan|virusscan` over `src/`). **`FileService.ValidateMagicBytes` fails OPEN** for unsignatured extensions (`:625-628`); the `document` scheme allows `doc/docx/xls/xlsx/pptx` (`:95-101`), none content-validated. **Private schemes never reach cloud storage** — `FileService.cs:225-239` logs *"Scheme '{Scheme}' is private/sensitive. Routing to local disk storage fallback. Dangerous in multi-instance cloud deployments."*

**`Media.AllowedTypes` is dead** — declared (`MediaFeatureProvider.cs:26-27`), seeded in five editions (`EditionSeeder.cs:1139,1363,1562,1768,1940`), **zero consumers**. Same for `Media.ImageProcessing.Enabled` (`:23-24`).

**CORRECTION to research — the `[AdminOnly]` asymmetry does not exist.** `AdminOnlyAttribute` is *"Require admin authentication only (no specific permission)"* (`AuthorizationAttributes.cs:29-38`) and **`CustomFieldValuesController` carries it at class level too** (`:29`). So *"the upload endpoint is more restrictive than the field it feeds"* is **false**, and *"a non-admin has no upload path"* is **moot** — non-admins cannot write custom-field values at all. The real asymmetry runs the other way: value writes additionally require the owner resource permission; uploads require nothing beyond admin class.

**Ruling.** If File/Image proceed, adopt Path A and close its missing quota check — otherwise a File custom field makes tenant storage effectively uncapped. `Media.AllowedTypes` stays dead unless explicitly wired (Q7). **Absence of malware scanning is a documented product limitation of any File field, not silently inherited.**

---

## 3. Storage rulings

### R6 — `File`/`Image`: storage shape is **NOT ESTABLISHED**, and must not be decided before R1. `ValueColumns.cs:13`'s forecast carries no authority.

| Option | For | Against |
|---|---|---|
| **`PublicUrl` string in `ValueText`** | Every comparable feature does this: `admin.ProfileImageUrl` (`UpdateAdminAvatarCommandHandler.cs:61-71`), `tenant.Settings.LogoUrl` (`UploadTenantLogoCommandHandler.cs:80,112`), `UploadEmailAttachmentResult.Url`. `IMediaFileRegistrar.cs`'s contract says `PublicUrl` *"is what callers store in entity fields and later pass back as the download session's file path, so it must be recorded verbatim."* Zero DDL | Inherits possession-is-authorization directly. A value read hands out the capability |
| **`MediaFile` Guid in a new `ValueMediaId`** | §4.3 says *"Media module reference id"*. An opaque id is what a CustomFields-owned authorizing endpoint maps to an owner | **No entity in this repo stores a `MediaFile` Guid today** — first consumer, new read-side resolver. Three-provider migration on two tables |

**Neither closes R1 by itself.** The retrieval path is identical either way. **The column question is downstream of the authorization question.** A CustomFields-owned endpoint wants an id; `DownloadsController` reuse wants a URL string.

**Ruling: NOT ESTABLISHED — decide after R1's containment.** Facts a plan author needs:

- `ValueColumns.cs:13` forecasts *"Wave 3.4's File/Image media reference"*. **1-for-2 record** (3.2's R3 overrode the Phone clause; 3.3's R2 honoured the Currency clause). Forecast, not decision.
- **If a URL string is chosen, strip the `?v={timestamp}` cache-buster before storage.** `image-upload-field.tsx:121-126` appends it; `CanAccessFileQuery` compares by **exact string equality after separator normalization only** (`DownloadQueries.cs:94-100`). Any value with a query string matches no row and **404s on every read**.
- **No orphan cleanup links CustomFields to Media.** Clearing a value leaves the `MediaFile` and its bytes forever, against quota. Spec parks C09 in Wave 4.5.
- **`MediaFileRegistrar` swallows every exception** (`:59-72`) — fail-CLOSED for reads (404 forever), fail-OPEN for quota.
- **`Media.Enabled` defaults `"false"`** (`MediaFeatureProvider.cs:14-15`), seeds `"false"` in 2 of 5 editions; `CreateDownloadSessionCommand` requires it (`DownloadQueries.cs:26-30`). On such a tenant a File/Image field is definable and writable but **unreadable**.
- **Zero CustomFields↔Media coupling today** — grep for `IMediaFileRegistrar|IFileService|IImageService|MediaFile` over `src/Modules/CustomFields/` returns nothing.

### R7 — `RichText` stores in `ValueLongText`, shared with `LongText`, with its own handler-owned cap. No new column. No migration.

**Why not the spec's options:** `ValueJson` **does not exist** (deferred Wave 1.1, spec `:643`; `ValueColumns.cs:48-56`/`:69-77` list eight columns, none JSON). `ValueText` is `HasMaxLength(4000)` (`EntityFieldValueConfiguration.cs:16`; `CustomFieldValueConfiguration.cs:22`).

**Why `ValueLongText` works:** unbounded on all three providers — SqlServer `nvarchar(max)`, PostgreSql `text` (real DDL, `Migrations/SqlServer/20260818133853_…cs:20-24,40-43`; `EntityFieldValueConfiguration.cs:31` is a bare `builder.Property(v => v.ValueLongText);`), Oracle `CLOB` via `DatabaseConventions.cs:210-224`.

**Sharing a column is not new and not a risk.** `ValueText` already carries seven types (Text, Select, Email, Url, Phone, Time, Color). Reconciliation compares raw scalar values. This is **not** what 3.3's R2 rejected — there the objection was semantic abuse of a *validated* column (`ValueTimeZoneId` is parsed by `TimeZoneContext.Create` and covered by `scalarsMatch`); `ValueLongText` is neither.

**The cap is handler-owned.** `LongTextValueTypeHandler.cs:82` holds `MaxLongTextLength = 10_000`, enforced `:71-77` — that constant belongs to LongText. A RichText handler **inherits no cap** and must declare its own. Markup consumes the budget with tags, so the same number is a much smaller document; and the length check must run **BEFORE** any regex/parser-shaped sanitization per §1.1's ordering rule, with the sanitized output re-checked to fit.

**No migration for RichText** — the cheaper half on storage, the more expensive half on security. The inverse of File/Image, and the strongest structural argument for splitting.

---

## 4. UI/UX per type

### 4.0 The reverse-direction trap that governs all three

Every prior wave's trap was *"declared but does nothing"* (3.2's email/tel/url; 3.3's R6 `"time"`). **3.4's is the exact inverse and more dangerous.**

`FieldConfig["type"]` already declares `"richtext"` (`generic-form.tsx:114`), `"file"` (`:133`), `"image"` (`:134`), and **all three have real working `GenericForm` branches** — `:802-813` `RichTextEditor`, `:906-920` `ImageUploader`, `:921-941` native `<Input type="file">`. `"image"` and `"richtext"` are even in the required-validation `customTypes` set (`:364-365`).

**They look pre-solved. They are not.** CustomFields does not render through `GenericForm`. `renderCustomFieldControl.tsx` is the dispatcher; its `fc.type ===` chain has **14 branches** (`:133,149,185,252,275,295,319,345,379,428,466,486,530,566`) and **none is file, image or richtext**. All three fall to the shared fallthrough at `:591-607` and render a plain single-line `<input type="text">`. **Anyone who verifies by reading `generic-form.tsx` alone concludes, wrongly, that no work is needed.** The line that would silently activate the wrong branch is `customFieldsCrudIntegration.tsx:51`.

### 4.1 `RichText`

| | |
|---|---|
| **Exists** | TipTap v3 `RichTextEditor`, production-wired (`ComposeSection.tsx:9`; `TemplateFormView.tsx:30`, lazily). Output is an **HTML string** (`:132-135`). 14 files in the package |
| **Must be built** | `renderCustomFieldControl` branch; sanitized read renderer (R3); plain-text grid formatter; a `fieldConfigType` |
| **Contract gap** | `RichTextEditorProps` (`:25-42`) has **no `id`, no `aria-*`, no `required`, no `disabled`**. `GenericForm` renders `<Label htmlFor={field.name}>` (`:644-647`) and passes no id — **the label binds to nothing** |
| **Security gap** | `showSourceToggle` **defaults `true`** (`:84`); `toggleSource` (`:146-158`) calls `onChange(sourceHtml)` **verbatim, unsanitized** from a free-typed textarea (`:190-201`). `getEmailSafeHTML` (`:51-72`) splices raw `data-email-html` back via `createContextualFragment` (`:64-67`). **The TipTap schema is not a security boundary** |
| **Scope caution** | Reusing as-is imports `EmailHtmlBlock`, `ButtonDesigner`, `SocialBlock`, `VariablePicker` — a whole product's email UI — plus ~40 `editor.*`/`editorBlocks.*` keys. Those live in `core/locales`, so **nothing breaks at runtime** (unlike 3.3's `ColorPickerField` problem); the cost is namespace hygiene, and parameterising as `ColorPickerField.tsx:19-48` did is a ~40-key job across six files vs. that precedent's three keys in one |

**Non-negotiables if RichText ships:** `showSourceToggle={false}`, a real accessible name, and R3's sanitized-only read path.

### 4.2 `Image`

| Component | Value produced | Verdict |
|---|---|---|
| `ImageUploader` (what `GenericForm`'s `"image"` uses) | **base64 data URI** (`:20-21`, `:118-129`) | **WRONG. Fatal.** Megabytes of base64 into `ValueText(4000)`. Its progress bar is **fake** — `setInterval` to 90%, with a comment saying so (`:111-114`) |
| `ImageUploadField` | real `POST /uploads/image`, stores a path | **Closest, three defects**: the `?v=` cache-buster (R6); a **URL tab accepting any pasted `http(s)` URL with no allowlist** (`:156-166`) rendered straight into `<img src>` via `use-resolved-file-url.ts:53`'s absolute pass-through — a tenant-wide tracking-pixel/viewer-IP-leak surface needing an Image analogue of 3.2's R4; and no accessible name |
| `VideoUploadField` | real upload | Wrong media class |

**Retrieval is already solved and is the one reusable piece:** `useResolvedFileUrl` (`:27-55`) + `media-session.service.ts` mint a `/downloads/session/{id}` URL for `<img src>`. It works — and it is exactly the unbound anonymous bearer capability R1 objects to.

### 4.3 `File`

**Nothing exists.** `ls src/core/ui | grep -i upload` returns the three components above, all image/video-specific. `GenericForm`'s `"file"` branch (`:921-941`) performs **no upload** — `handleChange` with `files?.[0]`, a non-serializable `File`.

**But it is the only one of the three with correct accessibility**, and is the pattern to copy: a real, focusable `<Input id={field.name} type="file" aria-describedby aria-invalid>` that `<Label htmlFor>` (`:645`) can target. **Native file inputs are labelable.**

### 4.4 The accessibility pattern

**Rule:** the labelable element must be the real, focusable, id-carrying input. Do not hide it behind a `div role="button"` whose accessible name is component-generic.

- `ImageUploader` — real input carries `id={id}` **and** `className="hidden"` (`:242-251`) ⇒ out of the a11y tree, unfocusable, `<Label htmlFor>` binds to nothing; visible control is `div role="button"` with `aria-label={placeholder || t("imageUploader.placeholder")}` (`:253-272`).
- `ImageUploadField` — input has **no id** and is `className="hidden"` (`:283-296`); drop zone is `role="button" aria-label={t("imageUpload.dragDrop")}` (`:241-247`); label is a bare `<Label>{label}</Label>`, no `htmlFor` (`:178`).

**Third recurrence of one defect class.** 3.1 Task 12 fixed it for `DatePicker` (`renderCustomFieldControl.tsx:171-186`); 3.2's R7 fixed it at `core/ui/slider.tsx` after the pre-plan wrongly assumed it solved. **Assume present, verify, do not assume fixed.**

**Blast radius:** fixing `ImageUploader` changes a shared `core/ui` primitive used by every `GenericForm` `type: "image"` field — the same radius as 3.2's slider fix, which was discovered mid-implementation. **Zero test coverage exists for `ImageUploader`, `ImageUploadField` or `RichTextEditor`** (`src/core/ui/__tests__/` = `dialog`, `slider`, `switch`; the only `RichTextEditor` test reference mocks it away). Also: **no upload anywhere can be cancelled and none reports real progress** — no `AbortController`/`abort()`/`onUploadProgress`/`XMLHttpRequest` in `src/core/ui/` or `src/core/services/` (sole hit is a doc-comment at `api.service.ts:98`).

---

## 5. Open questions, each with a recommendation

**Q1 — Does the middleware turn JSON numbers into strings in production?** `:155` returns `GetRawText()`, `:125` re-serializes quoted; no `AllowReadingFromString` anywhere. **Read from source, not executed.** *Recommendation: resolve empirically FIRST with one integration test posting `{"n": 1}` to a typed DTO. Also test whether HTML email templates survive `PUT /api/v1/message-templates` today — that route is not excluded either; if its markup DOES survive, this reading is incomplete and must be corrected before it is used as evidence.*

**Q2 — Is closing R1 in scope for 3.4, or a prerequisite?** *Recommendation: **prerequisite.** CLAUDE.md §10 says fix or contain before dependent work, and File/Image is definitionally the dependent work.*

**Q3 — Which server-side sanitizer, and may it be added inside a value-type wave?** No HTML-sanitization package exists; `Ganss.Xss` is the .NET convention; §6 S-3 demands a patch schedule. *Recommendation: **escalate, do not decide in this wave.** 3.2's R1 answered "no" to this shape of question for the ValidatorKind gate; it applies with more force to a third-party HTML parser.*

**Q4 — Storage shape for File/Image?** *Recommendation: **NOT ESTABLISHED — decide after Q2.** The choice follows the containment design, not the reverse.*

**Q5 — RichText's cap: what number, characters or bytes, applied to which text?** *Recommendation: characters (CLOB is character-measured, so exact on all three providers — `LongTextValueTypeHandler.cs:44-65`); validate the **raw input** first per §1.1's ordering, then sanitize, then assert the sanitized output still fits. Larger than LongText's 10,000, stated in the operator guide.*

**Q6 — Inline `dangerouslySetInnerHTML` or sandboxed `srcDoc` for the read path?** *Recommendation: inline, sanitized, detail view only (branding-builder precedent, `components/index.tsx:638`) — a table cell cannot hold an iframe and R3 already rules the cell is not a sink. Do not copy `widgets.tsx:586`'s `sandbox="allow-scripts allow-same-origin"`; that combination lets the framed document remove its own sandbox and is the only iframe in the app using it.*

**Q7 — Wire `Media.AllowedTypes`?** *Recommendation: **no.** R11 points at a hardcoded code-owned allowlist. Wiring a dead entitlement is separate work with a migration-of-meaning for five seeded editions. Record it as a known-dead knob.*

**Q8 — Clamp `ExpirationHours`?** Unbounded `int?` (`:229`, `:346`). *Recommendation: yes, owned by Q2's work, not CustomFields. File/Image is what makes long-lived anonymous URLs routine.*

**Q9 — Does Image accept external `http(s)` URLs?** *Recommendation: **no** for the first cut. Accepting them needs an Image-specific analogue of 3.2's R4 covering tracking-pixel and viewer-IP-leak cases R4's anchor reasoning never faced. Drop the URL tab for the CustomFields mount.*

**Q10 — Delete/orphan story?** *Recommendation: document as an accepted limitation deferring to Wave 4.5's C09 — do not leave it undiscovered.*

**Q11 — Definition-time entitlement cross-check for `Media.Enabled=false` tenants?** *Recommendation: yes if File/Image ship; the failure mode is silent (definable, writable, unreadable). No such cross-check exists today.*

**Q12 — Can a tenant create a key containing `token`/`secret`/`password`?** Verified: **yes, nothing prevents it.** *Recommendation: triage R4's finding 1 against the P0 stop rule on its own schedule.*

**Q13 — Split RichText out of this batch?** *Recommendation: **yes.** See §7.*

---

## 6. Traps

1. **`formatCustomFieldValue.test.tsx:574` hardcodes `toHaveLength(17)`** and must become **20**. The **only** hardcoded value-type count in the surface, and **three consecutive waves have hit it** (13 → 17 → 20). Does not self-correct.
2. **`valueTypeRegistry.test.ts:26`'s title says "has exactly 17 entries" but its body self-corrects.** 3.3 already left it stale at 17. **It will silently keep saying 17 after 3.4 lands.** Fix the title. Same drift risk at `validatorKindRegistry.test.ts:47-48` (13, correct for now).
3. **`valueTypeRegistry.test.ts:57-179` is an exhaustive object-literal snapshot of all 17 catalog entries.** Three entries by hand.
4. **`KnownFieldConfigTypes` has 14 entries, none of `"file"`/`"image"`/`"richtext"`** (`ValueTypeHandlerDescriptorTests.cs:98-164`).
5. **The backend gate is enum-driven and widens automatically** — `Enum.GetValues<CustomFieldValueType>()` at `:353`; the two frontend `it.each(ALL_VALUE_TYPES)` gates end in `default: throw` (`renderCustomFieldControl.test.tsx:1450-1456`; `formatCustomFieldValue.test.tsx:555-561`). **Enum member and catalog entry are the FINAL edits, not the first.**
6. **THE BIG ONE — all three already exist in `FieldConfig["type"]` with working `GenericForm` branches, and CustomFields does not use `GenericForm`** (§4.0).
7. **`ImageUploader` produces base64** — a **one-line change at `customFieldsCrudIntegration.tsx:51`** writes megabytes into a 4000-char column.
8. **The `"file"` branch stores a `File` object** — non-serializable, no upload, no value.
9. **`ValueColumns.cs:13` forecasts a Wave 3.4 column.** 1-for-2 record. Not authority.
10. **`§4.3:251` names `ValueJson`, which does not exist**, and cross-references **"§6 E-4", which does not exist**. `:288` repeats the defect ("§6 E-15").
11. **`core/ui/rich-text-editor/sanitize.ts` is dead code and weaker than the DOMPurify wrapper.** Zero callers. Do not reuse.
12. **`RichTextEditor`'s source toggle defaults ON** (`:84`); `GenericForm` does not pass `showSourceToggle={false}`.
13. **The "seven-file frontend widening" no longer holds numerically** — 3.2 touched 12 files, 3.3 touched **16** (`git show --stat 9d24323b`). 3.4 needs **no** `generic-form.tsx` union edit.
14. **`Slider`'s `aria-label` gap is already fixed** (3.2's R7) — do not re-fix. `ImageUploader`'s and `ImageUploadField`'s are **not**.
15. **Oracle/SqlServer remain structural-inspection-only** across every wave in this series. If a column is added, the gap carries forward again.
16. **`EmailHtmlSanitizer`'s untimed regexes are a live §6 S-1 violation** on the email path, out of scope. Touching RichText surfaces it; decide explicitly.
17. **XLSX/CSV export (§6 S-4, Wave 6.4) has no answer for any of the three.** A File/Image value is capability-adjacent; a RichText value is markup. Neither has an export representation, and the Wave 3 exit gate requires one.

---

## 7. Batching

### 7.1 RichText must be separated from File/Image — they share nothing

| | `File` / `Image` | `RichText` |
|---|---|---|
| Blocker | Media retrieval authorization granularity (R1) | No server-side sanitizer + a middleware that deletes the content (R2/R4) |
| Owning module for the blocker | **Media + Core** | **Host + Core** |
| Storage | Undecided; possibly a 9th column ⇒ three-provider migration | `ValueLongText`, **zero DDL** |
| Frontend | Two unsuitable components; an a11y fix with product-wide blast radius | One suitable component needing an id seam and a flag |
| Risk if shipped early | Youth-data exposure (P0, S-14) | Stored XSS (P0-class, S-3) |

They appear on one row because §8 wrote one row. 3.3 split its four types by *"has DDL / no DDL"* and that worked. **On every axis that matters, File+Image are one item and RichText is another.**

### 7.2 Recommended shape

**Do not plan a Wave 3.4 covering three types.**

**Step P0-A — media retrieval authorization (Media/Core, prerequisite, not CustomFields).** Decide containment: a CustomFields-owned authorizing endpoint, or `MediaAccessGrant` revived. Clamp `ExpirationHours`. Bind sessions to a principal. Own tests.

**Step P0-B — the server-side HTML sanitizer (Host/Core, prerequisite).** Dependency decision, sanitizer, `InputSanitizationMiddleware` exclusion **in the same change**, and the middleware's first tests. Resolve Q1 here.

**Step 3.4 — `RichText` only**, once P0-B has landed. Four tasks:
1. Backend handler + enum member (17) + `ValueLongText` sharing + cap-before-sanitize ordering + sanitizer call.
2. Backend gates: `KnownFieldConfigTypes` + integration coverage on the sanitized round-trip.
3. Frontend: `renderCustomFieldControl` branch (`RichTextEditor`, `showSourceToggle={false}`, id/aria seam), sanitized detail-view read renderer, **plain-text** grid formatter, catalog entry, locales.
4. Gate bumps (traps 1–4), integration coverage, closure.

**Step 3.4b (or a new number) — `File` + `Image`**, once P0-A has landed. Its own pre-plan analysis, because R6's storage fork cannot be answered until P0-A's containment design exists.

### 7.3 If the programme insists on one wave

Then it is **six-to-eight tasks minimum**, two of them security components in modules CustomFields does not own, one a third-party dependency addition, with an exit gate requiring a §6 review of three types with two unbuilt controls. **State that in the plan rather than discovering it in task 3.** The recommendation of this analysis remains the split in §7.2.

---

## 8. Corrections to prior research recorded here

Three claims did not survive verification and must not propagate:

1. **"`POST /uploads/image` is `[AdminOnly]`, so it is more restrictive than the field it feeds."** **FALSE.** `AdminOnlyAttribute` is an authentication-class policy with no permission (`AuthorizationAttributes.cs:29-38`), and `CustomFieldValuesController` carries it at class level too (`:29`). The asymmetry runs the other way (R5).
2. **"A non-admin tenant user filling a File/Image custom field has no upload path today."** **MOOT** — non-admins cannot write custom-field values at all through the HTTP API.
3. **"No `Content-Disposition` header is set on any media-serving path."** **FALSE — a grep false-negative.** `DownloadsController.cs:160,163` use `File(stream, contentType, fileName, enableRangeProcessing: true)`, the `fileDownloadName` overload, which sets `Content-Disposition: attachment` at the framework level. Several §6 S-13 sub-requirements are in fact already met on the retrieval path: attachment disposition, `nosniff` (`SecurityConfiguration.cs:59`), a restrictive CSP (`:89-99`), and storage outside the webroot for `FileService` schemes (`FileHost/`, not `wwwroot/`). **The chunked path is the exception** — it writes inside `wwwroot/uploads/` (`UploadChunkCommand.cs:141-151`).