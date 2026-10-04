# استوديو تخصيص صفحة تسجيل الدخول

تخصيص بصري لصفحة تسجيل الدخول مع 22 تخطيطًا، رموز تصميم، تحكم بالتراكب والضبابية، سمات فاتحة/داكنة، مجموعة إمكانية الوصول WCAG AA، ومعاينة مباشرة معزولة — بدون كتابة أي كود.

استوديو تخصيص تسجيل الدخول في SCRIPE هو محرر بصري قوي يتيح لمسؤولي الوحدات تخصيص تجربة صفحة تسجيل الدخول بالكامل دون كتابة أي كود. يوفر الاستوديو واجهة مقسمة مع لوحات إعداد على اليسار ومعاينة iframe معزولة على اليمين. يتضمن الاستوديو 8 أقسام تكوين: المظهر، الألوان، الخطوط، الخلفية، التراكب، لوحة العلامة التجارية، إمكانية الوصول، والمتقدم.

## نظرة عامة على الاستوديو

يستخدم الاستوديو بنية لوحة مقسمة: اللوحة اليسرى تحتوي على 8 أقسام إعداد مبوبة (المظهر، الألوان، الخطوط، الخلفية، التراكب، لوحة العلامة التجارية، إمكانية الوصول، المتقدم) بينما توفر اللوحة اليمنى iframe معزول يعرض صفحة تسجيل الدخول مع حقن متغيرات CSS مباشر عبر postMessage.

| Component | Description | Technology |
| --- | --- | --- |
| Configuration Panels | Tabbed sidebar with Appearance, Colors, Typography, Overlay controls | React + Zustand |
| Live Preview | Sandboxed iframe with real-time CSS variable injection | iframe + postMessage |
| Device Toggles | Desktop / Tablet / Mobile responsive preview | CSS resize |
| Draft System | All changes are draft until explicit publish | API + optimistic concurrency |

> [!TIP]
> جميع تغييرات الاستوديو تعمل في وضع المسودة. صفحة تسجيل الدخول الحية لن تتأثر أبدًا حتى تنقر صراحة على نشر.

## 22 تخطيطًا لتسجيل الدخول

يأتي SCRIPE مع 22 تخطيطًا جاهزًا للإنتاج في أربع فئات: تخطيطات مقسمة T1 (6) تتميز بلوحة علامة تجارية، تخطيطات صفحة كاملة T2 (8) لتجارب غامرة، تخطيطات مركزية T3 (4) بتصميم بطاقات، وتخطيطات خاصة T4 (4) بمعالجات سينمائية وفنية.

| # | Layout | Type | Overlay | Branding Panel |
| --- | --- | --- | --- | --- |
| 1 | split-right | Split | ❌ | ✅ |
| 2 | split-left | Split | ❌ | ✅ |
| 3 | centered | Full-page | ❌ | ❌ |
| 4 | branded-full | Full-page | ✅ | ❌ |
| 5 | overlay | Full-page | ✅ | ❌ |
| 6 | simple | Full-page | ❌ | ❌ |
| 7 | magazine | Split | ❌ | ✅ |
| 8 | compact-sidebar | Split | ❌ | ✅ |
| 9 | floating-card | Full-page | ❌ | ❌ |
| 10 | immersive | Full-page | ✅ | ❌ |
| 11 | glass-morphism | Full-page | ✅ | ❌ |
| 12 | corner-card | Full-page | ✅ | ❌ |
| 13 | vertical-split | Split | ❌ | ✅ |
| 14 | diagonal-split | Split | ❌ | ✅ |

> [!NOTE]
> تعرض التخطيطات المقسمة مكون LoginBranding مع تحكم مستقل بالتراكب/الضبابية. تطبق تخطيطات الصفحة الكاملة الخلفية والتراكب على الحاوية بأكملها. لكل من التخطيطات المركزية والخاصة استراتيجيات عرض خاصة.

## خط أنابيب رموز التصميم

