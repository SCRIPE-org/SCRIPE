# Apple Developer — "Preparing your UI to run in the background": the app snapshot, and the absence of a FLAG_SECURE equivalent

- URL: https://developer.apple.com/documentation/uikit/preparing-your-ui-to-run-in-the-background (section anchor `#Prepare-your-UI-for-the-app-snapshot`)
- Machine-readable retrieval path actually used (HTTP 200): https://developer.apple.com/tutorials/data/documentation/uikit/preparing-your-ui-to-run-in-the-background.json
- Also retrieved (HTTP 200 each): `…/uikit/uiapplicationdelegate/applicationdidenterbackground(_:).json`, `…/applicationwillresignactive(_:).json`, `…/uikit/uiscenedelegate/scenewillresignactive(_:).json`
- Retrieved: 2026-08-16
- Type: official-docs (platform vendor)
- Credibility (1-5): 5 — Apple's own documentation data, retrieved from Apple's servers. This is the page OWASP MASTG links to for iOS snapshot guidance (source 154).
- Recency: unknown (no publication date exposed in Apple's docs JSON).
- Bias: Platform vendor. Incentive is API-contract accuracy.

## Verbatim quotes

### "Prepare your UI for the app snapshot" — the decisive section, complete

> "After your app enters the background and your delegate method returns, UIKit takes a snapshot of your app's current user interface. The system displays the resulting image in the app switcher. It also displays the image temporarily when bringing your app back to the foreground."

> "Your app's UI must not contain any sensitive user information, such as passwords or credit card numbers. If your interface contains such information, remove it from your views when entering the background. Also, dismiss alerts, temporary interfaces, and system view controllers that obscure your app's content. The snapshot represents your app's interface and should be recognizable to users. When your app returns to the foreground, you can restore data and views as appropriate. For apps that support state preservation and restoration, the system begins the preservation process shortly after your delegate method returns. Removing sensitive data also prevents that information from being saved in your app's preservation archive."

### "Release resources upon entering the background" — the task list, verbatim item

> "Hide sensitive information (such as passwords) in your app's user interface."

### Which callback fires — verbatim from the same page

> "Upon entering the background, UIKit calls one of the following methods of your app:For apps that support scenes — The  method of the appropriate scene delegate object.For all other apps — The  method of the app delegate object."

### `applicationWillResignActive(_:)` — verbatim abstract and discussion

> Abstract: "Tells the delegate that the app is about to become inactive."
> "UIKit calls this method to let your app know that it is about to move from the active to inactive state. The app moves to the inactive state because of temporary interruptions like an incoming phone call or SMS message, or when the user quits the app and it begins the transition to the background state. An app in the inactive state continues to run but doesn't dispatch incoming events to responders."
> "If you're using scenes (see ), UIKit will not call this method. Use instead to pause any activity or save state."

### `sceneWillResignActive(_:)` — verbatim (the modern replacement)

> Abstract: "Tells the delegate that the scene is about to resign the active state and stop responding to user events."
> "UIKit calls this method for temporary interruptions, such as when displaying system alerts. It also calls the method before transitioning your app to the background state."

### `applicationDidEnterBackground(_:)` — verbatim, timing constraint

> Abstract: "Tells the delegate that the app is now in the background."
> "Return from as quickly as possible. Your implementation of this method has approximately five seconds to perform any tasks and return. If the method doesn't return before time runs out, your app is terminated and purged from memory."
> "If you're using scenes (see ), UIKit will not call this method. Use instead to perform any final tasks."

## Measured negative result

Across all four Apple pages retrieved, there is **no** mention of any API that prevents the snapshot from being taken, no screenshot-blocking flag, and no equivalent of `FLAG_SECURE`. Apple's prescribed remedy is exclusively **"remove it from your views when entering the background"** — i.e. change what is on screen so the snapshot captures something harmless.

## What this supports / refutes

- **CONFIRMS, in Apple's own words, that the iOS pattern is overlay/removal, not suppression.** "Your app's UI must not contain any sensitive user information… If your interface contains such information, **remove it from your views when entering the background**." There is no flag to set; the developer must mutate the view hierarchy before the snapshot is taken.
- **CONFIRMS there is no iOS `FLAG_SECURE` equivalent** — established two independent ways: (a) Apple documents no such API and prescribes removal instead; (b) OWASP MASTG has an Android-only screen-capture-prevention best practice and test with no iOS counterpart (source 152).
- **CORRECTS THE CALLBACK CHOICE — this is a real implementation detail the brief's phrasing gets slightly wrong.** The brief describes overlaying "on `applicationWillResignActive`". Apple's snapshot text says the snapshot is taken "**After your app enters the background and your delegate method returns**", and MASTG-KNOW-0099 states "The system takes the screenshot **after `applicationDidEnterBackground` completes**" (source 154). `willResignActive` also fires for transient interruptions like an incoming call, so overlaying there causes extra visible flashes. The correct hook is the **background-entry** callback — `sceneDidEnterBackground(_:)` for scene-based apps, `applicationDidEnterBackground(_:)` otherwise. Using `willResignActive` is the more conservative option (it fires earlier and covers the app-switcher-invoked-by-gesture case), which is why several packages use it — a defensible trade-off, but it should be a deliberate choice, not an assumption.
- **FLAGS AN ADDITIONAL LEAK PATH** most designs miss, in Apple's words: "For apps that support state preservation and restoration, the system begins the preservation process shortly after your delegate method returns. Removing sensitive data also prevents that information from being saved in your app's **preservation archive**." Sensitive data can persist in the restoration archive, not only the snapshot.
- **FLAGS A HARD TIMING BUDGET**: "approximately five seconds to perform any tasks and return". Any purge-on-background work must fit in that window or be deferred; a synchronous DB wipe on backgrounding risks termination.
