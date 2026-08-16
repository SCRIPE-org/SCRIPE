# OWASP MASTG screenshot/backgrounding tests + pub.dev registry snapshot for the Flutter screenshot-blocking packages

- URLs (all HTTP 200 unless noted):
  - https://raw.githubusercontent.com/OWASP/owasp-mastg/master/tests/android/MASVS-PLATFORM/MASTG-TEST-0010.md (deprecated)
  - https://raw.githubusercontent.com/OWASP/owasp-mastg/master/tests/ios/MASVS-PLATFORM/MASTG-TEST-0059.md (deprecated)
  - https://raw.githubusercontent.com/OWASP/owasp-mastg/master/tests-beta/android/MASVS-PLATFORM/MASTG-TEST-0289.md
  - https://raw.githubusercontent.com/OWASP/owasp-mastg/master/tests-beta/ios/MASVS-PLATFORM/MASTG-TEST-0290.md
  - https://raw.githubusercontent.com/OWASP/owasp-mastg/master/knowledge/android/MASVS-STORAGE/MASTG-KNOW-0053.md
  - https://raw.githubusercontent.com/OWASP/owasp-mastg/master/knowledge/ios/MASVS-STORAGE/MASTG-KNOW-0099.md
  - https://pub.dev/packages/screen_protector · https://pub.dev/packages/no_screenshot · https://pub.dev/packages/flutter_windowmanager
  - Registry figures from `https://pub.dev/api/packages/<name>` and `…/score` (HTTP 200 each)
- Retrieved: 2026-08-16
- Type: official-standard + package-registry
- Credibility (1-5): 5 for OWASP text and for registry version/date facts (taken from the JSON API, not from rendered relative dates such as "4 years ago").
- Recency: MASTG master as of 2026-08-16; package dates as listed below.
- Bias: OWASP — none commercial. pub.dev metrics measure popularity and packaging conformance, not security correctness.

## Verbatim quotes — OWASP

### MASTG-KNOW-0053 (Android, "Screenshots")

> "Manufacturers want to provide device users with an aesthetically pleasing experience at application startup and exit, so they introduced the screenshot-saving feature for use when the application is backgrounded. This feature may pose a security risk. Sensitive data may be exposed if the user deliberately screenshots the application while sensitive data is displayed. A malicious application that is running on the device and able to continuously capture the screen may also expose data. Screenshots are written to local storage, from which they may be recovered by a rogue application (if the device is rooted) or someone who has stolen the device."

### MASTG-KNOW-0099 (iOS, "Screenshots")

> "Manufacturers want to provide device users with an aesthetically pleasing effect when an application is started or exited, so they introduced the concept of saving a screenshot when the application goes into the background. This feature can pose a security risk because screenshots (which may display sensitive information such as an email or corporate documents) are written to local storage, where they can be recovered by a rogue application with a sandbox bypass exploit or someone who steals the device."

> "Screenshots are stored inside the app's container at `/var/mobile/Containers/Data/Application/$APP_ID/Library/SplashBoard/Snapshots/sceneID:$APP_NAME-default/`. They are overwritten every time the app enters the background state."

> "The system takes the screenshot after [`applicationDidEnterBackground`](…) completes, so it's common to display an overlay over the content of the screen. When an app comes back to the foreground, [`applicationWillEnterForeground`](…) is called."

### MASTG-TEST-0289 (Android, current V2) and MASTG-TEST-0290 (iOS, current V2)

Both titled, verbatim: "Runtime Verification of Sensitive Content Exposure in Screenshots During App Backgrounding". Both `profiles: [L2]`, `weakness: MASWE-0038`.

MASTG-TEST-0289 overview, verbatim:

> "This test verifies that the app hides sensitive content from the screen when it moves to the background. This is important because Android captures a task screenshot of the app UI when it moves to the background. This screenshot is used for the [Recents screen](…) and transitions, and can expose sensitive content if the app does not protect it."

> "The system stores the screenshots in their containers `/data/system_ce/0/snapshots` or `/data/system`."

MASTG-TEST-0290 overview, verbatim:

> "This test verifies that the app hides sensitive content from the screen when it moves to the background. This is important because iOS captures a snapshot of the app UI when it transitions to the background. This snapshot is used for the [App Switcher](…) and transitions, and can expose sensitive content if the app does not protect it."

Evaluation (both), verbatim:

> "The test case fails if any screenshot displays sensitive data that should have been protected."

**Structural note (retrieval evidence):** MASTG-TEST-0289 (Android) carries `best-practices: [MASTG-BEST-0014]`. MASTG-TEST-0290 (iOS) carries **no `best-practices` key at all** — there is no iOS best-practice to reference.

