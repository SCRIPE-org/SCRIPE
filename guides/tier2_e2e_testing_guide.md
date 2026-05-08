# 🧑‍🤝‍🧑 NEXORA Tier 2 (User Subscriptions) — E2E Test Runbook

This guide covers testing the **Tier 2** subscription engine (built in Phases 8 and 9), where Tenants create plans and assign them to their end-users.

> [!IMPORTANT]
> **Where is Stripe for end-users?** 
> Right now (Phases 8-9), we have built the **core engine** for User Subscriptions. Tenants can create plans, set prices, assign users to plans, and features are correctly enforced. The background jobs handle trials and expirations.
> 
> However, **end-users cannot pay with credit cards yet**. That requires **Stripe Connect** (marketplace mode), which is exactly what **Phase 10** will build. In Phase 10, tenants will link their own Stripe accounts, and we will generate Checkout sessions so the end-user pays the tenant directly (and NEXORA takes a platform fee).
>
> For now, testing focuses on **manual assignment** and the **lifecycle engine**.

---

## 🛠️ Step 0: Environment Setup

1. **Start the Platform:** Run `nexora dev all`
2. **Login:** Log in as a **Tenant Admin** (not a super admin). Tier 2 is for tenants managing their own users.

---

## 🧪 Scenario A: Tenant Plan Creation (Plan Builder)

*Tests that a tenant can create plans and attach features.*

1. **Action:** Navigate to **Entitlements → Tenant Plans**.
2. **Action:** Click **Create Plan**.
3. **Action:** Fill out the General tab:
   - Name: "Pro User Plan"
   - Description: "Access to pro features"
4. **Action:** Go to the Features tab and toggle a few features (e.g., set some booleans to true, set a max quota).
5. **Action:** Go to the Pricing tab:
   - Select **Monthly** billing.
   - Set price to `$10`.
   - Set Trial Days to `14`.
6. **Action:** Save the plan.
7. **Expected Result:**
   - ✅ Plan appears in the list.
   - ✅ Clicking it shows the configured features and pricing.

---

## 🧪 Scenario B: Manual Subscription Assignment & Feature Gating

*Tests assigning a user to a plan and verifying they get the features.*

1. **Setup:** Ensure you have an end-user in the tenant.
2. **Action:** Navigate to **Entitlements → User Subscriptions**.
3. **Action:** Click **Assign Subscription**.
4. **Action:** Select the end-user and select the "Pro User Plan" created above. 
5. **Expected Result:**
   - ✅ Subscription is created.
   - ✅ Because the plan has a 14-day trial, the status should be **Trial**. (If 0 trial days, it jumps to **Active**).

**Verifying the Feature Gating (UserFeatureChecker):**
6. **Action:** Log in as that specific end-user (you can use an incognito window).
7. **Expected Result:**
   - ✅ The UI should reflect the features granted by the "Pro User Plan". If you toggled a specific module on, it should be visible. If you set a limit, they should be constrained by it.

---

## 🧪 Scenario C: Subscription Lifecycle (Cancellation & Renewal)

*Tests the manual cancellation and renewal flows.*

1. **Setup:** Use the subscription created in Scenario B.
2. **Action:** As the Tenant Admin, go to **User Subscriptions**.
3. **Action:** Click the context menu `...` on the user's row and select **Cancel Subscription**.
4. **Expected Result:**
   - ✅ The status immediately changes to **Cancelled**.
   - ✅ If you check the user's features, they should instantly lose access to the Pro features.
5. **Action:** Click the context menu `...` on the cancelled row and select **Renew Subscription**.
6. **Expected Result:**
   - ✅ The status goes back to **Active** (or Trial).
   - ✅ A new record is created in the backend (we use an immutable Cancel+Replace pattern for audit purity).

---

## 🧪 Scenario D: The Reconciliation Background Job (Time Travel)

*Tests that the daily background job correctly converts trials and expires past-due accounts.*

Since we don't want to wait 14 days, we will manually test the job logic via database manipulation.

1. **Setup:** Have a user subscription in **Trial** status.
2. **Action:** Open your database (e.g., SQL Server Management Studio or Azure Data Studio) and connect to the NEXORA Identity database.
3. **Action:** Find the `UserSubscriptions` table.
4. **Action:** Change the `CurrentPeriodEnd` of that Trial subscription to a date in the past (e.g., `2020-01-01`).
5. **Action:** Restart the backend (or wait for the 5:00 AM job, but restarting is faster if you can manually trigger it). Alternatively, in a development environment, you can expose an endpoint to manually trigger the `UserSubscriptionReconciliationJob.ExecuteAsync()`.
6. **Expected Result:**
   - ✅ The job sees the Trial has expired.
   - ✅ Since there is no payment method (Stripe Connect isn't built yet), it transitions the subscription from **Trial → Expired**.
   - ✅ The end-user loses access to the plan.

---

## 📋 What Phase 10 Will Add to This Flow

Once Phase 10 is built, this flow will change to:

1. **Tenant Onboarding:** Tenant goes to Settings → **Connect with Stripe**. They go through the Stripe Express onboarding.
2. **End-User Checkout:** Instead of the Admin clicking "Assign", the end-user clicks **Upgrade to Pro**.
3. **Payment:** The end-user is taken to a Stripe Checkout page.
4. **Money Split:** The end-user pays $10. $9 goes to the Tenant's Stripe account, and $1 goes to the Platform (Application Fee).
5. **Automated Status:** Webhooks (`account.updated`, `invoice.paid`) handle the status changes automatically, exactly like Platform subscriptions do today!
