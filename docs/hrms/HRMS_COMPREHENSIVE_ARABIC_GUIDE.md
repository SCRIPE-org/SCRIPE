# الدليل الشامل والمعماري لنظام إدارة الموارد البشرية وشؤون الموظفين (SCRIPE HRMS)
> **Staff & Human Resource Management System (HRMS) — Architectural & Domain Reference**  
> **الإصدار:** 2026 Enterprise Edition  
> **النطاق:** المراحل من 01 إلى 06 كاملة (Staff Profiles, Organization, Lifecycle, Contracts, Attendance, Leaves, Compensation & Egyptian Payroll 2026)

---

## فهرس المحتويات
1. [المقدمة والرؤية المعمارية للموديول](#1-المقدمة-والرؤية-المعمارية-للموديول)
2. [العزل والحدود البرمجية وقاعدة البيانات (Schema Isolation)](#2-العزل-والحدود-البرمجية-وقاعدة-البيانات-schema-isolation)
3. [الأقسام والوظائف والهيكل التنظيمي (Organization & Job Architecture)](#3-الأقسام-والوظائف-والهيكل-التنظيمي-organization--job-architecture)
4. [دليل وسجلات الموظفين ودورة الحياة (Employee Directory & Lifecycle)](#4-دليل-وسجلات-الموظفين-ودورة-الحياة-employee-directory--lifecycle)
5. [العقود والبيانات الشخصية والوثائق الرسمية (Contracts, PII & Documents)](#5-العقود-والبيانات-الشخصية-والوثائق-الرسمية-contracts-pii--documents)
6. [نظام مواعيد العمل والمناوبات (Schedules & Shift Templates)](#6-نظام-مواعيد-العمل-والمناوبات-schedules--shift-templates)
7. [تسجيل ومتابعة الحضور والانصراف (Attendance Tracking & Time Capture)](#7-تسجيل-ومتابعة-الحضور-والانصراف-attendance-tracking--time-capture)
8. [إدارة الإجازات والأرصدة القانونية (Leave Management & Balances)](#8-إدارة-الإجازات-والأرصدة-القانونية-leave-management--balances)
9. [هيكل الرواتب والبدلات والاستقطاعات (Compensation Structure)](#9-هيكل-الرواتب-والبدلات-والاستقطاعات-compensation-structure)
10. [محرك الرواتب والضرائب والتأمينات المصرية 2026 (Egyptian Statutory Payroll Engine)](#10-محرك-الرواتب-والضرائب-والتأمينات-المصرية-2026-egyptian-statutory-payroll-engine)
11. [مصفوفة الصلاحيات والحماية (PBAC Security & Permissions)](#11-مصفوفة-الصلاحيات-والحماية-pbac-security--permissions)
12. [قائمة الـ Endpoints والـ Controllers في الـ Backend](#12-قائمة-ال--endpoints-وال--controllers-في-ال--backend)
13. [خرائط الشاشات في الـ Frontend والمسارات (Frontend Navigation Map)](#13-خرائط-الشاشات-في-ال--frontend-والمسارات-frontend-navigation-map)

---

## 1. المقدمة والرؤية المعمارية للموديول

موديول **HRMS (Human Resource Management System)** في منصة **SCRIPE** هو نظام متكامل ومؤسسي لإدارة رأس المال البشري مصمم ليتوافق مع أعلى معايير هندسة البرمجيات:
- **Clean Architecture + CQRS Pattern:** تقسيم الكود الصارم بين `Domain`, `Application`, `Infrastructure`, `Host/API`.
- **الامتثال التام لقانون العمل المصري وقوانين الضرائب والتأمينات لعام 2026:**
  - قانون التأمينات الاجتماعية والمعاشات رقم **148 لسنة 2019** وتحديثات الحدود القصوى لعام 2026.
  - قانون الضريبة على الدخل رقم **91 لسنة 2005** وتعديلاته بالقانون رقم **7 لسنة 2024** والقانون **151 لسنة 2026**.
  - قانون صندوق تكريم الشهداء والضحايا ومفقودي ومصابي العمليات الحربية والأمنية رقم **4 لسنة 2021**.
- **نظام التصميم الفائق (Nexus Token System):** واجهة مستخدم متقدمة تدعم الثيم الداكن والفاتح (Dark/Light Mode Parity) مع دعم أصيل ودقيق للغة العربية (RTL).
- **التشغيل بدون افتراضات أو Mocking:** كل البيانات مسجلة في قاعدة بيانات حقيقية (PostgreSQL) ويتم التحقق من كل العمليات عبر الـ Transactions الحقيقية.

---

## 2. العزل والحدود البرمجية وقاعدة البيانات (Schema Isolation)

تطبيقاً لمبدأ **Modular Monolith** في SCRIPE:
1. **Schema مخصصة ومعزولة (`hrms`):**  
   جميع جداول الموديول (34 جدولاً) تقع داخل الـ Schema المسماة `hrms` في PostgreSQL (`"hrms"."employees"`, `"hrms"."attendance_records"`, إلخ).
2. **انعدام العلاقات الفيزيائية العابرة للموديولات (Zero Cross-Module Physical FKs):**  
   لا يوجد أي Foreign Key فيزيائي يربط جدولاً في `hrms` بجداول الموديولات الأخرى مثل `identity`, `tenants`, `venue`. الارتباط يتم فقط عبر المعرفات المنطقية (`TenantId: Guid`, `UserId: Guid`).
3. **Outbox & Inbox معزولين:**  
   يملك الموديول جدول `hrms.outbox_messages` وجدول `hrms.inbox_messages` خاصين به لضمان تكامل الأحداث ونمط Outbox Transactional بدون مشاركة جداول مركزية.

---

## 3. الأقسام والوظائف والهيكل التنظيمي (Organization & Job Architecture)

يقوم الموديول ببناء الهيكل الوظيفي والتنظيمي للمؤسسة عبر مكونين رئيسيين:

### 3.1 درجات الوظائف (Job Grades)
- **المفهوم:** تحديد المستوى الوظيفي للموظف ضمن سلم الرواتب والترقيات.
- **الحقول الأساسية:**
  - `Code`: كود الدرجة (مثل `GRD-EXEC-01`, `GRD-MID-03`).
  - `Title`: مسمى الدرجة الوظيفية (مثل: Senior Engineer, Director, Specialist).
  - `Level` و `SortOrder`: الترتيب الرقمي للهرم الوظيفي لضبط الأقدمية والتدرج.
  - `MinSalary` و `MaxSalary`: نطاق الراتب المسموح به لهذه الدرجة (Salary Band).

### 3.2 المسميات والوظائف المعتمدة (Job Positions / Definitions)
- **المفهوم:** الوظيفة المحددة التي يشغلها موظف أو أكثر داخل قسم محدد.
- **الحقول الأساسية:**
  - `PositionCode`: كود الوظيفة (مثل `ENG-BE-01`).
  - `Title`: اسم الوظيفة الفعلي (مثل: Fullstack .NET Developer).
  - `DepartmentId`: القسم التابعة له الوظيفة.
  - `GradeId`: الدرجة الوظيفية المرتبطة بهذه الوظيفة.
  - `Description`: التوصيف الوظيفي والمتطلبات.

---

## 4. دليل وسجلات الموظفين ودورة الحياة (Employee Directory & Lifecycle)

### 4.1 بطاقة الموظف الأساسية (Staff Member / Employee)
- **التكويد التلقائي (Sequential Code Generation):**  
  يتم توليد كود الموظف آلياً وفق نسق تسلسلي منضبط (مثل `EMP-000001`, `EMP-000002`).
- **حالات الموظف (Status Lifecycle):**
  - `Probation`: فترة التجربة (عادة 3 شهور).
  - `Active`: موظف مفعل وعلى رأس العمل.
  - `Suspended`: موظف موقوف مؤقتاً عن العمل.
  - `Terminated`: موظف منهية خدماته (مستقيل أو مفصول).
- **البيانات الشخصية في الدليل:**  
  الاسم الأول، اسم العائلة، البريد الإلكتروني الرسمي، رقم الهاتف، تاريخ التعيين (`HireDate`)، والقسم والفرع.

### 4.2 سجل دورة الحياة والتدرج الوظيفي (Employment Records / Lifecycle)
- يسجل كل حركة إدارية تطرأ على الموظف في جدول غير قابل للتعديل العشوائي:
  - **نوع الحركة:** تعيين (Hiring)، ترقية (Promotion)، نقل بين أقسام (Transfer)، تعديل راتب، إنهاء خدمة (Termination).
  - **التاريخ الفعلي (Effective Date).**
  - **السبب والملاحظات الإدارية (Reason & Remarks).**

---

## 5. العقود والبيانات الشخصية والوثائق الرسمية (Contracts, PII & Documents)

كل موظف يحتوي ملفه الشخصي على 4 سجلات فرعية بالغة الحساسية:

### 5.1 عقود العمل (Employment Contracts)
- **أنواع العقود المعتمدة:**
  - `Permanent`: عقد دائم غير محدد المدة.
  - `FixedTerm`: عقد محدد المدة (سنة، سنتين..).
  - `Probation`: عقد تحت الاختبار.
  - `PartTime` / `Consultant`: عقود دوام جزئي أو استشارات.
- **بنود العقد:**
  - تاريخ البداية وتاريخ الانتهاء.
  - فترة الإشعار (Notice Period بالشهور أو الأيام).
  - الراتب الأساسي المتفق عليه في العقد (`BaseSalary`).
  - حالة العقد (`Active`, `Expired`, `Draft`, `Terminated`).

### 5.2 السجلات الشخصية وبيانات الهوية القومية (Staff Personal Records - PII)
- متوافقة مع متطلبات الهيئات الحكومية المصرية:
  - **الرقم القومي المصري (Egyptian National ID):** تحقق صارم من 14 رقماً وفق خوارزمية التاريخ والرقم العشوائي والمحافظة.
  - **تاريخ الميلاد والنوع والحالة الاجتماعية.**
  - **البيانات البنكية:** اسم البنك، رقم الحساب، والـ IBAN لتحويل المرتبات.
  - **جهات الاتصال في حالات الطوارئ (Emergency Contacts):** الاسم، صلة القرابة، رقم الهاتف.
  - **حماية وسرية البيانات (PII Masking):** الواجهة تقوم بإخفاء (Masking) الأرقام الحساسة مع فك القناع للمستخدمين المصرح لهم فقط.

### 5.3 مستودع وثائق الموظف (Staff Documents)
- أرشفة المستندات القانونية:
  - صورة بطاقة الرقم القومي (National ID Scan).
  - شهادة الميلاد، أصل المؤهل الدراسي، الموقف من التجنيد (للمصريين).
  - عقد العمل الموقع وإقرار الاستلام (نموذج 111، كعب العمل).
  - تتبع صلاحية الوثائق والتنبيه قبل انتهائها.

---

## 6. نظام مواعيد العمل والمناوبات (Schedules & Shift Templates)

### 6.1 جداول العمل العامة (Work Schedules)
- تحديد ساعات العمل الأسبوعية (مثل 40 ساعة / أسبوع).
- تحديد أيام العمل الرسمية (مثلاً من الأحد إلى الخميس، والجمعة والسبت عطلة أسبوعية).

### 6.2 قوالب المناوبات (Shift Templates)
- **وقت البداية ووقت النهاية:** (مثلاً من `09:00` إلى `17:00`).
- **فترة السماح (Grace Period Tolerance):**
  - دقائق السماح الصباحية (Grace In): مثلاً 15 دقيقة (الموظف الذي يبصم حتى 09:15 لا يُحسب متأخراً).
  - دقائق السماح المسائية (Grace Out): مثلاً 15 دقيقة قبل النهاية.
- **فترات الراحة (Break Duration):** مدة استراحة الغداء (مثلاً 60 دقيقة).
- **احتساب التأخير والانصراف المبكر:** احتساب دقائق التأخير الفعلي بعد استنفاد فترة السماح.

---

## 7. تسجيل ومتابعة الحضور والانصراف (Attendance Tracking & Time Capture)

### 7.1 البصمات وسجلات اليوم (Punches & Time Capture)
- تسجيل وقت الدخول الفعلي (`CheckInTime`) ووقت الخروج الفعلي (`CheckOutTime`).
- **ساعات العمل المنجزة (Worked Hours):** تُحسب بدقة الكسور العشرية.
- **دقائق التأخير (Late Arrival Minutes):** في حال تجاوز فترة السماح المقررة في الـ Shift.
- **دقائق الخروج المبكر (Early Departure Minutes).**
- **ساعات العمل الإضافي (Overtime Hours):** الوقت المسجل بعد نهاية المناوبة الرسمية.

### 7.2 حالات الحضور اليومية (Attendance Statuses)
- `Present`: حاضر في الموعد.
- `Late`: حاضر بعد فترة السماح.
- `Absent`: غائب بدون عذر.
- `OnLeave`: مجاز رسمياً (مرتبط بنظام الإجازات آلياً).
- `Holiday`: عطلة رسمية (Public Holiday).
- `RestDay`: عطلة أسبوعية.

---

## 8. إدارة الإجازات والأرصدة القانونية (Leave Management & Balances)

النظام مبني وفق نصوص **قانون العمل المصري رقم 12 لسنة 2003**:

### 8.1 أنواع الإجازات (Leave Types)
1. **الإجازة السنوية (Annual Leave):** مدفوعة الأجر بالكامل.
2. **الإجازة العارضة (Casual Leave):** حد أقصى 6 أيام في السنة (بحد أقصى يومين في المرة الواحدة) وتخصم من رصيد السنوي.
3. **الإجازة المرضية (Sick Leave):** مدفوعة بنسب متدرجة وفق تقرير التأمين الصحي.
4. **إجازة بدون راتب (Unpaid Leave):** تؤثر تلقائياً على استحقاقات الراتب الشهري.
5. **إجازة الوضع (Maternity Leave) وإجازة الحج (Pilgrimage Leave).**

### 8.2 قواعد استحقاق الرصيد السنوي (Egypt Labor Law Entitlements)
- **21 يوماً سنوياً:** لمن أمضى في الخدمة سنة كاملة.
- **30 يوماً سنوياً:** لمن أمضى في الخدمة 10 سنوات لدى صاحب عمل أو أكثر، أو تجاوز سن الخمسين.
- **أرصدة الموظف (Leave Balances Ledger):**
  - الرصيد الافتتاحي المستحق (`EntitledDays`).
  - الرصيد المستهلك (`UsedDays`).
  - الرصيد قيد الموافقة (`PendingDays`).
  - الرصيد المتبقي المتاح (`RemainingBalance`).

### 8.3 دورة طلب وموافقة الإجازة (Leave Workflow)
```
[تقديم طلب الإجازة من الموظف]
          │
          ▼
[التحقق البرمجي التلقائي من كفاية الرصيد وعدم التعارض]
          │
          ▼
[مراجعة المدير المباشر / مسؤول الموارد البشرية]
     ├── رفض (Reject) ──> إعادة الرصيد المعلق وإشعار الموظف بالسبب.
     └── موافقة (Approve) ──> خصم فعلي من رصيد الإجازة + تحديث سجلات الحضور آلياً كـ OnLeave.
```

---

## 9. هيكل الرواتب والبدلات والاستقطاعات (Compensation Structure)

يتميز النظام بهيكل تعويضات مرن يدعم البنود الثابتة والمتغيرة:

### 9.1 الراتب الأساسي (Base Salary)
- القيمة التعاقدية الشهرية للموظف (مثل 20,000 جنيه مصري).

### 9.2 عناصر التعويضات والبدلات (Compensation Components)
- **البدلات المتكررة (Allowances):**
  - بدل سكن (Housing Allowance).
  - بدل انتقال / مواصلات (Transportation Allowance).
  - بدل طبيعة عمل / هاتف / وجبة.
  - خاضعة للضريبة أو معفاة وفقاً للحدود القانونية.
- **الاستقطاعات المتكررة (Recurring Deductions):**
  - أقساط قروض، اشتراكات نوادي، تأمين صحي خاص إضافي.

---

## 10. محرك الرواتب والضرائب والتأمينات المصرية 2026 (Egyptian Statutory Payroll Engine)

هذا هو قلب النظام المالي والأكثر تعقيداً ودقة؛ حيث ينفذ القوانين المصرية لعام 2026 حرفياً:

### 10.1 التأمينات الاجتماعية (NOSI - قانون 148 لسنة 2019)
- **الحد الأدنى لأجر الاشتراك التأميني (2026):** **2,700 جنيه**.
- **الحد الأقصى لأجر الاشتراك التأميني (2026):** **16,700 جنيه**.
- **نسبة حصة الموظف (Employee Share):** **11%**  
  - تُخصم من أجر اشتراك الموظف بما لا يتجاوز الحد الأقصى.
  - *مثال:* لموظف راتبه 20,000 جنيه: يحسب التأمين على الحد الأقصى 16,700 جنيه:  
    $$16,700 \times 11\% = 1,837.00 \text{ EGP}$$
- **نسبة حصة صاحب العمل (Employer Share):** **18.75%**  
  - التزام على المنشأة لا يُخصم من الموظف:  
    $$16,700 \times 18.75\% = 3,131.25 \text{ EGP}$$

### 10.2 ضريبة كسب العمل (Income Tax - قانون 91 لسنة 2005 وتعديلات 2024 / 2026)
- **الإعفاء الشخصي السنوي (Personal Exemption):** **20,000 جنيه سنوياً**.
- **شرائح الدخل السنوي الخاضع للضريبة (بعد استبعاد التأمينات والإعفاء الشخصي):**

| الشريحة | صافي الدخل السنوي الخاضع للضريبة | سعر الضريبة |
|---|---|---|
| الشريحة الأولى | من 1 حتى 40,000 جنيه | **0%** (معفاة تماماً) |
| الشريحة الثانية | أكثر من 40,000 حتى 55,000 جنيه (15 ألف) | **10%** (1,500 جنيه) |
| الشريحة الثالثة | أكثر من 55,000 حتى 70,000 جنيه (15 ألف) | **15%** (2,250 جنيه) |
| الشريحة الرابعة | أكثر من 70,000 حتى 200,000 جنيه (130 ألف) | **20%** |
| الشريحة الخامسة | أكثر من 200,000 حتى 400,000 جنيه (200 ألف) | **22.5%** |
| الشريحة السادسة | أكثر من 400,000 حتى 1,200,000 جنيه | **25%** |
| الشريحة السابعة | ما زاد عن 1,200,000 جنيه | **27.5%** |

### 10.3 طريقة الحساب التراكمي المعتمدة من مصلحة الضرائب المصرية (Cumulative Method)
- النظام يطبق الطريقة التراكمية الرسمية (Cumulative YTD):
  1. حساب إجمالي الدخل الخاضع للضريبة من بداية العام حتى الشهر الحالي.
  2. تحويله إلى دخل سنوي تقديري وحساب الضريبة السنوية المستحقة.
  3. قسمة الضريبة السنوية على 12 وضربها في عدد الشهور المنقضية ($m$).
  4. استنزال ما تم سداده فعلياً في الشهور السابقة.
  - **الفائدة:** حماية الموظف من القفز غير العادل لشرائح ضريبية أعلى عند صرف مكافأة لمرة واحدة (Bonus Smoothing).

### 10.4 صندوق تكريم شهداء ومفقودي ومصابي العمليات الحربية (قانون 4 لسنة 2021)
- يخصم بنسبة **0.05%** (5 في العشرة آلاف) من **إجمالي الأجر الشامل (Gross Salary)** بدون استثناء.
- *مثال:* إجمالي الراتب 22,000 جنيه:  
  $$22,000 \times 0.0005 = 11.00 \text{ EGP}$$

### 10.5 معادلة صافي الراتب المستحق (Net Salary)
$$\text{Net Salary} = \text{Gross Salary} - \text{Employee NOSI} - \text{Income Tax} - \text{Martyrs Fund} - \text{Deductions}$$

### 10.6 دورة مسيرة الرواتب وقاعدة عدم القابلية للتعديل (Immutability Invariant)
```
[إنشاء مسيرة رواتب لشهر محدد (Draft)]
                 │
                 ▼
[تشغيل حسابات المسيرة آلياً لكافة الموظفين (Calculated)]
                 │
                 ▼
[المراجعة والتدقيق المالي لشريط الراتب لكل موظف (Review)]
                 │
                 ▼
[الاعتماد النهائي والإقفال المالي (Finalize / Approve)]
                 │
                 ▼
🔒 إقفال تام وغير قابل للتعديل (Strictly Immutable):
يُمنع منعاً باتاً تعديل أو حذف أو إعادة حساب أي مسيرة تم اعتمادها لضمان النزاهة المحاسبية.
```

---

## 11. مصفوفة الصلاحيات والحماية (PBAC Security & Permissions)

تخضع كل عملية في HRMS إلى نظام صلاحيات دقيق (Permission-Based Access Control):

| كود الصلاحية | الوصف والغرض |
|---|---|
| `Hrms.Overview.View` | استعراض لوحة معلومات وإحصائيات الموارد البشرية |
| `Hrms.Employees.View` | استعراض دليل الموظفين والبحث في القوائم |
| `Hrms.Employees.Create` | إنشاء وتعيين موظف جديد وتوليد كوده |
| `Hrms.Employees.Update` | تعديل بيانات الموظف ومسماه الوظيفي |
| `Hrms.Employees.Delete` | أرشفة أو إيقاف الموظف |
| `Hrms.Contracts.View` / `Manage` | استعراض أو إنشاء وتعديل عقود العمل |
| `Hrms.PersonalRecords.View` / `Manage` | الاطلاع على الرقم القومي والبيانات البنكية الحساسة |
| `Hrms.Documents.View` / `Manage` | استعراض أو رفع المستندات الرسمية والشهادات |
| `Hrms.Schedules.View` / `Manage` | ضبط جداول العمل والمناوبات الأسبوعية |
| `Hrms.Attendance.View` / `Manage` | استعراض الحضور وتسجيل البصمات اليدوية أو الآلية |
| `Hrms.Leaves.View` / `Request` / `Approve` | استعراض وطلب والموافقة على الإجازات والخصم من الرصيد |
| `Hrms.Compensation.View` / `Manage` | تعديل الرواتب الأساسية والبدلات الشهرية |
| `Hrms.Payroll.View` / `Calculate` / `Finalize` | توليد مسيرات الرواتب واعتمادها نهائياً |

---

## 12. قائمة الـ Endpoints والـ Controllers في الـ Backend

تتمركز جميع خدمات الـ API في المسار `http://localhost:5035/api/v1/`:

| الـ Controller | أهم المسارات (Endpoints) | الوظيفة |
|---|---|---|
| `HrmsOverviewController` | `GET /api/v1/hrms/overview` | لوحة القيادة العامة وتوزيع الأقسام والرواتب |
| `StaffMembersController` | `GET /api/v1/hrms/staff-members`<br>`POST /api/v1/hrms/staff-members`<br>`GET /api/v1/hrms/staff-members/{id}` | إدارة الموظفين والبحث والتسجيل |
| `EmploymentContractsController` | `GET /api/v1/hrms/contracts/staff/{staffId}`<br>`POST /api/v1/hrms/contracts` | إدارة عقود العمل |
| `StaffPersonalRecordsController` | `GET /api/v1/hrms/personal-records/{staffId}`<br>`PUT /api/v1/hrms/personal-records/{staffId}` | السجل المدني والبنكي وبيانات الطوارئ |
| `StaffDocumentsController` | `GET /api/v1/hrms/documents/staff/{staffId}`<br>`POST /api/v1/hrms/documents` | مستودع الوثائق والملفات |
| `JobGradesController` | `GET /api/v1/hrms/job-grades`<br>`POST /api/v1/hrms/job-grades` | الدرجات الوظيفية وسلالم الرواتب |
| `JobDefinitionsController` | `GET /api/v1/hrms/job-definitions`<br>`POST /api/v1/hrms/job-definitions` | المسميات والوظائف المعتمدة |
| `WorkSchedulesController` | `GET /api/v1/hrms/work-schedules` | جداول العمل الأسبوعية |
| `ShiftTemplatesController` | `GET /api/v1/hrms/shift-templates` | مواعيد المناوبات وفترات السماح |
| `AttendanceRecordsController` | `GET /api/v1/hrms/attendance`<br>`POST /api/v1/hrms/attendance/punch` | تسجيل واستعلام البصمات والغياب والتأخير |
| `LeaveTypesController` | `GET /api/v1/hrms/leave-types` | أنواع الإجازات وشروطها |
| `LeaveBalancesController` | `GET /api/v1/hrms/leave-balances/staff/{staffId}` | أرصدة الموظفين المستحقة والمتبقية |
| `LeaveRequestsController` | `GET /api/v1/hrms/leave-requests`<br>`POST /api/v1/hrms/leave-requests`<br>`PUT /api/v1/hrms/leave-requests/{id}/approve` | دورة تقديم واعتماد الإجازات |
| `CompensationController` | `GET /api/v1/hrms/compensation/staff/{staffId}` | الراتب الأساسي وعناصره |
| `PayrollPeriodsController` | `GET /api/v1/hrms/payroll-periods` | فترات الرواتب الشهرية |
| `PayrollRunsController` | `GET /api/v1/hrms/payroll-runs`<br>`POST /api/v1/hrms/payroll-runs`<br>`POST /api/v1/hrms/payroll-runs/{id}/finalize` | حساب وإقفال مسيرة الرواتب والضرائب |

---

## 13. خرائط الشاشات في الـ Frontend والمسارات (Frontend Navigation Map)

كل الشاشات متاحة تحت نطاق `http://localhost:3000/hrms`:

```
/hrms ───────────────────────────────> لوحة القيادة العامة (Overview Dashboard)
  ├── /employees ────────────────────> دليل الموظفين (Employee Directory)
  │     └── /[id] ───────────────────> ملف الموظف الكامل (Tabs: Overview, Contracts, PII, Docs, Comp)
  ├── /job-grades ───────────────────> الدرجات الوظيفية (Job Grades)
  ├── /job-positions ────────────────> الوظائف المعتمدة (Job Positions)
  ├── /work-schedules ───────────────> جداول وساعات العمل (Work Schedules)
  ├── /shift-templates ──────────────> قوالب المناوبات وفترات السماح (Shift Templates)
  ├── /attendance ───────────────────> سجل الحضور والانصراف والبصمات (Attendance Tracking)
  ├── /leaves ───────────────────────> إدارة الإجازات والأرصدة والطلبات (Leave Management)
  └── /payroll ──────────────────────> مسيرات الروائب وقسائم الدفع (Payroll Runs & Payslips)
```

