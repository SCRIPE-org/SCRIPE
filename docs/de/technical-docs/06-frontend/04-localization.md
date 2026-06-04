# Lokalisierung (i18n)

LanguageProvider, t()-Funktion, Wörterbücher und RTL-Unterstützung.

SCRIPE verwendet ein modulbezogenes Lokalisierungssystem. Gemeinsame Schlüssel (~1.156) befinden sich in core/locales/. Jedes Modul besitzt seine Übersetzungen in einem co-lokalisierten locales/-Verzeichnis, die zur Erstellungszeit über module-registry.ts eifrig importiert werden, um seitenweise Laden ohne Flackern zu ermöglichen. Unterstützt Arabisch (RTL) und Englisch (LTR) mit automatischer Ausrichtungsanpassung, Schriftartänderungen und localStorage-Persistenz.

## Architektur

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

## Wörterbuchstruktur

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

## Verwendung der t()-Funktion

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

## RTL/LTR-Unterstützung

Automatisches Umschalten von document.dir und CSS-Klassen.

| Feature | LTR (English) | RTL (Arabic) |
| --- | --- | --- |
| <html dir> | ltr | rtl |
| <html lang> | en | ar |
| <body class> | font-english | font-arabic |
| Text alignment | text-left | text-right |
| Sidebar position | Left | Right |
| Icon direction | → | ← |
| Number format | 1,234.56 | ١٬٢٣٤٫٥٦ |

## Hinzufügen neuer Übersetzungsschlüssel

### Step 1: 1. Modul-Lokalisierung erstellen oder aktualisieren

Fügen Sie neue Schlüssel zu den locales/{module}.en.ts und {module}.ar.ts Dateien Ihres Moduls hinzu. Fügen Sie diese nur zu core/locales/ hinzu, wenn der Schlüssel wirklich geteilt wird (Validierung, Navigation, gemeinsame UI).

### Step 2: 2. Registrierung im Modulregister

Registrieren Sie die Modul-Lokalisierungsdateien in core/locales/module-registry.ts. Neue Module, die über scripe new-module erstellt wurden, werden automatisch durch das CLI registriert.

### Step 3: 3. Verwendung von t() mit Modul-Namensraum

Rufen Sie t('moduleName.keyPath') mit dem Namensraum aus Ihrer Lokalisierungsdatei auf. Verwenden Sie für die Interpolation die Syntax {{variable}} und übergeben Sie die Variablen als zweites Argument.

> [!WARNING]
> Wir nutzen KEINE dateibasierte Lokalisierung wie [locale]/page.tsx.

---

## See Also

- [State Management](../../technical-docs/06-frontend)
- [Frontend-Architektur](../../technical-docs/02-architecture)
- [CRUD-System](../../technical-docs/06-frontend)

