# [modules.stripeConnect.title]

[modules.stripeConnect.intro]

## [modules.stripeConnect.flowTitle]

[modules.stripeConnect.flowIntro]

### Step 1: [modules.stripeConnect.step1Title]

[modules.stripeConnect.step1Content]

### Step 2: [modules.stripeConnect.step2Title]

[modules.stripeConnect.step2Content]

### Step 3: [modules.stripeConnect.step3Title]

[modules.stripeConnect.step3Content]

## [modules.stripeConnect.commissionTitle]

[modules.stripeConnect.commissionIntro]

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

## [modules.stripeConnect.controllerTitle]

[modules.stripeConnect.controllerIntro]

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/stripe-connect/onboard` | [modules.stripeConnect.apiOnboard] | AdminOnly | `stripe_connect.onboard` |
| `GET` | `/api/v1/stripe-connect/account-status` | [modules.stripeConnect.apiAccountStatus] | AdminOnly | `stripe_connect.view` |
| `GET` | `/api/v1/commissions/dashboard` | [modules.stripeConnect.apiCommissionsDashboard] | AdminOnly | `commissions.view` |
| `GET` | `/api/v1/commissions/invoices` | [modules.stripeConnect.apiCommissionsInvoices] | AdminOnly | `commissions.view` |
| `POST` | `/api/v1/commissions/invoices/{id}/waive` | [modules.stripeConnect.apiWaiveInvoice] | AdminOnly | `commissions.waive` |
| `POST` | `/api/v1/commissions/invoices/{id}/retry` | [modules.stripeConnect.apiRetryCharge] | AdminOnly | `commissions.retry_charge` |

---

## See Also

- [Aperçu des Droits (Entitlements)](../../technical-docs/09-modules/entitlements)
- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)

