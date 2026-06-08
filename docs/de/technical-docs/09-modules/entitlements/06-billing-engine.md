# Billing Engine

Multi-Gateway-Zahlungsabwicklung mit Unterstützung für Stripe, PayPal und Paymob, inklusive Self-Service-Checkout, Zahlungslinks, Kundenportal und webhook-gesteuerter Statussynchronisierung.

Die Billing Engine steuert den Abonnement-Lebenszyklus von SCRIPE mit einer anbieterunabhängigen Zahlungsarchitektur. Sie unterstützt drei Zahlungsgateways (Stripe, PayPal, Paymob) und drei Abonnementmodelle: Self-Service (der Mandant wählt einen Plan und bezahlt über das konfigurierte Gateway), Vertrieb kontaktieren (Admin generiert einen Zahlungslink für Enterprise-Deals) und Manuelle Zuweisung (Admin weist einen Plan ohne Zahlung zu). Alle Zahlungsereignisse werden über gateway-spezifische Webhooks synchronisiert.

## IPaymentGateway-Abstraktion

Das Zahlungssystem basiert auf einer IPaymentGateway-Schnittstelle in Core.Application mit einem IPaymentGatewayResolver, der dynamisch den richtigen Anbieter pro Mandant auswählt. Drei Implementierungen sind aktiv: StripePaymentGateway (global, wiederkehrend, Abrechnungsportal), PayPalPaymentGateway (international, OAuth2-basiert) und PaymobPaymentGateway (MENA-Region, Karten-Tokenisierung). Gateways werden als Keyed DI-Dienste registriert und zur Laufzeit aufgelöst.

<!-- Core.Application/Abstractions/Payment/IPaymentGateway.cs -->
```csharp
public interface IPaymentGateway
{
    Task<CreateCheckoutSessionResult> CreateCheckoutSessionAsync(CreateCheckoutSessionRequest request);
    Task<CreatePaymentLinkResult> CreatePaymentLinkAsync(CreatePaymentLinkRequest request);
    Task<CreatePortalSessionResult> CreatePortalSessionAsync(string customerId, string returnUrl);
    Task<CancelSubscriptionResult> CancelSubscriptionAsync(string subscriptionId, bool cancelAtPeriodEnd);
}
```

## Drei Abonnementmodelle

Jedes Mandanten-Onboarding folgt einem von drei Wegen. Das Modell wird danach ausgewählt, ob in der Edition IsSelfServiceEnabled oder IsContactSalesOnly gesetzt ist.

### Self-Service (Automatisiert)

Der Mandant wählt im Admin-Panel eine Edition und einen Abrechnungszyklus aus. SCRIPE ermittelt das korrekte Zahlungsgateway (über eine mandantenspezifische Überschreibung oder den globalen Standard), erstellt eine Checkout-Sitzung, setzt die TenantSubscription auf PendingPayment und leitet den Mandanten auf die gehostete Checkout-Seite des Gateways weiter. Bei erfolgreicher Zahlung wird der Gateway-Webhook ausgelöst und SCRIPE aktiviert das Abonnement automatisch.

```mermaid
graph TD
    A["Tenant selects edition + billing cycle"]
    B(["POST /billing/checkout-session"])
    C(["Stripe Checkout Session created"])
    D{{"TenantSubscription → PendingPayment"}}
    E["Tenant redirected to Stripe Checkout"]
    F(["checkout.session.completed webhook"])
    G["HMAC signature verified"]
    H(["TenantSubscription → Active ✅"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
```

### Vertrieb kontaktieren (Admin-unterstützt)

Für Enterprise- oder individuell bepreiste Deals erstellt der Admin ein Abonnement mit einem Zahlungslink über das ermittelte Gateway. SCRIPE generiert eine wiederverwendbare Zahlungslink-URL, die der Admin an den Kunden sendet. Derselbe Webhook-Ablauf aktiviert das Abonnement, sobald der Kunde bezahlt hat.

```mermaid
graph TD
    A["Admin negotiates deal with client"]
    B(["POST /billing/payment-link"])
    C(["Stripe Payment Link created"])
    D["Admin sends URL to client"]
    E["Client pays via Stripe"]
    F(["Same webhook flow as self-service"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
```

### Manuelle Zuweisung (Zahlung überspringen)

Für Partner, interne Konten oder kostenlose Testversionen weist der Admin direkt eine Edition zu. Es findet keine Gateway-Interaktion statt — das Abonnement wird sofort auf Active gesetzt. Verwenden Sie dies für kostenlose Editionen, interne Mandanten oder manuell ausgehandelte Deals.

```http
POST /api/v1/subscriptions/assign
Authorization: Bearer <admin-jwt>

{
  "tenantId": "encrypted-id",
  "editionId": "encrypted-id",
  "subscriptionType": "Monthly",
  "currency": "USD"
  // No Stripe interaction — instant activation
}
```

## Webhook-Handler

Jedes Gateway hat seinen eigenen Webhook-Endpunkt mit anbieterspezifischer Signaturverifizierung. Stripe verwendet HMAC-SHA256 bei POST /api/stripe-webhooks, PayPal verwendet die Transmission-Signaturverifizierung bei POST /api/paypal-webhooks und Paymob verwendet HMAC-SHA512 bei POST /api/paymob-webhooks. Alle Handler leiten zur Verarbeitung an AstraFlow-Mediatorbefehle weiter.

