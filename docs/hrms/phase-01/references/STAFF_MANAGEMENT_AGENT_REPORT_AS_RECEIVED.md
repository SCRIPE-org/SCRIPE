**# تقرير الحالة الراهنة لموديول إدارة الموظفين والموارد البشرية (SCRIPE HRMS / Staff Management)**

\> **\*\*الغرض من هذا التقرير:\*\*** تقديم تشريح تقني وهندسي شامل ومفصل لكل ما تم بناؤه وتطويره بالفعل في موديول **\*\*Staff Management / HRMS\*\*** في منصة SCRIPE عبر الـ Backend والـ Frontend وقواعد البيانات ومعايير الأمان والتصميم، لتمكين مهندسي الذكاء الاصطناعي (مثل ChatGPT) من استيعاب الوضع الحالي بنسبة 100% ورسم خارطة الطريق الدقيقة للانتقال به إلى **\*\*نظام إدارة موارد بشرية متكامل ومؤسسي (Full-Fledged Enterprise HRMS)\*\***.

\---

**## 1. السياق المعماري العام لمنصة SCRIPE (Architecture Context)**

تعمل منصة **\*\*SCRIPE\*\*** كـ Modular Monolith متقدم بنظام Multi-Tenant شديد الصرامة، وتتبع المبادئ التالية:

**### 1.1 تقنيات الـ Backend**

