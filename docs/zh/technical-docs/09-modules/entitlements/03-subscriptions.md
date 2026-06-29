# è®¢é˜… (Subscriptions)

å…·æœ‰å®Œæ•´ç”Ÿå‘½å‘¨æœŸç®¡ç†ã€å¤šå¸ç§å®šä»·ã€ä¿ƒé”€æ´»åŠ¨ã€è¯•ç”¨ã€é™çº§ã€è¿‡æœŸè¡Œä¸ºå’Œé«˜çº§åˆ†æžå¯¼å‡ºçš„ç§Ÿæˆ·-ç‰ˆæœ¬ç»‘å®šã€‚

è®¢é˜…å°†ç§Ÿæˆ·ä¸Žç‰ˆæœ¬ï¼ˆè®¡åˆ’ï¼‰è¿žæŽ¥èµ·æ¥ã€‚æ¯ä¸ªç§Ÿæˆ·éƒ½æœ‰ä¸€ä¸ªå†³å®šå…¶ç‰ˆæœ¬çš„åŸºç¡€è®¢é˜…ï¼Œä¹Ÿå¯ä»¥é€‰æ‹©é™„åŠ è®¢é˜…ä»¥èŽ·å¾—é¢å¤–åŠŸèƒ½ã€‚è®¢é˜…ç³»ç»Ÿè´Ÿè´£å¤„ç†ä»Žåˆ†é…åˆ°ç»­è®¢ã€é™çº§ã€æŒ‚èµ·å’Œå–æ¶ˆçš„å®Œæ•´ç”Ÿå‘½å‘¨æœŸâ€”â€”å†…ç½®å¤šå¸ç§å®šä»·å’Œä¿ƒé”€æŠ˜æ‰£è¿½è¸ªæ”¯æŒã€‚

## è®¢é˜…å®žä½“

TenantSubscriptionï¼ˆç§Ÿæˆ·è®¢é˜…ï¼‰é€šè¿‡ç”Ÿå‘½å‘¨æœŸè·Ÿè¸ªå°†ç§Ÿæˆ·ç»‘å®šåˆ°ç‰ˆæœ¬ã€‚å®ƒæ”¯æŒå¤šç§è®¢é˜…ç±»åž‹å’ŒçŠ¶æ€ï¼Œä»¥å®žçŽ°å…¨é¢çš„ç”Ÿå‘½å‘¨æœŸç®¡ç†ã€‚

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

## çŠ¶æ€ç”Ÿå‘½å‘¨æœŸ

è®¢é˜…åœ¨å…¶ç”Ÿå‘½å‘¨æœŸä¸­ä¼šç»åŽ†ä¸€ç³»åˆ—çŠ¶æ€ï¼š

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

## è®¢é˜…ç±»åž‹

æ¯ä¸ªè®¢é˜…éƒ½æœ‰ä¸€ä¸ªç±»åž‹ï¼Œå®ƒå†³å®šäº†è®¡è´¹å‘¨æœŸå’Œè¡Œä¸ºï¼š

| Type | Duration | Billing | Auto-Renew | Use Case |
| --- | --- | --- | --- | --- |
| Monthly | 30 days | Recurring monthly | Yes (configurable) | Standard SaaS billing |
| Annual | 365 days | Recurring yearly | Yes (configurable) | Discounted yearly plans |
| Lifetime | Unlimited | One-time | N/A | Perpetual licenses, early adopter deals |
| Trial | 7-30 days (configurable) | Free | No | Free trial before committing |

## è¿‡æœŸè¡Œä¸º

å½“è®¢é˜…è¿‡æœŸæ—¶ï¼ŒExpiryBehavior è®¾ç½®å†³å®šäº†æŽ¥ä¸‹æ¥ä¼šå‘ç”Ÿä»€ä¹ˆï¼š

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

## è®¢é˜…æ“ä½œ

è®¢é˜…æ¨¡å—æ”¯æŒä¸€å¥—å…¨é¢çš„ç”Ÿå‘½å‘¨æœŸæ“ä½œã€‚æ¯ä¸ªæ“ä½œéƒ½ä¼šä½¿è®¢é˜…è½¬æ¢åˆ°æ–°çŠ¶æ€ï¼Œå¹¶å¸¦æœ‰å®Œæ•´çš„å®¡è®¡è·Ÿè¸ªã€‚

