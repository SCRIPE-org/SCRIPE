# أتمتة المرونة والاختبار

تحليل عميق لهرم اختبار SCRIPE: تأكيدات وحدة CQRS فائقة السرعة، تكامل قواعد بيانات Docker العابرة، وأتمتة واجهة المستخدم التي لا ترحم عبر Playwright.

يكلف الخطأ المؤسسي المتتالي مئات الآلاف من الدولارات في شكل تعطل واسع النطاق. تفرض SCRIPE استراتيجية اختبار رياضية قاسية ومحكمة تماماً. بدءاً من اختبارات المنطق المعزولة للبنية النظيفة إلى الأتمتة التدميرية للمتصفح (Headless)، يتم فحص واعتماد كل بايت من الكود البرمجي بقوة قبل دمجه.

## هرم اعتماد الكود المطبق (Stratified Pyramid)

### Step 1: محاكاة من النهاية إلى النهاية (E2E)

التحقق من الرحلة الكاملة (من واجهة المستخدم إلى قاعدة البيانات)

### Step 2: تكامل عابر (Ephemeral Integration)

نقاط نهاية واجهة برمجة التطبيقات و SQL المادي

### Step 3: منطق أعمال نقي

النطاق + طبقات التطبيق (Domain + Application)

### Step 4: تحليل الكود الثابت (Static Analysis)

التركيب النحوي، القواعد، والأنواع

## تنفيذ وحدة (Unit) معزول وفائق السرعة

من خلال الالتزام الصارم بمبادئ البنية النظيفة، يظل منطق الأعمال الخاص بـ SCRIPE معزولاً فيزيائياً عن سياقات HTTP ومخططات SQL. يمكن لفريقك الهندسي تنفيذ آلاف من مجموعات اختبار xUnit ضد المعالجات الأساسية وكيانات المجال على الفور في أجزاء من الألف من الثانية، مما يزيد من سرعة المطورين وثقة النشر.

<!-- Example Unit Test -->
```csharp
[Fact]
public async Task Authenticate_WithValidCredentials_ReturnsCryptographicTokenAndTriggersAudit()
{
    // Arrange
    var command = new AuthenticateTenantCommand("admin@enterprise.com", "S3cureP@ssword!");
    var handler = new AuthenticateTenantCommandHandler(
        _mockTenantRepository.Object, 
        _mockTokenGenerator.Object,
        _mockAuditLogger.Object
    );

    // Act
    var result = await handler.Handle(command, CancellationToken.None);

    // Assert
    result.IsSuccess.Should().BeTrue();
    result.Value.AccessToken.Should().NotBeNullOrWhiteSpace();
    
    // Mathematically certify that the Audit Trail was instantly invoked
    _mockAuditLogger.Verify(a => a.LogSecurityEventAsync(
        It.Is<SecurityEvent>(e => e.Type == SecurityEventType.TenantLoginSuccess)
    ), Times.Once);
}
```

## اختبار البنية التحتية العابرة (Ephemeral)

يؤدي تقليد (Mocking) قاعدة البيانات بشكل مفرط إلى إيجابيات كاذبة وخطيرة. تنشر SCRIPE حاويات Testcontainers لتوفير وتنفيذ وتدمير مثيلات (Instances) مادية حقيقية لـ PostgreSQL و Redis ديناميكياً خصيصاً لكل مجموعة اختبار. يضمن ذلك اختبار مخططات EF Core الخاصة بك ضد بنية تحتية حقيقية بدلاً من كائنات تقليدية هشة (Mocks) في الذاكرة.

- أداة WebApplicationFactory لاختبار مسار HTTP بشكل واقعي
- حاويات TestContainers لمثيلات (Instances) قواعد البيانات المؤقتة
- بذر (Seeding) بيانات الاختبار وتنظيفها تلقائياً
- تنفيذ اختبارات متوازية بقواعد بيانات معزولة
- محاكاة المصادقة باستخدام رموز JWT للاختبار

## أتمتة متصفح (E2E) قاسية من النهاية للنهاية