يعتمد نظام التخصيص على خط أنابيب شامل لرموز التصميم. يتم تحويل إعدادات الوحدة المخزنة كـ JSON إلى رموز تصميم دلالية وحقنها في DOM المباشر، بما في ذلك 23+ قاعدة CSS خاصة بإمكانية الوصول.

**Token Pipeline**

```mermaid
graph LR
    store["Tenant Settings (JSON)"]
    tokens(["Design Tokens (24)"])
    css{{"CSS Variables"}}
    dom(["Live DOM"])
    store --> tokens
    tokens --> css
    css --> dom
```

| Token | CSS Variable | Default | Controlled By |
| --- | --- | --- | --- |
| color.primary | --login-primary | hsl(var(--primary)) | Color picker |
| color.background | --login-bg | hsl(var(--background)) | Background tab |
| color.surface | --login-surface | hsl(var(--card)) | Appearance tab |
| overlay.opacity | --login-overlay-opacity | 0.5 | Overlay slider |
| overlay.color | --login-overlay-color | #000000 | Overlay color picker |
| overlay.blur | --login-overlay-blur | 0px | Overlay blur slider |
| spacing.formWidth | --login-form-width | 420px | Spacing controls |
| spacing.cardPadding | --login-card-padding | 32px | Spacing controls |
| radius.card | --login-radius-card | 16px | Radius slider |
| bg.gradient | --login-bg-gradient | none | Background tab |
| bg.image | --login-bg-image | none | Background upload |

## التحكم بالخلفية والتراكب

تتكيف عناصر التحكم بالخلفية والتراكب بناءً على نوع التخطيط المحدد.

| Layout Type | Background Image | Overlay Support | Branding Panel |
| --- | --- | --- | --- |
| Full-page (centered, branded-full, overlay, etc.) | On wrapper div | ✅ Where applicable | ❌ |
| Split (split-right, magazine, etc.) | On branding panel only | ✅ On form + branding sections | ✅ Independent controls |

> [!WARNING]
> للتخطيطات المقسمة، يتم تحديد نطاق التراكب على قسم النموذج ولوحة العلامة التجارية بشكل مستقل. يتم إصدار متغيرات CSS بقيمة 0 بشكل صحيح.

## بنية السمة الفاتحة/الداكنة

يدعم مُخصص تسجيل الدخول إعدادات مستقلة للوضع الفاتح والداكن. عند تفعيل الوضع الداكن، يتم إصدار مجموعة منفصلة من متغيرات CSS للوحة الداكنة.

| Feature | Light Mode | Dark Mode |
| --- | --- | --- |
| Color scheme | Default palette | Dark panel overrides |
| Form background | Light surface | Dark surface (--login-dark-form-bg) |
| Text color | Dark text | Light text (--login-dark-text) |
| Input styling | Standard borders | Dark input backgrounds |
| Overlay vars | Standard panel overlay | Separate dark panel overlay vars |

## لوحة العلامة التجارية

توفر لوحة العلامة التجارية (مرئية في التخطيطات المقسمة) عناصر تحكم مخصصة لجانب العلامة التجارية من صفحة تسجيل الدخول.

| Setting | CSS Variable | Description |
| --- | --- | --- |
| Logo URL | --login-branding-logo | Tenant logo displayed in branding panel |
| Company Name | --login-branding-name | Company name text |
| Headline | --login-branding-headline | Login page headline text |
| Subtitle | --login-branding-subtitle | Login page subtitle text |
| Background | Inherited from bg tokens | Background image/gradient/color |
| Overlay | --login-panel-overlay-* | Independent overlay on branding panel |

## مسودة / نشر / استرجاع

ينفذ الاستوديو سير عمل آمن (مسودة ← معاينة ← نشر) باستخدام التحكم بالتزامن المتفائل.

**Publish Workflow**

```mermaid
graph TD
    edit["Edit in Studio (Draft)"]
    preview(["Live Preview (iframe)"])
    save{{"Save Draft (API)"}}
    publish(["Publish (version++)"])
    rollback["Rollback (any snapshot)"]
    edit --> preview
    preview --> save
    save --> publish
    publish -->|"If needed"| rollback
```

