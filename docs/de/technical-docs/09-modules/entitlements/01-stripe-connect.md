# Stripe Connect & Provisionen

Detaillierte Dokumentation für Mandanten-Onboarding, benutzerdefinierte Konten, geteilte Zahlungen und Plattformprovisionsverwaltung.

Das Stripe Connect-Modul bietet Funktionen für mandantenfähige Abrechnungen. Es ermöglicht Mandanten der Plattform, ihre eigenen Stripe-Konten zu verknüpfen, um Zahlungen von ihren Kunden zu empfangen. Es unterstützt außerdem eine automatisierte Plattformprovisions-Engine zur Erhebung von Gebühren auf Mandantentransaktionen.

## Mandanten-Onboarding-Workflow

Mandanten steigen über einen Self-Service-OAuth- oder benutzerdefinierten Onboarding-Workflow in das Zahlungs-Hub ein.

### Step 1: Onboarding-Auslöser

Der Mandanten-Admin klickt im Zahlungs-Dashboard auf 'Stripe verbinden', wodurch ein Befehl zum Abrufen einer einmaligen Onboarding-URL gesendet wird.

### Step 2: Stripe-Überprüfung

Der Mandant wird zum Onboarding-Portal von Stripe weitergeleitet, um seine Geschäftsdaten, Bankkonten und den Compliance-Status zu überprüfen.

### Step 3: Kontoaktivierung

Nach Abschluss leitet Stripe zurück zu SCRIPE weiter. Der Webhook-Handler erfasst Kontoaktualisierungen und aktiviert den Zahlungsgateway-Status des Mandanten.

## Plattformprovisions-Engine

Erheben Sie Transaktionsgebühren für Mandantenverkäufe dynamisch über ein Ledger-basiertes Buchhaltungssystem.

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

## Zahlungs-Hub-Endpunkte

Endpunkte für Stripe Connect und Plattformprovisionen werden von StripeConnectController, TenantStripeConnectController und CommissionsController verwaltet.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/stripe-connect/onboard` | Mandanten-Stripe Connect-Onboarding-Sitzung initiieren | AdminOnly | `stripe_connect.onboard` |
| `GET` | `/api/v1/stripe-connect/account-status` | Aktuellen Status des verbundenen Mandantenkontos und Auszahlungsstatus abrufen | AdminOnly | `stripe_connect.view` |
| `GET` | `/api/v1/commissions/dashboard` | Globale Statistiken, Trends und Summen für Plattformprovisionen abrufen | AdminOnly | `commissions.view` |
| `GET` | `/api/v1/commissions/invoices` | Systemprovisionsrechnungen mit Statusfiltern auflisten | AdminOnly | `commissions.view` |
| `POST` | `/api/v1/commissions/invoices/{id}/waive` | Eine bestimmte Mandantenprovisionsrechnung erlassen (als bezahlt markieren) | AdminOnly | `commissions.waive` |
| `POST` | `/api/v1/commissions/invoices/{id}/retry` | Sofortigen manuellen Abbuchungsversuch für eine Mandantenprovisionsrechnung auslösen | AdminOnly | `commissions.retry_charge` |

---

## See Also

- [Berechtigungsübersicht](../../technical-docs/09-modules/entitlements)
- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)

