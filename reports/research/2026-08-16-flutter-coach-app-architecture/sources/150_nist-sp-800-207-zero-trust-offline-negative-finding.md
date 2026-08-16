# NIST SP 800-207 (Zero Trust Architecture) — NEGATIVE FINDING: "offline" refers to the policy engine, not to an offline client

- URL: https://nvlpubs.nist.gov/nistpubs/specialpublications/NIST.SP.800-207.pdf (HTTP 200, 966,908 bytes, 59 pages)
- Landing page: https://csrc.nist.gov/pubs/sp/800/207/final
- Retrieved: 2026-08-16
- Type: official-standard
- Credibility (1-5): 5 — NIST Special Publication, retrieved from NIST's own server.
- Recency: SP 800-207 final (August 2020).
- Bias: US government standards body. No commercial incentive.

## Measured negative result (retrieval evidence)

I searched all 59 pages of the PDF for terms that would indicate guidance on a *client device* operating without connectivity:

```
regex: offline | not connected | disconnect | unable to (reach|connect) | cached
matches: PAGE 36 only  ->  ['offline']
```

Exactly **one** page in the entire document matched, and its context is not about client devices.

## Verbatim quote (the single match, in context)

> "A hosting provider may also accidentally take a cloud-based PE or PA offline. Cloud services have experienced disruptions in the past, both infrastructure as a service (IaaS) and SaaS. An operational error could prevent an entire enterprise from functioning if the policy engine or policy administrator component becomes inaccessible from the network."

Immediately preceding context, verbatim:

> "Enterprises can mitigate this threat by having the policy enforcement reside in a properly secured cloud environment or be replicated in several locations following guidance on cyber resiliency [SP 800-160v2]. This mitigates the risk but does not eliminate it."

> "It is also possible that an attacker could intercept and block traffic to a PEP or PA from a portion or all of the user accounts within an enterprise (e.g., a branch office or even a single remote employee). In such cases, only a portion of enterprise subjects is affected. This is also possible in legacy remote-access VPNs and is not unique to ZTA."

## What this supports / refutes

- **REFUTES the hope that NIST SP 800-207 provides a citable client-side offline-lease requirement.** The word "offline" appears once in 59 pages and refers to the **Policy Engine / Policy Administrator** being unavailable — a server-availability concern, the mirror image of our problem. SP 800-207 does not address what a client should do with cached sensitive data while it cannot reach the policy point.
- **This is an important honest limit for Q4.** Zero-Trust literature is frequently invoked as authority for offline TTLs. On the primary text, it is not. Anyone citing SP 800-207 for "clients must enforce an offline lease" is citing something that is not in the document.
- **Indirectly supportive, at the level of principle only**: SP 800-207's architecture is built on the premise that access decisions are made by a policy point per request. A device that cannot reach the policy point therefore has no valid current authorization — which is the conceptual argument for refusing cached data past a lease. But that is an inference we are drawing, **not** a NIST statement, and it must be labelled as such.
- **The citable requirement for the offline lease is NIST SP 800-124r2 §4.2.1.2 (source 149), not SP 800-207.**