| Event Type | Handler Action |
| --- | --- |
| [checkout.session.completed] | Activate subscription, create Invoice + PaymentTransaction |
| invoice.paid | Record renewal payment, create new subscription row |
| invoice.payment_failed | Move to PastDue, start dunning, send warning email |
| [customer.subscription.updated] | Sync status (active/past_due/canceled/unpaid) |
| [customer.subscription.deleted] | Cancel subscription, trigger fallback edition |
| charge.refunded | Create refund record, void invoice |
| payment_intent.succeeded | Record successful payment intent |

> [!TIP]
> Alle Webhook-Handler sind idempotent — die zweimalige Verarbeitung desselben Ereignisses hat keine Nebenwirkungen. Gateway-Transaktions-IDs werden überprüft, bevor neue Datensätze erstellt werden. Dies schützt vor den 'At-least-once'-Liefergarantien (mindestens einmal) aller Anbieter.

## Idempotenz

Alle Webhook-Handler sind idempotent — die zweimalige Verarbeitung desselben Ereignisses hat keine Nebenwirkungen. Gateway-Transaktions-IDs werden überprüft, bevor neue Datensätze erstellt werden. Dies schützt vor den 'At-least-once'-Liefergarantien (mindestens einmal) aller Anbieter.

## Konfiguration

Jedes Gateway wird in der appsettings.json unter seinem eigenen Abschnitt (Stripe, PayPal, Paymob) konfiguriert. Der Abschnitt PaymentGateways steuert, welche Gateways aktiviert sind, welches der globale Standard ist und ob Mandanten die Gateway-Auswahl überschreiben können. Verwenden Sie Sandbox-/Testschlüssel für die Entwicklung.

<!-- appsettings.json -->
```json
{
  "Stripe": {
    "SecretKey": "sk_test_...",
    "PublishableKey": "pk_test_...",
    "WebhookSecret": "whsec_...",
    "SuccessUrl": "https://admin.scripe.org/billing/success",
    "CancelUrl": "https://admin.scripe.org/billing/cancel"
  }
}
```

## Abrechnungsportal (nur Stripe)

Sobald ein Mandant ein aktives Stripe-Abonnement hat, kann er die Abrechnung über das gehostete Kundenportal von Stripe verwalten. Diese Funktion ist exklusiv für Stripe — bei PayPal- und Paymob-Abonnements werden stattdessen gateway-spezifische Verwaltungsanweisungen angezeigt. Die Benutzeroberfläche blendet die Portal-Schaltfläche für Nicht-Stripe-Gateways automatisch aus.

## Edition Self-Service-Felder

Zwei Felder der Entität Edition steuern, welcher Zahlungsmodus verfügbar ist: IsSelfServiceEnabled (Mandant kann zur Kasse gehen, ohne den Vertrieb zu kontaktieren) und IsContactSalesOnly (die Checkout-Schaltfläche zeigt 'Vertrieb kontaktieren' und löst stattdessen den Zahlungslink-Ablauf aus).

| Field | Type | Effect |
| --- | --- | --- |
| IsSelfServiceEnabled | bool | true = tenant can self-checkout. false = must contact sales. |
| IsContactSalesOnly | bool | true = checkout button triggers payment link flow, not checkout session. |

## Handhabung von nullstelligen Währungen

SCRIPE enthält einen CurrencyHelper, der Beträge für nullstellige Währungen (JPY, KWD, BHD usw.) korrekt umrechnet. Reguläre Währungen (USD, EUR, SAR usw.) werden mit 100 multipliziert, um in die kleinsten Einheiten umgerechnet zu werden. Nullstellige Währungen werden unverändert übergeben. Dies gilt für alle Gateways.

## API-Endpunkte

Der BillingController stellt 5 Endpunkte unter /api/v1/billing bereit, plus Gateway-Management unter /api/v1/payment-gateways:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/billing/tenants/{id}/checkout-session` | Checkout-Sitzung über das ermittelte Zahlungsgateway erstellen (unterstützt den Parameter GatewayOverride) | JWT | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/payment-link` | Zahlungslink über das ermittelte Gateway generieren (Ablauf 'Vertrieb kontaktieren') | JWT | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/portal-session` | Sitzung für das Stripe-Kundenportal erstellen (nur Stripe, gibt bei anderen Gateways einen Fehler zurück) | JWT | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/cancel-stripe` | Gateway-Abonnement kündigen (ermittelt das richtige Gateway aus dem Feld PaymentGateway des Abonnements) | JWT | `billing.manage` |
| `GET` | `/api/v1/billing/dashboard` | Umsatz-Dashboard abrufen (MRR, ARR, Churn, Trends — aggregiert über alle Gateways) | JWT | `billing.view` |
| `POST` | `/api/stripe-webhooks` | [Stripe webhook receiver — no auth, HMAC-verified] | HMAC | -- |

---

## See Also

- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)
- [Dunning System](../../technical-docs/09-modules/entitlements)
- [Abonnements](../../technical-docs/09-modules/entitlements)
- [Webhook-System](../../technical-docs/03-features)

