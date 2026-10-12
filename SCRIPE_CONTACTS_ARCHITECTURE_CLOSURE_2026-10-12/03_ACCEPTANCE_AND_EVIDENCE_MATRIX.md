# Acceptance gate and shared delivery protocol

| Gate | Codex must prove | Antigravity must prove |
|---|---|---|
| RULES-01 | Actual root/backend/nested local rules were read; rule-to-file matrix and CLI help/usage captured | Actual frontend/nested local rules were read; View -> ViewModel -> Repository -> Service -> IApiService verified against project standard |
| ID-01 | Public encrypted Party ID validated/decoded at established API boundary, then internal command typed ID used; server-derived tenant and PBAC still enforced | Browser stores/sends only encrypted canonical ID, never raw GUID or decryption logic |
| CP-01 | Authenticated real PostgreSQL **phone and email ContactPoint create** succeed with compliant DTO | Real browser phone/email create, GET and reload persistence; no HTTP 400 |
| CP-02 | Invalid/malformed ID, other-tenant Party ID, missing permission, deleted/inactive Party, FLS or other applicable policy denied | Real errors displayed without leaks, 403/404/422 proven by network status and UI, no loading-only screenshots |
| CP-03 | Ambiguous transport retry has truthful anti-dup strategy, authorized value read and explicit known limitations | Unknown outcome confirmed before retry or safe idempotent replay; no blind duplicate attach |
| REG-01 | Existing Person/Org atomic create, canonical lookup, quota, idempotency tests stay green | Person/Org typed create, PartyPicker, tenant/quota, mobile, Arabic RTL stay green |
| GOV-01 | No unapproved shared DB or provider mutations, no broken old API clients, no remote Git ops | No cross-module changes, bypasses, synthetic tokens, fake API evidence, or remote Git ops |
| EVID-01 | Real SQL + HTTP evidence and exact test command/result, sanitized | Unmocked browser network trace and reliable screenshots; exact assertions and test result |

## Final classification
- **PASS:** the required positive and negative assertions are demonstrated, including saved ContactPoint values read back from RUN2.
- **FAIL:** executable tests run and expose a defect. Fix in the owning module when permitted, then rerun.
- **BLOCKED:** environment, missing contract or additional approval prevents execution. Include precise owner and next action.
- **NOT RUN:** cannot be labeled PASS from mock tests, screenshots, static reports or SHA hashes.

## Explicitly deferred (not concealed)
Company representatives/affiliations (unsupported), phone/email **contact search** (name-only selector currently supported), legacy generic Party root creation (deprecation/cutover decision), encrypted ID/key-rotation long-term reference policy, SQL Server/Oracle runtime parity, and unrelated plugin migration warnings. These are separate tracked decisions; no forced implementation in this closure unless directly necessary to pass an existing promised V1 acceptance gate.

## Security and hygiene
Never log or publish secrets/tokens/connection strings. Rotate compromised external API keys or exposed fixtures via the existing authorized process; do not blindly call external prompt-enhancement services. Source and effective local rules take priority over this pack. If rules conflict, document and escalate only the specific conflict while proceeding with safe independent work.
