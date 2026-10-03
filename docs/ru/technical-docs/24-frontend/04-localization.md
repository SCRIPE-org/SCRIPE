# Локализация (i18n)

LanguageProvider, функция t(), словари и поддержка RTL.

Быстрая реализация i18n на базе React Context, работающая без перезагрузки страниц.

## Архитектура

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

## Структура словаря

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
    title: "إدارة المستخدمين",
    create: "إنشاء مستخدم",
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

## Использование функции t()

<!-- t() Function — Usage Examples -->
```typescript
import { Language } from '@core/providers/LanguageProvider';

/**
 * Presentation UI component rendering the admin form.
 * Arranges layout boundaries and accessibility targets (WCAG, tab index) using the core design library (@core/ui/*). Coordinates text fields, submit indicators, and validation warning messages.
 */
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

## Поддержка RTL / LTR

Динамически меняет направление текста и CSS-классы.

| Feature | LTR (English) | RTL (Arabic) |
| --- | --- | --- |
| <html dir> | ltr | rtl |
| <html lang> | en | ar |
| <body class> | font-english | font-arabic |
| Text alignment | text-left | text-right |
| Sidebar position | Left | Right |
| Icon direction | → | ← |
| Number format | 1,234.56 | ١٬٢٣٤٫٥٦ |

## Добавление новых ключей перевода

### Step 1: 1. Добавление в словарь

Отредактируйте файлы en.ts и ru.ts.

### Step 2: 2. Использование в компоненте

Доступ через точечную нотацию (dot-notation).

### Step 3: 3. Интерполяция переменных

Используйте синтаксис {{variable}} для подстановки динамических данных.

> [!WARNING]
> В целях производительности (Server-Side Rendering) мы НЕ используем роутинг на основе папок локалей (например, [locale]/page.tsx).

---

## See Also

- [Управление состоянием (Frontend)](../../technical-docs/24-frontend)
- [Архитектура фронтенда](../../technical-docs/02-architecture)
- [Система CRUD](../../technical-docs/24-frontend)

