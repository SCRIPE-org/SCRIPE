# SCRIPE CRM — Comprehensive Conversation & Design Handoff

**As of:** 2026-10-08, Cairo local date.  
**Purpose:** انتقال إلى شات جديد بدون فقد القرارات، والسياق، وشغل Figma، والمشاكل، وطريقة التعامل مع المستخدم.

## اقرأ بالترتيب

1. `00_START_HERE/NEW_CHAT_OPENING_MESSAGE_AR.md` — الرسالة المقترحة لفتح المحادثة الجديدة.
2. `00_START_HERE/EXECUTIVE_CONTEXT_AR.md` — خريطة مختصرة للسياق والحالة.
3. `01_SESSION_CONTEXT/DETAILED_CONVERSATION_RECONSTRUCTION_AR.md` — تفاصيل نقاشات المستخدم وقراراته وتفضيلاته وتسلسل العمل.
4. `02_FIGMA_DESIGN/CURRENT_FIGMA_DEEP_HANDOFF_AR.md` — آخر حالة LIVE على Figma، كل صفحة، كل مكون، إصلاحات، نتائج QA، وما ينقص.
5. `02_FIGMA_DESIGN/FIGMA_INVENTORY.json` — معرفات الروابط/الصفحات/الشاشات/الـComponent families قابلة للقراءة آليًا.
6. `03_PRODUCT_AND_ARCHITECTURE/CRM_PARTY_BOUNDARIES_DECISIONS_AND_GAPS_AR.md` — اتجاه المنتج وBoundary Rules والقرارات المفتوحة.
7. `03_PRODUCT_AND_ARCHITECTURE/SOURCE_PRECEDENCE_AND_CONFLICTS_AR.md` — تحديد المصدر الأحدث ودرجة الثقة، والتعارضات.
8. `01_SESSION_CONTEXT/NEXT_ACTIONS_AND_ACCEPTANCE_GATES_AR.md` — الأعمال التالية ومعايير قبولها.
9. `01_SESSION_CONTEXT/RELIABILITY_AND_COVERAGE_NOTE_AR.md` — حدود التغطية وملفات المصدر.

## الوصول إلى Figma

- **Figma current file:** https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug
- آخر حالة تصميم موجودة **داخل Figma نفسه**، وليس ملف `.fig` محلي داخل هذا الـZIP. استخدم Figma connector لفتح كل Node live قبل أي تعديل.
- الصفحة الأولى: `01 — CRM • Production Visual Screens` وبها 12 شاشات Desktop.
- ثم Library، Forms & Dialogs، 3 Mobile Key Flows، 4 Data States، ثم صفحات أرشيف.

## التغطية: مهم جدًا

هذا **Context Reconstruction + Source/Evidence Bundle**، **وليس export حرفيًا لكل رسالة**. واجهة هذه المحادثة توفر بعض مقتطفات من محادثات طويلة ومُلخصات، وبعض الرسائل القديمة غير متاحة نصيًا بالكامل. لذلك لا يمكن صدقًا القول إنه يحتوي كل كلمة من كل رسالة سابقة. المحتوى الموثق أدناه يضم كل ما أمكن استرجاعه بشكل موثوق، ومعه ملفات المصادر الأصلية ومراجع الصور وروابط الـLive Figma التي تسمح للشات الجديد باستكمال التفاصيل. لا تحول استنتاجًا أو UI mockup إلى قرار product نهائي.

## نوع الأدلة المستخدم في الـPack

- `CONFIRMED_LIVE_FIGMA`: فُحص أو تعدّل داخل Figma في هذه المحادثة، وعليه معرف شاشة أو Component.
- `USER_DIRECT`: هدف/توجيه صريح من المستخدم في المحادثة.
- `DOCUMENT_PROPOSED`: وثيقة مقترحات في المرفقات — تحتاج signoff حتى لو شكلها احترافي.
- `DOCUMENT_AS_BUILT_STATIC`: Audit للكود سابق؛ **ليس** proof لحالة الكود الحالية ولا تشغيل الإنتاج.
- `HISTORICAL_CONTEXT`: ملخص/وثيقة أقدم، لا تسبق الجديد ولا تتفوق على الكود الحالي.
- `OPEN_QUESTION`: لم يتم حسمه أو يحتاج تحقق.

## لا تبدأ من الصفر

هدف المستخدم الحالي **استكمال احترافية تصميم SCRIPE CRM في Figma** وليس الرجوع لنقاشات معمارية نظرية أو إعادة كتابة كل المشروع. راجع الملف الموجود، واطلع على تفاصيل هذا الـPack، ثم قدم إصلاحات مرئية حقيقية ومتحقق منها دون الإفساد أو الـoverengineering.