يجب ألا تعتمد اختبارات قبول المستخدم (UAT) على الخطأ البشري. نقوم بدمج Playwright لتشغيل مجموعات تنفيذ Chromium (Headless). تحاكي هذه المجموعات تفاعلات مستخدم ضخمة ومعقدة للغاية — وتنفيذ تدفقات إعداد متعددة الوحدات بالكامل، والتحقق من صحة حالة مكونات React، والتأكد من بقاء واجهة المستخدم مرنة تماماً في ظل ظروف فوضوية وعنيفة قبل أن يلمسها فريق ضمان الجودة (QA) اليدوي.

## يقين الاختبار الرياضي

| نوع الاختبار | إطار العمل | هدف التغطية | تردد التشغيل (Run Frequency) |
| --- | --- | --- | --- |
| الوحدة (الواجهة الخلفية) | xUnit + AwesomeAssertions | النطاق + طبقات التطبيق | كل (Commit) |
| الوحدة (الواجهة الأمامية) | Vitest + Testing Library | نماذج العرض (ViewModels) + الأدوات (Utilities) | كل (Commit) |
| التكامل (Integration) | WebApplicationFactory | نقاط نهاية API + قاعدة البيانات | عند دمج (PRs) |
| E2E (من النهاية للنهاية) | Playwright | تدفقات المستخدم (User flows) الحرجة | ليلياً / قبل الإصدار |
| تحليل ثابت (Static) | ESLint + TypeScript + Roslyn | 100% من قاعدة الكود | كل عملية حفظ (Save) |
| الأداء | k6 / Artillery | اختبار الحمل (Load) لنقاط النهاية | قبل الإصدار |

## مسارات أمان وسلامة مستمرة

الاختبار بدون أتمتة مطلقة هو التزام محفوف بالمخاطر. يأتي المستودع المضمن مزوداً بشكل أصلي بمسار (CI) متوازٍ بشكل هائل عبر GitHub Actions / GitLab CI. فهو يحمي الفرع الرئيسي `main` بقوة، ويرفض فعلياً أي كود ينتهك حدود المجال، أو يفشل في التأكيدات (Assertions) الرياضية، أو يتسبب في تراجع (Regression).

### Step 1: 1. تهيئة بيئة عقيمة (Sterile Environment)

عزل بيئة التنفيذ بشكل مطلق. عند كل طلب سحب (Pull Request)، يحدد مسار CI بشكل حتمي سلاسل أدوات المترجم داخل حاوية Linux عقيمة ومغلقة بإحكام — مما يضمن التخلص التام من أعذار 'إنه يعمل على جهازي'.

### Step 2: 2. التحقق من المنطق النقي

تنفيذ حزمة xUnit فائقة السرعة باستخدام مستودعات (Repositories) مقلدة (Mocked) بذكاء. يضمن هذا أن منطق الأعمال في طبقة التطبيق (CQRS) يتم فحصه واعتماده في أجزاء من الثانية دون إنشاء اتصال فعلي بقاعدة بيانات.

### Step 3: 3. قياس التكامل العابر (Ephemeral Integration)

حقن قواعد بيانات Docker عابرة (Ephemeral) باستخدام Testcontainers. يضمن هذا أن استعلامات (LINQ) الخاصة بـ EF Core، وعوامل التصفية العامة، وترحيلات قاعدة البيانات الفعلية (Migrations) تُنفذ بشكل لا تشوبه شائبة ضد محركات SQL حقيقية قبل أن تدمر نفسها ذاتياً.

### Step 4: 4. أتمتة عبر المتصفحات (Cross-Browser Automation)

تشغيل مجموعات (Clusters) متصفح Playwright الضخمة. يعبث عمال Chromium (بدون واجهة - Headless) بواجهة Vite + TanStack Router المجمعة بلا هوادة، ويتفاعلون بقوة مع كل مكون من مكونات React للمصادقة بشكل قاطع على رحلة المستخدم من البداية إلى النهاية.

> [!TIP]
> توجيه معماري: لا تستهدف المقاييس التفاخرية. افرض خط أساس لتغطية الكود بنسبة 100% مطلقاً لكيانات المجال الأساسية (Domain Entities) ومعالجات (CQRS Handlers)، واستخدم مجموعات Playwright لتغطية سطح واجهة العرض (Presentation).

---

## See Also

- [البنية النظيفة (Clean Architecture)](../../commercial-docs/25-developer)
- [أتمتة CI/CD و DevOps](../../commercial-docs/26-integration)

