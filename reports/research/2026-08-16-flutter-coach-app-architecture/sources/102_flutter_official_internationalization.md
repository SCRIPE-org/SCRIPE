# Internationalizing Flutter apps — official docs
- URL: https://docs.flutter.dev/ui/accessibility-and-internationalization/internationalization
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party, and the most recently updated page in this entire research set
- Recency: Page last updated **2026-08-12** (four days before retrieval)
- Bias: none.

## Verbatim quotes

Dependencies:
```yaml
dependencies:
  flutter:
    sdk: flutter
  flutter_localizations:
    sdk: flutter
  intl: any
```

Enable generation:
```yaml
flutter:
  generate: true # Add this line
```

`l10n.yaml`:
```yaml
arb-dir: lib/l10n
template-arb-file: app_en.arb
output-localization-file: app_localizations.dart
```

Template ARB with metadata:
```json
{
  "helloWorld": "Hello World!",
  "@helloWorld": {
    "description": "The conventional newborn programmer greeting"
  }
}
```

Generation command:
```bash
flutter gen-l10n
```
(also runs automatically via `flutter pub get` / `flutter run`)

App wiring:
```dart
return const MaterialApp(
  title: 'Localizations Sample App',
  localizationsDelegates: [
    AppLocalizations.delegate,
    ...GlobalMaterialLocalizations.delegates,
  ],
  supportedLocales: AppLocalizations.supportedLocales,
  home: MyHomePage(),
);
```

**ICU plural syntax in ARB — directly relevant to Arabic:**
```json
"nWombats": "{count, plural, =0{no wombats} =1{1 wombat} other{{count} wombats}}",
"@nWombats": {
  "description": "A plural message",
  "placeholders": {
    "count": {
      "type": "num",
      "format": "compact"
    }
  }
}
```

ICU select syntax:
```json
"pronoun": "{gender, select, male{he} female{she} other{they}}"
```

**On RTL — the only directional statement the page makes:**
> "Flutter localizes the Material and Cupertino libraries in the selected supported locale. Widgets should be adapted to the localized messages and **use the appropriate left-to-right or right-to-left layout.**"

## What this supports / refutes

- CONFIRMS: `flutter gen-l10n` + ARB + `l10n.yaml` + `generate: true` **is the official built-in workflow** in 2026. `intl_translation` does not appear. Use gen-l10n.
- CONFIRMS: ICU `plural` and `select` are supported natively in ARB, which is the mechanism that makes Arabic's six plural categories expressible (see sources 104/105).
- **CRITICAL GAP, stated honestly**: this page — the official i18n page, updated four days before retrieval — contains **essentially no RTL implementation guidance**. One sentence tells you widgets "should be adapted"; there is no discussion of `Directionality`, `EdgeInsetsDirectional`, `AlignmentDirectional`, icon mirroring, or bidirectional text. Anyone doing Arabic RTL in Flutter is working **beyond** what the official i18n page covers. That is a genuine finding, not a fetch failure.
- NOTE on the ARB plural example: the official sample uses only `=0`, `=1`, `other`. That is sufficient for English and **insufficient for Arabic**, which needs `zero`/`one`/`two`/`few`/`many`/`other`. The docs do not warn about this.
