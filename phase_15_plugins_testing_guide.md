# Phase 15 — Plugins Module: Super Simple Testing Scenarios

> **Before you start:**
> 1. Make sure your backend and frontend servers are running.
> 2. Open `http://localhost:3000` in your browser.
> 3. Log in as `superadmin` / `P@ssw0rd`.

---

## Scenario 1: Platform Admin Creates & Publishes a Plugin
*Goal: Prove that the platform owner can register a new plugin and make it available.*

**Where to go:**
Go to Sidebar → **Plugins** → **Definitions**.
*(Make sure you are on the main dashboard. Do NOT click into any tenant yet).*

**What to do exactly:**
1. Click the **"New Definition"** button.
2. Copy and paste these exact values into the form:
   *   **Plugin Key**: `slack-alerts`
   *   **Name**: `Slack Alerts`
   *   **Name (Arabic)**: `تنبيهات سلاك`
   *   **Description**: `Sends alerts to Slack.`
   *   **Description (Arabic)**: `يرسل تنبيهات.`
   *   **Tier**: Select **Tier 1**
   *   **Scope**: Select **Tenant**
   *   **Base URL**: `https://api.slack.com`
   *   **Frontend URL**: `https://slack.com/app`
   *   **Icon URL**: `https://cdn.worldvectorlogo.com/logos/slack-new-logo.svg`
   *   **Manifest JSON**: Copy and paste the block below:
       ```json
       {
         "settings": {
           "channel": { "type": "string", "label": "Slack Channel" }
         }
       }
       ```
3. Click the **Create** button.
4. Find the new `Slack Alerts` row in the table. 
5. Click the three dots (`⋮`) on the right side of that row and click **Publish**.

**Result to check ✅:**
The status badge on the row should now say **Published**.

---

## Scenario 2: Tenant Admin Installs the Plugin
*Goal: Prove that a tenant can see the published plugin in the store and install it.*

**Where to go:**
1. Go to Sidebar → **Tenants**.
2. Click the **Drill Down** button on any tenant in the list.
3. Now go to Sidebar → **Plugins** → **Catalog**.

**What to do exactly:**
1. You should see a card for **Slack Alerts** on the screen.
2. Click on the plugin card to open its details.
3. Click the **Install** button.
4. Go to Sidebar → **Plugins** → **Installed**.

**Result to check ✅:**
The plugin should be listed in the Installed table with a green **Active** status badge.

---

## Scenario 3: Tenant Admin Configures the Plugin
*Goal: Prove the tenant can save configuration settings for their installed plugin.*

**Where to go:**
Sidebar → **Plugins** → **Installed**.
*(Make sure you are still drilled into the tenant).*

**What to do exactly:**
1. Click on the **Slack Alerts** row in the table.
2. Click on the **Settings** tab.
3. In the JSON editor box, type this exact code:
   ```json
   {
     "channel": "#general"
   }
   ```
4. Click the **Save** button.

**Result to check ✅:**
Refresh the web page. Go back to the Settings tab. The box should still have your `"#general"` setting saved.

---

## Scenario 4: Platform Admin Deprecates the Plugin
*Goal: Prove a plugin can be removed from the catalog so nobody else can install it.*

**Where to go:**
1. **Exit the tenant context** (Click the tenant name at the top of the screen and select "Exit Tenant").
2. Go to Sidebar → **Plugins** → **Definitions**.

**What to do exactly:**
1. Find the **Slack Alerts** row in the table.
2. Click the three dots (`⋮`) on the right side of the row and select **Deprecate**.

**Result to check ✅:**
1. The status badge changes to **Deprecated**.
2. **Ultimate proof:** Drill down into a tenant again, go to the **Catalog** page, and confirm the Slack Alerts plugin is completely gone from the store.