### åˆ†é…è®¢é˜…

åˆ›å»ºæ–°çš„è®¢é˜…ä»¥å°†ç§Ÿæˆ·é“¾æŽ¥åˆ°ç‰ˆæœ¬ã€‚å¦‚æžœç§Ÿæˆ·å·²æœ‰æ´»åŠ¨è®¢é˜…ï¼Œå…ˆå‰çš„è®¢é˜…å°†è¢«è‡ªåŠ¨å–æ¶ˆã€‚æ”¯æŒå¯é€‰çš„è´§å¸ã€ä¿ƒé”€ä»£ç å’Œè¿‡æœŸè¡Œä¸ºå‚æ•°ã€‚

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

### å‡çº§ä¸Žé™çº§ (Upgrade & Downgrade)

ç§Ÿæˆ·å¯ä»¥åœ¨ä¸åŒç‰ˆæœ¬ä¹‹é—´ç§»åŠ¨ã€‚å‡çº§ä¼šç«‹å³åº”ç”¨ï¼Œæ–°ç‰ˆæœ¬çš„åŠŸèƒ½ç«‹å³ç”Ÿæ•ˆã€‚é™çº§ä¼šé¦–å…ˆæ£€æŸ¥ OverflowPolicyï¼Œä»¥å¤„ç†è¶…å‡ºæ–°é™åˆ¶çš„èµ„æºã€‚

> [!WARNING]
> é™çº§æ—¶ï¼Œç›®æ ‡ç‰ˆæœ¬çš„æº¢å‡ºç­–ç•¥ (OverflowPolicy) å†³å®šäº†å¯¹è¶…å‡ºæ–°é™åˆ¶çš„èµ„æºçš„å¤„ç†æ–¹å¼ã€‚åœ¨è¿›è¡Œæ›´æ”¹ä¹‹å‰ï¼Œè¯·å§‹ç»ˆä½¿ç”¨'é™çº§å½±å“'ç«¯ç‚¹é¢„è§ˆæ•ˆæžœã€‚

### é™çº§å½±å“åˆ†æž

åœ¨æ›´æ”¹ç§Ÿæˆ·çš„ç‰ˆæœ¬ä¹‹å‰ï¼Œè¯·ä½¿ç”¨'é™çº§å½±å“'ç«¯ç‚¹é¢„è§ˆå“ªäº›èµ„æºä¼šå‘ç”Ÿæº¢å‡ºã€‚å“åº”ä¼šåˆ—å‡ºå°†è¶…å‡ºæ–°ç‰ˆæœ¬é™åˆ¶çš„æ‰€æœ‰åŠŸèƒ½ï¼Œä»¥åŠå½“å‰ä½¿ç”¨é‡ä¸Žæ–°é™åˆ¶çš„å¯¹æ¯”ã€‚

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

### è¯•ç”¨è½¬æ¢ (Trial Conversion)

è¯•ç”¨è®¢é˜…å…·æœ‰ TrialEndDateï¼ˆè¯•ç”¨ç»“æŸæ—¥æœŸï¼‰ã€‚å½“è¯•ç”¨ç‰ˆå‡çº§ä¸ºä»˜è´¹è®¡åˆ’æ—¶ï¼ŒIsTrialConverted å°†è®¾ç½®ä¸º trueï¼Œå¹¶ä¸”è®¢é˜…å°†è½¬æ¢ä¸ºæ–°ç±»åž‹ã€‚å¦‚æžœè¯•ç”¨åœ¨æœªè½¬æ¢çš„æƒ…å†µä¸‹è¿‡æœŸï¼ŒExpiryBehavior å°†å†³å®šæŽ¥ä¸‹æ¥çš„æ“ä½œã€‚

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

## ç»­è®¢ â€” æ–°è¡Œæ¨¡å¼ (B2)

