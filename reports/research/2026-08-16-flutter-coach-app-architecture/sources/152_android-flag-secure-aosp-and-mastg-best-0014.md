# Android `FLAG_SECURE` — AOSP javadoc + OWASP MASTG-BEST-0014 / MASTG-TEST-0291

- URLs:
  - https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/java/android/view/WindowManager.java?format=TEXT (HTTP 200)
  - https://raw.githubusercontent.com/OWASP/owasp-mastg/master/best-practices/MASTG-BEST-0014.md (HTTP 200)
  - https://raw.githubusercontent.com/OWASP/owasp-mastg/master/tests-beta/android/MASVS-PLATFORM/MASTG-TEST-0291.md (HTTP 200)
  - Rendered reference https://developer.android.com/reference/android/view/WindowManager.LayoutParams#FLAG_SECURE — **FETCH FAILED** (WebFetch returned only site navigation; body did not survive conversion). AOSP source below is the upstream of that page.
- Retrieved: 2026-08-16
- Type: official-docs (AOSP) + official-standard (OWASP)
- Credibility (1-5): 5 — platform source of record and current OWASP master.
- Recency: AOSP `refs/heads/main` and MASTG master, both as of 2026-08-16.
- Bias: Platform vendor (API contract accuracy) and non-profit standards body. No commercial incentive.

## Verbatim quotes

### AOSP `WindowManager.java` — the `FLAG_SECURE` javadoc, complete

> "    /** Window flag: treat the content of the window as secure, preventing
>          * it from appearing in screenshots or from being viewed on non-secure
>          * displays.
>          *
>          * <p>See {@link android.view.View#setContentSensitivity(int)}, a window hosting
>          * a sensitive view will be marked as secure during media projection, preventing
>          * it from being viewed on non-secure displays and during screen share.
>          *
>          * <p>See {@link android.view.Display#FLAG_SECURE} for more details about
>          * secure surfaces and secure displays.
>          */
>         public static final int FLAG_SECURE"

### OWASP MASTG-BEST-0014 — "Preventing Screenshots and Screen Recording"

Front matter, verbatim:

> "title: Preventing Screenshots and Screen Recording
> alias: preventing-screenshots-and-screen-recording
> id: MASTG-BEST-0014
> platform: android"

Body, verbatim:

> "Ensure the app hides sensitive content, such as card numbers and passcodes, from screenshots, screen recording, nonsecure displays, task switcher thumbnails, and remote screen sharing. Malware may capture screen output and extract confidential information. Protect on screen keyboards or custom keypad views as they may leak keystrokes from passcode fields. Screenshots can be saved in locations accessible to other apps or a local attacker."

> "Setting [`FLAG_SECURE`](https://developer.android.com/security/fraud-prevention/activities#flag_secure) on the window prevents screenshots (or appear black), blocks screen recording, and hides content on nonsecure displays and in the system task switcher."

### OWASP MASTG-TEST-0291 — "References to Screen Capturing Prevention APIs"

Front matter, verbatim:

> "title: References to Screen Capturing Prevention APIs
> platform: android
> id: MASTG-TEST-0291
> type: [static, code]
> profiles: [L2]
> best-practices: [MASTG-BEST-0014]
> weakness: MASWE-0038"

Overview and failure modes, verbatim:

> "On Android, developers can prevent screenshots and nonsecure display mirroring using [`FLAG_SECURE`](…). When set, Android blocks screenshots and prevents content from appearing on a nonsecure display, including remote screen sharing. Users see a blank screen if they attempt a screenshot or when the app moves to the background."

> "Developers typically apply the flag with [`addFlags()`](…) or [`setFlags()`](…). Common failure modes include not setting `FLAG_SECURE` on all sensitive screens or clearing the flag during transitions e.g., using [`clearFlags()`](…) or `setFlags()`."

Evaluation, verbatim:

> "The test case fails if the relevant APIs are missing or inconsistently applied on any UI component that displays sensitive data, or if code paths clear the protection without an adequate justification."

## What this supports / refutes

- **CONFIRMS `FLAG_SECURE` is the correct and sufficient Android mechanism**, and confirms its scope is broader than screenshots alone: it covers screenshots, screen recording, non-secure displays, remote screen share / media projection, **and** the task-switcher thumbnail. One flag closes all of those on Android.
- **SUPPORTS a specific implementation warning that matters for Flutter.** MASTG-TEST-0291's named failure modes are "not setting `FLAG_SECURE` on all sensitive screens" and "clearing the flag during transitions". `FLAG_SECURE` is a **window**-level flag, but Flutter runs the whole app in a single Android window. So a Flutter app cannot scope it per-route the way a multi-Activity Android app can — it must be toggled on route change, and toggling is exactly the "cleared during transitions" failure mode OWASP flags. **The safe posture for this app is to set `FLAG_SECURE` once for the whole app and never clear it**, rather than to toggle per-screen.
- **ESTABLISHES THE ASYMMETRY THAT ANSWERS Q6.** MASTG-BEST-0014 is `platform: android`. MASTG-TEST-0291 ("References to Screen Capturing Prevention APIs") is `platform: android`. There is **no iOS counterpart** to either in the MASTG best-practices or tests-beta directories — the iOS backgrounding test (MASTG-TEST-0290, source 154) carries no `best-practices` entry at all. OWASP has no iOS screen-capture-prevention API to point at **because iOS has none**. This is corroborating structural evidence for "there is no iOS FLAG_SECURE equivalent", independent of Apple's docs.
- Citable IDs for the screenshot posture: **MASTG-BEST-0014**, **MASTG-TEST-0291**, weakness **MASWE-0038**, profile **L2**.
