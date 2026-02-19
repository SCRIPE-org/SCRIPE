# Localization & Internationalization

> Full bilingual support for English and Arabic with RTL layout, extensible to any language.

---

## Localization Architecture

```mermaid
graph TB
    subgraph "Backend"
        JSONL[JSON Dictionaries<br/>en.json / ar.json]
        JSL[JsonStringLocalizer<br/>Thread-safe cache]
        ENTITY[Bilingual Entities<br/>NameEn / NameAr]
    end
    
    subgraph "Frontend"
        LP[LanguageProvider<br/>React Context]
        TFN[t() Function<br/>Dot-notation access]
        LS[localStorage<br/>Language persistence]
    end
    
    subgraph "UI"
        RTL[RTL Layout<br/>dir='rtl' on HTML]
        FONT[Font Switching<br/>Arabic / English fonts]
        MENU[Menu Labels<br/>Bilingual names]
    end
    
    JSONL --> JSL
    LP --> TFN
    LP --> LS
    LP --> RTL
    LP --> FONT
    ENTITY --> MENU
```

## Supported Languages

| Language | Code | Direction | Font Family | Status |
|----------|------|-----------|-------------|--------|
| **English** | `en` | LTR | Inter, Roboto | ✅ Full support |
| **Arabic** | `ar` | RTL | Cairo, Noto Kufi Arabic | ✅ Full support |
| **Any** | `xx` | Configurable | Configurable | 🔧 Add JSON dictionary |

## RTL Support

When Arabic is selected, the entire UI flips:

| Component | English (LTR) | Arabic (RTL) |
|-----------|---------------|-------------|
| **Sidebar** | Left side | Right side |
| **Text alignment** | Left-aligned | Right-aligned |
| **Breadcrumbs** | Home → Settings → Profile | الرئيسية ← الإعدادات ← الملف |
| **Tables** | Columns left-to-right | Columns right-to-left |
| **Forms** | Labels left of inputs | Labels right of inputs |
| **Icons** | Arrow → | Arrow ← |

## Bilingual Entities

Domain entities store values in both languages:

| Entity | English Field | Arabic Field |
|--------|--------------|-------------|
| **Permission** | `NameEn`: "View Admins" | `NameAr`: "عرض المدراء" |
| **MenuItem** | `NameEn`: "Dashboard" | `NameAr`: "لوحة التحكم" |
| **Role** | `NameEn`: "Super Admin" | `NameAr`: "المدير العام" |
| **Tenant** | `Name`: single field | — |

API responses include both versions. The frontend selects which to display based on the current language.

## Adding a New Language

1. **Backend**: Create `fr.json` in `Core.Localization/` with translated keys
2. **Frontend**: Create `fr.ts` dictionary in `src/core/locales/`
3. **Configuration**: Add `fr` to supported languages list
4. **Entities**: (Optional) Add `NameFr` field to bilingual entities via migration

No code changes required for UI-only translations — just add the dictionary file.

## Translation Key Format

```json
// Dot-notation with interpolation support
{
  "common": {
    "loading": "جار التحميل...",
    "items_count": "عرض {{count}} من {{total}} عنصر"
  },
  "errors": {
    "required": "هذا الحقل مطلوب",
    "min_length": "يجب ألا يقل عن {{min}} أحرف"
  }
}
```

Usage: `t('common.items_count', { count: 10, total: 50 })` → `"عرض 10 من 50 عنصر"`
