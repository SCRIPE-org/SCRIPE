# Abonnements

Mandanten-zu-Editions-Bindung mit vollstÃ¤ndiger Lebenszyklusverwaltung, MehrwÃ¤hrungs-Preisgestaltung, Werbeaktionen, Testversionen, Herabstufungen, Ablaufverhalten und erweiterten Analyse-Exporten.

Abonnements verknÃ¼pfen Mandanten mit Editionen (PlÃ¤nen). Jeder Mandant hat ein Basisabonnement, das seine Edition bestimmt, und optional Zusatzabonnements fÃ¼r zusÃ¤tzliche FÃ¤higkeiten. Das Abonnementsystem verwaltet den gesamten Lebenszyklus von der Zuweisung Ã¼ber VerlÃ¤ngerung, Herabstufung, Sperrung bis hin zur KÃ¼ndigung â€” mit integrierter MehrwÃ¤hrungs-Preisgestaltung und Verfolgung von Werberabatten.

## Abonnement-EntitÃ¤t

Eine TenantSubscription bindet einen Mandanten an eine Edition mit Lebenszyklusverfolgung. Sie unterstÃ¼tzt mehrere Abonnementtypen und -status fÃ¼r ein umfassendes Lebenszyklusmanagement.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key (auto-generated) |
| TenantId | Guid | The tenant this subscription belongs to |
| EditionId | Guid | The edition (plan) the tenant is subscribed to |
| Type | enum | Base (primary), Trial, or AddOn |
| Status | enum | Active, Suspended, Cancelled, Expired, PendingActivation |
| StartDate | DateTime | When the subscription started |
| EndDate | DateTime? | When the subscription ends (null for indefinite) |
| TrialEndsAt | DateTime? | When the trial period expires |
| GracePeriodEndsAt | DateTime? | Grace period end after trial/payment failure |
| ExpiryBehavior | enum | What happens on expiry: Fallback, Suspend, Downgrade |
| DowngradedFromEditionId | Guid? | If this is a fallback/downgrade subscription, the original edition ID |
| SuspensionReason | string? | Human-readable reason for suspension (e.g. 'Late payment') |
| Currency | enum | Billing currency for this subscription (USD, EUR, etc.) |
| BaseAmount | decimal | Edition base price locked at subscription time |
| TotalAmount | decimal | Final billed amount after adjustments |
| IsCustomPrice | bool | True if an admin set a custom negotiated price |
| PaymentGateway | enum | Which payment gateway manages this subscription (Stripe, PayPal, Paymob, Manual) |
| GatewaySubscriptionId | string? | Gateway subscription ID (e.g., Stripe sub_xxx) |
| GatewayCheckoutSessionId | string? | The hosted checkout session ID expected to pay for this subscription |
| ConcurrencyStamp | Guid | Optimistic concurrency stamp to prevent race conditions |
| CreatedAt | DateTime | When the subscription was created |
| UpdatedAt | DateTime? | Last modification timestamp |

## Status-Lebenszyklus

Abonnements durchlaufen wÃ¤hrend ihres Lebenszyklus eine Reihe von Status:

```mermaid
graph LR
    pending["Pending"]
    %% pending: Awaiting activation
    active["Active"]
    %% active: Full access
    suspended["Suspended"]
    %% suspended: Access paused
    cancelled["Cancelled"]
    %% cancelled: Terminated
    expired["Expired"]
    %% expired: Past end date
    pending -->|"Activate"| active
    active -->|"Suspend"| suspended
    suspended -->|"Resume"| active
    active -->|"Cancel"| cancelled
    active -->|"End date passes"| expired
```

## Abonnementtypen

Jedes Abonnement hat einen Typ, der seinen Abrechnungszyklus und sein Verhalten bestimmt:

| Type | Duration | Billing | Auto-Renew | Use Case |
| --- | --- | --- | --- | --- |
| Monthly | 30 days | Recurring monthly | Yes (configurable) | Standard SaaS billing |
| Annual | 365 days | Recurring yearly | Yes (configurable) | Discounted yearly plans |
| Lifetime | Unlimited | One-time | N/A | Perpetual licenses, early adopter deals |
| Trial | 7-30 days (configurable) | Free | No | Free trial before committing |

## Ablaufverhalten

Wenn ein Abonnement ablÃ¤uft, bestimmt die Einstellung ExpiryBehavior, was als NÃ¤chstes passiert:

| Behavior | When Triggered | What Happens | Ideal For |
| --- | --- | --- | --- |
| Downgrade | Subscription end date passes | Tenant auto-assigned to a free/basic edition | Freemium models — always have a free tier |
| Suspend | Subscription end date passes | Tenant access is fully blocked, data preserved | Strict enforcement — pay or lose access |
| Grace | Subscription end date passes | Full access for GracePeriodDays, then suspend | Give tenants time to renew (e.g. 7-day grace) |

