# Design Spec: Signup Payment Failure & Locked Billing Wall (Approach A)

Handling paid tenant registrations where the initial payment fails, cancels, or expires without creating orphan records or forcing a full registration re-entry.

---

## 1. Context & Problem Statement

Currently, when a user registers a workspace via the self-service flow:
1. **Phase 1 (Identity)**: A `Tenant`, `Admin` user, and a `SignupSession` are created in the Identity module.
2. **Phase 2 (Entitlements)**: A `TenantSubscription` is created in `PendingPayment` state, and a Stripe Checkout Session is launched.
3. **Stripe Timeout / Abandonment**:
   - If the payment fails or expires, Stripe notifies the backend, triggering the `SignupCheckoutExpiredEvent`.
   - The handler in Identity immediately soft-deletes the `Tenant` to free up the subdomain.
   - **The Issue**: The user's registration data is lost, requiring them to re-enter all details to try again. In addition, the `TenantSubscription` in the Entitlements module is left orphaned as `PendingPayment` and is never cleaned up.

---

## 2. Proposed Architecture (Approach A: Locked Billing Wall)

We will transition from the immediate-deletion model to a **Locked Billing Wall** experience with a **TTL Reclamation** backstop:

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend
    participant Gateway as API Gateway / ASP.NET
    participant Identity as Identity Module
    participant Entitlements as Entitlements Module
    participant Stripe as Stripe API

    User->>Frontend: Fill Signup Form & Choose Paid Plan
    Frontend->>Gateway: POST /api/v1/auth/signup/register
    Gateway->>Identity: RegisterTenantSelfServiceCommand
    Note over Identity: Creates Tenant (IsActive=true)<br/>Creates Admin User (IsAccountActivated=true)<br/>Creates SignupSession (Pending)
    Identity-->>Gateway: Success (TenantId, SignupRef)
    Gateway->>Entitlements: AssignEditionSelfServiceCommand
    Note over Entitlements: Creates TenantSubscription<br/>(Status=PendingPayment, IsActive=false)<br/>Creates Stripe Checkout Session
    Entitlements-->>Gateway: Success (CheckoutSessionId, CheckoutUrl)
    Gateway->>Identity: AttachCheckoutToSignupSessionCommand
    Note over Identity: Transitions SignupSession to AwaitingPayment
    Gateway-->>Frontend: Returns { mode: "checkout", checkoutUrl, signupRef }
    Frontend->>Stripe: Redirect User to Checkout Page

    alt Payment Fails / User Closes Tab
        User->>Stripe: Close checkout page or payment declined
        Stripe-->>Entitlements: Webhook: checkout.session.expired
        Note over Entitlements: SignupReconciliationSweepJob / Webhook:<br/>Sets Subscription.GatewayCheckoutSessionId = null
        Entitlements->>Identity: Publish SignupCheckoutExpiredEvent
        Note over Identity: SignupCheckoutExpiredEventHandler:<br/>Sets SignupSession.Status = Failed<br/>(DOES NOT delete Tenant)
    else User visits subdomain directly before payment
        User->>Frontend: Visit my-workspace.scripe.com
        Frontend->>Gateway: POST /api/v1/auth/login
        Gateway-->>Frontend: Success (Token, subscriptionStatus: "PendingPayment")
        Note over Frontend: RouteGuard intercepts:<br/>Redirects User to /activate-workspace
        User->>Frontend: Clicks "Complete Checkout" on Activate page
        Frontend->>Gateway: POST /api/v1/billing/tenants/{tenantId}/checkout
        Gateway->>Entitlements: CreateCheckoutSessionCommand
        Entitlements->>Stripe: Re-create Stripe Checkout Session
        Entitlements-->>Frontend: Return fresh Checkout URL
        Frontend->>Stripe: Redirect User to Checkout Page
    end

    alt Cleanup for Abandoned Tenants (TTL Reclamation)
        Note over Identity: After 7 days, SignupSessionCleanupJob sweeps:<br/>Finds Failed/Abandoned session
        Identity->>Identity: Publish TenantReclamationEvent
        Identity->>Identity: Soft-delete Tenant & User
        Entitlements->>Entitlements: Handle TenantReclamationEvent:<br/>Soft-delete TenantSubscription
    end
