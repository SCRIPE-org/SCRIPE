# Enterprise Lead Email & Email System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Harden auth security (P0/P1 fixes), add email deliverability headers, and build enterprise admin-to-lead email with full ScripeEmailTheme branding and `LeadCommunicationLog` audit entity.

**Architecture:** Admin composes email in `SendLeadEmailDialog` → `SendLeadEmailCommand` sanitizes + renders via `ScripeEmailTheme.Page()` → sends via `IEmailSender.ForRole(EmailSenderRole.Sales)` → writes `LeadCommunicationLog` + `LeadActivity(EmailSent)` in one `SaveChangesAsync` call.

**Tech Stack:** .NET 10 (CQRS/AstraFlow, FluentValidation, EF Core 10, Ardalis.Specification), Next.js 16 (TanStack Query v5, Zustand, Shadcn/ui), Google Workspace SMTP relay, ScripeEmailTheme HTML email system (table-based, inline CSS, RTL-capable)

## Global Constraints

- All entity IDs: `Guid` — never `int` or `long`
- All entities inherit `AuditableEntity`
- All writes go through `IUnitOfWork.SaveChangesAsync()`
- All handlers return `Result<T>` — never throw for business logic
- Read-only queries: always `AsNoTracking()`
- Lead emails use `IEmailSender.ForRole(EmailSenderRole.Sales)` → `sales@scripe.org`
- `scripe build backend` MUST be 0 errors after every backend task
- `scripe build frontend` MUST compile after every frontend task
- EN and AR locale files must have identical key structure — verify with `scripe validate-locales`
- String properties: initialize to `string.Empty`, not `null`
- Collections: `ICollection<T>` or `IReadOnlyCollection<T>`, never `List<T>` on entities

---

## Phase 1: Security P0 Fixes

### Task 1: Rotate SMTP Credential to Environment Variable

**Files:**
- Modify: `SCRIPE-Backend/src/Host/API/appsettings.json` (clear the `Pass` value)
- Modify: `SCRIPE-Backend/src/Host/API/appsettings.Development.json` (add placeholder note)

**Interfaces:**
- Consumes: nothing
- Produces: `Email__Pass` environment variable pattern (double underscore = nested .NET config key)

- [ ] **Step 1: Remove the live credential from appsettings.json**

Open `SCRIPE-Backend/src/Host/API/appsettings.json`. Find line ~399 in the `"Email"` section. Change:
```json
"Pass": "rxaycwkfawhlpvnf",
```
To:
```json
"Pass": "",
```
The `SmtpEmailSender` reads `_settings.Pass` via `IOptions<EmailSettings>` — it will now pick up the value from env var `Email__Pass` (double underscore is the .NET config hierarchy separator).

- [ ] **Step 2: Add placeholder note to appsettings.Development.json**

Open (or create) `SCRIPE-Backend/src/Host/API/appsettings.Development.json`. Add or update the Email section:
```json
{
  "Email": {
    "Pass": "SET_VIA_ENV_Email__Pass_OR_USER_SECRETS"
  }
}
```

- [ ] **Step 3: Revoke old credential (MANUAL — DevOps team)**

> ⚠️ **IRREVERSIBLE WARNING:** The credential `rxaycwkfawhlpvnf` is a live Google Workspace app password committed to git history. Until revoked and replaced, the credential is compromised. See the DevOps Operations Guide for step-by-step instructions.

The ops team must:
1. Go to Google Workspace Admin Console → Security → 2-Step Verification → App passwords
2. Revoke `rxaycwkfawhlpvnf` immediately
3. Generate a new Google Workspace app password for `admin-seif@scripe.org`
4. Set new value in deployment environment: `Email__Pass=<new-value>`
5. For local dev: `dotnet user-secrets set "Email:Pass" "<new-value>"` in the API project

- [ ] **Step 4: Build**

```bash
scripe build backend
```
Expected: `0 errors, 0 warnings` (or only existing warnings).

- [ ] **Step 5: Commit**

```bash
git add SCRIPE-Backend/src/Host/API/appsettings.json SCRIPE-Backend/src/Host/API/appsettings.Development.json
git commit -m "security: remove hardcoded SMTP credential — move to Email__Pass env var"
```

---

### Task 2: Fix OTP Timing Attack

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/OtpService.cs`
- Create: `SCRIPE-Backend/tests/Identity.Infrastructure.Tests/Services/OtpServiceTimingTests.cs` (or add to existing test file if it exists)

**Interfaces:**
- Consumes: `System.Security.Cryptography.CryptographicOperations` (built-in .NET — no NuGet package needed)
- Produces: `VerifyOtpAsync()` and `PeekOtpAsync()` use constant-time byte comparison

- [ ] **Step 1: Write the timing test**

Locate the test project for Identity.Infrastructure. It will be under `SCRIPE-Backend/tests/`. Create the test file:

```csharp
using System.Diagnostics;
using Xunit;

namespace Identity.Infrastructure.Tests.Services;

public class OtpTimingTests
{
    [Fact]
    public void FixedTimeEquals_CorrectVsIncorrect_SameByteLength_DoesNotLeakTiming()
    {
        // Arrange
        const string correct  = "123456";
        const string wrong    = "654321";
        const int iterations  = 500;
        long Measure(string input)
        {
            var sw = Stopwatch.StartNew();
            for (int i = 0; i < iterations; i++)
            {
                var a = System.Text.Encoding.UTF8.GetBytes(correct.PadRight(input.Length, '\0'));
                var b = System.Text.Encoding.UTF8.GetBytes(input.PadRight(correct.Length, '\0'));
                System.Security.Cryptography.CryptographicOperations.FixedTimeEquals(a, b);
            }
            sw.Stop();
            return sw.ElapsedMilliseconds;
        }

        // Act
        var correctMs = Measure(correct);
        var wrongMs   = Measure(wrong);

        // Assert — constant-time: divergence under 10ms over 500 iterations
        Assert.True(Math.Abs(correctMs - wrongMs) < 10,
            $"Timing divergence too large: correct={correctMs}ms wrong={wrongMs}ms");
    }
}
```

- [ ] **Step 2: Run the test to verify it passes (validates the approach)**

```bash
cd SCRIPE-Backend
dotnet test --filter "OtpTimingTests" -v normal
```
Expected: `PASS` — this test validates the `FixedTimeEquals` approach we're applying.

- [ ] **Step 3: Fix VerifyOtpAsync in OtpService.cs**

Open `OtpService.cs`. Around line 111, find:
```csharp
if (otp.Code != code)
{
    await _unitOfWork.SaveChangesAsync(ct);
    var remaining = otp.MaxAttempts - otp.Attempts;
    return new OtpVerificationResult(false, "Invalid verification code", remaining);
}
```

Replace with:
```csharp
var storedBytes = System.Text.Encoding.UTF8.GetBytes(otp.Code.PadRight(code.Length, '\0'));
var inputBytes  = System.Text.Encoding.UTF8.GetBytes(code.PadRight(otp.Code.Length, '\0'));
if (!System.Security.Cryptography.CryptographicOperations.FixedTimeEquals(storedBytes, inputBytes))
{
    await _unitOfWork.SaveChangesAsync(ct);
    var remaining = otp.MaxAttempts - otp.Attempts;
    return new OtpVerificationResult(false, "Invalid verification code", remaining);
}
```

- [ ] **Step 4: Fix PeekOtpAsync in OtpService.cs**

In the same file, find the `PeekOtpAsync` method. It has a similar `if (otp.Code != code)` comparison. Replace it with:
```csharp
var storedBytes = System.Text.Encoding.UTF8.GetBytes(otp.Code.PadRight(code.Length, '\0'));
var inputBytes  = System.Text.Encoding.UTF8.GetBytes(code.PadRight(otp.Code.Length, '\0'));
if (!System.Security.Cryptography.CryptographicOperations.FixedTimeEquals(storedBytes, inputBytes))
{
    // PeekOtpAsync counts wrong guesses but does NOT invalidate — only VerifyOtpAsync does.
    otp.Attempts++;
    await _unitOfWork.SaveChangesAsync(ct);
    var remaining = otp.MaxAttempts - otp.Attempts;
    return new OtpVerificationResult(false, "Invalid verification code", remaining);
}
```

- [ ] **Step 5: Build and run all OTP tests**

```bash
cd SCRIPE-Backend
dotnet build
dotnet test --filter "Otp" -v normal
```
Expected: 0 build errors, all OTP tests pass.

- [ ] **Step 6: Commit**

```bash
git add SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/OtpService.cs
git add SCRIPE-Backend/tests/
git commit -m "security: fix OTP timing oracle — use CryptographicOperations.FixedTimeEquals in VerifyOtpAsync and PeekOtpAsync"
```

---

## Phase 2: Security P1 Hardening

### Task 3: Rate Limit Auth Endpoints

**Files:**
- Modify: `SCRIPE-Backend/src/Host/API/Extensions/RateLimitingConfiguration.cs`
- Modify: `SCRIPE-Backend/src/Host/API/Controllers/Identity/UserAuthController.cs`
- Modify: `SCRIPE-Backend/src/Host/API/Controllers/Identity/AdminAuthController.cs` (if refresh also has `[DisableRateLimiting]`)

**Interfaces:**
- Consumes: existing `Microsoft.AspNetCore.RateLimiting` registration in `RateLimitingConfiguration.cs`
- Produces: `"password-reset"` policy (5 req/15 min/IP), `"token-refresh"` policy (20 req/min/IP)

- [ ] **Step 1: Add two new policies to RateLimitingConfiguration.cs**

Open `RateLimitingConfiguration.cs`. Find where existing policies like `"login"` or `"per-user"` are registered (look for `AddFixedWindowLimiter` or `AddSlidingWindowLimiter`). Add these two new policies in the same configuration block:

```csharp
// Password reset brute-force protection: 5 attempts per 15 min per IP
options.AddFixedWindowLimiter("password-reset", opts =>
{
    opts.Window = TimeSpan.FromMinutes(15);
    opts.PermitLimit = 5;
    opts.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
    opts.QueueLimit = 0;
});