<!-- ExpiryBehavior Enum -->
```csharp
public enum ExpiryBehavior
{
    /// <summary>Auto-assign tenant to the default/free edition</summary>
    Downgrade = 0,
    
    /// <summary>Suspend the tenant's access entirely</summary>
    Suspend = 1,
    
    /// <summary>Allow a grace period before suspending</summary>
    Grace = 2,
}
```

## Abonnement-Operationen

Das Abonnementmodul unterstÃ¼tzt ein umfassendes Set von Lebenszyklus-Operationen. Jede Operation Ã¼berfÃ¼hrt das Abonnement in einen neuen Zustand mit vollstÃ¤ndiger Audit-Verfolgung.

### Abonnement zuweisen

Erstellen Sie ein neues Abonnement, das einen Mandanten mit einer Edition verknÃ¼pft. Wenn der Mandant bereits ein aktives Abonnement hat, wird das vorherige automatisch gekÃ¼ndigt. UnterstÃ¼tzt optionale Parameter fÃ¼r WÃ¤hrung, Promo-Code und Ablaufverhalten.

<!-- POST /api/v1/subscriptions -->
```json
{
  "tenantId": "550e8400-e29b-41d4-a716-446655440000",
  "editionId": "660e8400-e29b-41d4-a716-446655440001",
  "subscriptionType": "Monthly",
  "autoRenew": true,
  "expiryBehavior": "Grace",
  "gracePeriodDays": 7
}
```

### Upgrade & Downgrade

Mandanten kÃ¶nnen zwischen Editionen wechseln. Upgrades werden sofort angewendet, wobei die Funktionen der neuen Edition sofort wirksam werden. Downgrades prÃ¼fen zuerst die OverflowPolicy, um Ressourcen zu handhaben, die neue Limits Ã¼berschreiten.

> [!WARNING]
> Beim Downgrade bestimmt die Ãœberlaufrichtlinie (OverflowPolicy) der Zieledition, was mit Ressourcen geschieht, die die neuen Limits Ã¼berschreiten. Verwenden Sie immer den Downgrade Impact-Endpunkt, um die Auswirkungen vorab anzuzeigen, bevor Sie Ã„nderungen vornehmen.

### Downgrade-Auswirkungsanalyse

Bevor Sie die Edition eines Mandanten Ã¤ndern, verwenden Sie den Downgrade Impact-Endpunkt, um in einer Vorschau zu sehen, welche Ressourcen Ã¼berlaufen wÃ¼rden. Die Antwort listet jede Funktion auf, die die Limits der neuen Edition Ã¼berschreiten wÃ¼rde, zusammen mit der aktuellen Nutzung vs. neuem Limit.

<!-- GET /api/v1/subscriptions/{id}/downgrade-impact?targetEditionId={edId} -->
```json
{
  "canDowngrade": false,
  "impacts": [
    {
      "featureName": "MaxAdmins",
      "currentValue": "50",
      "newValue": "5",
      "currentUsage": 12,
      "isOverflow": true,
      "overflowAmount": 7,
      "resolution": "Must remove 7 admins before downgrading"
    },
    {
      "featureName": "Chat.Enabled",
      "currentValue": "true",
      "newValue": "false",
      "currentUsage": null,
      "isOverflow": false,
      "resolution": "Feature will be disabled"
    }
  ],
  "overflowPolicy": "Block",
  "recommendation": "Remove 7 admin users or choose a plan with ≥12 admin slots"
}
```

### Testversions-Konvertierung

Testabonnements haben ein TrialEndDate. Wenn eine Testversion auf einen kostenpflichtigen Plan hochgestuft wird, wird IsTrialConverted auf true gesetzt und das Abonnement wechselt zum neuen Typ. Wenn die Testversion ohne Konvertierung ablÃ¤uft, bestimmt ExpiryBehavior, was als NÃ¤chstes passiert.

```mermaid
graph LR
    trial["Trial"]
    %% trial: Free trial period
    convert["Convert"]
    %% convert: Choose paid plan
    paid["Paid"]
    %% paid: Full subscription
    exp["Expired"]
    %% exp: Trial not converted
    trial -->|"Upgrade"| convert
    convert -->|"Auto-assign"| paid
    trial -->|"TrialEndDate passes"| exp
```

## VerlÃ¤ngerung â€” Neuer-Zeilen-Muster (B2)