```

---

## 3. Detailed Component Changes

### 3.1. Identity Module (Backend)

#### [MODIFY] [SignupCheckoutExpiredEventHandler.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Application/EventHandlers/SignupCheckoutExpiredEventHandler.cs)
- Modify the handler to **remove** the immediate tenant deletion:
  ```diff
  - // Release the held subdomain — the checkout can never complete now.
  - if (session.TenantId.HasValue)
  - {
  -     var tenant = await _tenantRepository.GetByIdAsync(session.TenantId.Value, ct);
  -     if (tenant != null && !tenant.IsDeleted)
  -     {
  -         _tenantRepository.Delete(tenant);
  -         _logger.LogInformation("SignupCheckoutExpired: soft-deleted pending tenant...");
  -     }
  - }
  ```
- The `SignupSession` status will still transition to `SignupSessionStatus.Failed`.

#### [NEW] [TenantReclamationEvent.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Domain/Events/TenantReclamationEvent.cs)
- Create a new domain event in the shared Core layer to notify other modules when an unpaid tenant is being reclaimed:
  ```csharp
  namespace Core.Domain.Events;
  public sealed record TenantReclamationEvent(Guid TenantId) : INotification;
  ```

#### [MODIFY] [SignupSessionCleanupJob.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/BackgroundJobs/SignupSessionCleanupJob.cs)
- Update the job to publish `TenantReclamationEvent` for `Failed` or `Abandoned` signup sessions that are older than the retention cutoff (e.g., 7 days) before hard-deleting the session:
  ```csharp
  if (session.Status is SignupSessionStatus.Failed or SignupSessionStatus.Abandoned)
  {
      if (session.TenantId.HasValue)
      {
          await publisher.Publish(new TenantReclamationEvent(session.TenantId.Value), ct);
      }
  }
  ```

#### [NEW] [TenantReclamationEventHandler.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Application/EventHandlers/TenantReclamationEventHandler.cs)
- Handle `TenantReclamationEvent` in the Identity module:
  - Load the `Tenant` and soft-delete it.
  - Deactivate or soft-delete any associated admin users to free up resources.

---

### 3.2. Entitlements Module (Backend)

#### [NEW] [TenantReclamationEventHandler.cs](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/EventHandlers/TenantReclamationEventHandler.cs)
- Handle `TenantReclamationEvent` in the Entitlements module:
  - Load any active or `PendingPayment` subscriptions for the `TenantId`.
  - Mark them as deleted (`IsDeleted = true`, `DeletedAt = DateTime.UtcNow`) to prevent orphaned subscription rows in the database.

---

### 3.3. Frontend Module (Next.js)

#### [MODIFY] [route-guard.tsx](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/providers/route-guard.tsx)
- Check `subscriptionStatus` inside the checkAccess effect.
- If the user is authenticated (`isAuthenticated === true`) and `subscriptionStatus === "PendingPayment"`, force a redirect to `/activate-workspace`:
  ```typescript
  if (isAuthenticated && subscriptionStatus === "PendingPayment" && pathname !== "/activate-workspace") {
      router.replace("/activate-workspace");
      return;
  }
  ```

#### [NEW] [/activate-workspace Page](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/app/(modules)/activate-workspace/page.tsx)
- Create a dedicated fullscreen activation panel utilizing `@core/ui/*` design system components:
  - Displays: *"Your workspace is almost ready! Please complete payment to activate it."*
  - **Complete Payment** button: Triggers `POST /api/v1/billing/tenants/{tenantId}/checkout` to get a fresh Stripe checkout URL and redirects the user.
  - **Change Plan** link: Redirects the user to `/signup?change-plan=1`.
  - **Sign Out** button: Logs out the user safely so they can return later.

---

## 5. Verification Plan

### Automated Tests
- Test cases verifying that `SignupCheckoutExpiredEventHandler` no longer deletes the tenant.
- Test cases verifying that `TenantReclamationEvent` successfully soft-deletes both the tenant in Identity and the subscription in Entitlements.

### Manual Verification
1. Sign up for a paid plan in the wizard, and close the Stripe checkout session.
2. Log in directly to the new subdomain. Verify that you are redirected to `/activate-workspace`.
3. Click "Complete Payment". Verify a new Stripe checkout session is successfully created and launched.
4. Complete the checkout. Verify that you are redirected to the dashboard and access is unlocked.
