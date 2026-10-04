# تخصيص التسجيل

محرك الذكاء لتسجيل الخدمة الذاتية — أسئلة إعداد قابلة للتكوين مع منطق التفريع وشروط الرؤية على مستوى الخيار وقواعد توصية تعريفية تربط إجابات المستخدمين بالإصدار المناسب.

نظام تخصيص التسجيل هو محرك الذكاء في SCRIPE لتدفق التسجيل الذاتي. يحدد مسؤولو المنصة شجرة أسئلة، يحمل كل خيار إجابة وزن إشارة، وتربط قواعد التوصية التعريفية أنماط الإجابات بإصدارات محددة.

## ما هو محرك الذكاء؟

محرك الذكاء هو نظام التوصية الذي يدعم التسجيل الذاتي في SCRIPE. بدلاً من عرض جدول تسعير ثابت، يجيب المستخدمون على استبيان قصير للإعداد، ويطابق المحرك إجاباتهم مع قواعد التوصية ويقدم توصية إصدار مخصصة.

## نظرة عامة على تدفق التسجيل

تدفق التسجيل الكامل من اختيار الفئة حتى التوصية.

```mermaid
graph TD
    A["User starts signup"]
    B(["Category Selection (EditionCategory)"])
    C(["Global Onboarding Questions (Key, QuestionType)"])
    D(["Category-scoped Questions (EditionCategoryId)"])
    E["Answers stored as SignupSessionAnswer"]
    F{{"RecommendationEngine evaluates RecommendationRules"}}
    G(["Recommended Edition displayed with reason text"])
    H(["User proceeds to billing / free signup"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
```

## كيان OnboardingQuestion

يمثل كل OnboardingQuestion خطوة واحدة في تدفق الإعداد. يمكن أن تكون الأسئلة عالمية أو مقيدة بـ EditionCategory. يدعم التفريع على مستوى السؤال عبر DependsOnQuestionKey + DependsOnAnswerValue.

| Field | Type | Description |
| --- | --- | --- |
| Key | string (max 100) | Stable slug used in code and seeding, e.g. "team_size", "erp_priorities". Must be unique. |
| EditionCategoryId | Guid? | Optional FK to EditionCategory. Null = global (shown to all users). Non-null = only shown for that category. |
| QuestionType | QuestionType enum | SingleSelect (0) or MultiSelect (1). |
| MinSelections | int | Minimum number of options the user must select. Default 1. |
| MaxSelections | int | Maximum number of options the user may select. Default 1 (typically 1 for SingleSelect). |
| IsRequired | bool | Whether the question must be answered before proceeding. Default true. |
| SortOrder | int | Display order within the flow. Lower values appear first. |
| DependsOnQuestionKey | string? (max 100) | Key of a preceding question this question depends on for conditional branching. Null = always shown. |
| DependsOnAnswerValue | string? (max 200) | The answer value from the preceding question that must be selected for this question to appear. |
| LabelEn | string (max 500) | Question text displayed to the user in English. |
| LabelAr | string (max 500) | Question text displayed to the user in Arabic. |
| HintEn | string? (max 1000) | Optional helper/hint text shown beneath the question in English. |
| HintAr | string? (max 1000) | Optional helper/hint text shown beneath the question in Arabic. |
| IconKey | string? (max 100) | Lucide icon name displayed alongside the question (e.g. "users", "target"). See lucide.dev/icons. |
| IsSystem | bool | If true, this question is system-seeded and cannot be deleted by users. |

## كيان OnboardingAnswerOption

كل OnboardingAnswerOption هو خيار إجابة قابل للاختيار للسؤال. تحمل الخيارات إشارات تسجيل نقاط (SignalWeight) لمحرك التوصية وتعزيزات صلة اختيارية (RelevanceBoost).

| Field | Type | Description |
| --- | --- | --- |
| OnboardingQuestionId | Guid | FK to the parent OnboardingQuestion. |
| Value | string (max 200) | Stable slug used in scoring and branching logic, e.g. "solo", "2-10", "compliance". Unique within the same question. |
| LabelEn | string (max 500) | Primary display label in English (e.g. "Just me", "2–10 people"). |
| LabelAr | string (max 500) | Primary display label in Arabic. |
| SublabelEn | string? (max 500) | Optional secondary/descriptive label in English shown beneath the main label. |
| SublabelAr | string? (max 500) | Optional secondary/descriptive label in Arabic. |
| IconKey | string? (max 100) | Lucide icon name displayed alongside the option (e.g. "user", "users", "building-2"). |
| SortOrder | int | Display order within the option list. Lower values appear first. |
| SignalWeight | int | Integer weight contributed to the edition recommendation score when selected. Default 0 (neutral). Positive = push toward edition; negative = de-prioritize. |
| RelevanceBoost | int | Integer boost applied to this option's ranking when its visibility conditions are satisfied. Default 0. |

## شروط رؤية على مستوى الخيار

تتيح OnboardingAnswerOptionCondition التحكم الدقيق في رؤية الخيارات الفردية من جانب العميل بناءً على إجابات سابقة.

| Field | Type | Description |
| --- | --- | --- |
| AnswerOptionId | Guid | FK to the owning OnboardingAnswerOption. |
| DependsOnQuestionKey | string (max 100) | Stable Key of the preceding question whose answer this condition reacts to, e.g. "scale_healthcare". |
| MatchValuesRaw | string (max 1000) | Backing storage: comma-delimited answer values that satisfy this condition. Accessed via MatchValues computed property. |
| MatchValues | IReadOnlyList<string> (computed) | The set of answer values that trigger visibility. Condition is satisfied if the user's selected values intersect this set (AnyOf / OR semantics). |
| MatchMode | ConditionMatchMode enum | Currently only AnyOf (0) — option visible if user's selection intersects MatchValues. |

