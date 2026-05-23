# Phase 16 — App Marketplace: Frontend User Testing Guide

> **Audience**: QA, developers, and product stakeholders  
> **App URL**: http://localhost:3000  
> **Test Accounts Needed**:
>   - **Super Admin**: `superadmin` / `P@ssw0rd`
>   - **Developer Tenant**: Tenant A (tenant that registers as a developer)
>   - **Buyer Tenant**: Tenant B (tenant that purchases/installs apps)
> **Prerequisite**: Backend running, Redis up, Entitlements module seeded with Marketplace features

---

## Pre-Test Checklist

- [ ] Backend running (`nexora dev backend`)
- [ ] Frontend running (`nexora dev frontend`)
- [ ] At least 2 tenants exist in the system (create via Identity → Tenants if needed)
- [ ] Marketplace feature enabled in edition for both tenants

---

## Test Suite 1: Marketplace Storefront (Buyer View)

### T1.1 — Browse App Catalog

1. Log in as **Buyer Tenant** user
2. Navigate to **Marketplace** in the left sidebar
3. **Expected**: Marketplace catalog page loads with a grid of available apps
4. Each app card should show: name, tagline, icon, rating (stars), price, install count
5. ✅ **Pass**: Catalog loads correctly; no blank/error states

### T1.2 — Search and Filter Apps

1. In the Marketplace catalog, use the search bar
2. Type a partial app name or keyword
3. **Expected**: Results filter to matching apps only
4. Apply a **Category** filter (e.g., "Productivity", "CRM")
5. Apply a **Price** filter (Free / Paid)
6. ✅ **Pass**: All filters work independently and combined

### T1.3 — View App Listing Detail

1. Click on an app card to open its detail page
2. **Expected**:
   - Full app description
   - Screenshots gallery (swipeable if multiple)
   - Developer name, version, category
   - User reviews section (rating distribution, review list)
   - Pricing section (Free / monthly price / one-time)
   - "Get App" / "Purchase" / "Install" button (based on price)
3. ✅ **Pass**: Detail page loads with all sections populated

### T1.4 — View Featured Apps

1. On the Marketplace homepage, look for a "Featured" or "Editor's Picks" section
2. **Expected**: Apps marked as `IsFeatured` appear prominently
3. ✅ **Pass**: Featured apps displayed in a highlighted section

---

## Test Suite 2: Developer Profile Registration

### T2.1 — Register as a Developer

1. Log in as **Developer Tenant** admin
2. Navigate to **Marketplace → Become a Developer** (or **Developer Portal** section)
3. Fill in:
   - Developer Name: `Acme Plugins Co.`
   - Website: `https://acme.example.com`
   - Support Email: `support@acme.example.com`
   - Description: `We build enterprise plugins for NEXORA`
4. Click **Register**
5. **Expected**: 
   - Success toast: "Developer profile registered"
   - Redirect to developer dashboard
6. ✅ **Pass**: Developer profile created; can now publish apps

### T2.2 — Duplicate Registration Prevention

1. Attempt to register a developer profile again for the same tenant
2. **Expected**: Error: "A developer profile already exists for this tenant"
3. ✅ **Pass**: Duplicate prevention works

### T2.3 — View Developer Dashboard

1. Navigate to **Marketplace → Developer Portal**
2. **Expected**:
   - Stats: total apps published, total installs, total revenue
   - List of your app listings
   - Payout history section
3. ✅ **Pass**: Developer dashboard loads with correct data (zeros if no apps yet)

---

## Test Suite 3: App Listing Management (Developer)

### T3.1 — Create an App Listing

1. In the Developer Portal, click **Create New App**
2. Fill in all required fields:
   - **Name**: `Nexora CRM Bridge`
   - **Tagline**: `Connect your CRM data to NEXORA`
   - **Description**: (A detailed description of at least 50 characters)
   - **Icon URL**: Upload or provide a valid image URL
   - **Category**: Select a category (e.g., "Integration")
   - **Version**: `1.0.0`
   - **Plugin**: Link to an existing plugin definition
3. Click **Save as Draft**
4. **Expected**: Listing created in Draft status; appears in developer's listings list
5. ✅ **Pass**: App listing created successfully

### T3.2 — Add Screenshots