### MASTG-TEST-0059 (iOS, deprecated) — the prescribed overlay pattern

Front matter, verbatim: `status: deprecated`, `covered_by: [MASTG-TEST-0290]`.

> "The following is a sample implementation using a default background image (`overlayImage.png`) whenever the application is backgrounded, overriding the current view:"

```swift
private var backgroundImage: UIImageView?

func applicationDidEnterBackground(_ application: UIApplication) {
    let myBanner = UIImageView(image: #imageLiteral(resourceName: "overlayImage"))
    myBanner.frame = UIScreen.main.bounds
    backgroundImage = myBanner
    window?.addSubview(myBanner)
}

func applicationWillEnterForeground(_ application: UIApplication) {
    backgroundImage?.removeFromSuperview()
}
```

> "This sets the background image to `overlayImage.png` whenever the application is backgrounded. It prevents sensitive data leaks because `overlayImage.png` will always override the current view."

### MASTG-TEST-0010 (Android, deprecated), verbatim

> "If the option has not been set, the application is vulnerable to screen capturing."

## Exact registry facts — Flutter screenshot-blocking packages

| Package | Latest version | Published (exact) | Likes | Pub points | Downloads/30d | Publisher | Discontinued? |
|---|---|---|---|---|---|---|---|
| `screen_protector` | **1.5.3** | **2026-07-14** | 324 | 150/160 | 125,521 | `inteniquetic.com` | No |
| `no_screenshot` | **2.0.1** | **2026-08-08** | 283 | 160/160 | 112,930 | `flutterplaza.com` | No |
| `flutter_windowmanager` | **0.2.0** | **2021-08-26** | 368 | 160/160 | 6,167 | `adaptant.io` | **No** (see note) |

Raw API output, verbatim:

```
screen_protector      latest 1.5.3  published 2026-07-14T16:03:14.174293Z  isDiscontinued False  versions 30
no_screenshot         latest 2.0.1  published 2026-08-08T20:04:45.070539Z  isDiscontinued False  versions 35
flutter_windowmanager latest 0.2.0  published 2021-08-26T10:40:37.269839Z  isDiscontinued False  versions 5
```

`flutter_windowmanager` full release history (only 5 releases ever):

```
0.0.1+1  2019-10-24
0.0.2    2020-07-03
0.1.0    2021-05-29
0.2.0    2021-08-26   <- latest
```

Tags: `screen_protector` and `no_screenshot` are both `is:wasm-ready`, `is:dart3-compatible` / `is:built-in-kotlin`. `flutter_windowmanager` is also tagged `is:dart3-compatible`.

## What this supports / refutes

- **CONFIRMS the screenshot risk is a current, tested OWASP concern on both platforms** (MASTG-TEST-0289 / 0290, weakness MASWE-0038, profile L2), and that both platforms write the image to local storage where a rooted/jailbroken device or a thief can recover it.
- **CONFIRMS the iOS overlay pattern verbatim**, including which callbacks to use: add the overlay in the background-entry callback, remove it in `applicationWillEnterForeground`. MASTG-KNOW-0099 states the timing precisely: "The system takes the screenshot **after `applicationDidEnterBackground` completes**".
- **THIRD INDEPENDENT CONFIRMATION that iOS has no `FLAG_SECURE`**: the iOS V2 test has no associated best-practice, while the Android one does; and OWASP's iOS remedy is a view overlay, not an API call.
- **ANSWERS "is `flutter_windowmanager` abandoned?" — effectively yes, with precision.** It is **not formally discontinued** on pub.dev (`isDiscontinued: False`, no `replacedBy`), but its latest release `0.2.0` is dated **2021-08-26**, i.e. **~5 years** before retrieval, with only 5 releases in its entire history and 6,167 downloads/30 d — roughly **20× less used** than either live alternative. Treat as unmaintained. It is also Android-only, so it cannot satisfy the iOS half of the requirement at all.
- **SUPPORTS choosing a maintained, cross-platform package.** `no_screenshot` (2.0.1, published 2026-08-08 — eight days before retrieval, 160/160 points) and `screen_protector` (1.5.3, 2026-07-14, 150/160) are both actively maintained and both cover iOS as well as Android. Note both are small third-party publishers, not `flutter.dev` — and MASTG-TEST-0018 (source 139) explicitly cautions: "Be very cautious when using third party SDKs to handle sensitive authentication logic."
- **UNVERIFIED**: I did not read the native source of `screen_protector` or `no_screenshot`, so I cannot confirm *which* iOS callback each uses for its overlay, nor whether their iOS protection covers the preservation archive. That verification is outstanding.
