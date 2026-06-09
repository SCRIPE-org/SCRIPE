# 🔐 SCRIPE — Auth Flow & Email Subsystem Deep-Dive

> **Artifact produced by:** multi-agent investigation (5 parallel read-only investigators) orchestrated via `subagent-orchestrator`, synthesized with `brainstorming` / `multi-agent-brainstorming`.
> **Date:** 2026-06-09
> **Scope:** (1) Magic-link login bounce + refresh-401, (2) Forgot-password / OTP emails never sending, (3) Email subsystem unification + full branding refactor, (4) Deep review of the whole auth + email surface.
> **Status of code:** Nothing changed yet — this is the investigation + plan. Fixes are ready to apply on your approval.

---

## 0. Executive Summary

| # | Symptom (your words) | Verdict | Root cause (one line) | Effort |
|---|----------------------|---------|------------------------|--------|
| **1** | Magic link validates OK then bounces back to login; refresh returns 401 | ✅ **Root cause found & verified** | `MagicLinkController` sets the refresh cookie under the **wrong name** (`refreshToken`) with `Secure=true` hardcoded — the rest of the app only reads `scr_refresh_token` | **15 min** |
| **2** | Forgot-password magic-link/OTP → **no email ever arrives** | ✅ **Root cause found & verified (with logs)** | Forgot-password **enqueues** to a Hangfire queue that silently fails; magic-link **login** sends synchronously. Proven by `log-20260609.txt`: only 1 of 4 resets sent | **30 min** (quick) / phased (proper) |
| **3** | Emails not unified, not branded, no logo, no shared design | ✅ **Fully mapped** | **6 different send mechanisms** + **2 template engines** (one of which — the good DB one — is dead code), ~17 hand-written HTML templates, **no logo in any email** | **Phased refactor** |
| **⚠️** | (bonus) | 🔴 **Security** | **Gmail SMTP credentials committed** to `appsettings.json` | **Immediate** |

**The big realization:** SCRIPE *already has* a proper unified, branded, localized (en/ar), tenant-overridable, admin-editable email template engine — `MessageTemplate` (DB) + `TemplateRenderer` (Scriban) + `MessageTemplateSeeder.Wrap()` master layout + admin CRUD UI. **It is completely disconnected** — not a single email sender calls it. The unification work is mostly *wiring up what exists*, not building from scratch.

---

## 1. 🐛 Issue #1 — Magic-Link Login: bounce to login + refresh 401

### 1.1 What actually happens (verified end-to-end)

```
User clicks magic link
      │
      ▼
Frontend  POST /api/v1/auth/magic-link/verify   ──►  ✅ 200 OK
      │   (access token stored in memory, scr_auth_state cookie set, router.replace("/"))
      │   ★ but the refresh cookie was set under the WRONG name ★
      ▼
In-session it LOOKS fine for a moment...
      │
      ▼
First reload / token expiry / route-guard fires
      │
      ▼
Frontend  POST /api/v1/auth/admin/refresh  (no body — relies on cookie)
      │
      ▼
CookieAuthMiddleware looks for cookie  "scr_refresh_token"  ──►  NOT FOUND
      │   (the only cookie present is the mis-named "refreshToken")
      ▼
RefreshTokenCommandHandler gets null token  ──►  401 Unauthorized
      │
      ▼
Frontend route-guard / 401 interceptor  ──►  router.push("/login")   ← THE BOUNCE
```

### 1.2 Root cause (confirmed independently by the backend AND frontend agents)