// Token refresh farming prevention: 20 refreshes per minute per IP
// (Still allows normal token rotation but blocks automated refresh farming)
options.AddSlidingWindowLimiter("token-refresh", opts =>
{
    opts.Window = TimeSpan.FromMinutes(1);
    opts.PermitLimit = 20;
    opts.SegmentsPerWindow = 4;
    opts.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
    opts.QueueLimit = 0;
});
```

- [ ] **Step 2: Apply password-reset policy to UserAuthController.cs**

Open `UserAuthController.cs`. Find `[HttpPost("request-password-reset")]` (around line 232). Add `[EnableRateLimiting("password-reset")]` directly above it:

```csharp
[HttpPost("request-password-reset")]
[AllowAnonymous]
[EnableRateLimiting("password-reset")]   // ← add this line
[ProducesResponseType(typeof(OtpSendResponse), StatusCodes.Status202Accepted)]
```

- [ ] **Step 3: Replace DisableRateLimiting on refresh endpoint**

In `UserAuthController.cs`, find `[HttpPost("refresh")]` (around line 286). Replace:
```csharp
[DisableRateLimiting]
```
With:
```csharp
[EnableRateLimiting("token-refresh")]
```

- [ ] **Step 4: Check AdminAuthController.cs for the same issue**

Search for `[DisableRateLimiting]` in `AdminAuthController.cs`:
```bash
grep -n "DisableRateLimiting" SCRIPE-Backend/src/Host/API/Controllers/Identity/AdminAuthController.cs
```
If found on a refresh endpoint, apply the same `[EnableRateLimiting("token-refresh")]` replacement.

- [ ] **Step 5: Build**

```bash
scripe build backend
```
Expected: 0 errors.

- [ ] **Step 6: Commit**

```bash
git add SCRIPE-Backend/src/Host/API/Extensions/RateLimitingConfiguration.cs
git add SCRIPE-Backend/src/Host/API/Controllers/Identity/
git commit -m "security: add rate limits to password reset (5/15min) and token refresh (20/min) endpoints"
```

---

### Task 4: Email Deliverability Headers

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/SmtpEmailSender.cs`

**Interfaces:**
- Consumes: `System.Net.Mail.MailMessage` (already used in `SmtpEmailSender`)
- Produces: outbound emails carry RFC-compliant `List-Unsubscribe`, `Message-ID`, `Return-Path`, `X-Mailer` headers

- [ ] **Step 1: Locate the MailMessage construction in SmtpEmailSender.cs**

Open `SmtpEmailSender.cs`. Find the method(s) that construct a `MailMessage`. There will likely be one or two overloads — find the line like:
```csharp
using var message = new MailMessage();
message.From = new MailAddress(fromEmail, fromName);
```
or similar.

- [ ] **Step 2: Add deliverability headers to every outbound MailMessage**

After `message.IsBodyHtml = true;` (or wherever `message` is fully constructed, before `await smtp.SendMailAsync(message)`), add:

```csharp
// RFC 2369 / RFC 8058 — required by Gmail & Yahoo 2024 bulk sender rules
// One-Click unsubscribe enables Gmail's Unsubscribe button in the UI
message.Headers.Add(
    "List-Unsubscribe",
    "<mailto:unsubscribe@scripe.org?subject=unsubscribe>, <https://scripe.org/unsubscribe>"
);
message.Headers.Add("List-Unsubscribe-Post", "List-Unsubscribe=One-Click");

// RFC 5322 — unique message ID per email; used by spam filters and support tracing
message.Headers.Add("Message-ID", $"<{Guid.NewGuid():N}@scripe.org>");

// RFC 5321 — bounce return address; delivery failures go here, not to the From: alias
message.Headers.Add("Return-Path", "bounce@scripe.org");

// Mailer identification for postmaster tools
message.Headers.Add("X-Mailer", "SCRIPE Platform v1.0");
```

If `SmtpEmailSender` has two `SendEmailAsync` overloads, add these headers in both.

- [ ] **Step 3: Build**

```bash
scripe build backend
```
Expected: 0 errors.

- [ ] **Step 4: Commit**

```bash
git add SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/SmtpEmailSender.cs
git commit -m "feat(email): add List-Unsubscribe, Message-ID, Return-Path deliverability headers to all outbound emails"
```

---

## Phase 3: Backend — Lead Communication Log

### Task 5: LeadCommunicationLog Domain Entity + Enum Update

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/LeadCommunicationLog.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Interfaces/ILeadCommunicationLogRepository.cs`
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Enums/LeadActivityType.cs` (add `EmailSent = 6`)

**Interfaces:**
- Consumes: `AuditableEntity` from `Core.Domain.Primitives` (same base as `PlatformLead`), `EmailSenderRole` from `Core.Domain.Enums`
- Produces: `LeadCommunicationLog` entity, `LeadActivityType.EmailSent`, `ILeadCommunicationLogRepository`

- [ ] **Step 1: Create LeadCommunicationLog.cs**

```csharp
using Core.Domain.Enums;
using Core.Domain.Primitives;

namespace Entitlements.Domain.Entities;

public class LeadCommunicationLog : AuditableEntity
{
    public Guid LeadId { get; set; }
    public virtual PlatformLead Lead { get; set; } = default!;

    public string Subject { get; set; } = string.Empty;

    /// <summary>Full branded HTML output from ScripeEmailTheme.Page(). Stored for audit replay.</summary>
    public string BodyHtml { get; set; } = string.Empty;

    /// <summary>Plain text version stripped from BodyHtml.</summary>
    public string BodyText { get; set; } = string.Empty;

    public Guid SentByAdminId { get; set; }
    public string SentByAdminName { get; set; } = string.Empty;

    public string RecipientEmail { get; set; } = string.Empty;
    public string RecipientName { get; set; } = string.Empty;

    public DateTime SentAt { get; set; }
    public CommunicationLogStatus Status { get; set; } = CommunicationLogStatus.Pending;
    public string? ErrorMessage { get; set; }

    /// <summary>null = freeform compose. Non-null = template key e.g. "initial-contact".</summary>
    public string? TemplateKey { get; set; }

    public EmailSenderRole SenderRole { get; set; } = EmailSenderRole.Sales;
}

public enum CommunicationLogStatus
{
    Pending = 0,
    Sent    = 1,
    Failed  = 2,
}
```

- [ ] **Step 2: Add EmailSent to LeadActivityType enum**

Find the file. It is likely at:
`Entitlements.Domain/Enums/LeadActivityType.cs`

If it exists as a C# enum, add `EmailSent = 6` after the last existing value:
```csharp
public enum LeadActivityType
{
    Submitted     = 0,
    StatusChanged = 1,
    NoteAdded     = 2,
    Assigned      = 3,
    Converted     = 4,
    Closed        = 5,
    EmailSent     = 6,
}
```

If `Type` is stored as a string constant (not an enum), add `public const string EmailSent = "EmailSent";` in the same style as the others.

- [ ] **Step 3: Create ILeadCommunicationLogRepository.cs**

