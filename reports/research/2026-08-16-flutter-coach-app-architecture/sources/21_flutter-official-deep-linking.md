# Flutter official deep linking documentation + Android App Links cookbook
- URL: https://docs.flutter.dev/ui/navigation/deep-linking and https://docs.flutter.dev/cookbook/navigation/set-up-app-links
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party Flutter documentation, docs.flutter.dev
- Recency: unknown (page carries no visible date stamp in the fetched render); live as of 2026-08-16
- Bias: Google/Flutter team incentive to steer users toward first-party solutions (Router API, go_router) and away from legacy named routes.

## Verbatim quotes

From https://docs.flutter.dev/ui/navigation/deep-linking:

> "Deep links are links that not only open an app, but also take the user to a specific location "deep" inside the app. For example, a deep link from an advertisement for a pair of sneakers might open a shopping app and display the product page for those particular shoes."

> "Flutter supports deep linking on iOS, Android, and the web."

> "Opening a URL displays that screen in your app. With the following steps, you can launch and display routes by using named routes (either with the `routes` parameter or `onGenerateRoute`), or by using the `Router` widget."

> "Named routes are no longer recommended for most applications."

The page directs platform setup to two cookbooks:

> "To get started, see our cookbooks for Android and iOS:"
> — `/cookbook/navigation/set-up-app-links`
> — `/cookbook/navigation/set-up-universal-links`

From https://docs.flutter.dev/cookbook/navigation/set-up-app-links — the AndroidManifest.xml intent filter:

```xml
<intent-filter android:autoVerify="true">
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="http" android:host="example.com" />
    <data android:scheme="https" />
</intent-filter>
```

and the Digital Asset Links file:

```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "com.example.deeplink_cookbook",
    "sha256_cert_fingerprints":
    ["FF:2A:CF:7B:DD:CC:F1:03:3E:E8:B2:27:7C:A2:E3:3C:DE:13:DB:AC:8E:EB:3A:B9:72:A1:0E:26:8A:F5:EC:AF"]
  }
}]
```

with the hosting requirement: host the file at `<webdomain>/.well-known/assetlinks.json`.

The cookbook's worked example uses **go_router**, added with:

```
$ flutter pub add go_router
```

## What this supports / refutes

- SUPPORTS: **Deep linking is a platform-configuration problem first and a routing-package problem second.** Neither go_router nor auto_route can make App Links verify; that requires the `android:autoVerify="true"` intent-filter plus a correctly hosted `assetlinks.json` with the real signing-key SHA-256 fingerprint (which differs between debug, internal-testing and Play-signed release builds — a classic shipping trap).
- SUPPORTS: **go_router is the package Flutter's own deep-linking cookbook reaches for.** The official Android App Links walkthrough installs go_router rather than demonstrating raw `onGenerateRoute`.
- SUPPORTS: **`MaterialApp.routes` / named routes are officially deprecated in practice** — "Named routes are no longer recommended for most applications." Any coach-app design built on named routes is starting from an officially discouraged base.
- REFUTES: the idea that the top-level deep-linking page endorses a specific package — the page itself only references the core `Router` widget and named routes; the go_router endorsement lives in the cookbook and in the architecture recommendations (file 38), not on the deep-linking landing page. Do not cite the landing page as a go_router recommendation.
- NOT VERIFIED HERE: the iOS Universal Links cookbook (`/cookbook/navigation/set-up-universal-links`) was referenced but not separately fetched, so no verbatim iOS `apple-app-site-association` guidance is recorded.
