---
title: "Localization (i18n)"
description: "LanguageProvider, module-scoped locales, useModuleLocales hook, t() function, RTL support, and adding new translation keys."
category: "frontend"
order: 4
last_updated: "2026-02-20"
lang: "en"
slug: "frontend/localization"
health_score: 75
health_grade: "Good"
---

# Localization (i18n)

LanguageProvider, module-scoped locales, useModuleLocales hook, t() function, RTL support, and adding new translation keys.

NEXORA uses a module-scoped localization system. Shared keys (~1,156) live in core/locales/. Each module owns its translations in a co-located locales/ directory, loaded lazily via the useModuleLocales() hook. Supports Arabic (RTL) and English (LTR) with automatic direction switching, font changes, and localStorage persistence.

## Architecture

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

## Dictionary Structure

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

## Using the t() Function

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

## RTL/LTR Support

When the language switches to Arabic, the system automatically sets dir='rtl' and lang='ar' on the HTML element, adds the font-arabic CSS class to the body, and updates the CSS direction for all layout components.

| Feature | LTR (English) | RTL (Arabic) |
| --- | --- | --- |
| <html dir> | ltr | rtl |
| <html lang> | en | ar |
| <body class> | font-english | font-arabic |
| Text alignment | text-left | text-right |
| Sidebar position | Left | Right |
| Icon direction | → | ← |
| Number format | 1,234.56 | ١٬٢٣٤٫٥٦ |

## Adding New Translation Keys

### Step 1: 1. Create or Update Module Locale

Add new keys to your module's locales/{module}.en.ts and {module}.ar.ts files. Only add to core/locales/ if the key is truly shared (validation, navigation, common UI).

### Step 2: 2. Register with useModuleLocales

In your view component, call useModuleLocales(() => import('../../../locales'), 'module-name') before useI18n() to lazy-load the module's translations.

### Step 3: 3. Use t() with Module Namespace

Call t('moduleName.keyPath') using the namespace from your locale file. For interpolation, use {{variable}} syntax and pass variables as the second argument.

> [!WARNING]
> NEXORA does NOT use locale-based routing ([locale]/page.tsx). All localization is handled via the LanguageProvider context and localStorage, not file-based routing.

---

## See Also

- [State Management](../../technical-docs/06-frontend)
- [Frontend Architecture](../../technical-docs/02-architecture)
- [CRUD System](../../technical-docs/06-frontend)

