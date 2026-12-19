# العولمة (i18n) للمؤسسات

وصول عالمي غير منقوص مع دعم مدمج بعمق لـ 7 لغات وعرض مثالي لاتجاه اليمين إلى اليسار (RTL).

يجب أن تتحدث برامج المؤسسات العالمية بلغة مستخدميها. تقدم SCRIPE بنية تحتية للتدويل لا مثيل لها، ولا تقتصر على تبديل السلاسل النصية فحسب — بل تعيد تشكيل بنية التطبيق بالكامل لدعم تعريب دلالي حقيقي.

## وصول عالمي فوري

| Language | Code | Direction | Font | Status |
| --- | --- | --- | --- | --- |
| English | en | LTR | Inter / System | Production |
| Arabic | ar | RTL | Noto Sans Arabic | Production |
| French | fr | LTR | Inter / System | Supported |
| German | de | LTR | Inter / System | Supported |
| Spanish | es | LTR | Inter / System | Supported |
| Chinese | zh | LTR | Noto Sans SC | Supported |
| Japanese | ja | LTR | Noto Sans JP | Supported |

## مصفوفة معمارية RTL لا تشوبها شائبة

نحن لم نقم بعكس CSS فحسب. تمت إعادة هيكلة الواجهات العربية والعبرية معمارياً. يعكس نظام التصميم الذري الخاص بنا الهوامش، والحشوات (Paddings)، والرموز المتجهة (Vector icons)، والتسلسلات الهرمية للتخطيط بذكاء لتقديم تجربة RTL أصلية حقاً تُسعد المستخدمين.

| معيار SCRIPE | الحلول الترقيعية للمنافسين |
| --- | --- |
| ✅ Full RTL layout system built from day 1 | ❌ RTL added as CSS overrides after launch |
| ✅ CSS logical properties (margin-inline-start) | ❌ Physical properties (margin-left) cause bugs |
| ✅ Auto-flipping icons and navigation | ❌ Icons and navigation break in RTL |
| ✅ RTL-aware form layouts and validation | ❌ Form layouts misaligned in RTL mode |
| ✅ Bilingual data tables with proper alignment | ❌ Tables render incorrectly for Arabic text |
| ✅ Dynamic font loading per language | ❌ Single font for all languages |

## عرض ديناميكي ثنائي اللغة

لا تبنِ تطبيقين منفصلين. يقوم محرك العرض ثنائي اللغة الخاص بـ SCRIPE على الفور بتبديل تخطيطات واجهة المستخدم المعقدة، وأنظمة الطباعة، وتنسيق البيانات بناءً بالكامل على حالة اللغة المحلية (Locale) للمستخدم المصادق عليه.

<!-- Bilingual Entity Pattern -->
```csharp
public class Department : AuditableEntity
{
    public string NameEn { get; set; }   // "Human Resources"
    public string NameAr { get; set; }   // "الموارد البشرية"
    
    // Auto-resolve based on current language context
    public string GetLocalizedName(string lang) =>
        lang == "ar" ? NameAr : NameEn;
}
```

## تعريب عميق للواجهة الخلفية (Backend)

يتغلغل محرك التعريب بعمق في الواجهة الخلفية. تتم ترجمة رسائل الاستثناء (Exceptions)، وأخطاء التحقق، وسجلات التدقيق ديناميكياً عبر مُترجمات سلاسل .NET (String localizers) المتخصصة قبل أن تصل إلى سطح API.

### globe قوالب مدركة للسياق

تُعرض رسائل البريد الإلكتروني وصادرات PDF تلقائياً باللغة المحددة والتخطيط الاتجاهي للمستلم المستهدف.

### zap معاينات الترجمة الحية

يمكن للمطورين معاينة كل من تخطيطات LTR و RTL جنباً إلى جنب على الفور أثناء التطوير المحلي باستخدام استبدال الوحدة السريع (Hot-module replacement).

## ترجمات واجهة المستخدم بدون تأخير

تستفيد واجهة Vite + TanStack Router الأمامية من مزود ترجمة مُحسّن للغاية وموجه بالسياق (Context-driven). فهو يقوم بتحميل قواميس JSON مقسمة بشكل كبير ديناميكياً، مما يضمن تبديلاً للغات بصفر زمن انتقال دون تكبد غرامات هائلة في حجم الحزمة (Bundle size).

<!-- Frontend Language Context Usage -->
```typescript
// Any component can access localization
const { t, language, direction, setLanguage } = Language();

return (
  <div dir={direction}>
    <h1>{t('dashboard.title')}</h1>
    <p>{t('dashboard.welcome', { name: user.name })}</p>
    <button onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}>
      {language === 'ar' ? 'English' : 'العربية'}
    </button>
  </div>
);
```

---

## See Also

- [التفاعل في الوقت الفعلي](../../commercial-docs/22-enterprise)
- [قوالب الرسائل الديناميكية](../../commercial-docs/22-enterprise)

