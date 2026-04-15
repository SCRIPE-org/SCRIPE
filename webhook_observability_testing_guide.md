# NEXORA Webhooks Observability — Testing & Validation Guide

This guide provides a comprehensive scenario-based testing plan to validate the Phase 7 Webhook infrastructure (Dead-Letter Queue, Analytics, and Health Dashboard). 

All backend and frontend components are fully integrated. Follow these steps to manually verify the system's resilience and observability.

## Architecture Data Flow

```mermaid
stateDiagram-v2
    direction TB
    [*] --> Pending : New Event
    Pending --> AttemptDelivery : Webhook Engine
    
    state AttemptDelivery {
        [*] --> HTTP_Request
        HTTP_Request --> Success_200_OK
        HTTP_Request --> Failed_4xx_5xx_Timeout
    }
    
    Success_200_OK --> Delivered : Status Update
    Delivered --> [*]
    
    Failed_4xx_5xx_Timeout --> CheckRetries
    CheckRetries --> Retrying : Retries < Max
    Retrying --> AttemptDelivery : Exponential Backoff
    
    CheckRetries --> DeadLettered : Retries == Max
    DeadLettered --> [*] : Requires Manual Replay
    
    Failed_4xx_5xx_Timeout --> CheckCircuitBreaker
    CheckCircuitBreaker --> AutoDisabled : ConsecutiveFails >= Max
    AutoDisabled --> [*] : Endpoint Paused
```

```mermaid
graph LR
    subgraph Client UI
        HD[Health Dashboard]
        AC[Analytics Charts]
        DL[Dead-Letter Queue]
    end
    
    subgraph Core API
        E[WebhooksController]
    end
    
    subgraph Infrastructure
        WE[Background Delivery Engine]
        DB[(PostgreSQL/SQL Server)]
    end
    
    HD -- "GET /health" --> E
    AC -- "GET /{id}/analytics" --> E
    DL -- "GET /{id}/dead-letters" --> E
    DL -- "POST /replay" --> E
    
    E <--> DB
    WE <--> DB
```

## Prerequisites

1. **Start the Development Environment:**
   Run both the backend and frontend concurrently:
   ```bash
   nexora dev all
   ```
2. **Access the Application:**
   Login as a Tenant Admin or System Admin and navigate to the Webhooks section (`/dashboard/messaging/webhooks`).

---

## Scenario 1: Golden Path — Successful Delivery & Analytics

**Goal:** Verify a webhook is successfully delivered and stats update immediately on the analytics dashboard.

1. **Create a Test Endpoint:**
   - Go to [webhook.site](https://webhook.site/) and copy your unique test URL.
2. **Create a Subscription:**
   - In NEXORA, click **"Add Webhook"**.
   - Input your `webhook.site` URL and subscribe to `identity.user.created` (or any available event).
3. **Trigger Event:**
   - Go to the webhook details page.
   - Click the **"Send Test Ping"** button.
   - Verify that `webhook.site` receives the payload with a `200 OK`.
4. **Validate Observability:**
   - Check the **Delivery Log** tab: You should see the test ping logged with a green `Delivered` status badge.
   - Check the **Analytics** tab: The success rate should be 100%, and the delivery chart should register a successful event.
   - Check the **Health Dashboard** on the list page: Your successful delivery should reflect in the "Last 24h" metrics.

---

## Scenario 2: Persistent Retry Flow (Simulated Outage)

**Goal:** Verify the webhook delivery engine correctly retries failing requests with exponential backoff and tracks "Retrying" status.

1. **Create a Failing Endpoint:**
   - Create a new webhook subscription pointing to an invalid or intentionally failing URL (e.g., `http://httpstat.us/500`).
   - Set **Max Retries** to `3` in the subscription settings.
2. **Trigger Event:**
   - Click **"Send Test Ping"**. The initial delivery will fail.
3. **Validate Observability:**
   - Check the **Delivery Log** table: The latest delivery should show an amber `Retrying` badge.
   - Expand the row in the table to view the exact **Next Retry At** timestamp and Attempt count (`Attempt 1 of 4`).
   - Check the **System Health Dashboard** (List Page): The "Retrying" counter should be incremented.

---

## Scenario 3: Dead-Letter Queue (DLQ) & Single Replay

**Goal:** Verify that a webhook exceeding its maximum retry attempts is properly dead-lettered and can be replayed.

1. **Trigger DLQ Condition:**
   - Continuing from Scenario 2, wait for the background webhook delivery engine to exhaust all `3` retries. (If you don't want to wait long, temporarily lower the exponential backoff configuration in the backend or set Max Retries to `1`).
2. **Validate DLQ State:**
   - Once all retries fail, go to the **Dead Letters** tab inside the webhook detail page.
   - You should see the failed delivery log with a red `DeadLettered` badge.
   - Click to expand the row: Ensure the `errorMessage` and `responseBody` are populated indicating a 500 error or timeout.
3. **Perform Replay:**
   - Click the **"Replay"** action button on that specific dead letter.
   - Change the webhook URL to a valid `webhook.site` URL before replaying (to simulate a fixed endpoint).
   - Go back to the **Delivery Log** tab: The replayed event should now appear at the top with a green `Delivered` badge. 

---

## Scenario 4: Auto-Disable Circuit Breaker

**Goal:** Verify that failing endpoints are automatically disabled to protect backend CPU/memory.

1. **Setup Breaker Condition:**
   - Create a webhook to a fast-failing URL (e.g., `http://httpstat.us/404`).
   - Set **Max Consecutive Failures** to `5`.
2. **Trigger Failures:**
   - Click **"Send Test Ping"** 5 times in a row. All 5 should fail immediately.
3. **Validate Circuit Breaker:**
   - Refresh the page or check the UI state. The webhook's overall status should change to `Auto-Disabled`.
   - Specifically check the **Health Dashboard** at the top of the Webhook List page: A yellow alert banner should appear stating "X endpoint(s) were auto-disabled due to consecutive failures."
4. **Recovery:**
   - Edit the webhook, change the URL back to a valid `webhook.site` URL, and manually toggle it to `Active`. Verify the consecutive failures reset to `0` upon the next successful delivery.

---

## Scenario 5: Bulk Replay System

**Goal:** Verify that an administrator can replay all dead letters in a single action following a prolonged external outage.

1. **Create Bulk Failures:**
   - Ensure a webhook endpoint has multiple (e.g., 5) items sitting in its **Dead Letters** tab.
2. **Trigger Bulk Replay:**
   - Fix the webhook URL so it points to a valid destination.
   - Navigate to the **Dead Letters** tab and click the **"Replay All Dead Letters"** button.
   - Confirm the action in the prompt dialog.
3. **Validate Resolution:**
   - Ensure the Dead Letters table becomes completely empty.
   - Check `webhook.site` to ensure all 5 events arrived sequentially.
   - Check the **Health Dashboard** on the webhook list page to verify the "Dead Letters" KPI total drops back to `0` and shows the green "All clear" state.