> [!NOTE]
> يمنع التزامن المتفائل فقدان البيانات من التحرير المتزامن. إذا نشر مسؤول آخر أثناء تحريرك، سيتم رفض نشرك (409).

## الوضع الآمن

الوضع الآمن هو آلية طوارئ احتياطية تتجاوز جميع تخصيصات العلامة التجارية للوحدة وتستعيد إعدادات المنصة الافتراضية.

## التحكم بالوصول

يتبع تخصيص تسجيل الدخول نموذج التحكم بالوصول المبني على الأدوار في SCRIPE. يتطلب فتح استوديو التخصيص صلاحية branding.manage.

| Action | System Admin | Tenant Admin (perm) | Regular Admin |
| --- | --- | --- | --- |
| Open Customizer Studio | ✅ | ✅ | ❌ |
| Edit login branding | ✅ | ✅ | ❌ |
| Publish changes | ✅ | ✅ | ❌ |
| Rollback settings | ✅ | ✅ | ❌ |
| Activate safe mode | ✅ | ❌ | ❌ |
| Toggle dark/light | ✅ | ✅ | ✅ |

## بنية الوحدة

يتبع مُخصص تسجيل الدخول البنية النظيفة المعيارية القياسية لـ SCRIPE مع طبقات النطاق والبيانات والعرض، بما في ذلك AccessibilityPanel لإعدادات وملفات تعريف WCAG.

<!-- Module Structure -->
```text
src/modules/system/customization/
├── src/
│   ├── data/              # API services, repositories
│   ├── domain/            # Entities, types, interfaces
│   └── presentation/
│       ├── components/
│       │   ├── StylePanel.tsx        # Main config panels
│       │   ├── LoginPreviewShell.tsx  # Live preview iframe
│       │   └── ...
│       ├── hooks/
│       │   ├── useLoginBrandingTokens.ts  # Token → CSS pipeline
│       │   └── ...
│       └── views/
│           └── CustomizerView.tsx    # Studio layout
```

> [!TIP]
> تم تعريف مكونات BgControls و PresetDots عمدًا على مستوى الوحدة (وليس مضمنة) لمنع React من إزالة/إعادة تركيب حقول الإدخال أثناء إعادة العرض.

## مسارات الشعار ودقة الوضوح

يتم تخزين أصول شعار المستأجر داخل دليل تخزين محلي أو سحابي مخصص (افتراضيًا: 'FileHost/TenantLogos/') منظم عبر مخطط تخزين الملفات 'tenant-logo'. يتم تسمية الملفات المخزنة باسم '{TenantCode}_logo.{extension}' لمنع تصادم الأسماء وفرض عزل المستأجر. يتم توجيه مسارات طلبات الشعار المخدومة عبر '/api/files/tenant-logos/{filename}'، والذي يتحقق من امتدادات الوسائط (JPG، PNG، WEBP، GIF, SVG) ويفرض حدًا لحجم الملف يبلغ 10 ميجابايت.

## خط أنابيب معاينة CSS المباشر

تتواصل إطار المعاينة المباشرة في Customizer Studio عبر قناة postMessage آمنة ومتحقق من أصلها باستخدام خطاف useStudioBridge. عندما يقوم المسؤول بتعديل أي رمز تصميم في لوحة الشريط الجانبي، تدفع النافذة الأصلية حدث postMessage في الوقت الفعلي يحتوي على كائن StudioDraft المتسلسل بالكامل. يعترض iframe المعاينة (مثل LoginPreviewShell) الرسالة ويستدعي useLoginBrandingTokens لتحديث متغيرات CSS المخصصة (--login-*) على الفور على عنصر document :root، مما يوفر عمليات إعادة رسم DOM بدون زمن انتقال وبدون إثارة عمليات تحديث كاملة للصفحة.

---

## See Also

- [تعدد الوحدات (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [المصادقة (Authentication)](../../technical-docs/03-module-identity)
- [Theme Marketplace](../../technical-docs/04-module-experience)
- [Multi-Page Branding](../../technical-docs/04-module-experience)
- [Login Page Builder](../../technical-docs/04-module-experience)

