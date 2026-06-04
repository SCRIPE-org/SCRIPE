# Stripe Connect & Commissions

Detailed documentation for tenant onboarding, custom accounts, split payments, and platform commission management.

The Stripe Connect module provides multi-tenant billing capability. It enables platform tenants to connect their own Stripe accounts to receive payments from their customers. It also supports an automated platform commission engine to collect fees on tenant transactions.

## Tenant Onboarding Workflow

Tenants onboard to the payment hub using a self-service OAuth or Custom onboarding flow.

### Step 1: Onboarding Trigger

The tenant admin clicks 'Connect Stripe' in the payments dashboard, which dispatches a command to retrieve a single-use onboarding URL.

### Step 2: Stripe Verification

The tenant is redirected to Stripe's onboarding portal to verify their business details, bank accounts, and compliance status.

### Step 3: Account Activation

Upon completion, Stripe redirects back to SCRIPE. The webhook handler captures account updates and activates the tenant's payment gateway status.

## Platform Commission Engine

Collect transaction fees on tenant sales dynamically through a ledger-based accounting system.

<!-- CommissionEntities.cs -->
<!-- highlight lines: 3, 11, 23 -->
```csharp
public class PlatformCommission : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal Percentage { get; set; }
    public decimal FixedFee { get; set; }
    public string Currency { get; set; } = "USD";
    public bool IsActive { get; set; } = true;
}

public class CommissionLedgerEntry : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TransactionAmount { get; set; }
    public decimal CommissionAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public string ReferenceType { get; set; } = string.Empty;
    public string ReferenceId { get; set; } = string.Empty;
    public LedgerStatus Status { get; set; } = LedgerStatus.Pending;
}

public class CommissionInvoice : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public DateTime BillingPeriodStart { get; set; }
    public DateTime BillingPeriodEnd { get; set; }
    public CommissionInvoiceStatus Status { get; set; } = CommissionInvoiceStatus.Unpaid;
}
```

## Payment Hub Endpoints

Endpoints for Stripe Connect and platform commissions are managed by StripeConnectController, TenantStripeConnectController, and CommissionsController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/stripe-connect/onboard` | Initiate tenant Stripe Connect onboarding session | AdminOnly | `stripe_connect.onboard` |
| `GET` | `/api/v1/stripe-connect/account-status` | Retrieve current tenant Connected Account status and payouts state | AdminOnly | `stripe_connect.view` |
| `GET` | `/api/v1/commissions/dashboard` | Get global statistics, trends, and totals for platform commissions | AdminOnly | `commissions.view` |
| `GET` | `/api/v1/commissions/invoices` | List system commission invoices with status filters | AdminOnly | `commissions.view` |
| `POST` | `/api/v1/commissions/invoices/{id}/waive` | Waive a specific tenant commission invoice (marked as Paid) | AdminOnly | `commissions.waive` |
| `POST` | `/api/v1/commissions/invoices/{id}/retry` | Trigger immediate manual retry charge for a tenant commission invoice | AdminOnly | `commissions.retry_charge` |

---

## See Also

- [Entitlements Overview](../../technical-docs/09-modules/entitlements)
- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)

