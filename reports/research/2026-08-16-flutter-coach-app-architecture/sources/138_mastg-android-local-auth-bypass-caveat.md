# OWASP MASTG — "Android Local Authentication": local auth is bypassable if no data returns from it

- URL: https://raw.githubusercontent.com/OWASP/owasp-mastg/master/Document/0x05f-Testing-Local-Authentication.md (HTTP 200, 1144 bytes — the chapter is a short overview in MASTG V2; the testable content has moved into `tests/` and `tests-beta/`)
- Retrieved: 2026-08-16
- Type: official-standard
- Credibility (1-5): 5 — current OWASP MASTG master.
- Recency: master branch as of 2026-08-16.
- Bias: Non-profit standards body, no commercial incentive.

## Verbatim quotes

Complete body of the current chapter:

> "# Android Local Authentication
>
> ## Overview
>
> During local authentication, an app authenticates the user against credentials stored locally on the device. In other words, the user \"unlocks\" the app or some inner layer of functionality by providing a valid PIN, password or biometric characteristics such as face or fingerprint, which is verified by referencing local data. Generally, this is done so that users can more conveniently resume an existing session with a remote service or as a means of step-up authentication to protect some critical function.
>
> As stated before in chapter [\"Mobile App Authentication Architectures\"](0x04e-Testing-Authentication-and-Session-Management.md): The tester should be aware that local authentication should always be enforced at a remote endpoint or based on a cryptographic primitive. Attackers can easily bypass local authentication if no data returns from the authentication process.
>
> On Android, there are two mechanisms supported by the Android Runtime for local authentication: the Confirm Credential flow and the Biometric Authentication flow."

The load-bearing sentence, isolated:

> "Attackers can easily bypass local authentication if no data returns from the authentication process."

## What this supports / refutes

- **DIRECTLY SUPPORTS the critical caveat requested for `local_auth`.** OWASP states, as current standard text, that local authentication which returns no data — i.e. a bare success/failure signal — is *easily* bypassable. A Flutter `local_auth.authenticate()` call returns exactly that: a `bool`. Nothing cryptographic comes back from it.
- **SUPPORTS the required secure pattern**: the same sentence names the two acceptable enforcement points — "enforced at a remote endpoint **or** based on a cryptographic primitive". Binding a keystore key to biometric auth is the "cryptographic primitive" branch.
- Note this chapter frames local auth's normal purpose as convenience ("so that users can more conveniently resume an existing session with a remote service"). That is a useful framing for the design: the inactivity lock is a convenience-plus-defence layer over an already-authenticated remote session, not the primary authentication boundary.
- See source 139 for the concrete, named bypass technique (missing `CryptoObject`) and the Frida scripts OWASP links for it.
