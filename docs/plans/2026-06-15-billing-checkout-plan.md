# Billing Checkout Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Wire Stripe self-service checkout from the signup plans page — creates a Stripe checkout session server-side, redirects to Stripe hosted checkout, provisions tenant on webhook, shows provisioning progress on success page.

**Architecture:** Backend adds `PendingSignupSession` entity + `CreateSignupCheckoutSessionCommand` (anonymous) + webhook idempotency. Frontend adds `useCheckout` hook, wires CTA buttons, and creates `/signup/complete` success page. `IPaymentGateway` is NOT changed — we use it as-is.

**Tech Stack:** .NET 10 (C#), Next.js 16, TanStack Query, Tailwind, Aurora Refined Elevate design tokens. Stripe SDK (already installed on backend). PCI SAQ-A maintained (hosted checkout).

**Spec:** `docs/superpowers/specs/2026-06-15-billing-checkout-design.md`

---

## Backend Tasks

### Task 1: StripeEventLog entity + migration (webhook idempotency)

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/StripeEventLog.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Configurations/StripeEventLogConfiguration.cs`
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/EntitlementsDbContext.cs`
- Create: Migration

**Step 1: Domain entity**
```csharp
// StripeEventLog.cs
namespace Entitlements.Domain.Entities;

/// <summary>Idempotency log for Stripe webhook events — prevents double-processing.</summary>
public sealed class StripeEventLog
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string EventId { get; set; } = string.Empty;    // Stripe's event ID (unique)
    public string EventType { get; set; } = string.Empty;  // e.g. "checkout.session.completed"
    public string Outcome { get; set; } = "Success";       // "Success" | "Error"
    public string? ErrorDetails { get; set; }
    public DateTime ProcessedAt { get; set; } = DateTime.UtcNow;
}
```

**Step 2: EF Configuration**
```csharp
public class StripeEventLogConfiguration : IEntityTypeConfiguration<StripeEventLog>
{
    public void Configure(EntityTypeBuilder<StripeEventLog> builder)
    {
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.EventId).IsUnique();
        builder.Property(x => x.EventId).HasMaxLength(100).IsRequired();
        builder.Property(x => x.EventType).HasMaxLength(100).IsRequired();
        builder.Property(x => x.Outcome).HasMaxLength(20).IsRequired();
        builder.Property(x => x.ErrorDetails).HasMaxLength(2000);
    }
}
```

**Step 3: Add DbSet + configuration**
In `EntitlementsDbContext.cs`:
```csharp
public DbSet<StripeEventLog> StripeEventLogs { get; set; } = null!;
// In OnModelCreating: modelBuilder.ApplyConfiguration(new StripeEventLogConfiguration());
```

**Step 4: Add IStripeEventLogRepository interface**
```csharp
// In Entitlements.Domain/Interfaces/
public interface IStripeEventLogRepository
{
    Task<bool> ExistsAsync(string eventId, CancellationToken ct);
    Task AddAsync(StripeEventLog log, CancellationToken ct);
}
```
Implement in Infrastructure (simple EF queries, follow existing repository pattern).

**Step 5: Run migration**
```bash
scripe db add-migration AddStripeEventLog -m Entitlements
```

**Step 6: Build + commit**
```bash
scripe build backend
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/StripeEventLog.cs
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Interfaces/IStripeEventLogRepository.cs
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/
git commit -m "feat(billing): add StripeEventLog entity for webhook idempotency + migration"
```

---

### Task 2: Enhance ProcessStripeWebhookCommand with idempotency

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/ProcessStripeWebhook/ProcessStripeWebhookCommandHandler.cs`
- Register: `IStripeEventLogRepository` in the DI container

**Step 1: Read the current handler**
Read `ProcessStripeWebhookCommandHandler.cs` to understand the current flow.

**Step 2: Inject IStripeEventLogRepository**
Add to the handler's constructor: `IStripeEventLogRepository eventLogRepository`.

**Step 3: Add idempotency guard at the start of Handle()**
```csharp
// At the top of Handle(), after webhook signature verification:
var eventId = stripeEvent.Id;
if (await _eventLogRepository.ExistsAsync(eventId, ct))
    return Result.Success(); // Already processed — idempotent

// ... existing event handling logic ...

// At the end, after successful processing:
await _eventLogRepository.AddAsync(new StripeEventLog
{
    EventId = eventId,
    EventType = stripeEvent.Type,
    Outcome = "Success",
}, ct);
```

**Step 4: Wrap error case**
If the event processing throws, record the error before rethrowing:
```csharp
catch (Exception ex)
{
    await _eventLogRepository.AddAsync(new StripeEventLog
    {
        EventId = eventId,
        EventType = stripeEvent?.Type ?? "unknown",
        Outcome = "Error",
        ErrorDetails = ex.Message[..Math.Min(ex.Message.Length, 2000)],
    }, ct);
    throw;
}
```

**Step 5: Build + commit**
```bash
scripe build backend
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/ProcessStripeWebhook/
git commit -m "feat(billing): add idempotency guard to ProcessStripeWebhookCommandHandler using StripeEventLog"
```

---

### Task 3: PendingSignupSession entity + migration

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/PendingSignupSession.cs`
- Create: EF Configuration
- Modify: `EntitlementsDbContext.cs`
- Create: Migration

**Step 1: Domain entity**
```csharp
namespace Entitlements.Domain.Entities;

public sealed class PendingSignupSession
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string EditionId { get; set; } = string.Empty;   // Encrypted
    public string BillingCycle { get; set; } = "monthly";   // "monthly" | "annual"
    public string Currency { get; set; } = "USD";
    public string Email { get; set; } = string.Empty;
    public string CompanyName { get; set; } = string.Empty;
    public string Status { get; set; } = "Pending";         // "Pending" | "Provisioned" | "Expired"
    public string? StripeSessionId { get; set; }            // Set after Stripe session creation
    public string? ProvisionedTenantId { get; set; }        // Set after successful provisioning
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime ExpiresAt { get; set; } = DateTime.UtcNow.AddHours(24);
}
```

**Step 2: EF Configuration + DbSet + Migration**
Follow the StripeEventLog pattern. Add unique index on `StripeSessionId` (nullable, so use filtered index: `WHERE StripeSessionId IS NOT NULL`).

```bash
scripe db add-migration AddPendingSignupSession -m Entitlements
```

**Step 3: Add IPendingSignupSessionRepository**
```csharp
public interface IPendingSignupSessionRepository
{
    Task<PendingSignupSession?> GetByIdAsync(Guid id, CancellationToken ct);
    Task<PendingSignupSession?> GetByStripeSessionIdAsync(string stripeSessionId, CancellationToken ct);
    Task AddAsync(PendingSignupSession session, CancellationToken ct);
    Task UpdateAsync(PendingSignupSession session, CancellationToken ct);
}
```
Implement in Infrastructure.

**Step 4: Build + commit**
```bash
scripe build backend
git add SCRIPE-Backend/src/Modules/Entitlements/
git commit -m "feat(billing): add PendingSignupSession entity for self-service checkout flow + migration"
```

---

### Task 4: CreateSignupCheckoutSessionCommand

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/CreateSignupCheckoutSession/CreateSignupCheckoutSessionCommand.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/CreateSignupCheckoutSession/CreateSignupCheckoutSessionCommandHandler.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/CreateSignupCheckoutSession/CreateSignupCheckoutSessionCommandValidator.cs`
- Modify: `SCRIPE-Backend/src/Host/API/Controllers/Auth/SignupController.cs` (or create if absent)

**Step 1: Command + validator**
```csharp
// CreateSignupCheckoutSessionCommand.cs
public sealed record CreateSignupCheckoutSessionCommand(
    string EditionId,
    string BillingCycle,  // "monthly" | "annual"
    string Currency,
    string Email,
    string CompanyName
) : ICommand<Result<CreateSignupCheckoutSessionResult>>;

public sealed record CreateSignupCheckoutSessionResult(string CheckoutUrl);
```

```csharp
// Validator
public class CreateSignupCheckoutSessionCommandValidator : AbstractValidator<CreateSignupCheckoutSessionCommand>
{
    public CreateSignupCheckoutSessionCommandValidator()
    {
        RuleFor(x => x.EditionId).NotEmpty();
        RuleFor(x => x.BillingCycle).Must(c => c is "monthly" or "annual");
        RuleFor(x => x.Currency).NotEmpty().MaximumLength(3);
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.CompanyName).NotEmpty().MaximumLength(200);
    }
}
```

**Step 2: Handler**
```csharp
public sealed class CreateSignupCheckoutSessionCommandHandler(
    IEditionRepository editionRepository,
    IPendingSignupSessionRepository sessionRepository,
    IPaymentGatewayResolver gatewayResolver,
    IIdEncryptionService idEncryption,
    IEntitlementsUnitOfWork unitOfWork,
    IConfiguration configuration
) : IRequestHandler<CreateSignupCheckoutSessionCommand, Result<CreateSignupCheckoutSessionResult>>
{
    public async Task<Result<CreateSignupCheckoutSessionResult>> Handle(
        CreateSignupCheckoutSessionCommand request, CancellationToken ct)
    {
        // 1. Resolve edition
        var editionId = idEncryption.Decrypt(request.EditionId);
        var edition = await editionRepository.GetByIdAsync(editionId, ct);
        if (edition is null) return Error.NotFound("edition_not_found", "Edition not found.");
        if (!edition.IsActive) return Error.Validation("edition_inactive", "Edition is not available.");
        if (edition.CheckoutMode != "subscribe") 
            return Error.Validation("wrong_checkout_mode", "This edition does not support online checkout.");

        // 2. Create PendingSignupSession
        var pending = new PendingSignupSession
        {
            EditionId = request.EditionId,
            BillingCycle = request.BillingCycle,
            Currency = request.Currency.ToUpper(),
            Email = request.Email.Trim().ToLowerInvariant(),
            CompanyName = request.CompanyName.Trim(),
        };
        await sessionRepository.AddAsync(pending, ct);
        await unitOfWork.SaveChangesAsync(ct);

        // 3. Create Stripe checkout session
        var frontendBaseUrl = configuration["Frontend:BaseUrl"] ?? "https://localhost:3000";
        var gateway = gatewayResolver.Resolve("Stripe"); // default to Stripe
        
        var checkoutRequest = new CheckoutRequest
        {
            ClientReferenceId = pending.Id.ToString(),
            CustomerEmail = request.Email,
            SuccessUrl = $"{frontendBaseUrl}/signup/complete?session_id={{CHECKOUT_SESSION_ID}}",
            CancelUrl = $"{frontendBaseUrl}/signup/plans",
            EditionId = request.EditionId,
            BillingCycle = request.BillingCycle,
            Currency = request.Currency,
            Metadata = new Dictionary<string, string>
            {
                ["pendingSessionId"] = pending.Id.ToString(),
                ["companyName"] = request.CompanyName,
            }
        };
        var sessionResult = await gateway.CreateCheckoutSessionAsync(checkoutRequest, ct);

        // 4. Store Stripe session ID for lookup later
        pending.StripeSessionId = sessionResult.SessionId;
        await sessionRepository.UpdateAsync(pending, ct);
        await unitOfWork.SaveChangesAsync(ct);

        return new CreateSignupCheckoutSessionResult(sessionResult.Url);
    }
}
```

**Step 3: Add endpoint**
Find or create `SignupController.cs` in the auth controllers:
```csharp
[HttpPost("checkout")]
[AllowAnonymous]
[EnableRateLimiting("auth")]  // 10 req/5 min
[ProducesResponseType(typeof(object), StatusCodes.Status200OK)]
public async Task<IActionResult> CreateCheckoutSession(
    [FromBody] CreateSignupCheckoutSessionCommand command, CancellationToken ct = default)
{
    var result = await _mediator.Send(command, ct);
    return result.IsSuccess 
        ? Ok(new { checkoutUrl = result.Value.CheckoutUrl })
        : BadRequest(new { error = result.Error.Message });
}
```

Route should be: `api/v{version:apiVersion}/auth/signup/checkout`

**Step 4: Build + commit**
```bash
scripe build backend
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/CreateSignupCheckoutSession/
git add SCRIPE-Backend/src/Host/API/Controllers/
git commit -m "feat(billing): add CreateSignupCheckoutSession command and POST /auth/signup/checkout endpoint"
```

---

### Task 5: GetCheckoutStatusQuery + handle checkout.session.completed webhook

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Billing/GetCheckoutStatus/GetCheckoutStatusQuery.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Billing/GetCheckoutStatus/GetCheckoutStatusQueryHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/ProcessStripeWebhook/ProcessStripeWebhookCommandHandler.cs`
- Modify: `SignupController.cs`