First look at `ILeadActivityRepository.cs` to understand the `IRepository<T>` base interface signatures (method names, parameter types). Then create:

```csharp
using Core.Domain.Interfaces;

namespace Entitlements.Domain.Interfaces;

public interface ILeadCommunicationLogRepository : IRepository<LeadCommunicationLog>
{
    /// <summary>Returns all communication logs for a lead, newest first.</summary>
    Task<IReadOnlyList<LeadCommunicationLog>> GetByLeadIdAsync(
        Guid leadId,
        CancellationToken ct = default
    );
}
```

- [ ] **Step 4: Build — confirm entity compiles**

```bash
scripe build backend
```
Expected: 0 errors. (EF config and repository impl are next tasks.)

- [ ] **Step 5: Commit**

```bash
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/
git commit -m "feat(leads): add LeadCommunicationLog entity, CommunicationLogStatus enum, ILeadCommunicationLogRepository, LeadActivityType.EmailSent"
```

---

### Task 6: EF Configuration + DbContext Update

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/EntityConfigurations/LeadCommunicationLogConfiguration.cs`
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/EntitlementsDbContext.cs`

**Interfaces:**
- Consumes: `LeadCommunicationLog` (Task 5)
- Produces: table `LeadCommunicationLogs` with proper column constraints and indexes on `LeadId` + `SentAt`

- [ ] **Step 1: Create LeadCommunicationLogConfiguration.cs**

Look at `LeadActivityConfiguration.cs` or `PlatformLeadConfiguration.cs` in the same `EntityConfigurations/` folder to verify the namespace, then create:

```csharp
using Entitlements.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Entitlements.Infrastructure.Persistence.EntityConfigurations;

public class LeadCommunicationLogConfiguration : IEntityTypeConfiguration<LeadCommunicationLog>
{
    public void Configure(EntityTypeBuilder<LeadCommunicationLog> builder)
    {
        builder.ToTable("LeadCommunicationLogs");

        builder.Property(x => x.Subject)
            .HasMaxLength(500)
            .IsRequired();

        builder.Property(x => x.BodyHtml)
            .IsRequired();

        builder.Property(x => x.BodyText)
            .HasMaxLength(8000);

        builder.Property(x => x.SentByAdminName)
            .HasMaxLength(200)
            .IsRequired();

        builder.Property(x => x.RecipientEmail)
            .HasMaxLength(200)
            .IsRequired();

        builder.Property(x => x.RecipientName)
            .HasMaxLength(200)
            .IsRequired();

        builder.Property(x => x.ErrorMessage)
            .HasMaxLength(2000);

        builder.Property(x => x.TemplateKey)
            .HasMaxLength(100);

        builder.HasOne(x => x.Lead)
            .WithMany()
            .HasForeignKey(x => x.LeadId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(x => x.LeadId);
        builder.HasIndex(x => x.SentAt);
        builder.HasIndex(x => x.SentByAdminId);
    }
}
```

- [ ] **Step 2: Add DbSet to EntitlementsDbContext.cs**

Open `EntitlementsDbContext.cs`. Find where `PlatformLeads` and `LeadActivities` DbSets are declared (around line 44). Add directly after them:

```csharp
public DbSet<LeadCommunicationLog> LeadCommunicationLogs { get; set; }
```

- [ ] **Step 3: Build**

```bash
scripe build backend
```
Expected: 0 errors.

- [ ] **Step 4: Commit**

```bash
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/
git commit -m "feat(leads): add LeadCommunicationLog EF configuration, table mapping, and DbSet"
```

---

### Task 7: Repository Implementation + DI Registration + Migrations

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Repositories/LeadCommunicationLogRepository.cs`
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/DependencyInjection.cs`

**Interfaces:**
- Consumes: `ILeadCommunicationLogRepository` (Task 5), `EntitlementsDbContext` (Task 6)
- Produces: `LeadCommunicationLogRepository` registered as `ILeadCommunicationLogRepository`; migration files for all 3 DB providers

- [ ] **Step 1: Look at LeadActivityRepository.cs for the IRepository method signatures**

Open the existing `LeadActivityRepository.cs` in the same `Repositories/` folder. Note the exact method signatures for `GetByIdAsync`, `AddAsync`, `UpdateAsync`, `DeleteAsync`. Match them exactly.

- [ ] **Step 2: Create LeadCommunicationLogRepository.cs**

```csharp
using Entitlements.Domain.Entities;
using Entitlements.Domain.Interfaces;
using Entitlements.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Entitlements.Infrastructure.Persistence.Repositories;

public sealed class LeadCommunicationLogRepository : ILeadCommunicationLogRepository
{
    private readonly EntitlementsDbContext _context;

    public LeadCommunicationLogRepository(EntitlementsDbContext context)
    {
        _context = context;
    }

    public async Task<LeadCommunicationLog?> GetByIdAsync(Guid id, CancellationToken ct = default)
        => await _context.LeadCommunicationLogs
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == id, ct);

    public async Task<IReadOnlyList<LeadCommunicationLog>> GetByLeadIdAsync(
        Guid leadId,
        CancellationToken ct = default
    )
        => await _context.LeadCommunicationLogs
            .AsNoTracking()
            .Where(x => x.LeadId == leadId)
            .OrderByDescending(x => x.SentAt)
            .ToListAsync(ct);

    public async Task AddAsync(LeadCommunicationLog entity, CancellationToken ct = default)
        => await _context.LeadCommunicationLogs.AddAsync(entity, ct);

    public Task UpdateAsync(LeadCommunicationLog entity, CancellationToken ct = default)
    {
        _context.LeadCommunicationLogs.Update(entity);
        return Task.CompletedTask;
    }

    public Task DeleteAsync(LeadCommunicationLog entity, CancellationToken ct = default)
    {
        _context.LeadCommunicationLogs.Remove(entity);
        return Task.CompletedTask;
    }
}
```

> If `IRepository<T>` has different method signatures than above, match what `LeadActivityRepository` uses — not this example.

- [ ] **Step 3: Register in DependencyInjection.cs**

Open `Entitlements.Infrastructure/DependencyInjection.cs`. Find the block where `IPlatformLeadRepository` and `ILeadActivityRepository` are registered (~line 76). Add directly after:

```csharp
services.AddScoped<ILeadCommunicationLogRepository, LeadCommunicationLogRepository>();
```

- [ ] **Step 4: Build**

```bash
scripe build backend
```
Expected: 0 errors.

- [ ] **Step 5: Add migration for all 3 DB providers**

```bash
scripe db add-migration AddLeadCommunicationLog -m Entitlements
```

Verify migration files appeared in all three:
- `Entitlements.Infrastructure/Migrations/SqlServer/`
- `Entitlements.Infrastructure/Migrations/PostgreSql/`
- `Entitlements.Infrastructure/Migrations/Oracle/`

Each migration should contain `CreateTable("LeadCommunicationLogs", ...)` with the expected columns.

- [ ] **Step 6: Apply migration to dev database**

```bash
scripe db update -m Entitlements
```
Expected: Migration applied successfully.

- [ ] **Step 7: Commit**

```bash
git add SCRIPE-Backend/src/Modules/Entitlements/
git commit -m "feat(leads): add LeadCommunicationLogRepository, DI registration, and AddLeadCommunicationLog migration"
```

---

## Phase 4: Backend — SendLeadEmail CQRS

### Task 8: SendLeadEmailCommand + Validator

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/SendLeadEmail/SendLeadEmailCommand.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/SendLeadEmail/SendLeadEmailCommandValidator.cs`

**Interfaces:**
- Consumes: `ICommand<Guid>` from AstraFlow (check the namespace used by `AssignLeadCommand`)
- Produces: `SendLeadEmailCommand` record, `SendLeadEmailCommandValidator`

- [ ] **Step 1: Check existing command namespace**

Open `AssignLeadCommand.cs` or similar. Note the exact `using` for `ICommand<T>` and the namespace pattern. Use the same.

- [ ] **Step 2: Create SendLeadEmailCommand.cs**

```csharp
using Core.Application.Abstractions;   // adjust namespace to match existing commands

namespace Entitlements.Application.Commands.Leads.SendLeadEmail;

/// <summary>
/// Sends a branded email from a platform admin to a lead.
/// Renders the admin-written body through ScripeEmailTheme.Page() before sending.
/// Creates a LeadCommunicationLog audit record + LeadActivity(EmailSent) entry.
/// </summary>
public record SendLeadEmailCommand(
    string LeadId,       // AES-encrypted Guid (as returned by the API)
    string Subject,      // Required, max 500 chars
    string BodyHtml,     // Admin-written HTML body, min 10 chars
    string? TemplateKey  // Optional: audit trail template key (e.g. "initial-contact")
) : ICommand<Guid>;
```

- [ ] **Step 3: Create SendLeadEmailCommandValidator.cs**

```csharp
using FluentValidation;