**File:** [`MagicLinkController.cs:80-90`](SCRIPE-Backend/src/Host/API/Controllers/Auth/MagicLinkController.cs#L80-L90)

```csharp
// ❌ CURRENT (broken)
if (!string.IsNullOrEmpty(response.RefreshToken))
{
    Response.Cookies.Append("refreshToken", response.RefreshToken, new CookieOptions
    {                          // ↑ WRONG NAME — nothing reads "refreshToken"
        HttpOnly = true,
        Secure = true,         // ↑ hardcoded true → dropped by browser over HTTP localhost in dev
        SameSite = SameSiteMode.Lax,
        Expires = DateTimeOffset.UtcNow.AddDays(7),
        Path = "/",
    });
}
return Ok(new {
    accessToken = response.AccessToken,
    // ❌ refreshToken is NOT included here → middleware has nothing to move
    ...
});
```

**Why this breaks:** Every *other* auth path (password login, 2FA verify, OIDC) does **nothing** with cookies — it just returns the token in the body, and [`CookieAuthMiddleware`](SCRIPE-Backend/src/Host/API/Middleware/CookieAuthMiddleware.cs) intercepts the response, moves `refreshToken` → an httpOnly cookie named **`scr_refresh_token`** (from `BrandingSettings.RefreshTokenCookie`) with **environment-aware** `Secure`/`SameSite`, and strips it from the body. The refresh endpoint reads **only** `scr_refresh_token` (`CookieAuthMiddleware.cs:272`).

Magic-link verify sabotaged this by (a) writing its own wrongly-named cookie and (b) **not** putting `refreshToken` in the body for the middleware to pick up.

**Evidence the token itself is fine:** [`VerifyMagicLinkLoginCommandHandler.cs:236-248`](SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/VerifyMagicLinkLoginCommandHandler.cs#L236-L248) *does* persist a valid `RefreshToken` row in the DB — identical to password login. So this is purely a **cookie-delivery** bug, not a token/validation bug.

### 1.3 The fix (P0 — verified, ~15 min)

Make magic-link verify behave **exactly** like password login: delete the manual cookie block and let the middleware do its job. Include `refreshToken` in the body so the middleware can move it.

```csharp
// ✅ FIX — MagicLinkController.cs VerifyMagicLink
if (!result.IsSuccess)
    return Unauthorized(new { error = result.Error.Message });

var response = result.Value;

// No manual cookie. CookieAuthMiddleware (which already intercepts "/verify"
// via TokenResponseSuffixes) will move refreshToken → scr_refresh_token cookie
// with the correct name + env-aware Secure/SameSite, then strip it from the body.
return Ok(new
{
    accessToken         = response.AccessToken,
    refreshToken        = response.RefreshToken,   // ← middleware moves & strips this
    expiresAt           = response.ExpiresAt,
    mustChangePassword  = response.MustChangePassword,
    defaultRedirectPath = response.DefaultRedirectPath,
    userProfile         = response.UserProfile,
});
```

**Verification after fix:** click a fresh magic link → land on `/` → hard-reload. In DevTools → Application → Cookies you should see exactly **one** `scr_refresh_token` httpOnly cookie (not `refreshToken`), and `POST /auth/admin/refresh` should return **200**, with no bounce to `/login`.

### 1.4 Secondary frontend hardening (P2, optional)

The magic-link flow's post-verify calls hit `/auth/admin/me` and `/auth/admin/refresh` ([`AuthRepository.ts:377-417`](SCRIPE-Frontend/src/modules/auth/core/data/repositories/AuthRepository.ts#L377-L417)). If magic-link can ever produce a **non-admin (user)** session, those admin endpoints will 401. Today it's admin-only, so this is latent — but worth routing to the role-correct endpoint or documenting the constraint.

---

## 2. 🐛 Issue #2 — Forgot-Password / OTP: no email ever sent

### 2.1 Root cause (verified against the live log)

There are **two different send strategies** in the Identity module, and forgot-password drew the short straw:

| Flow | How it sends | Reliable? |
|------|--------------|-----------|
| Magic-link **login** | `IEmailSender.SendTemplatedEmailAsync(...)` — **synchronous, in-request** ([`RequestMagicLinkLoginCommandHandler.cs:135`](SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/RequestMagicLinkLoginCommandHandler.cs#L135)) | ✅ Yes — sends inline, logs immediately |
| Forgot-password (admin) | `IEmailQueue.QueueEmailAsync(...)` — **deferred** ([`AdminRequestPasswordResetCommandHandler.cs:99,128`](SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/AdminRequestPasswordResetCommandHandler.cs#L99)) | ❌ No |
| Forgot-password (user) | `IEmailQueue.QueueEmailAsync(...)` — **deferred** ([`RequestPasswordResetCommandHandler.cs:64`](SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/RequestPasswordResetCommandHandler.cs#L64)) | ❌ No |
| Signup OTP | `IEmailQueue.QueueEmailAsync(...)` — **deferred** | ❌ No |

With `BackgroundJobs:Provider = "Hangfire"` (active in `appsettings.json:92`), `IEmailQueue` resolves to [`HangfireEmailQueue`](SCRIPE-Backend/src/Core/Core.Infrastructure/Services/HangfireEmailQueue.cs), whose `QueueEmailAsync` does `BackgroundJob.Enqueue<EmailJobProcessor>(...)` — a fire-and-forget Hangfire job. **These jobs are not reliably executing.**

### 2.2 Proof from `log-20260609.txt`

| Time | Action | "Email sent" line? |
|------|--------|--------------------|
| 22:15:22 | `AdminRequestPasswordResetCommand` | ✅ 22:15:27 (Hangfire job fired ~5s later) |
| 22:19:06 | `AdminRequestPasswordResetCommand` | ❌ **none** |
| 22:47:44 | `AdminRequestPasswordResetCommand` | ❌ **none** |
| 22:49:03 | `AdminRequestPasswordResetCommand` | ❌ **none** |

Meanwhile **every** magic-link *login* in the same log sent inline within the same request. So: forgot-password "succeeds" (handler returns `Sent=true`, controller returns 202) but the deferred Hangfire job silently dies → **nothing in the inbox**.

> Note: `HangfireEmailQueue` does **not** write to `SentEmailLog`, so the recurring `core-email-processing` job (which drains `SentEmailLog`) never picks these up either. The email just vanishes.

### 2.3 Compounding factor — silent OTP rate-limit

[`OtpService.CanSendOtpAsync`](SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/OtpService.cs#L150-L176) with `MaxResendAttempts: 3 / ResendWindowMinutes: 60` (`appsettings.json:337-340`) silently throttles the **4th** reset request within an hour — returning early *without* sending and *without* a log warning. During testing this makes "no email" look total. (`CountRecentAsync` counts by `ExpiresAt`, so even *used* OTPs count against the cap.)

### 2.4 The fix

**Quick fix (P0, ~30 min) — make it send synchronously like the working magic-link path.** In the three handlers (`AdminRequestPasswordResetCommandHandler`, `RequestPasswordResetCommandHandler`, `SendSignupOtpCommandHandler`), swap `IEmailQueue.QueueEmailAsync(new EmailMessage(...))` for a direct call wrapped in try/catch:

```csharp
// inject IEmailSender instead of IEmailQueue
await _emailSender.SendTemplatedEmailAsync(request.Email, "PasswordReset", templateData, ct);
```

**Proper fix (P1) — route through the unified pipeline** (see §4) so all email is logged + retried + observable. The quick fix unblocks you today; the unified pipeline removes the whole class of "queued-but-never-sent" bugs.

**Also (P2):** log a warning in `CanSendOtpAsync` when throttling, so silent rate-limits are visible.

---

## 3. 📧 Issue #3 — Email subsystem: current state (the mess)

### 3.1 Six different ways email is sent today

1. **Direct `SendTemplatedEmailAsync`** — Identity: magic-link, email-verify, account-setup, tenant-create, checkout/payment-link.
2. **Direct `SendEmailAsync` with inline-built HTML** — all of Entitlements (invoices, dunning, commission, trial-activation, analytics, Stripe webhook).
3. **`IEmailQueue.QueueEmailAsync` → Hangfire one-shot** — Identity OTP/reset/signup. **← the source of Issue #2.**
4. **Deferred `SentEmailLog` rows → `EmailProcessingJob`** — *only* the admin manual/bulk/resend composer. (This is the *good* path — logged, retried, cancellable.)
5. **In-memory `EmailQueue` + `EmailQueueWorker`** — dead under the current Hangfire config.
6. **`EmailJobProcessor` Hangfire fire-and-forget** — invoked by #3.

### 3.2 Two unrelated template engines (one is dead code)

| Engine | Where | Used by | Branded? | Localized? |
|--------|-------|---------|----------|------------|
| **Hardcoded C# `switch`** in `SmtpEmailSender.GetTemplate` (`SmtpEmailSender.cs:119-223`) | inline HTML strings, 10+ templates | Everything that calls `SendTemplatedEmailAsync` | ❌ "SCRIPE" text hardcoded, color chaos | ❌ English only |
| **Inline `Build*Email()`** methods | ~8 Entitlements files | Billing/dunning/commission/trial/analytics | ❌ each re-implements its own card/gradient | ❌ |
| **DB `MessageTemplate` + `TemplateRenderer` (Scriban)** + `MessageTemplateSeeder.Wrap()` master layout | DB rows, 10 types × en/ar, admin-editable, tenant-overridable, cached | **Nobody.** Only the admin CRUD controller. | ⚠️ has a real layout but `logoUrl:""` empty | ✅ **en + ar with RTL** |

### 3.3 Audit-trail fragmentation

Only the admin composer writes `SentEmailLog`. **~20 transactional emails** (every login/reset/verify/signup/invoice/subscription/dunning/trial) have **zero** audit trail, delivery status, or retry tracking, and are invisible in the admin "Sent Emails" UI.

---

## 4. 🎨 Branding audit + the unified target

### 4.1 Logo

- **Canonical asset:** [`SCRIPE-Frontend/public/app-logo.png`](SCRIPE-Frontend/public/app-logo.png) — **1254×1254, RGB, ~1.2 MB.** Square; needs a horizontal / email-header variant served at ~40-48px (2× for retina).
- **The backend has no logo asset** and `appsettings.json` `Branding` block has **no `LogoUrl`**.
- **No email embeds any logo today** (except the tenant-branded subscription email, which uses the *tenant's* `LogoUrl`, not the app logo).

### 4.2 Brand colors (source of truth — frontend `globals.css:80-87`)

```
--brand-purple:    #a855f7
--brand-violet:    #7c3aed   ← primary
--brand-indigo:    #6366f1
--brand-blue:      #3b82f6
--brand-cyan:      #22d3ee   ← accent / glow
--brand-gradient:  linear-gradient(180deg, #a855f7 0%, #7c3aed 40%, #4f46e5 75%, #3b82f6 100%)
```

**Today's emails ignore all of this** — at least 6 different palettes (`#6366f1/#8b5cf6`, `#3b82f6`, `#0ea5e9`, `#10b981`, `#f59e0b/#ef4444`, `#0f172a` dark…). Even the backend `LoginThemeSeeder` default (`#3b82f6`) disagrees with the frontend primary (`#7c3aed`).

### 4.3 Logo embedding recommendation

1. **Absolute HTTPS URL (preferred for speed):** host at e.g. `https://admin.scripe.org/app-logo.png` (Next already serves `public/`), reference via `<img src="{{ brand.logo_url }}">`, driven by a new `Branding:LogoUrl` config key.
2. **CID inline embed (most reliable across Gmail/Outlook/Apple):** extend `EmailAttachment` to support an inline `LinkedResource` with `ContentId` (`SmtpEmailSender` uses `System.Net.Mail`, which supports this). Best long-term.
3. ❌ **Never base64 data-URI** — Gmail/Outlook/Apple strip them (the codebase already documents this).

### 4.4 Target unified architecture

```
        ┌─────────────────────────────────────────────────────────────┐
        │  Every feature (login, reset, OTP, invoice, dunning, trial…)  │
        └───────────────────────────────┬─────────────────────────────┘
                                         │  IEmailService.SendAsync(SendEmailRequest)
                                         ▼
        ┌─────────────────────────────────────────────────────────────┐
        │  IEmailService  (single facade, Core.Application)             │
        │   • resolves brand (app logo + colors)  OR  tenant override   │
        │   • renders via TemplateRenderer (Scriban, en/ar, master      │
        │     layout w/ logo+gradient)                                  │
        │   • writes SentEmailLog (Pending)  ← audit + retry + UI        │
        └───────────────────────────────┬─────────────────────────────┘
                                         ▼
        ┌─────────────────────────────────────────────────────────────┐
        │  EmailProcessingJob (recurring) → picks due SentEmailLog rows │
        └───────────────────────────────┬─────────────────────────────┘
                                         ▼
        ┌─────────────────────────────────────────────────────────────┐
        │  IEmailSender = pure transport (Smtp / Dev / Null) — no       │
        │  template logic, no inline HTML, no queue logic               │
        └─────────────────────────────────────────────────────────────┘
```

`SendEmailRequest { To, Cc, Bcc, TemplateKey, TemplateData, Attachments, ScheduledAt?, Priority(Immediate|Deferred), TenantId, Language, Category }`.

**Master layout** = promote `MessageTemplateSeeder.Wrap()` to a real reusable layout: logo header over `--brand-gradient`, body slot, button in `#7c3aed`, footer `© {{year}} {{brand.name}}`, `dir`/`lang` from render language for Arabic RTL. Each email = inner content only, injected into the layout. Dual-branding preserved: **platform emails → app logo/colors; tenant→end-user emails → tenant logo/colors.**

---

## 5. 🧠 Brainstorm — how to do the unification (options & trade-offs)

| Option | What | Pros | Cons | Verdict |
|--------|------|------|------|---------|
| **A. Quick patches only** | Fix #1 + make forgot-password synchronous; leave templates alone | Fastest; unblocks today | Branding/fragmentation untouched; bugs recur | Do as **P0**, not the end state |
| **B. Wire up the existing DB engine** | Route all senders through `TemplateRenderer` + `SentEmailLog`; migrate the ~17 inline templates into DB rows; add logo+colors to master layout | Reuses *built* infra (Scriban, en/ar, admin UI, tenant override, caching); every email becomes logged/branded/localized; kills 5 of 6 send paths | Touches ~24 call sites; needs template-content migration | ✅ **Recommended target** |
| **C. New 3rd-party (Resend/SendGrid/MJML)** | Replace SMTP + templates with an external provider | Great deliverability + prebuilt responsive templates | Throws away working infra; new dependency/cost; migration of all content anyway | Only if deliverability becomes a real problem |

**Recommendation:** **A then B.** A stops the bleeding this week; B is the proper unification and is mostly *connecting existing pieces*, not greenfield.

---

## 6. 🗺️ Prioritized implementation plan

### 🔴 P0 — Stop the bleeding (today, ~1 hr, low risk)
1. **Fix magic-link cookie** — `MagicLinkController.VerifyMagicLink`: delete manual cookie block, add `refreshToken` to body (§1.3). *Fixes Issue #1 entirely.*
2. **Fix forgot-password email** — switch the 3 reset/OTP handlers to synchronous `IEmailSender.SendTemplatedEmailAsync` with try/catch (§2.4). *Fixes Issue #2.*
3. **🔒 Rotate & remove committed SMTP credentials** from `appsettings.json` / `appsettings.local.json` → env vars / secret store. (The Gmail app password is in git history — rotate it.)
4. Add a warning log to `CanSendOtpAsync` when throttling.

### 🟠 P1 — Unify the pipeline (this sprint)
5. Add `IEmailService` + `SendEmailRequest` (Core.Application); implement in Core.Infrastructure delegating to `TemplateRenderer` + `ISentEmailLogRepository` + `IEmailSender`.
6. Add `Branding:LogoUrl` + brand colors/gradient to `appsettings.json`; inject as `brand.*` Scriban vars.
7. Promote `MessageTemplateSeeder.Wrap()` to the branded master layout (logo + `--brand-gradient` + violet button + footer + RTL).
8. Migrate the ~17 inline templates (the `SmtpEmailSender` switch + Entitlements `Build*Email` + jobs) into seeded `MessageTemplate` rows (en + ar).
9. Migrate all ~24 call sites to `IEmailService.SendAsync`. Now every email is **logged, retried, branded, localized**.

### 🟡 P2 — Cleanup & hardening
10. Strip templating from `SmtpEmailSender` → transport-only. Delete `EmailQueue`/`EmailQueueWorker`; reduce or remove `HangfireEmailQueue` (its `DequeueAsync` throws today).
11. CID logo embedding for max client compatibility.
12. Frontend: role-correct endpoints for magic-link post-verify (§1.4).
13. Email render previews in the admin UI (the `MessageTemplate` CRUD already exists — add a "send test"/preview).

---

## 7. ✅ Verification checklist

- [ ] Magic link → land on `/`, hard-reload, **no bounce**; `POST /auth/admin/refresh` = 200; only `scr_refresh_token` cookie present.
- [ ] Forgot-password (admin + user) → email arrives within seconds; log shows "Email sent".
- [ ] OTP throttle logs a visible warning on the 4th attempt.
- [ ] No SMTP credentials in any committed file; secret rotated.
- [ ] (P1) Every email renders the app logo + brand violet/gradient; Arabic renders RTL.
- [ ] (P1) Every sent email appears in the admin "Sent Emails" log with status.

---

## 8. 📎 Key file reference index

**Auth (Issue #1)**
- `SCRIPE-Backend/src/Host/API/Controllers/Auth/MagicLinkController.cs:80-99` — **fix site**
- `SCRIPE-Backend/src/Host/API/Controllers/Auth/AdminAuthController.cs:55-57, 63-81` — password login (correct) + refresh
- `SCRIPE-Backend/src/Host/API/Middleware/CookieAuthMiddleware.cs:40, 236-249, 270-310` — cookie set/read
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/VerifyMagicLinkLoginCommandHandler.cs:236-258` — DB token persisted (proves token OK)
- `SCRIPE-Frontend/src/modules/auth/.../useMagicLinkCallbackViewModel.ts`, `AuthRepository.ts:377-417`, `core/providers/route-guard.tsx`, `proxy.ts`

**Email (Issues #2 & #3)**
- `.../Commands/Auth/AdminRequestPasswordResetCommandHandler.cs:99,128`, `RequestPasswordResetCommandHandler.cs:64`, `RequestMagicLinkLoginCommandHandler.cs:135`
- `.../Identity.Infrastructure/Services/{SmtpEmailSender.cs (switch:119-223), DevEmailSender.cs, OtpService.cs:150-176}`
- `.../Core.Infrastructure/Services/{HangfireEmailQueue.cs, EmailJobProcessor.cs, NullEmailSender.cs, EmailQueue.cs, TemplateRenderer.cs}`
- `.../Core.Infrastructure/BackgroundJobs/EmailProcessingJob.cs`
- `.../Identity.Infrastructure/Persistence/Seeding/MessageTemplateSeeder.cs` — **the dead master layout + en/ar templates**
- DI: `Core.Infrastructure/DependencyInjection.cs:88,204-231`, `Identity.Infrastructure/DependencyInjection.cs:105,215-224`
- Config: `appsettings.json` Email:92,342 / BackgroundJobs:90-92 / Branding:277-287 / Verification:334-341
- Branding: `SCRIPE-Frontend/public/app-logo.png`, `SCRIPE-Frontend/src/app/globals.css:80-87`, `core/config/branding.ts`
