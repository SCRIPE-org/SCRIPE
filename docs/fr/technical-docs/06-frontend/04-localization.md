# Localisation (i18n)

LanguageProvider, fonction t(), support RTL et structure du dictionnaire.

SCRIPE utilise un système de localisation à l'échelle du module. Les clés partagées (~1 156) résident dans core/locales/. Chaque module possède ses traductions dans un répertoire locales/ co-localisé, importé de manière anticipée au moment de la construction via le module-registry.ts pour des chargements de page sans flash. Prend en charge l'arabe (RTL) et l'anglais (LTR) avec commutation de direction automatique, changements de police et persistance dans localStorage.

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

## Structure du Dictionnaire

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

## Utilisation de la Fonction t()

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

## Support RTL/LTR

La détection bascule dynamiquement les styles, classes CSS et polices entre les modes LTR et RTL.

| Feature | LTR (English) | RTL (Arabic) |
| --- | --- | --- |
| <html dir> | ltr | rtl |
| <html lang> | en | ar |
| <body class> | font-english | font-arabic |
| Text alignment | text-left | text-right |
| Sidebar position | Left | Right |
| Icon direction | → | ← |
| Number format | 1,234.56 | ١٬٢٣٤٫٥٦ |

## Ajout de Nouvelles Clés de Traduction

### Step 1: 1. Créer ou Mettre à Jour les Locales du Module

Ajoutez de nouvelles clés aux fichiers locales/{module}.en.ts et {module}.ar.ts de votre module. N'ajoutez à core/locales/ que si la clé est réellement partagée (validation, navigation, interface utilisateur commune).

### Step 2: 2. Enregistrer dans le Registre de Modules

Enregistrez les locales de votre module dans core/locales/module-registry.ts. Les nouveaux modules créés via scripe new-module sont automatiquement enregistrés par le CLI.

### Step 3: 3. Utiliser t() avec l'Espace de Noms du Module

Appelez t('nomModule.cheminCle') en utilisant l'espace de noms de votre fichier de langue. Pour l'interpolation, utilisez la syntaxe {{variable}} et transmettez les variables en deuxième argument.

> [!WARNING]
> L'application évite volontairement l'enrutement basé sur la langue (type /fr/page) afin de réduire massivement les temps de rendu serveur (SSR).

---

## See Also

- [Gestion de l'État (Frontend)](../../technical-docs/06-frontend)
- [Architecture du Frontend](../../technical-docs/02-architecture)
- [Système CRUD](../../technical-docs/06-frontend)

