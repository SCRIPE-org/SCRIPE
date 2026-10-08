# Party contact & search minimum policy — propose for founder/architect quick signoff

This document is a **recommendation**, NOT blanket approval of physical schema or algorithm. Codex Backend P2 should verify against production indexes and source/data scale before implementation.

| Decision | Recommended default | Why / caveat |
|---|---|---|
| Phone | Store raw display + normalized E.164 where country is known and parsed; never fake validation of ownership | Multiple people can share number; recycled numbers exist |
| Email | Preserve original + case-normalized search key, consider provider-specific local-part case caveat; verification distinct | Email can be shared; not a global Person unique identifier |
| Contact type and purpose | A Party can have multiple emails/phones; `IsPrimary` only by type and context if formally agreed; store lifecycle states | Current `IsPrimary` boolean has no DB-enforced per-type invariant |
| Search | exact normalized ID/phone/email > prefix name > phrase name > typo candidates, tenant-filtered on every branch | Scalable ranking, explainable matches; avoid universal stemming on human names |
| Arabic names | diacritic/tatweel removal for query keys; Arabic Alef normalization; ى/ي policy tested; retain original accents and spellings | Avoid destructive normalization of canonical source |
| Phone/numerals | Latin/Arabic-Indic digit folding; region-aware parsing; no nation code assumed for global tenant | International use & privacy |
| National ID/Passport | Separate typed identifier category with jurisdiction, issuer, expiry, sensitivity, indexing rights, purpose | Do not globally hardcode unique phone or unconstrained national IDs |
| Duplicate suggestions | Probabilistic, explain match factors and confidence; user can create distinct record with justified override | Family/shared phones; false positives |
| Merge | **Do not auto-merge in P2.** Require explicit survivor/redirect/history semantics and separate signoff | Audit + Finance references could be corrupted |
| Read security | Search can return an allowed Party preview without disclosing protected DOB/ID; masked contacts depending scope | Suggesting a duplicate must not expose foreign tenant/private PII |

**Minimum acceptance:** Exact phone/e-mail, Arabic name variants, partial English name, typos at bounded candidate set; accessible UI, stable pagination, predictable status codes, query plans and load test, cross-tenant negative tests. No claim of magic LLM search. Language-aware stemming is not sensible as a default for a person/company directory; if required later, use opt-in experiment with measured precision/recall.
