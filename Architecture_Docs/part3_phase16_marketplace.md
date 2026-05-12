# Phase 16: Module Marketplace — Detailed Design

> **Goal**: Build a full Shopify App Store-style marketplace where developers publish plugins and tenants discover/install them.
> **Dependency**: Phase 15 (Plugin Architecture)
> **Size**: XL

---

## 1. Overview

The Marketplace is the **commercial layer** on top of the Plugin Architecture. It adds discovery, trust (review pipeline), monetization, and developer tooling.

### Key Actors

| Actor | Can Do |
|---|---|
| **Platform Admin** | Review/approve/reject apps, manage categories, set commission rates, suspend apps |
| **Developer** (tenant with `Marketplace.DeveloperPortal` feature) | Register as developer, submit apps, manage listings, view analytics, receive payouts |
| **Tenant Admin** | Browse marketplace, install/uninstall apps, rate/review, manage subscriptions |
| **End User** | Use installed plugin features (no marketplace access) |

---

## 2. Backend Architecture

### 2.1 New Module: Marketplace

```
src/Modules/Marketplace/
├── Marketplace.Domain/
│   ├── Entities/
│   │   ├── DeveloperProfile.cs          # Developer registration (linked to Tenant)
│   │   ├── AppListing.cs                # Marketplace listing (wraps PluginDefinition)
│   │   ├── AppCategory.cs               # Category taxonomy (Productivity, CRM, Finance, etc.)
│   │   ├── AppCategoryMapping.cs        # Many-to-many: listing ↔ categories
│   │   ├── AppScreenshot.cs             # Screenshots for listing page
│   │   ├── AppReview.cs                 # Tenant reviews + ratings (1-5 stars)
│   │   ├── AppReviewReply.cs            # Developer replies to reviews
│   │   ├── AppSubmission.cs             # Submission for review (links to PluginVersion)
│   │   ├── AppReviewTask.cs             # Review pipeline task (assigned to reviewer)
│   │   ├── AppPricing.cs                # Pricing model (free/paid/freemium/per-seat)
│   │   ├── AppPurchase.cs               # Per-tenant purchase record (links to billing)
│   │   ├── DeveloperPayout.cs           # Revenue payout record
│   │   └── AppInstallCount.cs           # Daily install count aggregation
│   ├── Enums/
│   │   ├── SubmissionStatus.cs          # Submitted, InAutomatedScan, InManualReview, Approved, Rejected, Revisions
│   │   ├── PricingModel.cs              # Free, Paid, Freemium, PerSeat, UsageBased
│   │   ├── ReviewTaskStatus.cs          # Pending, InProgress, Approved, Rejected, Escalated
│   │   └── PayoutStatus.cs             # Pending, Processing, Paid, Failed
│   ├── Events/
│   │   ├── AppSubmittedEvent.cs
│   │   ├── AppApprovedEvent.cs
│   │   ├── AppRejectedEvent.cs
│   │   ├── AppPublishedEvent.cs
│   │   ├── AppPurchasedEvent.cs
│   │   └── PayoutProcessedEvent.cs
│   ├── Interfaces/
│   │   ├── IDeveloperProfileRepository.cs
│   │   ├── IAppListingRepository.cs
│   │   ├── IAppSubmissionRepository.cs
│   │   ├── IAppReviewRepository.cs
│   │   ├── IAppPurchaseRepository.cs
│   │   └── IDeveloperPayoutRepository.cs
│   └── Specifications/
│       ├── ListingsByCategorySpec.cs
│       ├── ListingsBySearchSpec.cs
│       ├── PendingSubmissionsSpec.cs
│       └── DeveloperListingsSpec.cs
│
├── Marketplace.Application/
│   ├── Commands/
│   │   ├── Developer/
│   │   │   ├── RegisterDeveloper/        # Tenant registers as developer
│   │   │   └── UpdateDeveloperProfile/
│   │   ├── Submission/
│   │   │   ├── SubmitApp/                # Developer submits app for review
│   │   │   ├── UpdateSubmission/         # Fix issues flagged in review
│   │   │   └── WithdrawSubmission/
│   │   ├── Review/
│   │   │   ├── AssignReviewer/           # Admin assigns reviewer
│   │   │   ├── ApproveSubmission/        # Reviewer approves
│   │   │   ├── RejectSubmission/         # Reviewer rejects with feedback
│   │   │   ├── RequestRevisions/         # Reviewer requests changes
│   │   │   └── EscalateSubmission/       # Escalate to senior reviewer
│   │   ├── Listing/
│   │   │   ├── PublishListing/           # Make approved app public
│   │   │   ├── UnpublishListing/         # Take down listing
│   │   │   ├── UpdateListing/            # Update screenshots, description
│   │   │   ├── SuspendListing/           # Admin suspends for policy violation
│   │   │   └── DeprecateListing/         # Mark as deprecated
│   │   ├── Purchase/
│   │   │   ├── PurchaseApp/              # Tenant purchases paid app
│   │   │   ├── CancelAppSubscription/
│   │   │   └── RefundPurchase/
│   │   ├── Reviews/
│   │   │   ├── CreateReview/             # Tenant submits review
│   │   │   ├── UpdateReview/
│   │   │   ├── DeleteReview/
│   │   │   └── ReplyToReview/            # Developer replies
│   │   └── Payout/
│   │       ├── ProcessPayouts/           # Admin triggers payout batch
│   │       └── MarkPayoutComplete/
│   ├── Queries/
│   │   ├── GetMarketplaceCatalog/        # Public catalog with filters
│   │   ├── GetListingDetails/            # Full listing page data
│   │   ├── GetListingReviews/            # Paginated reviews
│   │   ├── GetDeveloperDashboard/        # Developer's apps + stats
│   │   ├── GetDeveloperAnalytics/        # Install counts, revenue, usage
│   │   ├── GetPendingSubmissions/        # Admin: review queue
│   │   ├── GetSubmissionDetails/         # Admin: review a specific submission
│   │   ├── GetCategories/               # Category list
│   │   ├── GetFeaturedApps/             # Curated featured apps
│   │   └── GetRevenueReport/            # Platform revenue from marketplace
│   ├── DTOs/ (Response and Request DTOs for all above)
│   ├── Mapping/
│   │   └── MarketplaceMappingProfile.cs
│   ├── Services/
│   │   ├── AutomatedSecurityScanner.cs   # Static analysis of plugin manifest + code
│   │   └── RevenueCalculator.cs          # Commission calculation
│   └── DependencyInjection.cs
│
└── Marketplace.Infrastructure/
    ├── Persistence/
    │   ├── MarketplaceDbContext.cs
    │   ├── EntityConfigurations/ (all entities configured)
    │   └── Repositories/ (all repository implementations)
    ├── BackgroundJobs/
    │   ├── PayoutBatchJob.cs             # Monthly payout processing
    │   ├── InstallCountAggregationJob.cs # Daily install count rollup
    │   ├── StaleSubmissionReminderJob.cs  # Remind reviewers of old submissions
    │   └── MarketplaceSoftDeleteCleanupJob.cs
    ├── Providers/
    │   ├── MarketplaceMenuProvider.cs
    │   └── MarketplacePermissionProvider.cs
    └── DependencyInjection.cs
```