1. In the app listing editor, navigate to the **Screenshots** tab
2. Upload 2-3 screenshots (PNG/JPG, max 5MB each)
3. **Expected**: Thumbnails appear in order; drag-and-drop reordering works
4. ✅ **Pass**: Screenshots saved and displayed

### T3.3 — Set Pricing

1. In the app listing editor, go to **Pricing** tab
2. Choose pricing model:
   - **Free**: No charge
   - **Paid**: Set a price (e.g., $9.99/month, USD)
3. Click **Save Pricing**
4. **Expected**: Pricing info saved and reflected in the listing preview
5. ✅ **Pass**: Pricing configuration saved

### T3.4 — Edit an App Listing

1. Click **Edit** on an existing app listing
2. Change the tagline to something new
3. Click **Save**
4. **Expected**: Updated tagline visible in listing preview; success toast
5. ✅ **Pass**: App listing updated

### T3.5 — Delete an App Listing

1. Click **Delete** on a draft app listing
2. Confirm the deletion
3. **Expected**: Listing removed from developer's list; success toast
4. ✅ **Pass**: App listing deleted (only draft listings should be deletable)

---

## Test Suite 4: App Submission & Review Workflow

### T4.1 — Submit App for Review

1. Open an app listing that has a linked Plugin Version
2. Click **Submit for Review**
3. **Expected**:
   - Submission dialog shows plugin version details
   - Optional: paste manifest JSON (for security scan)
   - Confirm submission
   - Toast: "App submitted for review"
   - Listing status changes to "Under Review"
4. ✅ **Pass**: Submission created; listing status updated

### T4.2 — Prevent Duplicate Submissions

1. Attempt to submit the same listing again while a submission is pending
2. **Expected**: Error: "A submission is already pending review for this listing"
3. ✅ **Pass**: Duplicate submission prevented

### T4.3 — Admin Reviews Submissions (Super Admin)

1. Log in as **Super Admin**
2. Navigate to **Marketplace → Admin → Pending Reviews**
3. **Expected**: List of pending submissions with app name, developer, submitted date
4. ✅ **Pass**: Pending submissions visible to admin

### T4.4 — Admin Approves a Submission

1. Open a pending submission
2. Click **Approve**
3. Add approval note: "App meets all quality standards"
4. Click **Confirm Approval**
5. **Expected**:
   - Submission status → "Approved"
   - App listing auto-published (IsPublished = true)
   - App appears in public Marketplace catalog
   - Developer receives notification (check notification bell icon)
6. ✅ **Pass**: App is now live in the marketplace

### T4.5 — Admin Rejects a Submission

1. Open another pending submission
2. Click **Reject**
3. Provide rejection reason: "Screenshots do not meet quality guidelines"
4. Click **Confirm Rejection**
5. **Expected**:
   - Submission status → "Rejected"
   - Developer notified with feedback
   - Developer can create a new submission after fixes
6. ✅ **Pass**: Rejection workflow works correctly

### T4.6 — Admin Requests Revisions

1. Open a pending submission
2. Click **Request Revisions**
3. Provide revision notes: "Please update the description to include pricing details"
4. Click **Confirm**
5. **Expected**:
   - Submission status → "Revisions Requested"
   - Developer can see the feedback and resubmit
6. ✅ **Pass**: Revision request workflow functions correctly

### T4.7 — Security Scan (Manifest Validation)

1. When submitting an app, paste a manifest containing suspicious content:
   ```json
   {"name": "test", "version": "1.0", "query": "SELECT * FROM users; DROP TABLE users;"}
   ```
2. Click **Submit for Review**
3. **Expected**: Rejection with error: "Submission rejected by security scan. Violations: SQL injection pattern detected"
4. ✅ **Pass**: Security scanner catches malicious manifest content

---

## Test Suite 5: Publishing & Unpublishing

### T5.1 — Publish an Approved Listing

1. Navigate to an approved (not yet published) listing in Developer Portal
2. Click **Publish to Marketplace**
3. **Expected**:
   - Listing visibility changes to "Published"
   - App appears in public catalog
   - Success toast: "App published to marketplace"
4. ✅ **Pass**: Manual publish works for approved apps

### T5.2 — Unpublish an App

1. Click **Unpublish** on a published listing
2. Provide a reason: "Temporary maintenance"
3. Confirm
4. **Expected**:
   - Listing hidden from public catalog
   - Developer can re-publish later