namespace Entitlements.Application.Commands.Leads.SendLeadEmail;

public sealed class SendLeadEmailCommandValidator : AbstractValidator<SendLeadEmailCommand>
{
    public SendLeadEmailCommandValidator()
    {
        RuleFor(x => x.LeadId)
            .NotEmpty().WithMessage("Lead ID is required.");

        RuleFor(x => x.Subject)
            .NotEmpty().WithMessage("Subject is required.")
            .MaximumLength(500).WithMessage("Subject must not exceed 500 characters.");

        RuleFor(x => x.BodyHtml)
            .NotEmpty().WithMessage("Email body is required.")
            .MinimumLength(10).WithMessage("Email body must be at least 10 characters.");
    }
}
```

- [ ] **Step 4: Build**

```bash
scripe build backend
```
Expected: 0 errors.

- [ ] **Step 5: Commit**

```bash
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/SendLeadEmail/
git commit -m "feat(leads): add SendLeadEmailCommand record and FluentValidation validator"
```

---

### Task 9: SendLeadEmailCommandHandler

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/SendLeadEmail/SendLeadEmailCommandHandler.cs`

**Interfaces:**
- Consumes: `IEmailSender`, `IPlatformLeadRepository`, `ILeadCommunicationLogRepository` (Task 5), `ILeadActivityRepository`, `IUnitOfWork`, current-user interface (verify name from `AssignLeadCommandHandler.cs`), `IdEncryptionHelper`, `ScripeEmailTheme`, `EmailHtmlSanitizer`
- Produces: `Result<Guid>` containing the encrypted `LeadCommunicationLog.Id`

- [ ] **Step 1: Determine the current-user interface name**

Open `AssignLeadCommandHandler.cs`. Find the constructor parameter that provides the current admin's ID and name. Note the exact:
- Interface name (e.g. `ICurrentUserService`, `ICurrentAdminContext`, `IAdminPrincipal`)
- Property for admin Guid (e.g. `.AdminId`, `.Id`, `.UserId`)
- Property for admin display name (e.g. `.AdminName`, `.Name`, `.FullName`, `.Username`)

Also note how `IdEncryptionHelper.Decrypt()` is called (static vs injected, namespace).

- [ ] **Step 2: Create SendLeadEmailCommandHandler.cs**

Replace `ICurrentUserService`, `.AdminId`, `.AdminName` with the names discovered in Step 1:

```csharp
using Core.Application.Abstractions;
using Core.Application.Emails;
using Core.Application.Features.Email;
using Core.Domain.Enums;
using Core.Domain.Primitives;
using Entitlements.Domain.Entities;
using Entitlements.Domain.Enums;
using Entitlements.Domain.Interfaces;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Entitlements.Application.Commands.Leads.SendLeadEmail;

public sealed class SendLeadEmailCommandHandler
    : IRequestHandler<SendLeadEmailCommand, Result<Guid>>
{
    private readonly IPlatformLeadRepository _leadRepository;
    private readonly ILeadCommunicationLogRepository _commLogRepository;
    private readonly ILeadActivityRepository _activityRepository;
    private readonly IEmailSender _emailSender;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUserService _currentUser;   // ← replace with actual interface name
    private readonly ILogger<SendLeadEmailCommandHandler> _logger;

    public SendLeadEmailCommandHandler(
        IPlatformLeadRepository leadRepository,
        ILeadCommunicationLogRepository commLogRepository,
        ILeadActivityRepository activityRepository,
        IEmailSender emailSender,
        IUnitOfWork unitOfWork,
        ICurrentUserService currentUser,
        ILogger<SendLeadEmailCommandHandler> logger
    )
    {
        _leadRepository    = leadRepository;
        _commLogRepository = commLogRepository;
        _activityRepository = activityRepository;
        _emailSender       = emailSender;
        _unitOfWork        = unitOfWork;
        _currentUser       = currentUser;
        _logger            = logger;
    }

    public async Task<Result<Guid>> Handle(
        SendLeadEmailCommand request,
        CancellationToken cancellationToken
    )
    {
        // 1. Decrypt lead ID
        Guid leadId;
        try { leadId = IdEncryptionHelper.Decrypt(request.LeadId); }
        catch { return Result<Guid>.Failure(Error.Validation("Lead.InvalidId", "Invalid lead ID.")); }

        // 2. Resolve lead
        var lead = await _leadRepository.GetByIdAsync(leadId, cancellationToken);
        if (lead is null)
            return Result<Guid>.Failure(Error.NotFound("Lead.NotFound", "Lead not found."));

        // 3. Sanitize admin-written body (strip script tags, event handlers, etc.)
        var sanitizedBody = EmailHtmlSanitizer.Sanitize(request.BodyHtml);

        // 4. Render through ScripeEmailTheme — the branded wrapper adds header, logo, footer
        var bodyHtml = ScripeEmailTheme.Page(
            title: request.Subject,
            tagline: $"A message for {lead.ContactName} at {lead.CompanyName}",
            contentHtml: sanitizedBody,
            logoUrl: null,   // inject from EmailSettings.FrontendBaseUrl if available via IOptions<EmailSettings>
            rtl: false,
            preheader: request.Subject
        );

        // Strip HTML tags for the plain text fallback
        var bodyText = System.Text.RegularExpressions.Regex
            .Replace(bodyHtml, "<[^>]+>", " ")
            .Replace("  ", " ")
            .Trim();

        // 5. Send via Sales role alias (sales@scripe.org)
        var sender = _emailSender.ForRole(EmailSenderRole.Sales);
        var logId  = Guid.NewGuid();
        var log = new LeadCommunicationLog
        {
            Id              = logId,
            LeadId          = leadId,
            Subject         = request.Subject,
            BodyHtml        = bodyHtml,
            BodyText        = bodyText,
            SentByAdminId   = _currentUser.AdminId,   // ← replace with actual property
            SentByAdminName = _currentUser.AdminName ?? string.Empty,  // ← replace
            RecipientEmail  = lead.Email,
            RecipientName   = lead.ContactName,
            TemplateKey     = request.TemplateKey,
            SenderRole      = EmailSenderRole.Sales,
        };

        try
        {
            await sender.SendEmailAsync(lead.Email, request.Subject, bodyHtml, cancellationToken);
            log.Status = CommunicationLogStatus.Sent;
            log.SentAt = DateTime.UtcNow;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to lead {LeadId}", leadId);
            log.Status       = CommunicationLogStatus.Failed;
            log.SentAt       = DateTime.UtcNow;
            log.ErrorMessage = ex.Message;
            await _commLogRepository.AddAsync(log, cancellationToken);
            await _unitOfWork.SaveChangesAsync(cancellationToken);
            return Result<Guid>.Failure(Error.Failure("Email.SendFailed", "Failed to send email to lead."));
        }

        // 6. Persist log + activity in one transaction
        await _commLogRepository.AddAsync(log, cancellationToken);

        var activity = new LeadActivity
        {
            Id           = Guid.NewGuid(),
            LeadId       = leadId,
            Type         = LeadActivityType.EmailSent,
            Summary      = $"Email sent: \"{request.Subject}\"",
            Note         = request.TemplateKey is not null ? $"Template: {request.TemplateKey}" : null,
            ActorAdminId = IdEncryptionHelper.Encrypt(_currentUser.AdminId),
            ActorName    = _currentUser.AdminName,
            OccurredAt   = DateTime.UtcNow,
        };
        await _activityRepository.AddAsync(activity, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Result<Guid>.Success(logId);
    }
}
```

- [ ] **Step 3: Build**

```bash
scripe build backend
```
Expected: 0 errors. If there are compile errors about `ICurrentUserService`, replace with the actual interface name found in Step 1. If `LeadActivity` properties differ from what's shown, match the existing entity structure.

- [ ] **Step 4: Commit**

```bash
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/SendLeadEmail/
git commit -m "feat(leads): implement SendLeadEmailCommandHandler with ScripeEmailTheme branding, sanitization, and dual audit logging"
```

---

### Task 10: GetLeadCommunicationLogsQuery + Response DTO

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Leads/GetLeadCommunicationLogs/GetLeadCommunicationLogsQuery.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Leads/GetLeadCommunicationLogs/GetLeadCommunicationLogsQueryHandler.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/DTOs/Leads/LeadCommunicationLogResponse.cs`

**Interfaces:**
- Consumes: `ILeadCommunicationLogRepository.GetByLeadIdAsync()` (Task 7)
- Produces: `GetLeadCommunicationLogsQuery`, list of `LeadCommunicationLogResponse` records

- [ ] **Step 1: Create LeadCommunicationLogResponse.cs**

```csharp
namespace Entitlements.Application.DTOs.Leads;