**Step 1: GetCheckoutStatusQuery**
```csharp
public sealed record GetCheckoutStatusQuery(string StripeSessionId)
    : IQuery<Result<CheckoutStatusDto>>;

public sealed record CheckoutStatusDto(
    string Status,          // "pending" | "complete" | "expired" | "error"
    string? TenantId,       // encrypted, set when complete
    string? AdminEmail      // set when complete
);
```

Handler: find `PendingSignupSession` by `StripeSessionId`. Map `Status` field:
- `"Pending"` → `"pending"`
- `"Provisioned"` → `"complete"`
- `"Expired"` (or `ExpiresAt < now`) → `"expired"`

**Step 2: Add endpoint to SignupController**
```csharp
[HttpGet("checkout-status")]
[AllowAnonymous]
public async Task<IActionResult> GetCheckoutStatus([FromQuery] string sessionId, CancellationToken ct = default)
{
    var result = await _mediator.Send(new GetCheckoutStatusQuery(sessionId), ct);
    return result.IsSuccess ? Ok(result.Value) : NotFound(new { error = result.Error.Message });
}
```

**Step 3: Handle checkout.session.completed in webhook**
In `ProcessStripeWebhookCommandHandler`, find the `switch` on event type (or similar routing) and add a handler for `"checkout.session.completed"`:
```csharp
case "checkout.session.completed":
{
    var session = stripeEvent.Data.Object as Stripe.Checkout.Session;
    if (session?.ClientReferenceId is null) break;
    
    if (!Guid.TryParse(session.ClientReferenceId, out var pendingSessionId)) break;
    
    var pending = await _pendingSessionRepository.GetByIdAsync(pendingSessionId, ct);
    if (pending is null || pending.Status == "Provisioned") break; // idempotent
    
    // Provision the tenant
    try
    {
        var provision = await _tenantProvisioner.ProvisionAsync(
            name: pending.CompanyName,
            code: null, // auto-generate from company name
            adminEmail: pending.Email,
            encryptedEditionId: pending.EditionId,
            subscriptionType: pending.BillingCycle == "annual" ? SubscriptionType.Yearly : SubscriptionType.Monthly,
            currency: pending.Currency,
            description: $"Self-service checkout session {session.Id}",
            negotiatedAmount: null, negotiatedCurrency: null,
            ct: ct);
        
        pending.Status = "Provisioned";
        pending.ProvisionedTenantId = provision.TenantId;
        await _pendingSessionRepository.UpdateAsync(pending, ct);
    }
    catch (Exception ex)
    {
        _logger.LogError(ex, "Failed to provision tenant for pending session {SessionId}", pendingSessionId);
        // Don't throw — we've already recorded the event. Ops must reconcile.
        // The pending session remains "Pending" and will show "error" status to the user.
    }
    break;
}
```

