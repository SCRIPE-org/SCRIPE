# Flutter build flavors — official deployment docs
- URL: https://docs.flutter.dev/deployment/flavors
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party
- Recency: Page last updated **2026-08-13** (three days before retrieval — one of the freshest pages in this set)
- Bias: none.

## Verbatim quotes

Definition:
> "A Flutter flavor when used with Android represents a unified term for various platform-specific features. For example, a flavor could determine which icon, app name, API key, feature flag, and logging level is associated with a specific version of your app."

Android setup (`android/app/build.gradle.kts`):
```kotlin
android {
    ...
    flavorDimensions += "default"
    productFlavors {
        create("staging") {
            dimension = "default"
            applicationIdSuffix = ".staging"
        }
        create("production") {
            dimension = "default"
            applicationIdSuffix = ".production"
        }
    }
}
```

The flag:
```
$ flutter (run | build <subcommand>) --flavor <flavor_name>
```
```
$ flutter build apk --flavor staging
```

**Reading the flavor at runtime — note this is a first-party API, `appFlavor` from `package:flutter/services.dart`:**
```dart
import 'package:flutter/services.dart';

void main() {
  if (appFlavor == 'production') {
    Config.apiUrl = 'https://api.flavors_example.com';
  } else if (appFlavor == 'staging') {
    Config.apiUrl = 'https://staging.api.flavors_example.com';
  }
  runApp(const MyApp());
}
```

## What this supports / refutes

- **IMPORTANT DIVERGENCE, recorded precisely:** the official flavors page **contains no mention or recommendation of separate entry-point files** (`main_development.dart` / `main_staging.dart`) and **no mention of `--dart-define`**. The official mechanism shown here is native product flavors + `--flavor` + the built-in `appFlavor` constant read inside a **single** `main()`.
- This CONFLICTS in emphasis with the architecture case study (source 86) and with Very Good Core (source 96), both of which show three `main_*.dart` entry points. Both patterns are first-party-blessed somewhere in Flutter's own material; they are not the same pattern.
- RESOLUTION for a decision: `appFlavor` (single entry point) is the lower-boilerplate option and is what the flavors page itself teaches; multiple entry points are what you need when flavors must inject **different dependency graphs** at compile time (e.g. a fake repository in dev), which is exactly the use the architecture guide gives them ("abstract repository classes allow you to create different implementations… for different app environments, such as 'development' and 'staging'", source 87).
- SUPPORTS: flavors are Android/iOS-native config, not a Dart-only concern. Budget the native setup (Gradle product flavors, Xcode schemes/configurations).