### 2.2 Review Pipeline

```
Developer submits app
    ↓
[1] Automated Security Scan (instant)
    - Manifest validation (required fields, valid URLs)
    - Permission scope analysis (flags overly broad permissions)
    - CSP compliance check (for Tier 2 frontend URLs)
    - Known vulnerability scan (dependency check)
    ↓ PASS → proceeds | FAIL → auto-reject with details
[2] Queued for Manual Review
    - Assigned to reviewer (round-robin or manual assignment)
    - 48-hour SLA target
    ↓
[3] Manual Review Checklist
    - [ ] Plugin functionality matches description
    - [ ] No malicious behavior detected
    - [ ] Permissions are justified and minimal
    - [ ] UI quality meets NEXORA standards
    - [ ] Error handling is robust
    - [ ] i18n support (EN/AR minimum)
    - [ ] Pricing is clearly communicated
    ↓ APPROVE → published | REJECT → feedback sent | REVISIONS → developer notified
[4] Published to Marketplace
```

### 2.3 Monetization Model

| Model | How It Works | NEXORA Commission |
|---|---|---|
| **Free** | No charge, developer gets exposure | 0% |
| **Paid (one-time)** | Tenant pays once for permanent access | Configurable (default 20%) |
| **Subscription** | Monthly/yearly recurring via existing billing engine | Configurable (default 20%) |
| **Freemium** | Free tier + paid upgrade within plugin | Commission on paid tier only |
| **Per-Seat** | Price × number of users in tenant | Configurable (default 20%) |
| **Usage-Based** | Metered by API calls or data volume | Configurable (default 20%) |

Revenue flow:
```
Tenant pays → Stripe → NEXORA receives full amount
                         ↓
              Commission deducted (configurable %)
                         ↓
              Developer payout via Stripe Connect (monthly batch)
```

---

## 3. Frontend Architecture

### 3.1 Frontend Module: Marketplace