**Step 4: Build + commit**
```bash
scripe build backend
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/Billing/GetCheckoutStatus/
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/ProcessStripeWebhook/
git add SCRIPE-Backend/src/Host/API/Controllers/
git commit -m "feat(billing): add checkout status query + handle checkout.session.completed webhook for self-service provisioning"
```

---

## Frontend Tasks

### Task 6: useCheckout hook + signup repository method

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/auth/signup/src/data/repositories/SignupRepository.ts`
- Create: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/viewmodels/useCheckout.ts`

**Step 1: Add createCheckoutSession to SignupRepository**
```typescript
async createCheckoutSession(args: {
  editionId: string;
  billingCycle: "monthly" | "annual";
  currency: string;
  email: string;
  companyName: string;
}): Promise<{ checkoutUrl: string }> {
  return this.api.post<{ checkoutUrl: string }>("/auth/signup/checkout", args);
}

async getCheckoutStatus(stripeSessionId: string): Promise<{
  status: "pending" | "complete" | "expired" | "error";
  tenantId?: string;
  adminEmail?: string;
}> {
  return this.api.get(`/auth/signup/checkout-status?sessionId=${stripeSessionId}`);
}
```

**Step 2: Create useCheckout hook**
```typescript
// useCheckout.ts
"use client";
import { useMutation } from "@tanstack/react-query";
import { authContainer } from "@modules/auth/di";

export function useCheckout() {
  const mutation = useMutation({
    mutationFn: (args: {
      editionId: string;
      billingCycle: "monthly" | "annual";
      currency: string;
      email: string;
      companyName: string;
    }) => authContainer.signupRepository.createCheckoutSession(args),
    onSuccess: ({ checkoutUrl }) => {
      // Full-page redirect to Stripe hosted checkout
      window.location.href = checkoutUrl;
    },
  });

  return {
    checkout: mutation.mutate,
    isLoading: mutation.isPending,
    error: mutation.error,
  };
}
```

