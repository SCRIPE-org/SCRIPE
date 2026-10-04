# 应用评级与审核反馈

AppReview、AppReviewReply 与 AppReviewTask：用户五星评级反馈、开发者官方回复与工单审核。

The review system serves two purposes: user-facing ratings and text reviews that appear on listing pages, and the admin review pipeline that gates new app versions before publication.

## 应用评级与审核反馈 — AppReview Entity

Represents a user-submitted rating and review for an app listing. Each tenant user can leave one review per app. Reviews include a 1–5 star rating and optional text content. Developers can reply via AppReviewReply.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| AppListingId | Guid | FK to the app listing being reviewed |
| TenantId | Guid | Tenant that the reviewing user belongs to |
| UserId | Guid | User who authored this review |
| Rating | int | Star rating from 1 (worst) to 5 (best) |
| Title | string | Headline / title of the review (e.g. "Great plugin!") |
| Content | string | Detailed review text body |

> [!NOTE]
> Each user (UserId) can submit at most one AppReview per AppListing. A unique constraint on (AppListingId, UserId) enforces this at the database level. Updating a review recalculates AverageRating on the parent AppListing.

## 应用评级与审核反馈 — AppReviewReply Entity

Represents a developer's reply to a user review on their app listing. Each review can have at most one reply from the developer.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| AppReviewId | Guid | FK to the review being replied to |
| Content | string | Text content of the developer's response |

## 应用评级与审核反馈 — AppReviewTask Entity

Represents an admin review task assigned to evaluate an app submission. Tracks the assigned reviewer, current review status (Pending → InProgress → Approved/Rejected/Escalated), and feedback provided to the developer during the review process.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| AppSubmissionId | Guid | FK to the submission being reviewed |
| AssignedToUserId | Guid? | Admin user ID assigned to review this submission (null = unassigned) |
| Status | ReviewTaskStatus | Current status (Pending, InProgress, Approved, Rejected, Escalated) |
| Feedback | string | Reviewer's feedback message sent to the developer |

## 应用评级与审核反馈 — Submission Review Pipeline

Every app version submission passes through an automated scan followed by manual admin review before it can be published to the storefront.

```mermaid
graph TD
    submitted["Submission Created"]
    auto(["Automated Scan"])
    task{{"Review Task Assigned"}}
    inprog{{"In Progress"}}
    approved(["Approved → Published"])
    rejected["Rejected → Feedback"]
    escalated["Escalated"]
    submitted -->|"automated scan"| auto
    auto -->|"passes scan"| task
    task -->|"admin assigned"| inprog
    inprog -->|"all checks pass"| approved
    inprog -->|"issues found"| rejected
    inprog -->|"needs senior review"| escalated
```

---

## See Also

- [应用上架展示与多媒体画廊](../../technical-docs/20-module-marketplace)
- [开发者门户](../../technical-docs/20-module-marketplace)
- [应用市场总览](../../technical-docs/20-module-marketplace)