public sealed record LeadCommunicationLogResponse(
    string   Id,
    string   Subject,
    string   BodyHtml,
    string   BodyText,
    string   SentByAdminName,
    DateTime SentAt,
    string   Status,          // "Pending" | "Sent" | "Failed"
    string?  TemplateKey,
    string   RecipientEmail,
    string   RecipientName
);
```

- [ ] **Step 2: Create GetLeadCommunicationLogsQuery.cs**

Check the namespace used by similar queries (e.g. `GetLeadsQuery`). Use the same `IQuery<T>` base:

```csharp
using Core.Application.Abstractions;
using Entitlements.Application.DTOs.Leads;

namespace Entitlements.Application.Queries.Leads.GetLeadCommunicationLogs;

public record GetLeadCommunicationLogsQuery(string LeadId)
    : IQuery<IReadOnlyList<LeadCommunicationLogResponse>>;
```

- [ ] **Step 3: Create GetLeadCommunicationLogsQueryHandler.cs**

```csharp
using Core.Application.Abstractions;
using Core.Domain.Primitives;
using Entitlements.Application.DTOs.Leads;
using Entitlements.Domain.Interfaces;
using MediatR;

namespace Entitlements.Application.Queries.Leads.GetLeadCommunicationLogs;

public sealed class GetLeadCommunicationLogsQueryHandler
    : IRequestHandler<GetLeadCommunicationLogsQuery, Result<IReadOnlyList<LeadCommunicationLogResponse>>>
{
    private readonly ILeadCommunicationLogRepository _repository;

    public GetLeadCommunicationLogsQueryHandler(ILeadCommunicationLogRepository repository)
    {
        _repository = repository;
    }

    public async Task<Result<IReadOnlyList<LeadCommunicationLogResponse>>> Handle(
        GetLeadCommunicationLogsQuery request,
        CancellationToken cancellationToken
    )
    {
        Guid leadId;
        try { leadId = IdEncryptionHelper.Decrypt(request.LeadId); }
        catch { return Result<IReadOnlyList<LeadCommunicationLogResponse>>.Failure(
            Error.Validation("Lead.InvalidId", "Invalid lead ID.")); }

        var logs = await _repository.GetByLeadIdAsync(leadId, cancellationToken);

        var response = (IReadOnlyList<LeadCommunicationLogResponse>)logs.Select(log =>
            new LeadCommunicationLogResponse(
                Id:              IdEncryptionHelper.Encrypt(log.Id),
                Subject:         log.Subject,
                BodyHtml:        log.BodyHtml,
                BodyText:        log.BodyText,
                SentByAdminName: log.SentByAdminName,
                SentAt:          log.SentAt,
                Status:          log.Status.ToString(),
                TemplateKey:     log.TemplateKey,
                RecipientEmail:  log.RecipientEmail,
                RecipientName:   log.RecipientName
            )
        ).ToList();

        return Result<IReadOnlyList<LeadCommunicationLogResponse>>.Success(response);
    }
}
```

- [ ] **Step 4: Build**

```bash
scripe build backend
```
Expected: 0 errors.

- [ ] **Step 5: Commit**

```bash
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/
git commit -m "feat(leads): add GetLeadCommunicationLogsQuery handler and LeadCommunicationLogResponse DTO"
```

---

## Phase 5: Backend — API Layer

### Task 11: API Endpoints + Permission Seeding

**Files:**
- Modify: `SCRIPE-Backend/src/Host/API/Controllers/Entitlements/LeadsController.cs`
- Modify: `SCRIPE-Backend/src/Host/API/Seeders/PermissionSeeder.cs` (or the equivalent seeder file — search for existing Lead permissions)

**Interfaces:**
- Consumes: `SendLeadEmailCommand` (Task 8), `GetLeadCommunicationLogsQuery` (Task 10), `LeadCommunicationLogResponse` (Task 10)
- Produces: `POST /api/v1/leads/{id}/send-email`, `GET /api/v1/leads/{id}/communications` endpoints

- [ ] **Step 1: Find where request models are defined in LeadsController**

Open `LeadsController.cs` and look at how existing request bodies are modeled. They may be:
- Inline records in the same file (e.g. `public sealed record CreateLeadRequest(...)`)
- In a separate `Models/` or `Requests/` folder

Follow the existing pattern.

- [ ] **Step 2: Create the request record for send-email**

Add to `LeadsController.cs` (inline near the other request records) or in a separate file:

```csharp
public sealed record SendLeadEmailRequest(
    [Required][MaxLength(500)] string Subject,
    [Required][MinLength(10)]  string BodyHtml,
    string? TemplateKey
);
```

- [ ] **Step 3: Add the two endpoints to LeadsController.cs**

Add after the `POST /api/v1/leads/{id}/notes` endpoint:

```csharp
/// <summary>Send a branded email to a lead from the admin panel.</summary>
[HttpPost("{id}/send-email")]
[PermissionRequired("Entitlements.Leads.SendEmail")]
[ProducesResponseType(typeof(object), StatusCodes.Status200OK)]
[ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
[ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
public async Task<IActionResult> SendLeadEmail(
    string id,
    [FromBody] SendLeadEmailRequest request
)
{
    var command = new SendLeadEmailCommand(id, request.Subject, request.BodyHtml, request.TemplateKey);
    var result  = await _mediator.Send(command);
    if (!result.IsSuccess)
    {
        return result.Error.Type == ErrorType.NotFound
            ? NotFound(ErrorResponse.FromError(result.Error))
            : BadRequest(ErrorResponse.FromError(result.Error));
    }
    return Ok(new { logId = IdEncryptionHelper.Encrypt(result.Value) });
}

/// <summary>Get the email communication log for a lead (newest first).</summary>
[HttpGet("{id}/communications")]
[PermissionRequired("Entitlements.Leads.View")]
[ProducesResponseType(typeof(IReadOnlyList<LeadCommunicationLogResponse>), StatusCodes.Status200OK)]
[ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
public async Task<IActionResult> GetLeadCommunications(string id)
{
    var query  = new GetLeadCommunicationLogsQuery(id);
    var result = await _mediator.Send(query);
    return result.IsSuccess ? Ok(result.Value) : BadRequest(ErrorResponse.FromError(result.Error));
}
```

- [ ] **Step 4: Add permission to PermissionSeeder.cs**

Find the file where `Entitlements.Leads.View` or other Leads permissions are seeded. Add the new permission in the same style:

```csharp
new Permission
{
    Key           = "Entitlements.Leads.SendEmail",
    DisplayName   = "Send Email to Lead",
    DisplayNameAr = "إرسال بريد إلكتروني للعميل المحتمل",
    RequiredModule = "Entitlements",
    Description   = "Allows sending branded emails directly to leads from the admin panel.",
},
```

- [ ] **Step 5: Build**

```bash
scripe build backend
```
Expected: 0 errors.

- [ ] **Step 6: Commit**

```bash
git add SCRIPE-Backend/src/Host/API/
git commit -m "feat(leads): add POST send-email and GET communications API endpoints; seed Entitlements.Leads.SendEmail permission"
```

---

## Phase 6: Frontend — Data Layer

### Task 12: Domain Entity + Models + Mapper

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/entitlements/leads/src/domain/entities/PlatformLead.ts`
- Modify: `SCRIPE-Frontend/src/modules/entitlements/leads/src/domain/interfaces/ILeadsRepository.ts`
- Modify: leads models file (check `data/models/` folder for `leads.models.ts` or similar)
- Modify: leads mapper file (check `data/mappers/` folder)

**Interfaces:**
- Consumes: `LeadCommunicationLogResponse` JSON shape from Task 10
- Produces: `LeadCommunicationLog` domain class, `sendEmail()` + `getCommunicationLogs()` on `ILeadsRepository`

- [ ] **Step 1: Add LeadCommunicationLog to PlatformLead.ts**

Open `PlatformLead.ts`. At the end of the file (after all existing exports), add:

```typescript
interface LeadCommunicationLogData {
  id: string;
  subject: string;
  bodyHtml: string;
  bodyText: string;
  sentByAdminName: string;
  sentAt: string;
  status: 'Pending' | 'Sent' | 'Failed';
  templateKey?: string;
  recipientEmail: string;
  recipientName: string;
}

export class LeadCommunicationLog {
  constructor(private readonly data: LeadCommunicationLogData) {}

  get id()              { return this.data.id; }
  get subject()         { return this.data.subject; }
  get bodyHtml()        { return this.data.bodyHtml; }
  get sentByAdminName() { return this.data.sentByAdminName; }
  get sentAt()          { return new Date(this.data.sentAt); }
  get status()          { return this.data.status; }
  get templateKey()     { return this.data.templateKey; }
  get recipientEmail()  { return this.data.recipientEmail; }
  get isFailed()        { return this.data.status === 'Failed'; }
}
```

- [ ] **Step 2: Add DTO types to the leads models file**

Open the leads data models file (name varies — check `data/models/`). Add:

```typescript
export interface SendLeadEmailRequest {
  subject: string;
  bodyHtml: string;
  templateKey?: string;
}

export interface LeadCommunicationLogDto {
  id: string;
  subject: string;
  bodyHtml: string;
  bodyText: string;
  sentByAdminName: string;
  sentAt: string;
  status: string;
  templateKey?: string;
  recipientEmail: string;
  recipientName: string;
}
```

- [ ] **Step 3: Add mapper function to the leads mapper**

Open the leads mapper file. Add a `toCommunicationLog` function:

```typescript
toCommunicationLog(dto: LeadCommunicationLogDto): LeadCommunicationLog {
  return new LeadCommunicationLog({
    id:              dto.id,
    subject:         dto.subject,
    bodyHtml:        dto.bodyHtml,
    bodyText:        dto.bodyText ?? '',
    sentByAdminName: dto.sentByAdminName ?? '',
    sentAt:          dto.sentAt,
    status:          (dto.status as 'Pending' | 'Sent' | 'Failed') ?? 'Sent',
    templateKey:     dto.templateKey,
    recipientEmail:  dto.recipientEmail ?? '',
    recipientName:   dto.recipientName ?? '',
  });
}
```

- [ ] **Step 4: Add methods to ILeadsRepository.ts**

Open `ILeadsRepository.ts`. Add:

```typescript
sendEmail(
  leadId: string,
  subject: string,
  bodyHtml: string,
  templateKey?: string
): Promise<string>;

getCommunicationLogs(leadId: string): Promise<LeadCommunicationLog[]>;
```

- [ ] **Step 5: Build**

```bash
scripe build frontend
```
Expected: 0 errors (TypeScript will complain about unimplemented methods on `LeadsRepository` — that's fixed in Task 13).

- [ ] **Step 6: Commit**

```bash
git add SCRIPE-Frontend/src/modules/entitlements/leads/src/domain/
git add SCRIPE-Frontend/src/modules/entitlements/leads/src/data/
git commit -m "feat(leads): add LeadCommunicationLog domain entity, DTOs, mapper, and ILeadsRepository interface methods"
```

---

### Task 13: Service + Repository Implementation

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/entitlements/leads/src/data/services/LeadsService.ts`
- Modify: `SCRIPE-Frontend/src/modules/entitlements/leads/src/data/repositories/LeadsRepository.ts`

**Interfaces:**
- Consumes: `SendLeadEmailRequest`, `LeadCommunicationLogDto` (Task 12); `IApiService` (via constructor injection)
- Produces: HTTP calls to `POST leads/{id}/send-email` and `GET leads/{id}/communications`

- [ ] **Step 1: Add service methods to LeadsService.ts**

Open `LeadsService.ts`. Follow the exact pattern of existing methods (check how they call `this.apiService.post()` / `this.apiService.get()`). Add:

```typescript
async sendEmail(
  leadId: string,
  data: SendLeadEmailRequest
): Promise<{ logId: string }> {
  return this.apiService.post(`leads/${leadId}/send-email`, data);
}

async getCommunicationLogs(leadId: string): Promise<LeadCommunicationLogDto[]> {
  return this.apiService.get(`leads/${leadId}/communications`);
}
```

> Note: Some services use a `buildUrl()` helper for constructing the path. Check existing methods — if they use `buildUrl('leads', leadId, 'notes')` style, match that pattern.

- [ ] **Step 2: Add repository methods to LeadsRepository.ts**

Open `LeadsRepository.ts`. Add:

```typescript
async sendEmail(
  leadId: string,
  subject: string,
  bodyHtml: string,
  templateKey?: string
): Promise<string> {
  const result = await this.service.sendEmail(leadId, { subject, bodyHtml, templateKey });
  return result.logId;
}

async getCommunicationLogs(leadId: string): Promise<LeadCommunicationLog[]> {
  const dtos = await this.service.getCommunicationLogs(leadId);
  return dtos.map((dto) => this.mapper.toCommunicationLog(dto));
}
```

- [ ] **Step 3: Build**

```bash
scripe build frontend
```
Expected: 0 errors.

- [ ] **Step 4: Commit**

```bash
git add SCRIPE-Frontend/src/modules/entitlements/leads/src/data/
git commit -m "feat(leads): implement LeadsService and LeadsRepository sendEmail and getCommunicationLogs"
```

---

## Phase 7: Frontend — Presentation Layer

### Task 14: ViewModel — sendLeadEmail + communicationLogs

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/viewmodels/useLeadsViewModel.ts`

**Interfaces:**
- Consumes: `leadsRepository.sendEmail()`, `leadsRepository.getCommunicationLogs()` (Task 13), `useQueryClient`, `useMutation`, `useQuery` from TanStack Query, `useI18n` for toast messages
- Produces: `sendLeadEmail`, `isSendingEmail`, `communicationLogs`, `isLoadingComms`, `setSelectedLeadId` in the returned object

- [ ] **Step 1: Check how queryClient and toast are accessed in the existing ViewModel**

Open `useLeadsViewModel.ts`. Look for:
- `useQueryClient()` — or if it uses a different pattern for invalidation
- Toast: `toast.success()` / `toast.error()` — or `useToast()` or a store-based toast
- How the selected lead ID is currently tracked (might already exist)

Note the exact import paths and patterns.

- [ ] **Step 2: Add selectedLeadId state if not present**

If there's no `selectedLeadId` state tracking which lead drawer is open, add:

```typescript
const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
```

- [ ] **Step 3: Add communicationLogs query**

Inside the ViewModel, add:

```typescript
const { data: communicationLogs = [], isLoading: isLoadingComms } = useQuery({
  queryKey: ['lead-communications', selectedLeadId],
  queryFn: () =>
    selectedLeadId
      ? leadsRepository.getCommunicationLogs(selectedLeadId)
      : Promise.resolve([] as LeadCommunicationLog[]),
  enabled: !!selectedLeadId,
  staleTime: 30_000,
});
```

- [ ] **Step 4: Add sendLeadEmail mutation**

```typescript
const sendLeadEmailMutation = useMutation({
  mutationFn: ({
    leadId,
    subject,
    bodyHtml,
    templateKey,
  }: {
    leadId: string;
    subject: string;
    bodyHtml: string;
    templateKey?: string;
  }) => leadsRepository.sendEmail(leadId, subject, bodyHtml, templateKey),
  onSuccess: (_data, variables) => {
    toast.success(t('leads.email.sentSuccess'));
    void queryClient.invalidateQueries({
      queryKey: ['lead-communications', variables.leadId],
    });
    void queryClient.invalidateQueries({
      queryKey: ['lead-activity', variables.leadId],
    });
  },
  onError: () => {
    toast.error(t('leads.email.sendError'));
  },
});
```

- [ ] **Step 5: Add to return object**

Find the return statement of the hook. Add:

```typescript
sendLeadEmail:    sendLeadEmailMutation.mutateAsync,
isSendingEmail:   sendLeadEmailMutation.isPending,
communicationLogs,
isLoadingComms,
setSelectedLeadId,
```

- [ ] **Step 6: Build**

```bash
scripe build frontend
```
Expected: 0 errors.

- [ ] **Step 7: Commit**

```bash
git add SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/viewmodels/
git commit -m "feat(leads): add sendLeadEmail mutation and communicationLogs query to useLeadsViewModel"
```

---

### Task 15: SendLeadEmailDialog Component

**Files:**
- Create: `SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/components/SendLeadEmailDialog.tsx`

**Interfaces:**
- Consumes: `@core/ui/dialog`, `@core/ui/input`, `@core/ui/textarea`, `@core/ui/button`, `@core/ui/label`, `@core/ui/select`, `useI18n`, `PlatformLead` entity
- Produces: `<SendLeadEmailDialog>` with template selector, subject/body compose, send callback

- [ ] **Step 1: Create SendLeadEmailDialog.tsx**

```tsx
"use client";

import { useState, type FormEvent } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@core/ui/dialog";
import { Button }   from "@core/ui/button";
import { Input }    from "@core/ui/input";
import { Label }    from "@core/ui/label";
import { Textarea } from "@core/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@core/ui/select";
import { Loader2, Send, Mail } from "lucide-react";
import { useI18n } from "@core/providers/i18n-provider";
import type { PlatformLead } from "../../domain/entities/PlatformLead";

// ── Built-in templates ────────────────────────────────────────────────────────

const TEMPLATES: Record<string, { subject: string; body: string }> = {
  "initial-contact": {
    subject: "Welcome to SCRIPE — Let's Connect",
    body: `<p>Hi [Contact Name],</p>\n<p>Thank you for your interest in SCRIPE. I'd love to learn more about <strong>[Company Name]</strong> and how we can work together.</p>\n<p>Would you be open to a quick 20-minute call this week?</p>`,
  },
  "follow-up": {
    subject: "Following Up — SCRIPE for [Company Name]",
    body: `<p>Hi [Contact Name],</p>\n<p>I wanted to follow up on SCRIPE. I'm sure things have been busy — just didn't want to lose touch.</p>\n<p>If you have any questions or would like a demo, I'm here.</p>`,
  },
  "demo-invitation": {
    subject: "Your SCRIPE Demo is Ready",
    body: `<p>Hi [Contact Name],</p>\n<p>I've set aside time for a personalized SCRIPE demo tailored to <strong>[Company Name]</strong>.</p>\n<p>Reply to this email or click below to pick a time.</p>`,
  },
  custom: { subject: "", body: "" },
};

// ── Props ─────────────────────────────────────────────────────────────────────

interface SendLeadEmailDialogProps {
  open:     boolean;
  lead:     PlatformLead | null;
  isSending: boolean;
  onClose:  () => void;
  onSend: (params: {
    leadId:      string;
    subject:     string;
    bodyHtml:    string;
    templateKey?: string;
  }) => Promise<void>;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function SendLeadEmailDialog({
  open,
  lead,
  isSending,
  onClose,
  onSend,
}: SendLeadEmailDialogProps) {
  const { t } = useI18n();

  const [templateKey, setTemplateKey] = useState("custom");
  const [subject, setSubject]         = useState("");
  const [bodyHtml, setBodyHtml]       = useState("");

  const applyTemplate = (key: string) => {
    setTemplateKey(key);
    const tpl = TEMPLATES[key];
    if (!tpl) return;
    const fill = (s: string) =>
      s.replace(/\[Contact Name\]/g, lead?.contactName ?? "")
       .replace(/\[Company Name\]/g, lead?.companyName ?? "");
    setSubject(fill(tpl.subject));
    setBodyHtml(fill(tpl.body));
  };

  const reset = () => {
    setTemplateKey("custom");
    setSubject("");
    setBodyHtml("");
  };

  const handleClose = () => {
    if (isSending) return;
    reset();
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!lead || !subject.trim() || bodyHtml.trim().length < 10) return;
    await onSend({
      leadId:      lead.id,
      subject:     subject.trim(),
      bodyHtml:    bodyHtml.trim(),
      templateKey: templateKey !== "custom" ? templateKey : undefined,
    });
    reset();
    onClose();
  };

  const isValid = subject.trim().length > 0 && bodyHtml.trim().length >= 10;

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v && !isSending) handleClose(); }}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <div className="mb-1 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900/30">
              <Mail className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <DialogTitle>{t("leads.email.dialogTitle")}</DialogTitle>
              <DialogDescription>
                {t("leads.email.dialogSubtitle").replace("{email}", lead?.email ?? "")}
              </DialogDescription>
            </div>
          </div>

          {lead && (
            <div className="mt-2 rounded-lg border border-border bg-muted/50 px-4 py-3">
              <p className="text-sm font-medium">{lead.companyName}</p>
              <p className="text-xs text-muted-foreground">
                {lead.contactName} — {lead.email}
              </p>
            </div>
          )}
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Template selector */}
          <div className="space-y-1.5">
            <Label>{t("leads.email.template")}</Label>
            <Select value={templateKey} onValueChange={applyTemplate}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="custom">
                  {t("leads.email.templateCustom")}
                </SelectItem>
                <SelectItem value="initial-contact">
                  {t("leads.email.templateInitialContact")}
                </SelectItem>
                <SelectItem value="follow-up">
                  {t("leads.email.templateFollowUp")}
                </SelectItem>
                <SelectItem value="demo-invitation">
                  {t("leads.email.templateDemoInvitation")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Subject */}
          <div className="space-y-1.5">
            <Label htmlFor="lead-email-subject">{t("leads.email.subject")}</Label>
            <Input
              id="lead-email-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={t("leads.email.subjectPlaceholder")}
              disabled={isSending}
              maxLength={500}
            />
          </div>

          {/* Body */}
          <div className="space-y-1.5">
            <Label htmlFor="lead-email-body">{t("leads.email.body")}</Label>
            <Textarea
              id="lead-email-body"
              value={bodyHtml}
              onChange={(e) => setBodyHtml(e.target.value)}
              placeholder={t("leads.email.bodyPlaceholder")}
              disabled={isSending}
              rows={9}
              className="resize-none font-mono text-xs"
            />
            <p className="text-xs text-muted-foreground">{t("leads.email.bodyHint")}</p>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSending}
            >
              {t("leads.email.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isSending || !isValid}
              className="gap-2 bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {isSending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t("leads.email.sending")}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  {t("leads.email.send")}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 2: Build**

```bash
scripe build frontend
```
Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/components/SendLeadEmailDialog.tsx
git commit -m "feat(leads): add SendLeadEmailDialog with template selector, branding-wrapped compose, and loading states"
```

---

### Task 16: LeadDetailDrawer Integration

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/components/LeadDetailDrawer.tsx`

**Interfaces:**
- Consumes: `SendLeadEmailDialog` (Task 15), `LeadCommunicationLog` class (Task 12), `Mail` + `Send` from `lucide-react`
- Produces: "Send Email" button + `SendLeadEmailDialog` + "Sent Emails" section in the drawer

- [ ] **Step 1: Add imports at the top of LeadDetailDrawer.tsx**

```typescript
import { SendLeadEmailDialog } from "./SendLeadEmailDialog";
import type { LeadCommunicationLog } from "../../domain/entities/PlatformLead";
import { Send } from "lucide-react";
// Note: Mail is likely already imported. If not, add it.
```

- [ ] **Step 2: Extend LeadDetailDrawerProps interface**

Find the `LeadDetailDrawerProps` interface. Add these optional props:

```typescript
/** Sends a branded email to the lead. Undefined = permission denied (hides button). */
onSendEmail?: (params: {
  leadId: string;
  subject: string;
  bodyHtml: string;
  templateKey?: string;
}) => Promise<void>;
isSendingEmail?: boolean;
/** Sent email communication log entries. */
communicationLogs?: LeadCommunicationLog[];
isLoadingComms?: boolean;
```

- [ ] **Step 3: Add local state for email dialog**

Inside the component, after existing `useState` hooks, add:

```typescript
const [emailDialogOpen, setEmailDialogOpen] = useState(false);
```

- [ ] **Step 4: Add "Send Email" button to the CRM Actions section**

Find the block `{/* ── CRM Actions ── */}` near the bottom. It currently has Convert, Assign, Delete buttons. Add the Send Email button before Delete:

```tsx
{onSendEmail && (
  <Button
    id="drawer-send-email-btn"
    variant="outline"
    size="sm"
    onClick={() => setEmailDialogOpen(true)}
    className="w-full gap-2 border-violet-700 text-violet-400 hover:bg-violet-900/20"
  >
    <Send className="h-4 w-4" />
    {t("leads.email.send")}
  </Button>
)}
```

- [ ] **Step 5: Add "Sent Emails" communication log section**

Add this section between the "Quick Add Note" section and the "Activity Timeline" section:

```tsx
{/* ── Sent Emails ── */}
{communicationLogs !== undefined && (
  <Section title={t("leads.email.communicationsTitle")} icon={Mail}>
    {isLoadingComms ? (
      <p className="text-xs text-zinc-500">{t("leads.loading")}</p>
    ) : communicationLogs.length === 0 ? (
      <p className="text-xs text-zinc-500">{t("leads.email.noEmailsSent")}</p>
    ) : (
      <ol className="relative space-y-3 border-s border-violet-800/40 ps-4">
        {communicationLogs.map((log) => (
          <li key={log.id} className="group">
            <div className="absolute -start-1 mt-1 h-2 w-2 rounded-full bg-violet-500 ring-2 ring-zinc-950" />
            <p className="truncate text-xs font-medium text-zinc-300">
              {log.subject}
            </p>
            <p className="mt-0.5 text-[10px] text-zinc-500">
              {t("leads.email.sentBy")} {log.sentByAdminName} ·{" "}
              {log.sentAt.toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
            {log.isFailed && (
              <span className="mt-1 inline-flex items-center rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-medium text-red-400">
                {t("leads.email.failed")}
              </span>
            )}
          </li>
        ))}
      </ol>
    )}
  </Section>
)}
```

- [ ] **Step 6: Add SendLeadEmailDialog at the end of the component**

Before the closing `</Sheet>` tag:

```tsx
{/* ── Send Email Dialog ── */}
{onSendEmail && lead && (
  <SendLeadEmailDialog
    open={emailDialogOpen}
    lead={lead}
    isSending={isSendingEmail ?? false}
    onClose={() => setEmailDialogOpen(false)}
    onSend={onSendEmail}
  />
)}
```

- [ ] **Step 7: Build**

```bash
scripe build frontend
```
Expected: 0 errors.

- [ ] **Step 8: Commit**

```bash
git add SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/components/
git commit -m "feat(leads): integrate Send Email button and communication log section into LeadDetailDrawer"
```

---

## Phase 8: Frontend — Locale + Permissions

### Task 17: Locale Keys (EN + AR)

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/entitlements/leads/locales/leads.en.ts`
- Modify: `SCRIPE-Frontend/src/modules/entitlements/leads/locales/leads.ar.ts`

**Interfaces:**
- Consumes: all `leads.email.*` keys referenced in Tasks 15 and 16, `leads.activity.types.EmailSent`
- Produces: parity-passing EN/AR locale files with 16 new keys

- [ ] **Step 1: Add English keys to leads.en.ts**

Open the file. Find the `activity` section and add `EmailSent`. Then add a new `email` section at the same level:

```typescript
// In the activity.types object — add:
EmailSent: "Email Sent",

// New email section — add at the same nesting level as "activity", "note", etc.:
email: {
  send:                   "Send Email",
  dialogTitle:            "Send Email to Lead",
  dialogSubtitle:         "Compose a branded email to {email}",
  template:               "Template",
  templateCustom:         "Custom (Freeform)",
  templateInitialContact: "Initial Contact",
  templateFollowUp:       "Follow Up",
  templateDemoInvitation: "Demo Invitation",
  subject:                "Subject",
  subjectPlaceholder:     "Enter email subject...",
  body:                   "Message Body",
  bodyPlaceholder:        "Write your message here. HTML is supported.",
  bodyHint:               "HTML formatting supported. Email will be rendered with SCRIPE branding.",
  sending:                "Sending...",
  cancel:                 "Cancel",
  sentSuccess:            "Email sent successfully",
  sendError:              "Failed to send email. Please try again.",
  communicationsTitle:    "Sent Emails",
  noEmailsSent:           "No emails sent to this lead yet.",
  sentBy:                 "Sent by",
  failed:                 "Failed",
},
```

- [ ] **Step 2: Add Arabic keys to leads.ar.ts**

Open `leads.ar.ts`. Add matching keys in Arabic:

```typescript
// In activity.types:
EmailSent: "تم إرسال بريد إلكتروني",

// New email section:
email: {
  send:                   "إرسال بريد إلكتروني",
  dialogTitle:            "إرسال بريد إلكتروني للعميل المحتمل",
  dialogSubtitle:         "إنشاء بريد إلكتروني للإرسال إلى {email}",
  template:               "قالب",
  templateCustom:         "مخصص (حر)",
  templateInitialContact: "تواصل أولي",
  templateFollowUp:       "متابعة",
  templateDemoInvitation: "دعوة للعرض التوضيحي",
  subject:                "الموضوع",
  subjectPlaceholder:     "أدخل موضوع البريد الإلكتروني...",
  body:                   "نص الرسالة",
  bodyPlaceholder:        "اكتب رسالتك هنا. يتم دعم HTML.",
  bodyHint:               "يتم دعم تنسيق HTML. سيتم تغليف البريد بتصميم SCRIPE تلقائياً.",
  sending:                "جاري الإرسال...",
  cancel:                 "إلغاء",
  sentSuccess:            "تم إرسال البريد الإلكتروني بنجاح",
  sendError:              "فشل إرسال البريد الإلكتروني. يرجى المحاولة مرة أخرى.",
  communicationsTitle:    "البريد المرسل",
  noEmailsSent:           "لم يتم إرسال أي بريد إلكتروني لهذا العميل المحتمل بعد.",
  sentBy:                 "أرسله",
  failed:                 "فشل",
},
```

- [ ] **Step 3: Validate locale parity**

```bash
scripe validate-locales
```
Expected: 0 parity errors. If any key is missing in AR, add it now.

- [ ] **Step 4: Build**

```bash
scripe build frontend
```
Expected: 0 errors.

- [ ] **Step 5: Commit**

```bash
git add SCRIPE-Frontend/src/modules/entitlements/leads/locales/
git commit -m "feat(leads): add EN and AR locale keys for lead email communication feature"
```

---

### Task 18: Permission Constants + View Wiring

**Files:**
- Modify: `SCRIPE-Frontend/src/core/common/types/permissions.ts`
- Modify: the view file that renders `<LeadDetailDrawer>` (likely `LeadsView.tsx` or `LeadsPage.tsx` — search for `<LeadDetailDrawer`)

**Interfaces:**
- Consumes: `usePermission()` hook, ViewModel methods from Task 14
- Produces: `Entitlements.Leads.SendEmail` constant in `SYSTEM_PERMISSIONS`; `onSendEmail` prop wired with permission guard; `setSelectedLeadId` called on drawer open/close

- [ ] **Step 1: Add permission constant to permissions.ts**

Open `permissions.ts`. Find where `"Entitlements.Leads.View"` or other Entitlements.Leads permissions are listed. Add:

```typescript
"Entitlements.Leads.SendEmail",
```

- [ ] **Step 2: Find the view file that renders LeadDetailDrawer**

```bash
grep -rn "LeadDetailDrawer" SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/
```

Open the matching view file.

- [ ] **Step 3: Add permission check and wire new props**

In the view file:

```tsx
// Near the top (with other permission hooks):
const canSendEmail = usePermission("Entitlements.Leads.SendEmail");
```

Then in the JSX where `<LeadDetailDrawer>` is rendered, add:

```tsx
<LeadDetailDrawer
  // ... all existing props unchanged ...
  onSendEmail={canSendEmail ? async (params) => {
    await vm.sendLeadEmail(params);
  } : undefined}
  isSendingEmail={vm.isSendingEmail}
  communicationLogs={vm.communicationLogs}
  isLoadingComms={vm.isLoadingComms}
/>
```

- [ ] **Step 4: Call setSelectedLeadId on drawer open/close**

Find where the drawer open state is managed (when a row is clicked, a `selectedLead` state is set). Also call `vm.setSelectedLeadId(lead.id)` at the same time. When the drawer closes, call `vm.setSelectedLeadId(null)`.

- [ ] **Step 5: Build**

```bash
scripe build frontend
```
Expected: 0 errors.

- [ ] **Step 6: Full gate check**

```bash
scripe check --quick
```
Expected: Pass.

- [ ] **Step 7: Commit**

```bash
git add SCRIPE-Frontend/src/core/common/types/permissions.ts
git add SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/
git commit -m "feat(leads): wire permission gate and ViewModel to LeadDetailDrawer; complete lead email communication feature"
```

---

## Verification Checklist

After all tasks complete:

- [ ] `scripe build backend` — 0 errors
- [ ] `scripe build frontend` — 0 errors
- [ ] `scripe validate-locales` — 0 parity errors
- [ ] `dotnet test` — all tests pass
- [ ] Manual test: Open a lead in admin panel → "Send Email" button visible → dialog opens → template populates subject/body → send → success toast → "Sent Emails" section shows new entry
- [ ] Manual test: Activity timeline shows "Email Sent" entry for the sent email
- [ ] Manual test: OTP timing — password reset with wrong OTP should not return meaningfully faster than correct OTP
- [ ] Manual test: Password reset endpoint returns 429 after 5 requests within 15 minutes
- [ ] Manual test: Email headers — use SMTP debug mode and verify `List-Unsubscribe`, `Message-ID`, `Return-Path` are present
- [ ] Credential: SMTP app password `rxaycwkfawhlpvnf` revoked at Google Workspace Admin
