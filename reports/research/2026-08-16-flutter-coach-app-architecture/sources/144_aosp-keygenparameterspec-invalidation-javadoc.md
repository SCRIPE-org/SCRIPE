# AOSP `KeyGenParameterSpec.java` — verbatim javadoc on key invalidation (`setUserAuthenticationRequired`, `setInvalidatedByBiometricEnrollment`, `setUserAuthenticationParameters`)

- URL: https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/keystore/java/android/security/keystore/KeyGenParameterSpec.java?format=TEXT (HTTP 200, 123892 bytes base64; 1918 lines decoded)
- Rendered equivalent: https://developer.android.com/reference/android/security/keystore/KeyGenParameterSpec.Builder — **FETCH FAILED** via both WebFetch (returned only site navigation, no method bodies) and curl (`curl: (47) Maximum (50) redirects followed`). The AOSP source below is the upstream from which that page's text is generated.
- Retrieved: 2026-08-16
- Type: official-docs (primary — vendor source of record)
- Credibility (1-5): 5 — Google's own platform source; this javadoc *is* the reference documentation.
- Recency: `refs/heads/main` as of 2026-08-16.
- Bias: Platform vendor. Incentive is accuracy in API contracts; no marketing pressure in javadoc.

## Verbatim quotes

### `setUserAuthenticationRequired(boolean)` — the invalidation contract

> "     * <li>The key can only be generated if secure lock screen is set up (see
>      * {@link KeyguardManager#isDeviceSecure()}). Additionally, if the key requires that user
>      * authentication takes place for every use of the key (see
>      * {@link #setUserAuthenticationValidityDurationSeconds(int)}), at least one biometric
>      * must be enrolled (see {@link BiometricManager#canAuthenticate()}).</li>"

> "     * <li>The key will become <em>irreversibly invalidated</em> once the secure lock screen is
>      * disabled (reconfigured to None, Swipe or other mode which does not authenticate the user)
>      * or when the secure lock screen is forcibly reset (e.g., by a Device Administrator).
>      * Additionally, if the key requires that user authentication takes place for every use of
>      * the key, it is also irreversibly invalidated once a new biometric is enrolled or once
>      * no more biometrics are enrolled, unless {@link
>      * #setInvalidatedByBiometricEnrollment(boolean)} is used to allow validity after
>      * enrollment, or {@code KeyProperties.AUTH_DEVICE_CREDENTIAL} is specified as part of
>      * the parameters to {@link #setUserAuthenticationParameters}.
>      * Attempts to initialize cryptographic operations using such keys will throw
>      * {@link KeyPermanentlyInvalidatedException}.</li>"

### `setInvalidatedByBiometricEnrollment(boolean)` — complete javadoc

> "         * Sets whether this key should be invalidated on biometric enrollment.  This
>          * applies only to keys which require user authentication (see {@link
>          * #setUserAuthenticationRequired(boolean)}) and if no positive validity duration has been
>          * set (see {@link #setUserAuthenticationValidityDurationSeconds(int)}, meaning the key is
>          * valid for biometric authentication only.
>          *
>          * <p>By default, {@code invalidateKey} is {@code true}, so keys that are valid for
>          * biometric authentication only are <em>irreversibly invalidated</em> when a new
>          * biometric is enrolled, or when all existing biometrics are deleted.  That may be
>          * changed by calling this method with {@code invalidateKey} set to {@code false}.
>          *
>          * <p>Invalidating keys on enrollment of a new biometric or unenrollment of all biometrics
>          * improves security by ensuring that an unauthorized person who obtains the password can't
>          * gain the use of biometric-authenticated keys by enrolling their own biometric.  However,
>          * invalidating keys makes key-dependent operations impossible, requiring some fallback
>          * procedure to authenticate the user and set up a new key."

### `setUserAuthenticationParameters(int timeout, int type)` — the auth-validity window

> "         * Sets the duration of time (seconds) and authorization type for which this key is
>          * authorized to be used after the user is successfully authenticated. This has effect if
>          * the key requires user authentication for its use (see
>          * {@link #setUserAuthenticationRequired(boolean)}).
>          *
>          * <p>By default, if user authentication is required, it must take place for every use of
>          * the key.
>          *
>          * <p>These cryptographic operations will throw {@link UserNotAuthenticatedException} during
>          * initialization if the user needs to be authenticated to proceed. This situation can be
>          * resolved by the user authenticating with the appropriate biometric or credential as
>          * required by the key."

> "         * @param timeout duration in seconds or {@code 0} if user authentication must take place
>          *        for every use of the key."

The deprecated predecessor's parameter contract, verbatim:

> "         * @param seconds duration in seconds or {@code -1} if user authentication must take place
>          *        for every use of the key."

## What this supports / refutes

- **DIRECTLY SUPPORTS the Q3 premise, in Google's own words.** The exact phrase "irreversibly invalidated" appears twice. Enrolling a new fingerprint, deleting all biometrics, disabling the secure lock screen, or a Device-Administrator-forced lock-screen reset each **irreversibly** kill an auth-bound key.
- **SUPPORTS the mandatory recovery path — and this is the strongest single sentence for the design:**
  > "However, invalidating keys makes key-dependent operations impossible, requiring some fallback procedure to authenticate the user and set up a new key."
  Google explicitly states that a fallback re-bootstrap procedure is *required*. This is a citable requirement, not a reasoned inference, for "the app must detect invalidation and re-bootstrap rather than crash-loop".
- **SUPPORTS the detection mechanism precisely**: `KeyPermanentlyInvalidatedException` on operation init (permanent → re-bootstrap) versus `UserNotAuthenticatedException` (transient → prompt for auth). These are two different exceptions with two different correct responses, and conflating them is how a crash-loop gets built.
- **SUPPORTS the inactivity-lock mechanism**: `setUserAuthenticationParameters(timeout, type)` with `timeout = 0` forces authentication for *every* key use. A non-zero timeout is an OS-enforced re-auth window — the only inactivity lock that survives a hooked Dart layer.
- **IDENTIFIES A TRADE-OFF that the design must resolve explicitly**: `setInvalidatedByBiometricEnrollment` "applies only to keys which require user authentication … **and if no positive validity duration has been set**". So enrollment-change invalidation and a non-zero auth-validity window are mutually exclusive on Android. You get one or the other, not both.
- Note `setUserAuthenticationValidityDurationSeconds(int)` is marked `@Deprecated` in favour of `setUserAuthenticationParameters(int, int)`.