ç»­è®¢ä¼šåˆ›å»ºæ–°çš„ TenantSubscription è¡Œï¼Œè€Œä¸æ˜¯è¦†ç›–çŽ°æœ‰è®°å½•ï¼ˆStripe æ¨¡å¼ï¼‰ã€‚æ—§è®¢é˜…æ ‡è®°ä¸ºå·²è¿‡æœŸï¼ˆIsActive=falseï¼‰ï¼ŒåŒæ—¶åˆ›å»ºæ–°è¡Œï¼ŒåŒ…å«æ–°çš„ Idã€StartDate=UtcNowã€é‡æ–°è®¡ç®—çš„å®šä»·å’Œè½¬ç§»çš„ä¿ƒé”€è¯¦æƒ…ã€‚è¿™ä¸ºæ¯ä¸ªè®¡è´¹å‘¨æœŸä¿ç•™äº†å®Œæ•´çš„æ”¶å…¥å®¡è®¡è·Ÿè¸ªã€‚

### æ”¶å…¥å®¡è®¡è·Ÿè¸ª

æ¯ä¸ªè®¡è´¹å‘¨æœŸåœ¨æ•°æ®åº“ä¸­ç”Ÿæˆè‡ªå·±çš„ä¸å¯å˜è¡Œï¼ŒåŒ…å«ç»­è®¢æ—¶é”å®šçš„å®šä»·ã€‚è¿™å®žçŽ°äº†ç²¾ç¡®çš„è´¢åŠ¡æŠ¥å‘Šï¼šMRR è¶‹åŠ¿ã€æŒ‰å‘¨æœŸçš„æµå¤±åˆ†æžå’Œæ¯ä¸ªå‘¨æœŸçš„é€€æ¬¾è·Ÿè¸ªã€‚

## ä¿ƒé”€åˆ°æœŸè·Ÿè¸ª (A1)

å½“åº”ç”¨ DurationDays > 0 çš„ä¿ƒé”€æ—¶ï¼Œç³»ç»Ÿè®¡ç®— PromotionExpiresAt æ—¶é—´æˆ³ã€‚æ¯æ¬¡ç»­è®¢æ—¶ï¼Œå¤„ç†ç¨‹åºæ£€æŸ¥ UtcNow > PromotionExpiresAt â€” å¦‚æžœä¿ƒé”€å·²è¿‡æœŸï¼ŒæŠ˜æ‰£å°†è¢«ç§»é™¤ä¸”ä¸ä¼šè½¬ç§»åˆ°æ–°çš„è®¢é˜…è¡Œã€‚

## ä¹è§‚å¹¶å‘ (E1)

æ¯ä¸ª TenantSubscription éƒ½æœ‰æ ‡è®°ä¸º [ConcurrencyCheck] çš„ ConcurrencyStamp (Guid)ã€‚è¯¥æˆ³åœ¨æ¯æ¬¡å†™æ“ä½œæ—¶åˆ·æ–°ã€‚è¿™é˜²æ­¢äº†ç«žæ€æ¡ä»¶ â€” ä¾‹å¦‚å¹¶å‘å–æ¶ˆ + å¯¹è´¦ä»»åŠ¡ â€” é€šè¿‡åœ¨å†²çªæ—¶æŠ›å‡º DbUpdateConcurrencyExceptionã€‚

## è¾“å…¥éªŒè¯ (G1)

æ‰€æœ‰ 8 ä¸ªè®¢é˜…å‘½ä»¤éƒ½æœ‰ä¸“ç”¨çš„ FluentValidation éªŒè¯å™¨ã€‚éªŒè¯å™¨ä½¿ç”¨ ILocalizer æä¾›æœ¬åœ°åŒ–é”™è¯¯æ¶ˆæ¯ï¼ˆEN + ARï¼‰ã€‚ä¸šåŠ¡è§„åˆ™åŒ…æ‹¬ï¼šä¸èƒ½ä»¥è¯•ç”¨æ–¹å¼ç»­è®¢ã€æ­£æ•°é€€æ¬¾é‡‘é¢ã€å­—ç¬¦ä¸²é•¿åº¦é™åˆ¶ã€‚

