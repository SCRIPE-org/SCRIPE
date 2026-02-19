# Localization & RTL

## Bilingual by Design

NEXORA is built from the ground up to support **English and Arabic**, including full Right-to-Left (RTL) layout.

## Features

| Feature | Support |
|---------|---------|
| **UI Language** | English + Arabic |
| **API Responses** | Bilingual error messages |
| **Entity Labels** | Dual fields (Name + NameAr) |
| **Layout Direction** | LTR + RTL automatic switching |
| **Font Management** | Language-appropriate fonts |
| **Persistence** | User language preference saved |

## How It Works

- Users select their preferred language in the UI
- The preference is saved to localStorage
- All page content updates instantly — no page reload
- RTL layout applied automatically for Arabic
- API responses return messages in the requested language

## Adding New Languages

NEXORA's localization system is extensible. Adding a new language requires:
1. Creating a new dictionary file (e.g., `fr.ts`)
2. Translating the key-value pairs
3. Registering the language in the LanguageProvider

No application restart required. No code changes to existing components.