VerlÃ¤ngerungen erstellen eine NEUE TenantSubscription-Zeile anstatt den bestehenden Datensatz zu Ã¼berschreiben (Stripe-Muster). Das alte Abonnement wird als abgelaufen markiert (IsActive=false), wÃ¤hrend eine neue Zeile mit frischer Id, StartDate=UtcNow, neu berechneter Preisgestaltung und Ã¼bertragenen Aktionsdetails erstellt wird.

### Umsatz-PrÃ¼fpfad

Jeder Abrechnungszeitraum erzeugt eine unverÃ¤nderliche Datenbankzeile mit zum VerlÃ¤ngerungszeitpunkt festgeschriebenem Preis. Dies ermÃ¶glicht prÃ¤zise Finanzberichte: MRR-Trends, Abwanderungsanalyse pro Zeitraum und RÃ¼ckerstattungsverfolgung pro Zyklus.

## Aktionsablauf-Verfolgung (A1)

Wenn eine Aktion mit DurationDays > 0 angewendet wird, berechnet das System einen PromotionExpiresAt-Zeitstempel. Bei jeder VerlÃ¤ngerung prÃ¼ft der Handler, ob UtcNow > PromotionExpiresAt â€” wenn die Aktion abgelaufen ist, wird der Rabatt entfernt und NICHT in die neue Abonnementzeile Ã¼bernommen.

## Optimistische NebenlÃ¤ufigkeit (E1)

Jede TenantSubscription hat einen ConcurrencyStamp (Guid) mit [ConcurrencyCheck]. Der Stempel wird bei jedem Schreibvorgang erneuert. Dies verhindert Race Conditions â€” z.B. gleichzeitige KÃ¼ndigung + Abgleichjob â€” durch AuslÃ¶sen einer DbUpdateConcurrencyException bei Kollisionen.

## Eingabevalidierung (G1)

Alle 8 Abonnement-Befehle haben dedizierte FluentValidation-Validatoren. Validatoren verwenden ILocalizer fÃ¼r lokalisierte Fehlermeldungen (EN + AR). GeschÃ¤ftsregeln: keine VerlÃ¤ngerung als Testversion, positive RÃ¼ckerstattungsbetrÃ¤ge, ZeichenlÃ¤ngenbegrenzungen.

## ModulÃ¼bergreifende Integration (H1)

Abonnement-Lebenszyklus-Ereignisse verÃ¶ffentlichen DomÃ¤nen-Events, die vom IdentitÃ¤tsmodul konsumiert werden. Bei Aussetzung eines Abonnements werden alle Mandanten-Admins mit DeactivationReason='SubscriptionSuspended' deaktiviert. Bei Wiederaufnahme werden nur die durch Aussetzung deaktivierten Admins reaktiviert.

> [!TIP]
> Drei DeaktivierungsgrÃ¼nde: 'Manuell' (wird nie automatisch reaktiviert), 'SubscriptionSuspended' (wird bei Wiederaufnahme reaktiviert), 'SubscriptionExpired' (wird bei Ablauf deaktiviert).

## API-Endpunkte

Der Abonnements-Controller bietet 13 Endpunkte, die den gesamten Abonnement-Lebenszyklus abdecken:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/subscriptions` | Alle Abonnements auflisten (paginiert, filterbar nach Status/Typ/Mandant) | JWT | `subscriptions.view` |
| `GET` | `/api/v1/subscriptions/{id}` | Abonnementdetails nach ID abrufen | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions` | Ein neues Abonnement erstellen (Mandant einer Edition mit WÃ¤hrung/Promo zuweisen) | JWT | `subscriptions.create` |
| `POST` | `/api/v1/subscriptions/{id}/upgrade` | Auf eine hÃ¶here Edition hochstufen | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/downgrade` | Auf eine niedrigere Edition herabstufen (prÃ¼ft OverflowPolicy) | JWT | `subscriptions.update` |
| `GET` | `/api/v1/subscriptions/{id}/downgrade-impact` | Downgrade-Auswirkungen vor der AusfÃ¼hrung in der Vorschau anzeigen | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions/{id}/suspend` | Abonnement sperren (Mandantenzugriff blockieren) | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/resume` | Ein gesperrtes Abonnement fortsetzen | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/cancel` | Abonnement dauerhaft kÃ¼ndigen | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/renew` | Ein ablaufendes Abonnement verlÃ¤ngern | JWT | `subscriptions.update` |
| `GET` | `/api/v1/tenants/{tenantId}/subscription` | Das aktive Abonnement fÃ¼r einen bestimmten Mandanten abrufen | JWT | `subscriptions.view` |

---

## See Also

- [Berechtigungsübersicht](../../technical-docs/09-modules/entitlements)
- [Editionen](../../technical-docs/09-modules/entitlements)
- [Funktions-Ãœberschreibungen (Overrides)](../../technical-docs/09-modules/entitlements)

