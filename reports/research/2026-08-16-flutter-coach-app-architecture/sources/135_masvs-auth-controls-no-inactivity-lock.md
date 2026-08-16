# OWASP MASVS — MASVS-AUTH control group, full verbatim text (and the absence of an inactivity-lock control)

- URL: https://mas.owasp.org/MASVS/ (canonical site). The `https://mas.owasp.org/MASVS/05-MASVS-AUTH/` path returned **HTTP 404**. Control text below retrieved by direct HTTP GET from the project's own source repository:
  - https://raw.githubusercontent.com/OWASP/owasp-masvs/master/controls/MASVS-AUTH-1.md (HTTP 200)
  - https://raw.githubusercontent.com/OWASP/owasp-masvs/master/controls/MASVS-AUTH-2.md (HTTP 200)
  - https://raw.githubusercontent.com/OWASP/owasp-masvs/master/controls/MASVS-AUTH-3.md (HTTP 200)
- Retrieved: 2026-08-16
- Type: official-standard
- Credibility (1-5): 5 — OWASP flagship standard, retrieved from the project's own repository (the same content the website is generated from), not a mirror or blog.
- Recency: MASVS v2.1.0 (latest tagged release, published 2024-01-18 per https://api.github.com/repos/OWASP/owasp-masvs/releases — see source 40).
- Bias: Non-profit standards body. No commercial incentive. Bias risk is toward over-inclusion, not vendor promotion.

## Verbatim quotes

**MASVS-AUTH-1** — complete file:

> "# MASVS-AUTH-1
>
> ## Control
>
> The app uses secure authentication and authorization protocols and follows the relevant best practices.
>
> ## Description
>
> Most apps connecting to a remote endpoint require user authentication and also enforce some kind of authorization. While the enforcement of these mechanisms must be on the remote endpoint, the apps also have to ensure that it follows all the relevant best practices to ensure a secure use of the involved protocols."

**MASVS-AUTH-2** — complete file:

> "# MASVS-AUTH-2
>
> ## Control
>
> The app performs local authentication securely according to the platform best practices.
>
> ## Description
>
> Many apps allow users to authenticate via biometrics or a local PIN code. These authentication mechanisms need to be correctly implemented. Additionally, some apps might not have a remote endpoint, and rely fully on local app authentication."

**MASVS-AUTH-3** — complete file:

> "# MASVS-AUTH-3
>
> ## Control
>
> The app secures sensitive operations with additional authentication.
>
> ## Description
>
> Some additional form of authentication is often desirable for sensitive actions inside the app. This can be done in different ways (biometric, pin, MFA code generator, email, deep links, etc) and they all need to be implemented securely."

## What this supports / refutes

- **REFUTES the premise that MASVS has an inactivity-lock control.** MASVS-AUTH contains **exactly three controls** (AUTH-1, AUTH-2, AUTH-3). The complete 24-control MASVS v2 catalogue (source 40) contains **no control mentioning session timeout, idle timeout, inactivity, auto-lock, screen lock, or re-authentication after a period of time**. The word "timeout" does not appear in any of the three MASVS-AUTH control files.
- The closest MASVS control to an app auto-lock is **MASVS-AUTH-3** ("The app secures sensitive operations with additional authentication"), but its own description frames this as *step-up authentication for sensitive actions*, not as a time-based lock. Citing MASVS-AUTH-3 as a mandate for an inactivity timer would be a stretch of the control text.
- **MASVS-AUTH-2** is the citable control for the biometric/local-auth work: it requires local authentication be done "securely according to the platform best practices" — which is what makes the platform-specific key-binding evidence (sources 139, 144, 146, 147) load-bearing rather than optional.
- Consequence for the blueprint requirement "inactivity lock": there is **no MASVS control ID to cite**. Any inactivity-lock requirement must be sourced elsewhere (see source 136 for the retired MASVS v1 requirement, and source 149 for NIST SP 800-124r2, which does contain a citable idle-lock statement).
