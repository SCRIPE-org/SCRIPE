# Lead Email Communication & Email System Design

**Date:** 2026-06-19  
**Status:** Approved  
**Scope:** Enterprise-grade admin-to-lead email, email deliverability hardening, P0/P1 auth security fixes

---

## Decisions Made

| Decision | Choice | Rationale |
|---|---|---|
| Email Provider | Google Workspace SMTP relay + full DNS auth | Already invested; enterprise-grade when properly configured |
| Lead Email UX | Templates + freeform compose | All emails wrapped in ScripeEmailTheme branding |
| Communication Log | Dedicated `LeadCommunicationLog` entity | Enterprise standard: full body storage, FK, separate table |

---

## Architecture

### Email Deliverability Stack
- Google Workspace SMTP relay (`smtp-relay.gmail.com:587`) — existing
- SPF/DKIM/DMARC DNS records on `scripe.org` — **ops team action**
- `List-Unsubscribe` + `Message-ID` + `Return-Path` headers — **code change**
- `IEmailProvider` abstraction — switchable to Resend/SES via appsettings

### Lead Email Data Flow
```
Admin composes (SendLeadEmailDialog)
  → subject + bodyHtml (raw admin-written HTML)
  → POST /api/v1/leads/{id}/send-email
  → SendLeadEmailCommand
  → EmailHtmlSanitizer.Sanitize(bodyHtml)
  → ScripeEmailTheme.Page(title, tagline, sanitizedBody)  ← branded wrapper
  → IEmailSender.ForRole(EmailSenderRole.Sales).SendEmailAsync(lead.Email)
  → LeadCommunicationLog (new entity, full body stored, status tracked)
  → LeadActivity (type=EmailSent, append-only audit entry)
```

### New Entity: LeadCommunicationLog
```
LeadCommunicationLog : AuditableEntity
  LeadId (FK → PlatformLead, cascade delete)
  Subject (max 500)
  BodyHtml (full rendered HTML — ScripeEmailTheme output)
  BodyText (stripped plain text, max 8000)
  SentByAdminId (Guid)
  SentByAdminName (max 200)
  RecipientEmail (max 200)
  RecipientName (max 200)
  Status (Pending=0, Sent=1, Failed=2)
  ErrorMessage (max 2000, null if success)
  TemplateKey (max 100, null if freeform)
  SenderRole (EmailSenderRole = Sales)
  SentAt (DateTime)
Indexes: LeadId, SentAt, SentByAdminId
```

---

## Security Fixes (P0/P1)

### P0: SMTP Credential Rotation
- `appsettings.json` has live credential `rxaycwkfawhlpvnf` committed to git
- Fix: Remove from appsettings → env var `Email__Pass`
- Ops team: revoke old credential at Google Workspace Admin, generate new

### P0: OTP Timing Attack
- `OtpService.cs:111` — `if (otp.Code != code)` leaks timing info
- Fix: `CryptographicOperations.FixedTimeEquals` (constant-time comparison)
- Also fix `PeekOtpAsync` (same pattern)

### P1: Rate Limit Gaps
- `/request-password-reset` — no rate limit policy → add `"password-reset"` (5 req/15 min/IP)
- `/refresh` — `[DisableRateLimiting]` → replace with `"token-refresh"` (20 req/min/IP)

---

## Frontend Components

### SendLeadEmailDialog
- Template selector (Initial Contact, Follow Up, Demo Invitation, Custom)
- Templates pre-fill subject + body with lead name/company substitution
- Subject input (max 500)
- Body textarea (HTML, min 10 chars) — user writes the email copy
- Send button with loading state

### LeadDetailDrawer additions
- "Send Email" button (violet, gated by `Entitlements.Leads.SendEmail` permission)
- "Sent Emails" section showing communication log (subject, sent by, timestamp, failed badge)

---

## Locale Coverage
EN + AR keys required for all new strings.
New activity type: `leads.activity.types.EmailSent`.
New namespace: `leads.email.*` (15 keys).

---

## Migrations
All 3 DB providers: SqlServer, PostgreSql, Oracle.
Migration name: `AddLeadCommunicationLog`.

---

## Permissions
Backend: `Entitlements.Leads.SendEmail` seeded in `PermissionSeeder.cs`  
Frontend: added to `SYSTEM_PERMISSIONS` in `permissions.ts`