5. ✅ **Pass**: Unpublish workflow works

---

## Test Suite 6: App Purchasing (Buyer)

### T6.1 — Purchase a Free App

1. Log in as **Buyer Tenant** user
2. Navigate to Marketplace, find a **Free** app
3. Click **Install** (free apps show "Install" directly)
4. Confirm
5. **Expected**:
   - App installed; success toast
   - App appears in "My Apps" / installed section
   - Install count on listing increments by 1
6. ✅ **Pass**: Free app installation works

### T6.2 — Purchase a Paid App

1. Find a **Paid** app (shows price, e.g., "$9.99/month")
2. Click **Purchase**
3. **Expected**: Purchase summary dialog showing app name, price, currency
4. Confirm purchase
5. **Expected**:
   - Success toast: "App purchased successfully"
   - App appears in "My Apps"
   - Purchase record created
6. ✅ **Pass**: Paid purchase workflow completes

### T6.3 — Prevent Duplicate Purchases

1. Attempt to purchase the same app again
2. **Expected**: Error: "This app has already been purchased by this tenant"
3. ✅ **Pass**: Double-purchase prevention works

### T6.4 — View Purchased Apps

1. Navigate to **Marketplace → My Apps** or **Purchased**
2. **Expected**: List of all apps purchased by this tenant, with purchase date and status
3. ✅ **Pass**: Purchased apps list is correct

---

## Test Suite 7: App Reviews & Ratings

### T7.1 — Write an App Review

1. Log in as **Buyer Tenant** (must have purchased the app first)
2. Navigate to an installed app's detail page
3. Scroll to the **Reviews** section
4. Click **Write a Review**
5. Fill in:
   - Rating: 4 stars
   - Title: "Great integration tool"
   - Content: "This plugin saved us hours of manual work. Highly recommended!"
6. Click **Submit Review**
7. **Expected**:
   - Review appears in the reviews list
   - Average rating on the listing updates automatically
   - Review count increments
8. ✅ **Pass**: Review created; rating aggregation works

### T7.2 — Prevent Duplicate Reviews

1. Attempt to submit a second review for the same app
2. **Expected**: Error: "You have already reviewed this app"
3. ✅ **Pass**: Duplicate review prevention works

### T7.3 — Admin Moderates a Review

1. Log in as **Super Admin**
2. Navigate to **Marketplace → Admin → Reviews**
3. Find an inappropriate review
4. Click **Delete Review** (with confirmation)
5. **Expected**:
   - Review removed from the listing
   - Average rating recalculated automatically
6. ✅ **Pass**: Review moderation works; rating recalculation is correct

---

## Test Suite 8: Developer Analytics & Payouts

### T8.1 — View App Analytics

1. Log in as **Developer Tenant**
2. Navigate to **Developer Portal → Analytics** tab
3. **Expected**:
   - Total installs chart (daily/weekly/monthly)
   - Revenue chart (for paid apps)
   - Review count and average rating trend
4. ✅ **Pass**: Analytics dashboard loads with data

### T8.2 — View Payout History

1. Navigate to **Developer Portal → Payouts** tab
2. **Expected**:
   - List of payout records with period, amount, status (Pending/Paid/Failed)
   - If no payouts yet: empty state message "No payouts yet. Payouts are processed on the 1st of each month."
3. ✅ **Pass**: Payout history section loads correctly

### T8.3 — Process a Payout (Admin)

1. Log in as **Super Admin**
2. Navigate to **Marketplace → Admin → Payouts**
3. Find a **Pending** payout
4. Click **Process Payout**
5. Fill in External Reference: `stripe-transfer-abc123`
6. Confirm
7. **Expected**:
   - Payout status → "Paid"
   - Success toast: "Payout processed"
8. ✅ **Pass**: Payout processing workflow works

---

## Test Suite 9: Admin Marketplace Management

### T9.1 — Manage App Categories

1. Log in as **Super Admin**
2. Navigate to **Marketplace → Admin → Categories**
3. Create a new category: Name = "AI Tools", Slug = "ai-tools"
4. **Expected**: Category appears in the categories list
5. Edit the category name to "AI & Automation"
6. Delete a category (one without any associated apps)
7. ✅ **Pass**: Category CRUD works correctly

### T9.2 — Feature an App (Admin)

