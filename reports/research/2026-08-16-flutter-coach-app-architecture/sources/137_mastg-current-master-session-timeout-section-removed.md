# OWASP MASTG (current master) — "Mobile App Authentication Architectures": session-timeout section REMOVED

- URL: https://raw.githubusercontent.com/OWASP/owasp-mastg/master/Document/0x04e-Testing-Authentication-and-Session-Management.md (HTTP 200, 34727 bytes)
- Retrieved: 2026-08-16
- Type: official-standard
- Credibility (1-5): 5 — current OWASP MASTG source on the master branch.
- Recency: master branch as of 2026-08-16.
- Bias: Non-profit standards body, no commercial incentive.

## Verbatim quotes

Front-matter of the current file:

> "---
> masvs_category: MASVS-AUTH
> platform: generic
> ---
>
> # Mobile App Authentication Architectures"

The only sentence in the *current* document that touches session termination by time, verbatim:

> "The session is terminated on the server side and session information deleted within the mobile app after it times out or the user logs out."

On logout, verbatim:

> "Many mobile apps don't automatically log users out. There can be various reasons, such as: because it is inconvenient for customers, or because of decisions made when implementing stateless authentication. The application should still have a logout function, and it should be implemented according to best practices, destroying all locally stored tokens or session identifiers."

> "If session information is stored on the server, it should be destroyed by sending a logout request to that server. In case of a high-risk application, tokens should be invalidated. Not removing tokens or session identifiers can result in unauthorized access to the application in case the tokens are leaked."

On general local-auth enforcement, verbatim (this sentence is quoted forward by the local-auth chapter, source 138):

> "The tester should be aware that local authentication should always be enforced at a remote endpoint or based on a cryptographic primitive."

## Measured negative result (retrieval evidence)

Machine-checked on the retrieved file:

```
grep -c -i "timeout"      0x04e (master)  ->  0
grep -o "MSTG-AUTH-[0-9]+" 0x04e (master) ->  (no matches)
```

The same greps against tag `1.1.3` return the "Testing Session Timeout (MSTG-AUTH-7)" section and 10 `MSTG-AUTH-*` IDs (source 136).

## What this supports / refutes

- **CONFIRMS** that current OWASP MASTG contains **no session-timeout test and no `MSTG-AUTH-*` IDs** in its authentication chapter. The word "timeout" appears **zero** times in a 34 KB document titled "Testing Authentication and Session Management".
- **SUPPORTS** the honest conclusion for Q1: at MASVS v2 baseline there is **no OWASP control or MASTG test that mandates a client-side inactivity lock / auto-lock / re-authentication timer**. Anyone claiming otherwise is citing a retired v1 requirement.
- **SUPPORTS** a citable requirement for the *logout purge* half of the blueprint mandate: the app should destroy "all locally stored tokens or session identifiers" on logout. That is current MASTG text, not v1.
- Does **not** support a specific timeout value. The "10 minutes to two hours" range exists only in the retired v1 document (source 136).
