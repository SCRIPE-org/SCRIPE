# Guide: API Keys & Webhooks for Users

This guide explains how to connect SCRIPE to external applications using **API Keys** and **Webhooks** in plain, user-friendly language. No deep coding knowledge required!

---

## 1. What is an API Key?

Think of an **API Key** as a special, long password that allows another software application (like HubSpot, a custom mobile app, or Google Sheets) to securely read or update data in your SCRIPE platform. 

### Real-World Example: Syncing Squad Lists to Google Sheets
If you want a Google Sheet to automatically fetch a live list of football players and coaches from SCRIPE every morning, Google Sheets needs to authenticate itself. You give Google Sheets an **API Key** generated from your SCRIPE Integrations dashboard to do this.

### How to use your API Key (Step-by-Step)

#### Step 1: Generate the Key in SCRIPE
1. Log in to SCRIPE as an administrator.
2. Go to **Integrations** > **API Keys** in the sidebar.
3. Click **Create API Key**.
4. Give it a name (e.g., "Google Sheets Sync") and select the permissions it should have (for security, only select what it needs, e.g. "View Players").
5. Click **Generate**.
6. **[CRITICAL]** Copy the plain-text token immediately. Once you close this modal, you will never be able to view this token again for security reasons. Store it somewhere safe (like a password manager).

#### Step 2: Configure the external application
In your external application (or script), you must supply this key so it can talk to SCRIPE.
In web requests, this key is sent in the **Headers** (metadata sent alongside the request) as an authorization credential.

*   **Header Name**: `Authorization`
*   **Header Value**: `Bearer YOUR_GENERATED_API_KEY` (make sure there is a space between `Bearer` and your key).

#### Example: How the request looks under the hood

If you are using **Postman**, **Zapier**, or a developer console, the request to fetch players from your tenant looks like this:

##### HTTP Request Headers
```http
GET https://api.scripe.org/api/v1/players
Authorization: Bearer scripe_live_a1b2c3d4e5f6g7h8i9j0...
Accept: application/json
```

##### Example Javascript Code
If you are writing a simple script in Google Apps Script (inside Google Sheets) to load players:
```javascript
function fetchScripePlayers() {
  const apiKey = "YOUR_API_KEY_HERE"; // The key you copied from SCRIPE
  const url = "https://api.scripe.org/api/v1/players";
  
  const response = UrlFetchApp.fetch(url, {
    method: "get",
    headers: {
      "Authorization": "Bearer " + apiKey,
      "Accept": "application/json"
    }
  });
  
  const players = JSON.parse(response.getContentText());
  Logger.log(players);
}
```

---

## 2. Webhooks: Outgoing vs. Incoming

Webhooks allow two systems to ping each other automatically when something happens.

```
                    ┌────────────────────────┐
                    │       SCRIPE           │
                    └───────────┬────────────┘
                                │
        OUTGOING WEBHOOK        │        INCOMING WEBHOOK
   SCRIPE pings external URLs   │   External apps ping SCRIPE
   (e.g., "Squad Created" ->   │   (e.g., "Stripe payment succeeded"
        pings HubSpot CRM)      │      -> pings SCRIPE billing)
                                │
                                ▼
```

---

## 3. Outgoing Webhooks (Fully Built & Ready)

### What it does
Outgoing webhooks tell SCRIPE: *"When a player is created, or a match score is updated, send a packet of info directly to this external website URL."*

### How to set it up
1. Go to **Integrations** > **Webhooks** in your SCRIPE sidebar.
2. Click **Add Webhook**.
3. Paste the URL of your receiving application (e.g. `https://your-crm.com/api/scripe-webhook`).
4. Select the events you want to listen to (e.g. `squad.created`, `player.registered`).
5. SCRIPE will generate a **Signing Secret** (HMAC secret). This allows your external application to cryptographically verify that the request came from SCRIPE and wasn't tampered with.

---

## 4. Incoming Webhooks (How they work & Status)

### Is there a page to create Incoming Webhooks?
**No, there is no custom "Incoming Webhooks" creation page.** You might ask: *Why can't I build or manage custom incoming webhooks?*

### The Answer (Simplified)
Custom incoming webhooks would require you to write code/routing rules to tell SCRIPE: *"When this custom payload arrives, save it in this table, match it with this record, and run this logic."* 

Since SCRIPE is a structured, secure business platform, all incoming webhook integrations are **built-in and fully managed under the hood** for safety:

1.  **Payment Gateways (Stripe, Paymob, PayPal)**: When you activate Stripe Connect or PayPal, SCRIPE automatically configures and listens to the incoming webhooks from those payment providers.
    - SCRIPE validates the payment status, renews the user's subscription, and logs the receipt.
    - **You do not need to configure anything or build any webhook URLs yourself.** It works out-of-the-box as soon as you connect your payment account.
2.  **SAML Single Sign-On (SSO)**: Incoming login tokens from identity providers (like Azure AD or Okta) are verified and processed automatically by SCRIPE's secure authentication endpoints.
3.  **General APIs**: If you want to push data into SCRIPE from an external application (like registering a player from a custom form), you don't use "webhooks". Instead, you use an **API Key** and send a standard request to SCRIPE's official endpoints (e.g. `POST /api/v1/players`).

### Summary of What is Done
*   **API Keys**: ✅ **Done & Ready**. Manage keys via `/integrations/apikeys`.
*   **Outgoing Webhooks**: ✅ **Done & Ready**. Subscribe to platform events and logs via `/integrations/webhooks`.
*   **Incoming Webhooks**: ✅ **Done & Automated**. Secured by payment and auth modules under the hood—no configuration or setup page required.