```
src/modules/marketplace/
├── index.ts
├── di.ts
└── src/
    ├── domain/entities/         # AppListing, DeveloperProfile, AppReview, etc.
    ├── domain/interfaces/
    ├── data/services/
    ├── data/repositories/
    ├── data/mappers/
    ├── data/models/
    └── presentation/
        ├── viewmodels/
        │   ├── useMarketplaceBrowseViewModel.ts    # Catalog browsing
        │   ├── useListingDetailViewModel.ts         # Single app page
        │   ├── useDeveloperDashboardViewModel.ts    # Developer's apps
        │   ├── useDeveloperAnalyticsViewModel.ts    # Developer stats
        │   ├── useSubmissionViewModel.ts            # Submit app flow
        │   ├── useReviewQueueViewModel.ts           # Admin review queue
        │   └── useReviewDetailViewModel.ts          # Admin review single app
        ├── views/
        │   ├── MarketplaceBrowseView.tsx             # App store grid
        │   ├── ListingDetailView.tsx                 # Full app page
        │   ├── DeveloperDashboardView.tsx            # Developer portal
        │   ├── DeveloperAnalyticsView.tsx            # Charts and stats
        │   ├── SubmitAppView.tsx                     # Multi-step submission wizard
        │   ├── ReviewQueueView.tsx                   # Admin: pending reviews table
        │   └── ReviewDetailView.tsx                  # Admin: review with checklist
        └── components/
            ├── AppCard.tsx                           # Grid card (icon, name, rating, price)
            ├── AppScreenshotCarousel.tsx             # Screenshot gallery
            ├── AppReviewList.tsx                      # Reviews with ratings
            ├── AppPricingBadge.tsx                    # Free / $X/mo / etc.
            ├── AppCategoryFilter.tsx                  # Category sidebar
            ├── InstallButton.tsx                      # Install with permission consent
            ├── DeveloperBadge.tsx                     # Verified developer badge
            ├── ReviewChecklist.tsx                    # Admin review checklist UI
            └── RevenueChart.tsx                       # Developer revenue chart
```

### 3.2 Marketplace Browse UI Design

```
┌──────────────────────────────────────────────────────────────┐
│  🏪 NEXORA Marketplace                        [Search...]   │
├──────────────────────────────────────────────────────────────┤
│  Featured Apps ★                                             │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐          │
│  │  📊 BI  │ │  📞 CRM │ │  📧 Mail│ │  📋 PM  │          │
│  │  Pro    │ │  Dialer │ │  Hub    │ │  Board  │          │
│  │  ★★★★☆ │ │  ★★★★★ │ │  ★★★★☆ │ │  ★★★☆☆ │          │
│  │  Free   │ │  $9/mo  │ │  $5/mo  │ │  Free   │          │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘          │
├──────┬───────────────────────────────────────────────────────┤
│ Cat. │  All Apps (showing 1-20 of 156)    [Sort: Popular ▼] │
│──────│                                                       │
│ All  │  ┌─────────┐ ┌─────────┐ ┌─────────┐               │
│ CRM  │  │ App Card│ │ App Card│ │ App Card│               │
│ HR   │  │         │ │         │ │         │               │
│ Fin  │  └─────────┘ └─────────┘ └─────────┘               │
│ Dev  │  ┌─────────┐ ┌─────────┐ ┌─────────┐               │
│ Comm │  │ App Card│ │ App Card│ │ App Card│               │
│ ...  │  └─────────┘ └─────────┘ └─────────┘               │
└──────┴───────────────────────────────────────────────────────┘
```

---

## 4. Sub-Phases

### Phase 16A: Marketplace Domain & Infrastructure
- All domain entities, enums, events, interfaces, specifications
- MarketplaceDbContext, configurations, repositories
- Migrations
- **Verify**: `nexora build backend` — 0 errors

### Phase 16B: Developer Portal Backend
- Developer registration, profile management
- App submission pipeline (submit, update, withdraw)
- Automated security scanner
- **Verify**: Build + unit tests

### Phase 16C: Review Pipeline Backend
- Reviewer assignment, approve/reject/request-revisions/escalate
- Review checklist enforcement
- SLA tracking (48-hour target)
- Notification events for developers
- **Verify**: Build + integration tests

### Phase 16D: Monetization & Billing
- Pricing models (free/paid/subscription/freemium/per-seat/usage)
- Purchase commands, Stripe Connect integration for developer payouts
- Revenue calculation with configurable commission
- Payout batch processing job
- **Verify**: Build + Stripe test mode verification

### Phase 16E: Frontend Marketplace
- Marketplace browse view (catalog grid, search, filters, categories)
- Listing detail view (screenshots, description, reviews, pricing, install button)
- Developer dashboard + analytics views
- App submission wizard (multi-step)
- Admin review queue + review detail views
- **Verify**: `nexora build frontend` — 0 errors

---

## 5. Permissions

```
Marketplace.Catalog.View
Marketplace.Catalog.Install
Marketplace.Catalog.Purchase
Marketplace.Reviews.Create
Marketplace.Reviews.Manage
Marketplace.Developer.Register
Marketplace.Developer.Submit
Marketplace.Developer.ManageListings
Marketplace.Developer.ViewAnalytics
Marketplace.Admin.ReviewQueue
Marketplace.Admin.ApproveReject
Marketplace.Admin.ManageCategories
Marketplace.Admin.ManagePayouts
Marketplace.Admin.SuspendApps
Marketplace.Admin.ViewRevenue
```

---

> **This is Part 3 of 8. Proceed to Part 4 (Phase 17: Workflow Engine) next.**
