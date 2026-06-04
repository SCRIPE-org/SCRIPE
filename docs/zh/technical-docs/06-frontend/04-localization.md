# 本地化 (i18n)

LanguageProvider, t() 函数, RTL 自动化与翻译词典架构。

SCRIPE 使用模块范围的本地化系统。共享键（约 1,156 个）存放在 core/locales/ 中。每个模块在其同级的 locales/ 目录中拥有自己的翻译，并在构建时通过 module-registry.ts 预先导入，以实现无闪烁的页面加载。支持阿拉伯语 (RTL) 和英语 (LTR)，具有自动方向切换、字体更改和 localStorage 持久化。

## 系统架构

**Localization Architecture**

```mermaid
graph LR
    provider(["LanguageProvider"])
    %% provider: React Context + localStorage
    hook(["Language() Hook"])
    %% hook: language, direction, t()
    en(["en.ts Dictionary"])
    ar(["ar.ts Dictionary"])
    html{{"<html> Element"}}
    %% html: dir, lang attributes
    body{{"<body> Element"}}
    %% body: font-class
    provider --> hook
    provider --> en
    provider --> ar
    provider -->|"sets dir/lang"| html
    provider -->|"sets font"| body
```

## 词典文件结构

#### English (en.ts)

<!-- src/core/locales/en.ts — Sample -->
```typescript
export const en = {
  common: {
    loading: "Loading...",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    create: "Create",
    search: "Search",
    noData: "No data available",
    confirm: "Confirm",
    back: "Back",
  },
  auth: {
    login: "Login",
    logout: "Logout",
    email: "Email",
    password: "Password",
    forgotPassword: "Forgot Password?",
    register: "Register",
  },
  admins: {
    title: "Admin Management",
    create: "Create Admin",
    searchPlaceholder: "Search by name or email...",
    form: {
      firstName: "First Name",
      lastName: "Last Name",
      email: "Email Address",
      role: "Role",
    },
  },
  errors: {
    required: "This field is required",
    minLength: "Must be at least {{min}} characters",
    invalidEmail: "Invalid email address",
    serverError: "An error occurred. Please try again.",
  },
};
```

#### Arabic (ar.ts)

<!-- src/core/locales/ar.ts — Sample -->
```typescript
export const ar = {
  common: {
    loading: "جاري التحميل...",
    save: "حفظ",
    cancel: "إلغاء",
    delete: "حذف",
    edit: "تعديل",
    create: "إنشاء",
    search: "بحث",
    noData: "لا توجد بيانات",
    confirm: "تأكيد",
    back: "رجوع",
  },
  auth: {
    login: "تسجيل الدخول",
    logout: "تسجيل الخروج",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    forgotPassword: "نسيت كلمة المرور؟",
    register: "تسجيل",
  },
  admins: {
    title: "إدارة المشرفين",
    create: "إنشاء مشرف",
    searchPlaceholder: "البحث بالاسم أو البريد...",
    form: {
      firstName: "الاسم الأول",
      lastName: "الاسم الأخير",
      email: "البريد الإلكتروني",
      role: "الدور",
    },
  },
  errors: {
    required: "هذا الحقل مطلوب",
    minLength: "يجب أن لا يقل عن {{min}} أحرف",
    invalidEmail: "بريد إلكتروني غير صالح",
    serverError: "حدث خطأ. يرجى المحاولة مرة أخرى.",
  },
};
```

## 使用 t() 函数进行多语言读取

<!-- t() Function — Usage Examples -->
```typescript
import { Language } from '@core/providers/LanguageProvider';

export function AdminForm() {
  const { t, language, direction } = Language();

  // Simple key access (dot notation)
  const title = t('admins.title');            // "Admin Management"

  // Nested key access
  const label = t('admins.form.firstName');   // "First Name"

  // With variable interpolation
  const error = t('errors.minLength', { min: '8' });
  // → "Must be at least 8 characters"

  // RTL-aware layout
  const align = direction === 'rtl' ? 'text-right' : 'text-left';

  // Language-specific logic
  const dateLocale = language === 'ar' ? 'ar-EG' : 'en-GB';

  return (
    <form dir={direction}>
      <label className={align}>{label}</label>
      <input placeholder={t('common.search')} />
    </form>
  );
}
```

## RTL / LTR 自动化

引擎会自动接管 HTML 属性，将页面流、间距和排版全面翻转以适配阿拉伯语系。

| Feature | LTR (English) | RTL (Arabic) |
| --- | --- | --- |
| <html dir> | ltr | rtl |
| <html lang> | en | ar |
| <body class> | font-english | font-arabic |
| Text alignment | text-left | text-right |
| Sidebar position | Left | Right |
| Icon direction | → | ← |
| Number format | 1,234.56 | ١٬٢٣٤٫٥٦ |

## 增加新的多语言词条

### Step 1: 1. 创建或更新模块语言环境

将新键添加到模块的 locales/{module}.en.ts 和 {module}.ar.ts 文件中。仅在键确实是共享的时（验证、导航、公共 UI）才添加到 core/locales/ 中。

### Step 2: 2. 在模块注册表中注册

在 core/locales/module-registry.ts 中注册模块的区域设置。由 CLI 使用 scripe new-module 创建的新模块将自动注册。

### Step 3: 3. 使用模块命名空间的 t()

使用语言环境文件中的命名空间调用 t('moduleName.keyPath')。对于插值，使用 {{variable}} 语法并将变量作为第二个参数传入。

> [!WARNING]
> 为了极致的 SSR (服务端渲染) 性能，我们没有采用基于文件夹的区域路由 ([locale]) 方案。

---

## See Also

- [前端状态管理 (State Management)](../../technical-docs/06-frontend)
- [前端架构](../../technical-docs/02-architecture)
- [CRUD 系统](../../technical-docs/06-frontend)

