# Billing Checkout Design
**Date:** 2026-06-15  
**Stream:** D

## What Already Exists
- `IPaymentGateway` interface (full contract: checkout session, billing portal, webhook verification, cancel subscription)
- `StripePaymentGateway` (full Stripe.net SDK implementation, SAQ-A PCI compliant)
- `CreateCheckoutSessionCommand`, `CreateBillingPortalCommand`, `ProcessStripeWebhookCommand`
- PayPal and Paymob gateway implementations

## Design Intent
The `IPaymentGateway` architecture is already sound — no refactor needed. The gaps are:
1. **Frontend wiring:** signup plans page CTAs don't call the checkout API
2. **Success page:** no `/signup/complete` page for post-Stripe redirect
3. **Webhook idempotency:** no deduplication guard on webhook events
4. **Billing portal access:** no UI entry point for existing tenants

---

## Backend Additions

### StripeEventLog Entity
Idempotency table to prevent double-processing of webhook events.

```
StripeEventLog { 
  Id (Guid PK), 
  EventId (string, unique index — Stripe's event ID),
  EventType (string),
  ProcessedAt (DateTime),
  Outcome (string — "Success" | "Error"),
  ErrorDetails (string?)
}
```

Migration: `AddStripeEventLog`

### ProcessStripeWebhookCommand Enhancement
Add idempotency check at the start of the handler:
```csharp
if (await _eventLogRepo.ExistsAsync(stripeEventId, ct))
    return Result.Success(); // already processed — idempotent OK
```
Record the event to `StripeEventLog` after processing (success or failure).

### CreateSignupCheckoutSessionCommand
New command for self-service signup (no existing tenant — called from the plans phase before tenant exists).

`POST /api/v1/auth/signup/checkout`  
`[AllowAnonymous]`  
Request body: `{ editionId, billingCycle, currency, email, companyName }`

Handler:
1. Validates edition exists, is self-service, and has a price for the given currency
2. Creates a `PendingSignupSession` record: `{ Id, EditionId, BillingCycle, Currency, Email, CompanyName, Status: "Pending", CreatedAt, ExpiresAt (24h) }`
3. Calls `IPaymentGateway.CreateCheckoutSessionAsync` with:
   - `SuccessUrl = /signup/complete?session_id={CHECKOUT_SESSION_ID}`
   - `CancelUrl = /signup/plans`
   - `ClientReferenceId = pendingSignupSessionId`
   - `CustomerEmail = email`
   - `LineItems = [{ PriceId = edition.StripePriceId }]`
4. Returns `{ checkoutUrl }` — frontend does the redirect

**New entity: `PendingSignupSession`**  
Stored in Entitlements DB. Acts as the bridge between a plans-page visitor and a future tenant.

### ProcessStripeCheckoutCompleted (within webhook handler)
When `checkout.session.completed` arrives:
1. Look up `PendingSignupSession` by `client_reference_id`
2. If not found or already used: return early (idempotent)
3. Create the tenant workspace
4. Assign the subscription (edition + billing cycle + payment method)
5. Create the admin user account (email from session)
6. Send welcome email
7. Mark `PendingSignupSession.Status = "Provisioned"`

This is the self-service provisioning counterpart to `ConvertLeadToTenantCommand`.

### GetCheckoutStatusQuery
`GET /api/v1/auth/signup/checkout-status?sessionId={stripeSessionId}`  
`[AllowAnonymous]` (only returns status, not sensitive data)  
Polls Stripe API: `GetCheckoutSessionAsync(sessionId)` → returns `{ status: "pending" | "complete" | "expired", tenantId?, adminEmail? }`  
Used by `/signup/complete` page to know when provisioning is done.

---

## Frontend Additions

### useCheckout Hook (in signup module)
```typescript
export function useCheckout() {
  const mutation = useMutation({
    mutationFn: (args: { editionId, billingCycle, currency, email, companyName }) =>
      signupRepository.createCheckoutSession(args),
    onSuccess: ({ checkoutUrl }) => {
      window.location.href = checkoutUrl; // Stripe hosted checkout redirect
    },
  });
  return { checkout: mutation.mutate, isLoading: mutation.isPending };
}
```

### Plans Page CTA Wiring
In `PlanCard.tsx`, the "Start Trial" / "Subscribe" CTA currently calls `onSelect(edition, billingCycle)`.

In the parent view (`PlansPhaseView` or similar), route the `onSelect` callback:
- `checkoutMode === "free-trial"` or `checkoutMode === "free"` → existing free registration flow
- `checkoutMode === "subscribe"` → `checkout({ editionId, billingCycle, currency, email, companyName })` where email/companyName come from the signup wizard's collected answers
- `checkoutMode === "contact-sales"` → existing contact sales dialog

When `isLoading`, disable all CTA buttons and show a spinner on the clicked one.

### /signup/complete Page
New route: `app/(auth)/signup/complete/page.tsx`

Renders a full-screen provisioning status view:
- Reads `?session_id=` from URL
- Polls `GetCheckoutStatus` every 3s until `status !== "pending"`
- **Pending state:** animated progress ring + "Setting up your workspace..." message + 4 step indicators
- **Complete state:** success view — checkmark animation, company name, "Open your workspace →" button, welcome message
- **Expired/Error state:** friendly error with "Go back and try again" link to `/signup/plans`
- No auth required (page is public)
- Design: minimal, centered, matches Aurora Refined "Elevate" design system (uses `useSignupTheme()`)

### Billing Portal Entry Point
In workspace settings (wherever the subscription/billing section lives):
Add a `[Manage Billing]` button that calls `CreateBillingPortalCommand` → opens the returned URL in a new tab.

This is a one-line backend call + one button in the UI.

---

## Future Gateway Extensibility
The `IPaymentGateway` interface already supports all major gateway operations. When a new gateway is needed (e.g., Tap Payments for MENA, Fawry for Egypt):
1. Implement `IPaymentGateway` in a new class
2. Register in `PaymentGatewayResolver` with the gateway name
3. Admin configures per-tenant gateway via `ConfigureTenantGatewayCommand`
4. Zero frontend changes required

The `PendingSignupSession` approach works for any gateway — just swap the checkout session creation.

---

## Architecture Constraints
- `CreateSignupCheckoutSessionCommand` is `[AllowAnonymous]` — no tenant context needed
- `PendingSignupSession` expires after 24h (scheduled cleanup job)
- Webhook idempotency uses the Stripe event ID as the unique key
- Checkout success URL uses `{CHECKOUT_SESSION_ID}` Stripe placeholder (filled by Stripe automatically)
- `/signup/complete` polls at 3s intervals, max 90s, then shows "taking longer than expected" message
- No secrets in frontend code — Stripe publishable key not needed (hosted checkout = server-side session creation)
- All PCI scope stays on Stripe's servers (SAQ-A compliance maintained)
- `PendingSignupSession` seeder: none (runtime only)
- Localization keys needed:
  ```
  signup.complete.provisioning.title, .steps.createWorkspace, .steps.assignPlan, .steps.sendingEmail, .steps.done
  signup.complete.success.title, .subtitle, .openWorkspace
  signup.complete.error.title, .subtitle, .tryAgain
  signup.complete.timeout.message
  ```
