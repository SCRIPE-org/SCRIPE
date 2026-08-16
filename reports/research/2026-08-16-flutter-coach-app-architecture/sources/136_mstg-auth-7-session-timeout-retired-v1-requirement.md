# OWASP MASTG v1.1.3 — MSTG-AUTH-7 session timeout (RETIRED requirement, remote-endpoint scoped)

- URL: https://raw.githubusercontent.com/OWASP/owasp-mastg/1.1.3/Document/0x04e-Testing-Authentication-and-Session-Management.md (HTTP 200, 52834 bytes)
- Retrieved: 2026-08-16
- Type: official-standard (historical / superseded version)
- Credibility (1-5): 5 for what it is — the authentic OWASP text at git tag `1.1.3`. **But it is a superseded document**; see "What this supports / refutes".
- Recency: Tag `1.1.3` is the MASVS v1-era MASTG. Superseded by the MASVS v2 restructure (MASVS v2.0.0, 2023-04-01).
- Bias: Non-profit standards body, no commercial incentive.

## Verbatim quotes

Section heading and body, verbatim:

> "### Testing Session Timeout (MSTG-AUTH-7)
>
> Minimizing the lifetime of session identifiers and tokens decreases the likelihood of successful account hijacking.
>
> #### Static Analysis
>
> In most popular frameworks, you can set the session timeout via configuration options. This parameter should be set according to the best practices specified in the framework documentation. The recommended timeout may be between 10 minutes and two hours, depending on the app's sensitivity."

The requirement statement itself, verbatim from the same file's requirements list:

> "- MSTG-AUTH-7: \"Sessions are invalidated at the remote endpoint after a predefined period of inactivity and access tokens expire.\""

Neighbouring requirements in the same list, for scope context:

> "- MSTG-AUTH-4: \"The remote endpoint terminates the existing stateful session or invalidates the stateless session token when the user logs out.\""

> "- MSTG-AUTH-10: \"Sensitive transactions require step-up authentication.\""

## What this supports / refutes

- **SUPPORTS a numeric anchor for timeout selection**: "between 10 minutes and two hours, depending on the app's sensitivity" is a real, retrievable OWASP sentence. It is the only concrete timeout range I could find in any OWASP document.
- **CRITICAL SCOPE LIMIT — REFUTES using this as a client-side app-lock requirement.** MSTG-AUTH-7 says sessions are invalidated **"at the remote endpoint"**. It is a *server* requirement about session/token lifetime. It is **not** a requirement that the mobile app draw a lock screen after N minutes of no touch input. Citing MSTG-AUTH-7 for a client-side inactivity lock would misrepresent the source.
- **STATUS WARNING — this ID is retired.** `MSTG-AUTH-*` IDs belong to MASVS v1 (up to v1.5.0, 2023-01-31). They do not exist in the current 24-control MASVS v2 catalogue (source 40). Blog posts still citing "MSTG-AUTH-7" as a current requirement are working from a superseded standard.
- See source 137 for proof that the current MASTG master branch **removed this section entirely**.