**Step 3: Commit**
```bash
git add SCRIPE-Frontend/src/modules/auth/signup/src/
git commit -m "feat(billing): add createCheckoutSession to SignupRepository and useCheckout hook"
```

---

### Task 7: Wire plans CTA to checkout

**Files:**
- Read: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/views/PlansPhaseView.tsx` (or equivalent)
- Modify: That file + the usePlanPicker viewmodel or parent view

**Step 1: Read the plans phase view**
Find the component that renders the plans grid and handles `onSelect(edition, billingCycle)`. Read it.

**Step 2: Route onSelect by checkoutMode**
In the `onSelect` handler (wherever it's defined — either in the plans phase view or a parent):
```typescript
import { useCheckout } from "../viewmodels/useCheckout";
import { useSignupWizard } from "../viewmodels/useSignupWizard"; // or wherever email/company come from

const { checkout, isLoading: isCheckingOut } = useCheckout();

function handlePlanSelect(edition: PlanPickerEdition, billingCycle: "monthly" | "annual") {
  switch (edition.checkoutMode) {
    case "subscribe":
      checkout({
        editionId: edition.id,
        billingCycle,
        currency,
        email: wizardState.email ?? "",         // from collected signup answers
        companyName: wizardState.companyName ?? "", // from collected signup answers
      });
      break;
    case "free-trial":
    case "free":
      // existing free registration flow
      onProceedFree(edition, billingCycle);
      break;
    case "contact-sales":
      // existing contact sales dialog
      onOpenContactSales(edition);
      break;
  }
}
```

**Step 3: Show loading state on clicked CTA**
Pass `isCheckingOut` down to `PlanCard` so the specific clicked card's button shows a spinner while redirecting. Other cards remain interactive but should also be disabled during redirect.

**Step 4: Build check**
```bash
cd SCRIPE-Frontend && pnpm build 2>&1 | tail -20
```

**Step 5: Commit**
```bash
git add SCRIPE-Frontend/src/modules/auth/signup/src/
git commit -m "feat(billing): wire plans CTA to Stripe checkout (subscribe mode) + loading state"
```

---

### Task 8: /signup/complete success page

**Files:**
- Create: `SCRIPE-Frontend/src/app/(auth)/signup/complete/page.tsx`
- Create: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/views/SignupCompleteView.tsx`
- Create: `SCRIPE-Frontend/src/modules/auth/signup/src/presentation/viewmodels/useCheckoutComplete.ts`
- Modify: `SCRIPE-Frontend/src/core/locales/en.ts` — add signup.complete.* keys
- Modify: `SCRIPE-Frontend/src/core/locales/ar.ts` — Arabic translations