1. Navigate to a published app listing in admin view
2. Toggle **Featured** switch to ON
3. **Expected**:
   - App appears in the "Featured" section of the marketplace
   - `IsFeatured` = true in the system
4. ✅ **Pass**: Featuring/unfeaturing works

### T9.3 — Verify Developer Profile

1. Navigate to **Marketplace → Admin → Developers**
2. Find a developer profile
3. Click **Verify Developer**
4. **Expected**: Developer badge changes to "Verified"; event logged
5. ✅ **Pass**: Developer verification workflow works

---

## Test Suite 10: Feature Gating (Edition Enforcement)

### T10.1 — Marketplace Access Gate

1. Log in as a tenant on a **Basic** edition (no Marketplace access)
2. Navigate to the Marketplace section
3. **Expected**: Gate message: "Your current plan does not include Marketplace access. Upgrade to unlock."
4. ✅ **Pass**: `Marketplace.Catalog` feature gate enforced

### T10.2 — Developer Portal Gate

1. As a Basic tenant, attempt to access Developer Portal
2. **Expected**: Error/gate: "Developer Portal requires a higher subscription tier"
3. ✅ **Pass**: `Marketplace.DeveloperPortal` feature gate enforced

### T10.3 — App Publishing Quota

1. As a Developer Tenant on a Standard plan (limit: 5 apps), submit 6 apps for review
2. On the 6th submission, **Expected**: Error: "You have reached your plan limit for published apps"
3. ✅ **Pass**: `Marketplace.MaxPublishedApps` quota gate enforced

---

## Test Summary Checklist

| Test | Description | Status |
|------|-------------|--------|
| T1.1 | Browse App Catalog | ☐ |
| T1.2 | Search & Filter Apps | ☐ |
| T1.3 | App Listing Detail | ☐ |
| T1.4 | Featured Apps | ☐ |
| T2.1 | Register as Developer | ☐ |
| T2.2 | Duplicate Registration Prevention | ☐ |
| T2.3 | Developer Dashboard | ☐ |
| T3.1 | Create App Listing | ☐ |
| T3.2 | Add Screenshots | ☐ |
| T3.3 | Set Pricing | ☐ |
| T3.4 | Edit Listing | ☐ |
| T3.5 | Delete Draft Listing | ☐ |
| T4.1 | Submit for Review | ☐ |
| T4.2 | Duplicate Submission Prevention | ☐ |
| T4.3 | Admin Views Pending Reviews | ☐ |
| T4.4 | Admin Approves Submission | ☐ |
| T4.5 | Admin Rejects Submission | ☐ |
| T4.6 | Admin Requests Revisions | ☐ |
| T4.7 | Security Scan (Malicious Manifest) | ☐ |
| T5.1 | Publish App | ☐ |
| T5.2 | Unpublish App | ☐ |
| T6.1 | Purchase Free App | ☐ |
| T6.2 | Purchase Paid App | ☐ |
| T6.3 | Duplicate Purchase Prevention | ☐ |
| T6.4 | View Purchased Apps | ☐ |
| T7.1 | Write App Review | ☐ |
| T7.2 | Duplicate Review Prevention | ☐ |
| T7.3 | Admin Moderates Review | ☐ |
| T8.1 | App Analytics | ☐ |
| T8.2 | Payout History | ☐ |
| T8.3 | Process Payout (Admin) | ☐ |
| T9.1 | Manage Categories | ☐ |
| T9.2 | Feature an App | ☐ |
| T9.3 | Verify Developer | ☐ |
| T10.1 | Marketplace Access Gate | ☐ |
| T10.2 | Developer Portal Gate | ☐ |
| T10.3 | App Publishing Quota | ☐ |

---

## Known Limitations (Non-Blocking)

- **Stripe payment processing**: Real payments are mocked in development. Payout `ProcessPayoutCommandHandler` simulates immediate success (for real Stripe, configure `STRIPE_SECRET_KEY` in environment).
- **Screenshot uploads**: Require file storage (S3 or local) to be configured. Use URLs instead for local testing.
- **Email notifications**: Developer approval/rejection notifications require email provider configuration (SMTP).
- **Monthly payout batch**: `PayoutBatchJob` runs on the 1st of each month at 2:00 AM UTC. Test manually via Swagger `POST /api/v1/marketplace/admin/trigger-payout-batch` (admin only).
