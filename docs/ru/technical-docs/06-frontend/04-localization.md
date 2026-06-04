# Локализация (i18n)

LanguageProvider, функция t(), словари и поддержка RTL.

SCRIPE использует локальную систему локализации на уровне модулей. Общие ключи (~1 156) находятся в core/locales/. Каждый модуль владеет своими переводами в со-локализованной директории locales/, которые принудительно импортируются на этапе сборки через module-registry.ts для загрузки страниц без мерцания. Поддерживает арабский (RTL) и английский (LTR) языки с автоматическим переключением направления, сменой шрифтов и сохранением в localStorage.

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

## Использование функции t()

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

### Step 1: 1. Создание или обновление языковых файлов модуля

Добавьте новые ключи в файлы locales/{module}.en.ts и {module}.ar.ts вашего модуля. Добавляйте ключи в core/locales/ только в том случае, если они действительно являются общими (валидация, навигация, общий UI).

### Step 2: 2. Регистрация в реестре модулей

Зарегистрируйте локали вашего модуля в core/locales/module-registry.ts. Новые модули, созданные с помощью scripe new-module, автоматически регистрируются интерфейсом командной строки CLI.

### Step 3: 3. Использование t() с пространством имен модуля

Вызывайте t('moduleName.keyPath'), используя пространство имен из вашего файла локали. Для интерполяции используйте синтаксис {{variable}} и передавайте переменные в качестве второго аргумента.

> [!WARNING]
> В целях производительности (Server-Side Rendering) мы НЕ используем роутинг на основе папок локалей (например, [locale]/page.tsx).

---

## See Also

- [Управление состоянием (Frontend)](../../technical-docs/06-frontend)
- [Архитектура фронтенда](../../technical-docs/02-architecture)
- [Система CRUD](../../technical-docs/06-frontend)