## è·¨æ¨¡å—é›†æˆ (H1)

è®¢é˜…ç”Ÿå‘½å‘¨æœŸäº‹ä»¶å‘å¸ƒç”±èº«ä»½æ¨¡å—æ¶ˆè´¹çš„é¢†åŸŸäº‹ä»¶ã€‚å½“è®¢é˜…è¢«æš‚åœæ—¶ï¼Œæ‰€æœ‰ç§Ÿæˆ·ç®¡ç†å‘˜ä»¥ DeactivationReason='SubscriptionSuspended' è¢«åœç”¨ã€‚æ¢å¤æ—¶ï¼Œåªæœ‰å› æš‚åœè€Œåœç”¨çš„ç®¡ç†å‘˜è¢«é‡æ–°æ¿€æ´»ã€‚

> [!TIP]
> ä¸‰ä¸ªåœç”¨åŽŸå› ï¼š'Manual'ï¼ˆæ°¸ä¸è‡ªåŠ¨é‡æ–°æ¿€æ´»ï¼‰ã€'SubscriptionSuspended'ï¼ˆæ¢å¤æ—¶é‡æ–°æ¿€æ´»ï¼‰ã€'SubscriptionExpired'ï¼ˆåˆ°æœŸæ—¶åœç”¨ï¼‰ã€‚

## API ç«¯ç‚¹ (Endpoints)

è®¢é˜…æŽ§åˆ¶å™¨æä¾›äº†æ¶µç›–å®Œæ•´è®¢é˜…ç”Ÿå‘½å‘¨æœŸçš„ 13 ä¸ªç«¯ç‚¹ï¼š

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/subscriptions` | åˆ—å‡ºæ‰€æœ‰è®¢é˜…ï¼ˆæ”¯æŒåˆ†é¡µï¼Œå¯æŒ‰çŠ¶æ€/ç±»åž‹/ç§Ÿæˆ·è¿‡æ»¤ï¼‰ | JWT | `subscriptions.view` |
| `GET` | `/api/v1/subscriptions/{id}` | é€šè¿‡ ID èŽ·å–è®¢é˜…è¯¦æƒ… | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions` | åˆ›å»ºæ–°è®¢é˜…ï¼ˆå°†ç§Ÿæˆ·åˆ†é…ç»™ç‰ˆæœ¬ï¼Œå«è´§å¸/ä¿ƒé”€ï¼‰ | JWT | `subscriptions.create` |
| `POST` | `/api/v1/subscriptions/{id}/upgrade` | å‡çº§åˆ°æ›´é«˜çš„ç‰ˆæœ¬ | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/downgrade` | é™çº§åˆ°è¾ƒä½Žçš„ç‰ˆæœ¬ï¼ˆä¼šæ£€æŸ¥ OverflowPolicyï¼‰ | JWT | `subscriptions.update` |
| `GET` | `/api/v1/subscriptions/{id}/downgrade-impact` | åœ¨æ‰§è¡Œå‰é¢„è§ˆé™çº§å½±å“ | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions/{id}/suspend` | æŒ‚èµ·è®¢é˜…ï¼ˆé˜»æ­¢ç§Ÿæˆ·è®¿é—®ï¼‰ | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/resume` | æ¢å¤å·²æŒ‚èµ·çš„è®¢é˜… | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/cancel` | æ°¸ä¹…å–æ¶ˆè®¢é˜… | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/renew` | ç»­è®¢å³å°†è¿‡æœŸçš„è®¢é˜… | JWT | `subscriptions.update` |
| `GET` | `/api/v1/tenants/{tenantId}/subscription` | èŽ·å–ç‰¹å®šç§Ÿæˆ·çš„æ´»åŠ¨è®¢é˜… | JWT | `subscriptions.view` |

---

## See Also

- [æƒç›Šæ€»è§ˆ (Entitlements Overview)](../../technical-docs/09-modules/entitlements)
- [ç‰ˆæœ¬ (Editions)](../../technical-docs/09-modules/entitlements)
- [åŠŸèƒ½è¦†ç›– (Feature Overrides)](../../technical-docs/09-modules/entitlements)