> [!NOTE]
> تتيح الشروط تخصيص خطوات التسجيل بناءً على إجابات المستخدم ونوع الحساب المختار.

## كيان SignupSessionAnswer

يحتفظ SignupSessionAnswer بإجابة كل مستخدم أثناء تسجيل جاري. يستخدم SignupSessionRef (سلسلة نصية عادية) بدلاً من FK إلى كيان SignupSession لتجنب اقتران المودلات.

| Field | Type | Description |
| --- | --- | --- |
| SignupSessionRef | string (max 256) | Ties the answer to the in-flight SignupSession by its stable Ref string. Avoids a cross-module FK while allowing grouping and resume queries. |
| QuestionKey | string (max 100) | The question this answer belongs to. Matches OnboardingQuestion.Key. |
| ValueJson | string (max 4000) | The submitted answer serialized as JSON. Single-select: "\"solo\"". Multi-select: "[\"compliance\",\"scale\"]". |
| AnsweredAt | DateTime | UTC timestamp of when the user submitted this answer. |

> [!TIP]
> تُحفظ إجابات جلسة التسجيل مشفرة ومؤقتة حتى اكتمال عملية التحقق وإنشاء الحساب بنجاح.

## كيان RecommendationRule

قواعد التوصية هي محرك المطابقة التعريفي. تحدد كل قاعدة محمول ConditionJson وإصداراً مستهدفاً وScoreBonus. تتراكم القواعد النقاط لكل إصدار مرشح — الإصدار الأعلى نقاطاً يفوز.

| Field | Type | Description |
| --- | --- | --- |
| Name | string (max 200) | Stable slug used for seeding and upsert operations, e.g. "base-solo-free", "team-compliance-ultra". |
| EditionCategoryId | Guid? | Optional scope to a specific edition category. Null = rule applies across all categories. |
| ConditionJson | string (max 4000) | JSON predicate bag matched against signup answers. Single value: {"team_size":"solo"}. Multi-value (any match): {"priorities":["compliance","security"]}. |
| RecommendedTierLevel | int? | Target tier when no specific edition is pinned. 0 = Free, 1 = Pro, 2 = Ultra, 3 = Enterprise. Null = use RecommendedEditionId instead. |
| RecommendedEditionId | Guid? | Pin recommendation to a specific edition. Takes precedence over RecommendedTierLevel when both are set. |
| ScoreBonus | int | Score added when this rule matches. Higher totals surface the edition higher in the recommendation list. |
| ReasonEn | string (max 1000) | English explanation shown to the user explaining why this edition was recommended. |
| ReasonAr | string (max 1000) | Arabic explanation shown to the user. |
| Priority | int | Tie-break evaluation order. Lower values are evaluated first. |
| IsSystem | bool | If true, this rule is system-seeded and protected from deletion in the admin UI. |

## خوارزمية التسجيل

يقيّم محرك التوصية جميع القواعد النشطة، يجمع النقاط، ويعيد الإصدار الأعلى نقاطاً مع السبب من أعلى قاعدة مطابقة أولوية.

<!-- RecommendationEngine (conceptual) -->
```csharp
// 1. Load all active RecommendationRules ordered by Priority ASC
// 2. For each rule, parse ConditionJson and match against SignupSessionAnswers
// 3. Matched rules add ScoreBonus to the candidate edition's total score
// 4. Sort editions by total score DESC
// 5. Return top edition with the highest-priority matching rule's ReasonEn/ReasonAr
```

## نقاط نهاية API

نقاط نهاية إدارة الأسئلة/القواعد تتطلب إذن entitlements.manage. نقاط نهاية التدفق والإجابات عامة — لا يلزم المصادقة أثناء التسجيل.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/onboarding/questions` | سرد جميع أسئلة التسجيل مع خياراتها وشروطها | JWT | `entitlements.manage` |
| `POST` | `/api/v1/onboarding/questions` | إنشاء سؤال تسجيل جديد مع خيارات الإجابة | JWT | `entitlements.manage` |
| `PUT` | `/api/v1/onboarding/questions/{id}` | تحديث سؤال حالي (التسمية، التلميح، الترتيب، والتفرع) | JWT | `entitlements.manage` |
| `DELETE` | `/api/v1/onboarding/questions/{id}` | حذف سؤال تسجيل غير مخصص للنظام | JWT | `entitlements.manage` |
| `GET` | `/api/v1/onboarding/flow` | الحصول على مسار التسجيل الكامل لفئة معينة (عام - يُستخدم أثناء التسجيل) | Public | -- |
| `POST` | `/api/v1/onboarding/answers` | إرسال الإجابات لخطوة من جلسة التسجيل (عام) | Public | -- |
| `GET` | `/api/v1/onboarding/recommend` | الحصول على توصية بالباقة بناءً على الإجابات المقدمة (عام) | Public | -- |
| `GET` | `/api/v1/onboarding/rules` | سرد كافة قواعد التوصية بالباقات | JWT | `entitlements.manage` |
| `POST` | `/api/v1/onboarding/rules` | إنشاء أو تحديث قاعدة توصية بواسطة الاسم التعريفي الثابت | JWT | `entitlements.manage` |

---

## See Also

- [نظرة عامة على الاستحقاقات](../../technical-docs/08-module-entitlements)
- [الإصدارات](../../technical-docs/08-module-entitlements)
- [التسجيل الذاتي وتهيئة B2B2C](../../technical-docs/03-module-identity)
- [إدارة المنصة](../../technical-docs/08-module-entitlements)