**Step 1: Add locale keys**
In `en.ts`:
```typescript
// Inside signup.* section:
complete: {
  provisioning: {
    title: "Setting up your workspace…",
    step: {
      createWorkspace: "Creating workspace",
      assignPlan: "Activating subscription",
      sendingEmail: "Sending welcome email",
      done: "Almost done",
    },
  },
  success: {
    title: "Your workspace is ready!",
    subtitle: "We've sent setup instructions to {{email}}",
    openWorkspace: "Open your workspace",
  },
  error: {
    title: "Something went wrong",
    subtitle: "We couldn't set up your workspace. Please contact support.",
    tryAgain: "Try again",
  },
  timeout: {
    message: "This is taking longer than usual — your workspace will be ready shortly. Check your email for instructions.",
  },
},
```

**Step 2: Create useCheckoutComplete viewmodel**
```typescript
// useCheckoutComplete.ts
"use client";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { authContainer } from "@modules/auth/di";

export function useCheckoutComplete() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");

  const { data, isLoading } = useQuery({
    queryKey: ["checkout-status", sessionId],
    queryFn: () => authContainer.signupRepository.getCheckoutStatus(sessionId!),
    enabled: !!sessionId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === "pending" ? 3000 : false; // poll every 3s while pending
    },
    retry: 3,
  });

  const isTimedOut = !isLoading && data?.status === "pending"; // will be set by component logic at 90s

  return {
    sessionId,
    status: data?.status ?? (isLoading ? "pending" : "error"),
    tenantId: data?.tenantId,
    adminEmail: data?.adminEmail,
    isLoading,
  };
}
```

