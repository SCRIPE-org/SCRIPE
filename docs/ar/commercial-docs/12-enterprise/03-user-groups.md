# مجموعات المستخدمين للمؤسسات (Enterprise User Groups)

إدارة آلاف المسؤولين بسهولة باستخدام مجموعات مستخدمين هرمية، ودمج أمان إضافي، وعمليات متتالية (Cascading) ضخمة.

إن إسناد صلاحيات فردية لأسطول مكون من 5000 مستخدم في شركة هو كابوس تشغيلي. تحل NEXORA هذا باستخدام مجموعات المستخدمين للمؤسسات. حدد مجموعة تنظيمية مرة واحدة — عيِّن أدوارها النشطة، وأقفل قيود الحقول المحددة الخاصة بها، وأضف المستخدمين. سوف يرثون فوراً مصفوفة أمان مجمعة رياضياً وغير قابلة للكسر في تسجيل دخولهم التالي.

## توفير فوري للأسطول (Fleet Provisioning)

وسّع نطاق قوتك العاملة دون زيادة أعباء تكنولوجيا المعلومات (IT) لديك. أنشئ مجموعة 'مسؤولي الشؤون المالية' مع إمكانية القراءة/الكتابة لدفاتر الأستاذ (Ledgers)، وأرفق 50 موظفاً جديداً في عملية مجمعة واحدة، واضمن تماماً وضعهم الأمني المتطابق.

**User Group Assignment Flow**

```mermaid
graph TD
    group(["User Group (e.g. Finance Team)"])
    roles(["Assigned Roles (Auditor, Accountant)"])
    restrictions{{"Restrictions (Hide Salary, SSN)"}}
    admin1["Admin A"]
    admin2["Admin B"]
    roles --> group
    restrictions --> group
    group -->|"Gains all roles & restrictions instantly"| admin1
    group -->|"Gains all roles & restrictions instantly"| admin2
```

## إخفاء مركب على مستوى الحقل

الأمان إضافي بصرامة و'المنع' (Deny) يفوز دائماً. إذا كان لدى المدير التنفيذي وصول مباشر لعرض ملفات تعريف الموظفين، ولكن تم وضعه مؤقتاً في مجموعة 'المدققين الخارجيين' التي تقيد عرض أرقام الضمان الاجتماعي، فإن حمولة API الناتجة (Payload) ستقوم بإبطال حقول SSN بسلاسة. سيتم عرض الواجهة الأمامية بشكل مثالي دون تعطل، ولا تغادر البيانات الخادم أبداً.

| Scenario | Restriction A | Restriction B | Result |
| --- | --- | --- | --- |
| Single Group | Hide [Salary] | None | Salary hidden |
| Multiple Groups | Group 1: Hide [Salary] | Group 2: Hide [SSN] | Salary AND SSN hidden |
| Direct Role + Group | Role: Hide [Email] | Group: Hide [Phone] | Email AND Phone hidden |

## عمليات متتالية ضخمة (Cascading Operations)

عند إغلاق قسم كامل أو اختراقه، لا يملك المسؤولون وقتاً لإلغاء تنشيط المستخدمين بصعوبة واحداً تلو الآخر. تدعم مجموعات المستخدمين في NEXORA عمليات مجمعة فورية ومتتالية تنشر تغييرات الحالة بقوة على المسؤولين المرتبطين.

### trash حذف ناعم متتالي (Cascading Soft-Deletions)

تخلص من مجموعة مستخدمين واختر حذفاً ناعماً فورياً لكل مسؤول يعتمد حصرياً على تلك المجموعة.

### power إغلاق أمني متتالي (Cascading Lockdowns)

بدّل حالة مجموعة مستخدمين إلى 'غير نشطة' واختر شل قدرات تسجيل الدخول لجميع الأعضاء ذوي الصلة في أجزاء من الثانية.

### shield حصانة الحسابات المحمية

العمليات المجمعة الضخمة خطيرة. تقوم البنية المعمارية لدينا بحماية المسؤولين الجذريين (Root administrators) 'المحميين' (Protected). حتى لو ضرب الحذف المتتالي المستأجر بأكمله، يظل مالك النظام الأصلي آمناً تماماً.

### users شبكات الأمان المعمارية

تمنعك NEXORA من ترك المسؤولين بلا مرجعيات (Orphaned). عند حذف مجموعة، يتم التقاط المستخدمين بأمان وإعادة تعيينهم إلى دور (System_default) غير قابل للتغيير، مما يضمن إمكانية مصادقتهم ولكن دون امتلاك قدرات تدميرية.

## فتح الآفاق أمام عائد الاستثمار وتوسع المؤسسات

توقف عن إهدار دورات هندسية باهظة في بناء مسارات توفير مخصصة. يوفر تطبيق مجموعات المستخدمين الأصلية لـ NEXORA أشهراً من الديون الفنية. شاهد كيف يؤدي الانتقال من التعيين الثابت للأدوار (1:1) إلى تحسين الوضع الأمني بشكل كبير وتقليل العبء التشغيلي لتكنولوجيا المعلومات بنسبة تزيد عن 90%.

| [Legacy 1:1 Provisioning] | [NEXORA Group Provisioning] |
| --- | --- |
| ❌ 1:1 Role assignments (O(N) complexity) | ✅ O(1) Role assignments via Group inheritance |
| ❌ Manual audits of 500+ individual staff profiles | ✅ Audit a single group to secure 500+ staff members instantly |
| ❌ No atomic way to instantly suspend a compromised department | ✅ One-click cascading suspension of entire organizational units |
| ❌ Custom scripts needed to determine effective overlapping permissions | ✅ Native zero-latency Additive Union calculation at login |

## مبنية للحوكمة التنظيمية

### activity تتبع تدقيق دقيق (Granular Audit Trailing)

كل تعديل — إضافة أعضاء، تغيير مخططات الأدوار، تعديل القيود — يولد سجلات أحداث غير قابلة للتغيير ومفصلة للغاية يتم بثها فوراً عبر SignalR.

### zap تقييم بصفر تأخير (Zero-Latency)

يتم تجميع المجموعات والأدوار والقيود مسبقاً وتسطيحها (Flattened) مباشرة في حمولة JWT (Payload)، مما لا يسبب أي عمليات بحث في قاعدة البيانات أثناء فحوصات ترخيص API في وقت التشغيل.

### lock عزل مطلق للمستأجر (Absolute Tenant Isolation)

مجموعات المستخدمين مرتبطة بصرامة بمعرّف المستأجر المحلّل. لا يمكن معمارياً حدوث تلوث في المجموعات عبر المستأجرين في ظل عوامل تصفية الاستعلام العامة (Global Query Filters) الخاصة بـ EF Core.

### refresh-cw المزامنة التدميرية (Nuke-and-Pave)

تتم معالجة تحديثات حمولة واجهة المستخدم الضخمة (مثل تغيير 50 دوراً) باستخدام خوارزمية (Nuke-and-pave) المعززة التي تتحقق من الحالة بصرامة قبل الالتزام (Commit).

---

## See Also

- [التحكم الدقيق في الوصول](../../commercial-docs/12-enterprise)
- [تعدد المستأجرين للمؤسسات (Enterprise Multi-Tenancy)](../../commercial-docs/12-enterprise)

