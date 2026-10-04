# التقييمات والمراجعات

AppReview وAppReviewReply وAppReviewTask — الكيانات الثلاثة التي تُشغّل تقييمات المستخدمين وردود المطورين وخط أنابيب مراجعة إرسال المسؤول.

يخدم نظام المراجعة غرضين: تقييمات المستخدمين ومراجعات النصوص التي تظهر على صفحات القوائم، وخط أنابيب مراجعة المسؤول الذي يتحكم في الإصدارات الجديدة قبل النشر.

## كيان AppReview

يمثل تقييماً ومراجعة يُرسلها المستخدم لقائمة تطبيق. يمكن لكل مستخدم مستأجر ترك مراجعة واحدة لكل تطبيق. تتضمن المراجعات تقييماً من 1 إلى 5 نجوم ومحتوى نصي اختياري. يمكن للمطورين الرد عبر AppReviewReply.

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
> يمكن لكل مستخدم (UserId) إرسال AppReview واحدة لكل AppListing. قيد فريد على (AppListingId، UserId) يُطبّق ذلك على مستوى قاعدة البيانات. تحديث مراجعة يُعيد حساب AverageRating على AppListing الأصل.

## كيان AppReviewReply

يمثل رد المطور على مراجعة مستخدم لقائمة تطبيقه. يمكن أن تحتوي كل مراجعة على رد واحد فقط من المطور.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| AppReviewId | Guid | FK to the review being replied to |
| Content | string | Text content of the developer's response |

## كيان AppReviewTask

يمثل مهمة مراجعة مسؤول مُعيَّنة لتقييم إرسال تطبيق. يتتبع المراجع المُعيَّن والحالة الحالية للمراجعة (Pending → InProgress → Approved/Rejected/Escalated) والتغذية الراجعة المقدمة للمطور خلال عملية المراجعة.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| AppSubmissionId | Guid | FK to the submission being reviewed |
| AssignedToUserId | Guid? | Admin user ID assigned to review this submission (null = unassigned) |
| Status | ReviewTaskStatus | Current status (Pending, InProgress, Approved, Rejected, Escalated) |
| Feedback | string | Reviewer's feedback message sent to the developer |

## خط أنابيب مراجعة الإرسال

يمر كل إرسال إصدار تطبيق عبر مسح آلي يتبعه مراجعة يدوية من المسؤول قبل أن يمكن نشره في المتجر.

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

- [قوائم التطبيقات والصور](../../technical-docs/20-module-marketplace)
- [بوابة المطور](../../technical-docs/20-module-marketplace)
- [نظرة عامة على السوق](../../technical-docs/20-module-marketplace)