**Step 3: Create SignupCompleteView**
```tsx
// SignupCompleteView.tsx
"use client";
import { motion } from "framer-motion";
import { Check, AlertCircle } from "lucide-react";
import { useSignupTheme } from "@core/providers/signup-theme";
import { useI18n } from "@core/providers/i18n-provider";
import { useCheckoutComplete } from "../viewmodels/useCheckoutComplete";

const STEPS = ["createWorkspace", "assignPlan", "sendingEmail", "done"] as const;

export function SignupCompleteView() {
  const { tokens } = useSignupTheme();
  const { t } = useI18n();
  const { status, adminEmail, sessionId } = useCheckoutComplete();

  if (!sessionId) {
    // No session ID — redirect to plans
    return null; // or a redirect component
  }

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-4"
         style={{ background: tokens.surface }}>
      <div className="w-full max-w-sm flex flex-col items-center gap-8 text-center">

        {/* Status icon */}
        {status === "complete" ? (
          <motion.div
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="rounded-full p-5"
            style={{ background: `${tokens.accent}18` }}
          >
            <Check size={32} style={{ color: tokens.accent }} />
          </motion.div>
        ) : status === "error" || status === "expired" ? (
          <div className="rounded-full p-5" style={{ background: `${tokens.cyan}18` }}>
            <AlertCircle size={32} style={{ color: tokens.cyan }} />
          </div>
        ) : (
          <div className="relative h-16 w-16">
            <div className="absolute inset-0 rounded-full border-2 animate-spin"
                 style={{ borderColor: tokens.accent, borderTopColor: "transparent" }} />
          </div>
        )}

        {/* Title */}
        <div>
          <h1 className="text-xl font-semibold" style={{ color: tokens.ink }}>
            {status === "complete" ? t("signup.complete.success.title")
             : status === "error" ? t("signup.complete.error.title")
             : t("signup.complete.provisioning.title")}
          </h1>
          {status === "complete" && adminEmail && (
            <p className="mt-1 text-sm" style={{ color: tokens.inkMuted }}>
              {t("signup.complete.success.subtitle", { email: adminEmail })}
            </p>
          )}
          {(status === "error" || status === "expired") && (
            <p className="mt-1 text-sm" style={{ color: tokens.inkMuted }}>
              {t("signup.complete.error.subtitle")}
            </p>
          )}
        </div>

        {/* Steps (shown during pending) */}
        {status === "pending" && (
          <div className="w-full space-y-2.5">
            {STEPS.map((step, i) => (
              <motion.div
                key={step}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.4, duration: 0.3 }}
                className="flex items-center gap-3 text-sm"
              >
                <div className="h-1.5 w-1.5 rounded-full animate-pulse"
                     style={{ animationDelay: `${i * 400}ms`, background: tokens.accent }} />
                <span style={{ color: tokens.inkMuted }}>{t(`signup.complete.provisioning.step.${step}`)}</span>
              </motion.div>
            ))}
          </div>
        )}

        {/* CTA */}
        {status === "complete" && (
          <a href="/dashboard" // or the actual workspace URL from tenantId
             className="w-full rounded-xl px-5 py-3 text-sm font-semibold text-center"
             style={{ background: tokens.gradientCta, color: tokens.accentContrast }}>
            {t("signup.complete.success.openWorkspace")}
          </a>
        )}
        {(status === "error" || status === "expired") && (
          <a href="/signup/plans"
             className="w-full rounded-xl px-5 py-3 text-sm font-semibold text-center"
             style={{ background: tokens.surfaceRaised, color: tokens.ink, border: tokens.borderCard }}>
            {t("signup.complete.error.tryAgain")}
          </a>
        )}
      </div>
    </div>
  );
}
```

