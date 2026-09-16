# منشئ لوحة التحكم — محرك تفضيلات المستخدم

تفضيلات مستخدم متزامنة مع الخادم بمستوى مؤسسي مع 61 إعدادًا قابلاً للتخصيص، مزامنة عبر الأجهزة، محرك دمج رباعي الطبقات، وبوابة ميزات قائمة على الإصدارات.

لوحة التحكم هي حيث تتحقق الإنتاجية. بينما يقدم المنافسون زر تبديل لـ 'الوضع الداكن' ويسمونه تخصيصًا، توفر SCRIPE 61 إعدادًا قابلاً للتكوين بشكل فردي — من قوالب التخطيط وسمات الألوان إلى أنماط المكونات وتأثيرات التمرير — جميعها محفوظة على الخادم مع مزامنة عبر الأجهزة، وتطبيق العلامة التجارية على مستوى الوحدة، وتحقيق الدخل القائم على الإصدارات. يحول منشئ لوحة التحكم تخصيص مساحة عمل المستخدم من ميزة ثانوية إلى ميزة تنافسية استراتيجية.

## القيمة التجارية

تزيد مساحات العمل المخصصة من تفاعل المستخدمين بنسبة 40% وتقلل وقت إعداد المستخدمين الجدد بنسبة 60%. يحول منشئ لوحة التحكم في SCRIPE هذه الرؤية إلى إيرادات من خلال حجب ميزات التخصيص المتقدمة خلف مستويات الإصدارات، مما يخلق فرص ترقية طبيعية.

| Capability | Business Impact | User Benefit |
| --- | --- | --- |
| 61+ Customizable Settings | White-label ready for any industry | Users personalize their workspace to their exact preferences |
| Cross-Device Persistence | Roaming profiles — settings follow the user everywhere | No reconfiguration when switching devices or browsers |
| Tenant-Level Branding | Enforce corporate brand standards across all users | Consistent, professional experience for every team member |
| Admin Override Control | IT teams control what users can customize | Security-compliant customization with guardrails |
| Preset Marketplace | Pre-built themes reduce setup time from hours to seconds | One-click professional themes that just work |
| Edition-Based Gating | Monetize advanced customization features by tier | Clear upgrade path drives subscription revenue |

## كيف يعمل

يستخدم منشئ لوحة التحكم محرك حل إعدادات رباعي الطبقات يدمج بذكاء الإعدادات الافتراضية للمنصة ومعايير العلامة التجارية للوحدة وتفضيلات المستخدم الفردية. يتم تخزين الإعدادات مؤقتًا محليًا للعرض الفوري ومزامنتها مع الخادم للاستمرارية عبر الأجهزة — كل ذلك بشفافية تامة بدون تدخل المستخدم.

**Settings Resolution Chain**

```mermaid
graph LR
    platform["Platform Defaults"]
    tenant(["Tenant Branding"])
    admin{{"Admin Preferences"}}
    render(["Rendered Dashboard"])
    platform -->|"Overridden by"| tenant
    tenant -->|"Overridden by"| admin
    admin -->|"Applied"| render
```

> [!TIP]
> دورة المزامنة بأكملها غير مرئية للمستخدمين. غيّر سمة اللون على حاسوبك المحمول ← أغلق المتصفح ← افتح على هاتفك ← سمتك موجودة بالفعل. بدون تكوين، بدون إعداد، بدون احتكاك.

## 61 إعدادًا قابلاً للتخصيص

كل جانب من تجربة لوحة تحكم المستخدم قابل للتخصيص، منظم في 9 فئات منطقية. لكل إعداد نوع محدد وقيمة افتراضية وبوابة إصدار اختيارية لتحقيق الدخل.

| Category | Settings Count | Examples |
| --- | --- | --- |
| Layout & Structure | 7 | 50+ layout templates, sidebar position, header style |
| Colors & Theme | 16 | Color themes, gradient backgrounds, custom hex colors |
| Typography & Spacing | 5 | Font size, border radius, spacing density |
| Component Styles | 16 | Buttons, inputs, tables, badges, avatars (10+ variants each) |
| Logo & Branding | 5 | Logo type (sparkle/shield/image), animation, size |
| Navigation & UX | 9 | Navigation style, breadcrumbs, sticky header |
| Toast & Effects | 5 | Toast style, hover effects, animation intensity |
| Accessibility | 3 | High contrast, reduced motion, compact mode |

## بوابة الميزات القائمة على الإصدارات

ميزات التخصيص المتقدمة محجوبة حسب مستوى الاشتراك، مما يخلق مسارات ترقية واضحة وفرص تحقيق الدخل. يرى الوحدات في المستويات الأدنى الميزات المقفلة مع شارات الترقية، مما يدفع بشكل طبيعي تحويلات الاشتراكات.

