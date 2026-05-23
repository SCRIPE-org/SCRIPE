# Phase 16 — Marketplace Module: Super Simple Testing Scenarios

> **Before you start:**
> 1. Make sure your backend and frontend servers are running.
> 2. Open `http://localhost:3000` in your browser.
> 3. Log in as `superadmin` / `P@ssw0rd`.
> 4. Ensure you have already published at least one plugin in Phase 15.

---

## Scenario 1: Platform Admin Creates an App Category
*Goal: Prove the marketplace owner can create new categories for apps.*

**Where to go:**
Go to Sidebar → **Marketplace** → **Categories**.
*(Make sure you are on the main dashboard. Do NOT click into any tenant yet).*

**What to do exactly:**
1. Click the **"Add Category"** button.
2. Copy and paste these exact values into the form:
   *   **Name (English)**: `Developer Tools`
   *   **Name (Arabic)**: `أدوات المطورين`
   *   **Slug**: `developer-tools`
   *   **Icon Name**: `code`
   *   **Description**: `Tools for developers.`
   *   **Sort Order**: `11`
3. Click the **Create** button.

**Result to check ✅:**
The new `Developer Tools` category should appear in the table.

---

## Scenario 2: Tenant Registers as a Developer
*Goal: Prove a tenant can sign up to sell apps on the marketplace.*

**Where to go:**
1. Go to Sidebar → **Tenants**.
2. Click the **Drill Down** button on any tenant in the list.
3. Now go to Sidebar → **Marketplace** → **My Profile** (or **Developer Portal**).

**What to do exactly:**
1. Click the **Register as Developer** button.
2. Copy and paste these exact values:
   *   **Developer Name**: `Acme Solutions Ltd.`
   *   **Website**: `https://acme-solutions.io`
   *   **Support Email**: `support@acme-solutions.io`
   *   **Bio**: `We build enterprise integrations.`
3. Click **Submit**.

**Result to check ✅:**
Your profile is created, and the screen should show your developer details.

---

## Scenario 3: Developer Submits an App for Review
*Goal: Prove the developer can submit a new app listing to the marketplace.*

**Where to go:**
Sidebar → **Marketplace** → **My Apps** (or **My Submissions**).
*(Make sure you are still drilled into the tenant).*

**What to do exactly:**
1. Click the **Create App Listing** button.
2. Enter these exact values:
   *   **App Name**: `SlackOps Integration`
   *   **Tagline**: `Connect NEXORA to Slack`
   *   **Description**: `Sends notifications directly to your Slack channels.`
   *   **Icon URL**: `https://cdn.worldvectorlogo.com/logos/slack-new-logo.svg`
   *   **Version**: `1.0.0`
   *   **Categories**: Select the `Developer Tools` category you made earlier.
3. Click **Submit**.
4. Open the new `SlackOps Integration` listing.
5. Click **Submit for Review**. *(If asked for a Plugin Version ID, pick the Slack plugin from Phase 15).*

**Result to check ✅:**
The app submission status should say **Submitted**.

---

## Scenario 4: Platform Admin Approves the App
*Goal: Prove the platform admin can review and approve submitted apps.*

**Where to go:**
1. **Exit the tenant context** (Click the tenant name at the top of the screen and select "Exit Tenant").
2. Go to Sidebar → **Marketplace** → **Submissions**.

**What to do exactly:**
1. Find the **SlackOps Integration** row (Status: `Submitted`).
2. Click the **Approve** button.
3. Type `Looks great, approved.` in the feedback box.
4. Click **Confirm Approve**.

**Result to check ✅:**
1. The submission status changes to **Approved**.
2. Drill into any tenant and go to **Marketplace** → **Catalog**. The `SlackOps Integration` app should now be visible in the store!

---

## Scenario 5: User Writes a Review
*Goal: Prove users can review apps in the marketplace.*

**Where to go:**
1. Go to Sidebar → **Tenants** and **Drill Down** into a tenant.
2. Go to Sidebar → **Marketplace** → **Catalog**.
3. Click on the **SlackOps Integration** app.

**What to do exactly:**
1. Click the **Write a Review** button.
2. Enter these exact values:
   *   **Rating**: Select **5 stars**.
   *   **Title**: `Amazing App!`
   *   **Content**: `This saved our team so much time.`
3. Click **Submit**.

**Result to check ✅:**
The 5-star review appears on the app page, and the average rating updates to 5.0.