\- **\*\*Framework:\*\*** .NET 10 (C# 13).

\- **\*\*Architecture:\*\*** Clean Architecture + CQRS مدعوم بـ **\*\*AstraFlow\*\*** (Mediator).

\- **\*\*قواعد البيانات:\*\*** EF Core مع دعم التعددية الحقيقية (PostgreSQL, SQL Server, Oracle) عبر Migrations مستقلة لكل مزود.

\- **\*\*عزل المخططات (Schema Isolation):\*\*** كل موديول يمتلك Schema مستقلة تماماً داخل قاعدة البيانات (\`hrms.\*\`).

\- **\*\*المعالجة الآمنة (Result Pattern):\*\*** لا يتم استخدام Exceptions للتحكم في تدفق منطق الأعمال؛ جميع Handlers تُرجع \`Result\<T>\` أو \`Result\`.

\- **\*\*معيار الـ 3 مشاريع لكل موديول:\*\***

  1. \`Scripe.Module.Hrms.Domain\`: الكيانات الخالصة، Enums، Domain Events، وواجهات الـ Repositories (بدون أي تبعيات خارجية).

  2. \`Scripe.Module.Hrms.Application\`: CQRS Commands/Queries، الـ Handlers، الـ DTOs، FluentValidation، وواجهات الخدمات.

  3. \`Scripe.Module.Hrms.Infrastructure\`: \`HrmsDbContext\`، Entity Configurations، Repositories، Migrations، والـ Background Jobs.

\- **\*\*قاعدة منع الارتباط الفيزيائي المتقاطع (Zero Cross-Module Physical Constraints):\*\***

  - ممنوع منعاً باتاً إنشاء Foreign Key أو Navigation Property بين جداول موديول وجداول موديول آخر (مثل Identity أو Organization).

  - الربط يتم حصرياً عبر **\*\*Logical GUIDs\*\*** واستدعاء Readers / Contracts محددة.

**### 1.2 تقنيات الـ Frontend**

\- **\*\*Framework:\*\*** Next.js 15/16 مع React 19 و TypeScript.

\- **\*\*التصميم والستايل:\*\*** Tailwind CSS مهيأ بنظام توكنز دلالي مخصص (**\*\*Nexus Token System\*\***) يدعم الوضعين المظلم والفاتح (Dark/Light Mode) مع دعم كامل للغتين العربية (RTL) والإنجليزية (LTR).

\- **\*\*نمط تدفق البيانات (Strict MVVM Data Flow):\*\***

  \`View → ViewModel (Hook) → Repository → Service → IApiService → HTTP\`

\- **\*\*مكتبة المكونات القياسية:\*\*** إلزامية استخدام مكتبة المكونات المشتركة \`@core/ui/\*\` ومحرك الجداول \`@core/crud\`، وحظر استخدام عناصر HTML الخام مباشرة.

\- **\*\*إدارة الحالة:\*\*** Zustand للحالة العامة للعميل (Auth & Tenant Context)، و TanStack Query v5 للـ Server State والتخزين المؤقت.

**### 1.3 معايير الأمان وعزل المستأجرين (Security & Multi-Tenancy)**

\- **\*\*عزل المستأجرين:\*\*** جميع الكيانات تدعم \`ITenantAwareEntity\` وتخضع لـ Global Query Filter على مستوى \`TenantId\`.

\- **\*\*تشفير المعرفات (ID Encryption):\*\*** المعرفات الحقيقية (GUIDs) لا تُكشف للعميل في الـ API، بل تمر عبر \`SecureIdMapper\` و \`IdEncryptionHelper\` (AES-GCM).

\- **\*\*أمان الحقول والحجب (Field-Level Security & Audit Redaction):\*\*** حجب البيانات الحساسة عبر \`[AuditRedacted]\` ومنع استرجاع الحقول المقيدة للمستخدمين غير المصرح لهم عبر \`IRestrictedFieldsResolver\`.

\---

**## 2. ما تم بناؤه في الـ Backend (\`SCRIPE-Backend/src/Modules/Hrms\`)**

الموديول مبني بالكامل في الكود تحت اسم **\*\*Hrms\*\*** ويحتوي على الكيانات والخدمات الأساسية لإدارة طاقم العمل.

**### 2.1 كيانات النطاق (Domain Entities)**

يحتوي مجلد \`Hrms.Domain/Entities/\` على 7 كيانات رئيسية، جميعها ترث من \`AuditableEntity\<Guid>\` وتطبق \`ITenantAwareEntity\`:

\`\`\`

AuditableEntity\<Guid> (Id, CreatedAt, CreatedBy, UpdatedAt, UpdatedBy, IsDeleted, DeletedAt, RowVersion)

  ├── StaffMember (ترث من AggregateRoot\<Guid> لإطلاق Domain Events)

  ├── EmploymentRecord

  ├── StaffAssignment

  ├── StaffAvailability

  ├── StaffCompetency

  ├── Qualification

  └── Certification

\`\`\`

**#### تفاصيل الكيانات الحالية:**

1\. **\*\*\`StaffMember\` (الملف التعريفي للموظف - Aggregate Root):\*\***

   - \`TenantId\`: \`Guid?\` (معرف المستأجر).

   - \`IdentityUserId\`: \`Guid?\` (معرف مستقر اختياري للربط مع حساب مستخدم/مشرف في موديول \`Identity\` كـ Logical ID دون FK).

   - \`FirstName\`: \`string\` (\`[AuditRedacted]\` لمنع تسريب الـ PII في الـ Audit Logs).

   - \`LastName\`: \`string\` (\`[AuditRedacted]\`).

   - \`Email\`: \`string?\` (\`[AuditRedacted]\`).

   - \`JobTitle\`: \`string?\` (المسمى الوظيفي الحالي كنص حر).

   - \`IsActive\`: \`bool\` (حالة تنشيط الموظف).

   - **\*\*Domain Event:\*\*** يمتلك ميثود \`RaiseDeletedEvent()\` تطلق حدث \`EntityDeletedEvent("hrms.staff-member")\` لإخطار الموديولات الأخرى (مثل موديول الـ CustomFields والـ Scheduling) بحذف الموظف لتصفير المؤشرات المتصلة به ذرياً.

2\. **\*\*\`EmploymentRecord\` (سجل التوظيف والعقد):\*\***

   - \`StaffMemberId\`: \`string\` (المعرف المشفر/المنطقي للموظف).

   - \`EmploymentType\`: \`string\` (نوع التوظيف: مثل دوام كامل، دوام جزئي، عقد، تدريب).

   - \`StartDate\`: \`DateTime\` (تاريخ بدء العمل).

   - \`EndDate\`: \`DateTime?\` (تاريخ انتهاء العمل أو العقد، \`null\` طالما الموظف مستمر).

3\. **\*\*\`StaffAssignment\` (تكليف الموظف بوحدة تنظيمية):\*\***

   - \`StaffMemberId\`: \`string\`.

   - \`OrganizationUnitId\`: \`string\` (معرف القسم أو الفرع أو الوحدة في موديول \`OrganizationCore\` كـ Logical ID).

   - \`AssignmentType\`: \`string\` (مثل: رئيس قسم، عضو، منتدب).

   - \`ValidFrom\`: \`DateTime\` (تاريخ سريان التكليف).

   - \`ValidTo\`: \`DateTime?\` (تاريخ انتهاء التكليف).

4\. **\*\*\`StaffAvailability\` (فترات التوفر الأسبوعية):\*\***

   - مُصمم ليخدم موديول الجدولة وحجز الملاعب والأنشطة (\`Scheduling\` / \`Venue\`).

   - \`StaffMemberId\`: \`string\`.

   - \`DayOfWeek\`: \`int\` (من 0 للأحد إلى 6 للسبت).

   - \`StartTime\`: \`string\` (مثل "09:00").

   - \`EndTime\`: \`string\` (مثل "17:00").

   - \`IsAvailable\`: \`bool\`.

5\. **\*\*\`StaffCompetency\` (كفاءات ومهارات الموظف):\*\***

   - \`StaffMemberId\`: \`string\`.

   - \`CompetencyName\`: \`string\` (اسم المهارة أو الكفاءة).

   - \`Level\`: \`string\` (المستوى: مبتدئ، متوسط، خبير).

6\. **\*\*\`Qualification\` (المؤهلات العلمية والأكاديمية):\*\***

   - \`StaffMemberId\`: \`string\`.

   - \`Title\`: \`string\` (عنوان المؤهل، مثل بكالوريوس إدارة أعمال).

   - \`Institution\`: \`string?\` (الجامعة أو المؤسسة المانحة).

   - \`AwardedOn\`: \`DateTime?\` (تاريخ الحصول على المؤهل).

7\. **\*\*\`Certification\` (الشهادات والاعتمادات المهنية):\*\***

   - \`StaffMemberId\`: \`string\`.

   - \`Name\`: \`string\` (اسم الشهادة المهنية أو التدريبية).

   - \`Issuer\`: \`string?\` (الجهة المانحة).

   - \`IssuedOn\`: \`DateTime\` (تاريخ الإصدار).

   - \`ExpiresOn\`: \`DateTime?\` (تاريخ الانتهاء، \`null\` للشهادات الدائمة).

\---

**### 2.2 طبقة التطبيق (Application Layer: CQRS & AstraFlow)**

تغطي الـ 7 كيانات دورة حياة CRUD كاملة ومنظمة كالتالي:

1\. **\*\*Commands & Handlers & Validators:\*\***

   - لكل كيان من الـ 7 كيانات توجد العمليات:

     - \`Create{Entity}Command\` + \`Create{Entity}CommandHandler\` + \`Create{Entity}CommandValidator\`.

     - \`Update{Entity}Command\` + \`Update{Entity}CommandHandler\` + \`Update{Entity}CommandValidator\`.

     - \`Delete{Entity}Command\` + \`Delete{Entity}CommandHandler\`.

   - الـ Validators مكتوبة بواسطة **\*\*FluentValidation\*\*** للتحقق من سلامة المدخلات وأطوال النصوص وصحة الصيغ (مثل البريد الإلكتروني).

2\. **\*\*Queries & Handlers:\*\***

   - لكل كيان توجد استعلامات:

     - \`Get{Entity}ByIdQuery\` + Handler.

     - \`Get{Entities}Query\` (تدعم الفرز، البحث النصي عبر \`Specifications\`، والترقيم \`Pagination\`).

3\. **\*\*DTOs & Profiles:\*\***

   - \`Create{Entity}Request\`, \`Update{Entity}Request\`, \`{Entity}Response\`, \`{Entity}ListResponse\`.

4\. **\*\*خدمات التكامل والبحث المشترك (Shared Services):\*\***

   - **\*\*\`HrmsStaffLookupProvider\` (\`IEntityLookupProvider\`):\*\*** مزود مركزي يسمح للموديولات الأخرى (مثل الفواتير، الحجوزات، والأكاديميات) بالبحث عن الموظفين عبر الـ Dropdowns/Pickers.

     - يقوم بمعالجة وتوحيد البحث عن الأسماء والبريد الإلكتروني باستخدام \`ContactSearchNormalizer\`.

     - يتحقق ذاتياً من صلاحيات الحقول المقيدة (\`RestrictedFields\`) ويفشل بأمان (\`Fail Closed\`) إذا كان المستخدم محظوراً من رؤية بيانات الموظفين.

   - **\*\*\`StaffReader\` (\`IStaffReader\`):\*\*** واجهة قراءة داخلية متزامنة تمكن الموديولات الأخرى من فحص وجود الموظف وبياناته دون استدعاء HTTP.

   - **\*\*\`HrmsEntityExistenceChecker\`:\*\*** فحص وجود الكيانات في العمليات المتقاطعة.

\---

**### 2.3 طبقة البنية التحتية والبيانات (Infrastructure Layer)**

1\. **\*\*قاعدة البيانات (\`HrmsDbContext\`):\*\***

   - المخطط المخصص: \`protected override string? Schema => "hrms";\`.

   - يحتوي على جداول مستقلة للكيانات السبعة داخل مخطط \`hrms\`.

   - تطبيق \`modelBuilder.ApplyConfigurationsFromAssembly\` لضبط قيود الجداول.

   - تطبيق تلقائي لعزل المستأجرين عبر \`ApplyTenantFilters(modelBuilder)\`.

   - تدعم الترحيلات التلقائية (\`Migrations\`) لثلاثة محركات: \`PostgreSql\`, \`SqlServer\`, \`Oracle\`.

2\. **\*\*الوظائف الخلفية المستقلة (Background Jobs):\*\***

   - \`HrmsSoftDeleteCleanupJob\`: وظيفة مجدولة تعمل يومياً لتنظيف السجلات المحذوفة ناعماً (\`IsDeleted = true\`) بعد انقضاء المهلة القانونية للاحتفاظ بالبيانات (30 يوماً).

3\. **\*\*مزودات التهيئة والصلاحيات (Seeding Providers):\*\***

   - **\*\*\`HrmsMenuProvider\`:\*\***

     - يسجل مساحة عمل منفصلة في القائمة الجانبية للنظام (\`Workspace: "hrms"\`).

     - العنوان: **\*\*"Staff Management"\*\*** (بالعربية: **\*\*"إدارة الموارد البشرية"\*\***).

     - الأيقونة: \`Users\`.

     - علم الميزة المقيد: \`Hrms.Access\`.

     - يولد 7 عناصر قائمة فرعية:

       1. \`/hrms/staff-members\` (الموظفون)

       2. \`/hrms/employment-records\` (سجلات التوظيف)

       3. \`/hrms/staff-assignments\` (تكليفات الموظفين)

       4. \`/hrms/staff-competencies\` (كفاءات الموظفين)

       5. \`/hrms/qualifications\` (المؤهلات)

       6. \`/hrms/certifications\` (الشهادات)

       7. \`/hrms/staff-availabilities\` (توفر الموظفين)

   - **\*\*\`HrmsFeatureProvider\`:\*\***

     - \`Hrms.Access\`: تمكين وصول المستأجر لموديول الموظفين (Boolean).

     - \`Hrms.Enabled\`: تفعيل الوظائف (Boolean).

     - \`Hrms.Staff.MaxPerTenant\`: كوتة الحد الأقصى للموظفين المسموح إضافتهم لكل مستأجر (Numeric Quota).

   - **\*\*\`HrmsPermissionProvider\`:\*\***

     - يسجل 28 صلاحية RBAC دقيقة تغطي الإجراءات الأربعة (\`view\`, \`create\`, \`update\`, \`delete\`) لكل مورد من الموارد السبعة (مثل \`staff-members.view\`, \`staff-members.create\`, ...).

\---

**### 2.4 واجهات الـ API الخارجية (\`SCRIPE-Backend/src/Host/API/Controllers/Hrms\`)**

توجد 7 وحدات تحكم RESTful كاملة:

1\. \`StaffMembersController\` (\`/api/v1/StaffMembers\`)

2\. \`EmploymentRecordsController\` (\`/api/v1/EmploymentRecords\`)

3\. \`StaffAssignmentsController\` (\`/api/v1/StaffAssignments\`)

4\. \`StaffAvailabilitiesController\` (\`/api/v1/StaffAvailabilities\`)

5\. \`StaffCompetenciesController\` (\`/api/v1/StaffCompetencies\`)

6\. \`QualificationsController\` (\`/api/v1/Qualifications\`)

7\. \`CertificationsController\` (\`/api/v1/Certifications\`)

**\*\*المعايير المطبقة في الـ Controllers:\*\***

\- خاضعة لـ \`[Authorize]\` و \`[EnableRateLimiting("per-user")]\`.

\- محمية بصلاحيات ديناميكية \`[PermissionRequired("{resource}.{action}")]\`.

\- تلتزم بالـ Result Pattern وتترجم استجابات الفشل إلى ProblemDetails منسقة بدون تسريب Stack Traces.

\- حماية استعلامات الترقيم بسقف أقصى 100 عنصر في الصفحة لمنع إرهاق الخادم (\`pageSize = Math.Min(pageSize, 100)\`).

\---

**## 3. ما تم بناؤه في الـ Frontend (\`SCRIPE-Frontend\`)**

**### 3.1 بنية الموديول في الـ Frontend (\`src/modules/hrms/hrms/\`)**

يتبع الموديول البنية الفرعية المنعزلة (Sub-Module Pattern):

\- **\*\*حاوية حقن الاعتماديات (\`di.ts\`):\*\*** تجمع كل الـ Services والـ Repositories وتنشئها عبر \`getModuleApiService("HRMS")\`.

\- **\*\*الموديولات الفرعية المطبقة بالكامل:\*\***

  1. \`staff-member/\`

  2. \`employment-record/\`

  3. \`staff-assignment/\`

  4. \`staff-availability/\`

  5. \`staff-competency/\`

  6. \`qualification/\`

  7. \`certification/\`

\- **\*\*مجلدات هيكلية مجهزة للتوسع:\*\***

  - توجد مجلدات تم تجهيز هيكليتها مؤخراً لتقسيم الكود الوظيفي الأوسع:

    - \`employees/\`: هيكل مجلدات مجهز (Data, Domain, Presentation).

    - \`jobs/\`: هيكل مجلدات مجهز (Data, Domain, Presentation).

**### 3.2 طبقات كل موديول فرعي (Sub-Module Anatomy)**

كل موديول فرعي يضم طبقات نظيفة منفصلة بنسبة 100%:

\- **\*\*\`domain/\`:\*\***

  - \`entities/\`: أصناف TypeScript مع دوال مشتقة وميثود \`copyWith()\`.

  - \`interfaces/\`: عقود الـ Repository والـ Service.

\- **\*\*\`data/\`:\*\***

  - \`models/\`: DTOs تطابق ما يرجعه الـ Backend.

  - \`services/\`: خدمات استدعاء الـ HTTP مع ملف endpoints محلي (\`\*.endpoints.ts\`).

  - \`mappers/\`: تحويل الـ DTOs إلى Domain Entities مع حماية الـ Null Coalescing.

  - \`repositories/\`: تنفيذ الـ Repository واستدعاء الـ Services والـ Mappers.

\- **\*\*\`presentation/\`:\*\***

  - \`viewmodels/\`: React Hooks تعتمد على \`useCrudViewModel\` لتوليد جداول البيانات والتحكم في النماذج وحالات التحميل والتعديل والحذف وتجديد الـ TanStack Query Cache.

  - \`views/\`: مكونات العرض وتعتمد على \`GenericCrudView\`.

\- **\*\*\`locales/\`:\*\***

  - ملفات ترجمة مخصصة باللغتين الإنجليزية والعربية (\`.en.ts\`, \`.ar.ts\`) لكل شاشة، مع مفاتيح متطابقة للترجمات بدون وميض (Zero-flash registry).

**### 3.3 المسارات والصفحات (\`src/app/(modules)/(workspace-hrms)/hrms/\`)**

توجد مسارات مخصصة في Next.js تحت مجموعة مسار الـ workspace المعزول:

\- \`/hrms\`: صفحة الهبوط (تقوم حالياً بعمل \`redirect("/hrms/staff-members")\`).

\- \`/hrms/staff-members\`: صفحة إدارة الموظفين.

\- \`/hrms/employment-records\`: صفحة سجلات التوظيف.

\- \`/hrms/staff-assignments\`: صفحة تكليفات الأقسام.

\- \`/hrms/staff-competencies\`: صفحة المهارات والكفاءات.

\- \`/hrms/qualifications\`: صفحة المؤهلات الأكاديمية.

\- \`/hrms/certifications\`: صفحة الشهادات المهنية.

\- \`/hrms/staff-availabilities\`: صفحة فترات التوفر الأسبوعية.

جميع الصفحات محمية بـ \`ModuleErrorBoundary\` ومربوطة بأذونات النظام.

**### 3.4 معايير التصميم (Nexus Design System Compliance)**

\- **\*\*الألوان والتدرجات:\*\*** استخدام دلالي حصري لتوكنز المنصة (\`bg-nx-ground\` للمسرح العام، \`bg-nx-surface\` للبطاقات، \`border-nx-line\` للحدود الشعرية).

\- **\*\*التصميم المسطح الرصين (Card Anatomy):\*\*** البطاقات لا تحتوي على Resting Shadows (\`shadow-md\` محظورة)، ولا تدرجات لونية زائفة على الحدود.

\- **\*\*عناصر الإدخال:\*\*** استخدام كامل لـ \`@core/ui/input\`, \`@core/ui/button\`, \`@core/ui/select\`, \`@core/ui/badge\` وحظر تام لعناصر الـ HTML الافتراضية.

\---

**## 4. الفجوات الحالية والفرص للتحول إلى HRMS متكامل (Gap Analysis)**

الوضع الحالي هو **\*\*"Staff Management" (إدارة بيانات موظفين وتعاقدات أساسية)\*\***، ولكنه يفتقر إلى الركائز التشغيلية التي تجعل منه **\*\*نظام موارد بشرية متكامل (Enterprise HRMS)\*\***. إليك الفجوات الدقيقة التي تحتاج إلى بناء وتطوير:

**### 4.1 الهيكل التنظيمي وإدارة الوظائف (Organizational & Job Architecture)**

\- **\*\*الوضع الحالي:\*\*** المسمى الوظيفي \`JobTitle\` هو مجرد نص حر في جدول الموظف، والتكليف بالقسم \`StaffAssignment\` يكتفي بتخزين \`OrganizationUnitId\` كنص.

\- **\*\*المطلوب للتحول إلى HRMS:\*\***

  - كيان **\*\*الدرجات الوظيفية (\`JobGrade\` / \`JobBand\`):\*\*** الرتب الوظيفية، نطاقات الرواتب، وسنوات الخبرة المطلوبة.

  - كيان **\*\*توصيف الوظائف (\`JobDefinition\` / \`JobPosition\`):\*\*** الوصف الوظيفي المعتمد، المهارات المطلوبة، والدرجة المرتبطة بها.

  - **\*\*مخطط الهيكل الإداري (Org Chart & Reporting Lines):\*\*** علاقة المدير المباشر (\`ReportsToStaffId\` / \`ManagerId\`) لتحديد شجرة التسلسل الإداري وسير الموافقات (Approval Workflows).

**### 4.2 إدارة الإجازات والغياب (Leave & Attendance Management)**

\- **\*\*الوضع الحالي:\*\*** يوجد فقط جدول فترات التوفر الأسبوعي \`StaffAvailability\` (وهو موجه لجدولة ملاعب وفترات تدريب). لا يوجد نظام إجازات على الإطلاق.

\- **\*\*المطلوب للتحول إلى HRMS:\*\***

  - **\*\*أنواع الإجازات (\`LeaveType\`):\*\*** سنوية، مرضية، طارئة، غير مدفوعة، إجازة وضع، إلخ.

  - **\*\*أرصدة الإجازات (\`LeaveBalance\` / \`LeavePolicy\`):\*\*** تحديد الرصيد السنوي وترحيل الإجازات واحتساب الاستحقاق شهرياً.

  - **\*\*طلبات الإجازة وسير الموافقات (\`LeaveRequest\`):\*\*** تقديم الطلب من الموظف، وموافقة/رفض المدير المباشر أو الـ HR مع تتبع دورة الاعتماد.

  - **\*\*سجلات الحضور والانصراف (\`AttendanceRecord\`):\*\*** تسجيل أوقات الدخول والخروج اليومية، ساعات العمل الفعلية، ساعات التأخير، والعمل الإضافي (Overtime).

**### 4.3 الرواتب ومسيرات الأجور (Payroll & Compensation)**

\- **\*\*الوضع الحالي:\*\*** لا توجد أي بيانات مالية أو رواتب في موديول Hrms الحالي.

\- **\*\*المطلوب للتحول إلى HRMS:\*\***

  - **\*\*هيكل الراتب (\`SalaryStructure\` / \`Compensation\`):\*\*** الراتب الأساسي، بدل السكن، بدل النقل، البدلات الخاصة.

  - **\*\*بنود الاستحقاقات والاستقطاعات (\`PayrollItem\` / \`Deduction\`):\*\*** التأمينات الاجتماعية/الضرائب، الجزاءات، السلف، والمكافآت.

  - **\*\*مسير الرواتب الشهري (\`PayrollRun\` / \`Payslip\`):\*\*** توليد كشوف الرواتب الشهرية لكل موظف، اعتماد المسير، وإصدار قسائم الراتب (Payslips) مع إمكانية التصدير (PDF / Excel).

**### 4.4 إدارة الوثائق ومسوغات التعيين (Employee Documents & Compliance)**

\- **\*\*الوضع الحالي:\*\*** توجد جداول للمؤهلات والشهادات كنصوص، ولكن لا يوجد نظام لرفع وحفظ المستندات الرسمية المرفقة بها.

\- **\*\*المطلوب للتحول إلى HRMS:\*\***

  - كيان **\*\*مستندات الموظف (\`EmployeeDocument\`):\*\*** (الهوية الوطنية/الإقامة، جواز السفر، عقد العمل الموقع، الشهادات الصحية).

  - التكامل مع موديول الـ Media/Storage لرفع الملفات مع تحديد MIME Types المسموحة.

  - نظام **\*\*تنبيهات انتهاء الصلاحية (\`DocumentExpiryTracker\`):\*\*** رصد مواعيد انتهاء الإقامات، العقود، أو الرخص وتنبيه الـ HR قبل انتهائها بـ 30/60 يوماً.

**### 4.5 بوابة الخدمة الذاتية للموظفين والمديرين (Employee Self-Service - ESS / MSS)**

\- **\*\*الوضع الحالي:\*\*** الشاشات الموجودة موجهة لمسؤول النظام (Admin CRUD Views) فقط.

\- **\*\*المطلوب للتحول إلى HRMS:\*\***

  - **\*\*بوابة الموظف (My Portal / ESS):\*\*** شاشة تتيح للموظف المسجل الدخول عبر \`IdentityUserId\`:

    - رؤية رصيد إجازاته وتقديم طلب جديد.

    - تحميل قسيمة الراتب الخاصة به (Payslip).

    - تحديث بيانات الاتصال في حالات الطوارئ.

  - **\*\*بوابة المدير (Manager Self-Service - MSS):\*\*** شاشة تتيح للمدير المباشر:

    - رؤية أعضاء فريقه المباشرين وحالة حضورهم.

    - الموافقة الفورية على طلبات الإجازات والأذونات.

**### 4.6 لوحة القيادة والمؤشرات التحليلية (HR Analytics & Dashboard)**

\- **\*\*الوضع الحالي:\*\*** رابط \`/hrms\` يوجه فوراً إلى قائمة الموظفين ولا توجد شاشة رئيسية لمؤشرات الأداء.

\- **\*\*المطلوب للتحول إلى HRMS:\*\***

  - لوحة تحكم ذكية وشاملة (\`HRMS Command Center / Dashboard\`):

    - إجمالي القوة العاملة (Total Headcount) ومعدل النمو.

    - توزيع الموظفين حسب الأقسام ونوع العقود.

    - نسبة الحضور اليومي والغياب.

    - تنبيهات العقود والوثائق التي قاربت على الانتهاء.

    - طلبات الإجازات المعلقة التي تنتظر الاعتماد.

\---

**## 5. الخلاصة التقنية والخطوات المقترحة للتطوير**

موديول **\*\*Hrms\*\*** في منصة SCRIPE يمتلك بالفعل أساساً معمارياً ممتازاً وقوياً جداً (Clean Architecture, Multi-Tenant Isolation, CQRS, Dual-Mode Persistence, FluentValidation, Nexus UI Components). 

**\*\*للبدء في تطويره وتحويله لنظام متكامل، يُنصح بترتيب الأولويات مع ChatGPT كالتالي:\*\***

1\. **\*\*المرحلة الأولى (الهيكل الإداري والوظائف):\*\*** بناء كيانات \`JobDefinition\` و \`JobGrade\` وربط الموظف بمديره المباشر (\`ReportsToStaffId\`).

2\. **\*\*المرحلة الثانية (الإجازات وسير العمل):\*\*** بناء موديول الإجازات (\`LeaveTypes\`, \`LeaveBalances\`, \`LeaveRequests\` مع دورة موافقة بسيطة).

3\. **\*\*المرحلة الثالثة (لوحة القيادة - HR Dashboard):\*\*** استبدال التحويل المباشر في صفحة \`/hrms\` بشاشة Command Center تفاعلية تعرض بطاقات إحصائيات و KPI Widgets وفق معايير Nexus Tokens.

4\. **\*\*المرحلة الرابعة (الرواتب ومسوغات التعيين):\*\*** إضافة تراكيب الرواتب ومستندات الموظفين تدريجياً.