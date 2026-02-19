# Localization & i18n

> **Source**: `JsonStringLocalizer` (custom), `Core Localization/`, `ar.json`, `en.json`, bilingual entity pattern
> **Depth**: Custom `IStringLocalizer` with `ConcurrentDictionary`, bilingual entity pattern, RTL support, frontend `LanguageProvider`.

---

## Backend Localization Architecture

```mermaid
graph TB
    CTRL[Controller / Handler] --> ISL[IStringLocalizer<T>]
    ISL -.-> JSL[JsonStringLocalizer]
    JSL --> CACHE[ConcurrentDictionary<br/>Thread-safe cache]
    CACHE --> JSON[JSON files<br/>ar.json / en.json]
    
    REQ[Request] --> AL[Accept-Language header]
    AL --> RC[RequestCulture middleware]
    RC --> ISL
```

### Custom JsonStringLocalizer

Unlike the built-in `ResourceManager`-based localizer, NEXORA uses a custom implementation:

```csharp
public class JsonStringLocalizer : IStringLocalizer
{
    // Thread-safe in-memory cache keyed by culture
    private static readonly ConcurrentDictionary<string, Dictionary<string, string>> _cache = new();

    public LocalizedString this[string name]
    {
        get
        {
            var value = GetString(name);
            return new LocalizedString(name, value ?? name, resourceNotFound: value == null);
        }
    }
}
```

| Feature | Built-in `.resx` | NEXORA `JsonStringLocalizer` |
|---------|----------------|----------------------------|
| File format | XML `.resx` | JSON |
| Hot reload | No (compiled) | Yes (file watch) |
| Thread safety | ResourceManager | ConcurrentDictionary |
| Nested keys | Flat | Dot-notation (`errors.required`) |

### Dictionary File Structure

```json
// src/Core/Core.Localization/ar.json
{
  "common": {
    "loading": "جار التحميل...",
    "save": "حفظ",
    "cancel": "إلغاء",
    "delete": "حذف",
    "confirm": "تأكيد"
  },
  "errors": {
    "required": "هذا الحقل مطلوب",
    "minLength": "يجب أن يكون على الأقل {{min}} أحرف",
    "emailExists": "البريد الإلكتروني مسجل مسبقاً"
  },
  "auth": {
    "loginSuccess": "تم تسجيل الدخول بنجاح",
    "invalidCredentials": "بيانات الدخول غير صحيحة"
  }
}
```

## Bilingual Entity Pattern

Domain entities store both English and Arabic names:

```csharp
public class Permission : AuditableEntity<Guid>
{
    public string NameEn { get; set; }  // "View Admins"
    public string NameAr { get; set; }  // "عرض المدراء"
    
    // Helper: returns name based on current culture
    public string GetLocalizedName(string culture) => 
        culture == "ar" ? NameAr : NameEn;
}
```

Entities using this pattern:
- `Permission` (NameEn / NameAr)
- `MenuItem` (NameEn / NameAr)
- `Role` (NameEn / NameAr)
- `Tenant` (Name only — single language)

## Frontend Localization

See [08-frontend/05-state-management.md](../08-frontend/05-state-management.md) for the `LanguageProvider` details.

| Feature | Implementation |
|---------|---------------|
| Provider | `LanguageProvider` (React Context) |
| Persistence | `localStorage` key: `"language"` |
| Direction | Auto-sets `dir="rtl"` on `<html>` |
| Font switching | Adds `font-arabic` or `font-english` class to `<body>` |
| Interpolation | `t('errors.minLength', { min: 5 })` → `{{min}}` replacement |
| SSR fallback | Returns key string during server-side rendering |

## RTL Support Implications

```css
/* Font loading per language */
.font-arabic { font-family: 'Cairo', 'Noto Kufi Arabic', sans-serif; }
.font-english { font-family: 'Inter', 'Roboto', sans-serif; }

/* Direction-aware spacing */
[dir="rtl"] .sidebar { right: 0; left: auto; }
[dir="rtl"] .breadcrumb { direction: rtl; }
```