**Step 4: Create route page**
```tsx
// app/(auth)/signup/complete/page.tsx
import { Suspense } from "react";
import { SignupCompleteView } from "@modules/auth/signup/src/presentation/views/SignupCompleteView";

export default function SignupCompletePage() {
  return (
    <Suspense fallback={null}>
      <SignupCompleteView />
    </Suspense>
  );
}
```
(Suspense is required for `useSearchParams()` in Next.js 16.)

**Step 5: Build check**
```bash
cd SCRIPE-Frontend && pnpm build 2>&1 | tail -20
```

**Step 6: Commit**
```bash
git add SCRIPE-Frontend/src/app/(auth)/signup/complete/
git add SCRIPE-Frontend/src/modules/auth/signup/src/presentation/views/SignupCompleteView.tsx
git add SCRIPE-Frontend/src/modules/auth/signup/src/presentation/viewmodels/useCheckoutComplete.ts
git add SCRIPE-Frontend/src/core/locales/
git commit -m "feat(billing): add /signup/complete page with provisioning progress + success/error states"
```

---

### Task 9: Billing portal button in workspace settings

**Files:**
- Read: wherever the workspace settings or subscription settings UI lives in the frontend
  ```bash
  grep -r "billing\|subscription\|portal" SCRIPE-Frontend/src --include="*.tsx" -l | head -10
  ```
- Modify: That settings component
- Add: `createBillingPortal` to the relevant repository

**Step 1: Add createBillingPortal to repository**
Find the billing/subscription repository. Add:
```typescript
async createBillingPortal(returnUrl: string): Promise<{ portalUrl: string }> {
  return this.api.post("/billing/portal", { returnUrl });
}
```

**Step 2: Add the button**
In the subscription settings section, add:
```tsx
<button
  onClick={async () => {
    const { portalUrl } = await createBillingPortal(window.location.href);
    window.open(portalUrl, "_blank", "noopener,noreferrer");
  }}
  className="rounded-xl px-4 py-2 text-sm font-medium"
  style={{ background: tokens.surfaceRaised, color: tokens.ink, border: tokens.borderCard }}
>
  Manage Billing
</button>
```

**Step 3: Build check + commit**
```bash
cd SCRIPE-Frontend && pnpm build 2>&1 | tail -20
git add SCRIPE-Frontend/src/
git commit -m "feat(billing): add Manage Billing portal button to workspace settings"
```