| Feature | Free | Standard | Enterprise |
| --- | --- | --- | --- |
| Basic Layout & Colors | ✅ | ✅ | ✅ |
| 50+ Layout Templates | ✅ | ✅ | ✅ |
| Gradient Backgrounds | ❌ | ✅ | ✅ |
| Component Styles (Button, Input, Table, etc.) | ❌ | ✅ | ✅ |
| Hover Effects | ❌ | ✅ | ✅ |
| Custom Hex Colors | ❌ | ❌ | ✅ |
| Logo Customization (Type, Animation, Text) | ❌ | ❌ | ✅ |
| Admin Override Control (Lock/Unlock Settings) | ❌ | ❌ | ✅ |
| Per-Setting Whitelist (Path-Level Control) | ❌ | ❌ | ✅ |
| Custom Theme Presets | ❌ | ❌ | ✅ |

> [!NOTE]
> يوفر المستوى المجاني قاعدة مقنعة مع أكثر من 30 إعدادًا بما في ذلك جميع قوالب التخطيط وسمات الألوان. تفتح المستويات المدفوعة الخلفيات المتدرجة وأنماط المكونات والألوان المخصصة وتخصيص الشعار وتأثيرات التمرير والتحكم في تجاوز المستخدم — مما يخلق تمييزًا حقيقيًا في القيمة.

## المزامنة عبر الأجهزة

تتبع تفضيلات المستخدم المستخدم عبر الأجهزة بسلاسة. يتعامل نظام المزامنة مع 5 حالات حرجة واقعية يتجاهلها المنافسون — بما في ذلك إغلاق علامة التبويب وانقطاعات الشبكة والجلسات المتزامنة والمصادقة المنتهية.

| Scenario | Behavior |
| --- | --- |
| Admin opens laptop at office | Settings loaded from server → applied instantly |
| Admin changes theme on phone | Saved to server → syncs to laptop in background |
| Admin closes tab mid-change | Unsaved changes preserved via keepalive fetch |
| Two sessions edit simultaneously | Conflict resolved with field-level merge (no data loss) |
| Network goes down temporarily | Changes cached locally → synced when connection restores |

## التحكم في تجاوز المستخدم

يحصل مسؤولو تكنولوجيا المعلومات على تحكم دقيق في الإعدادات التي يمكن لأعضاء فريقهم تخصيصها. هذا يتيح الامتثال للعلامة التجارية دون التضحية بالتخصيص — التوازن المثالي لنشر المؤسسات حيث تهم الهوية المؤسسية.

**Override Control Flow**

```mermaid
graph TD
    tenant-admin["Tenant Admin (IT)"]
    toggle(["Enable/Disable Overrides"])
    whitelist{{"Select Allowed Settings"}}
    user(["Regular Admin Experience"])
    tenant-admin --> toggle
    toggle -->|"If enabled"| whitelist
    whitelist -->|"Path-filtered"| user
```

## أمان المؤسسات

ينفذ منشئ لوحة التحكم أمانًا دفاعيًا عميقًا في كل طبقة — من عزل تخزين المتصفح عند تسجيل الخروج إلى التحقق من الإعدادات من جانب الخادم وحل نزاعات التزامن.

| Security Feature | Protection |
| --- | --- |
| Data Isolation | All settings wiped on logout — no cross-admin leakage |
| Payload Validation | 8KB client-side limit prevents database overflow |
| Server-Side Enforcement | AdminSettingsJson validated against AllowedAdminSettingsJson whitelist |
| Concurrency Safety | 409 conflict resolution with field-level merge |
| Tab-Close Protection | Keepalive fetch + deferred flush prevent data loss |
| CSRF Protection | All mutations require X-CSRF-Token header |

## تكامل سلس مع المنصة

منشئ لوحة التحكم متكامل بعمق مع نظام التخصيص الحالي في SCRIPE، مما يضاعف قيمة كل ميزة أخرى في المنصة.

| Integration Point | Description |
| --- | --- |
| Login Customizer | Dashboard builder coexists with login page customizer in the same Studio |
| Theme Marketplace | Pre-built themes can include both login page and dashboard settings |
| Entitlements Module | Feature flags control which edition gets which customization tier |
| Multi-Tenancy | Each tenant can set default dashboard appearance for all their admins |
| Audit System | All settings changes logged in the audit trail |

> [!TIP]
> منشئ لوحة التحكم هو المكمل المثالي لمُخصص تسجيل الدخول — معًا، يوفران تحكمًا بصريًا شاملاً في تجربة المنصة بأكملها. يمكن أن تتضمن الحزمة الكاملة في سوق السمات كلاً من إعدادات العلامة التجارية لتسجيل الدخول ولوحة التحكم، مما يتيح نشر المنصة الكاملة بنقرة واحدة.

---

## See Also

- [مُخصِّص صفحة تسجيل الدخول](../../commercial-docs/12-enterprise)
- [Premium Theme Marketplace](../../commercial-docs/12-enterprise)
- [No-Code Page Builder & Complete Customization Platform](../../commercial-docs/12-enterprise)

