# Contract & Claim Reconciliation — source-grounded working matrix

| Question | Codex-reported backend | Antigravity-reported frontend | Required closure |
|---|---|---|---|
| Typed create | `POST /api/v1/Parties/people`, `/organizations`; canonical encrypted `id`; Org key optional for compatibility | Dialogs claim typed routes; repository unit suite still includes `create delegates generic payload` | Prove reachable path and eliminate new root-only creation from FE; do not silently delete legacy server route |
| Retry | Person receipt proven; Org receipt table generated but unapplied | UI claims stable Idempotency-Key, Org double-submit guard | Prove per-intent stable key for BOTH; don't conflate client prevention with durable replay until DB upgraded |
| Selector | `GET /api/v1/Parties/people/lookup`, `/organizations/lookup`; returns `{id,type,displayName,fullName,legalName}` envelope | `PartyPicker` docs use `partyRepository.getAll()` and preview phone/email/minor flag | FE switch to typed lookup; narrow projection and type semantics; never map generic subtype ID to PartyId |
| Profile | `GET /api/v1/Parties/{encryptedPartyId}/profile` requires `parties.view` and returns limited names | PartyPicker claims primaryPhone/Email/isMinor; 360 claims broader composites | Separate authorized contactpoint calls; never imply profile safely includes sensitive fields |
| Representatives | Backend describes existing Guardian/EmergencyContact relations only for this use and says affiliation unresolved | FE claims Representatives tab and `AddRelationshipDialog` works | Determine real supported affiliation; no unsupported mutation/no wrong relationship type |
| Contact matching | Typed selector name search; no phone/email matching/fuzzy | BE-002 request proposes OR scan on ContactPoint.Value | Need secure FLS + privacy/search policy; coordinate Shared Search; no unauthorized existence leakage |
| Current migrations | Additive Org receipt across 3 providers, snapshots pass, runtime unapplied | Frontend CRM gate says Org receipt missing from backend | FE gate revise to 'CODE IMPLEMENTED, SCHEMA UNAPPLIED'; NO provider runtime proof |
| CT-03 system invariant | Generic root-only POST still available | FE marks 'all creates typed' PASS | FE call graph and usage telemetry before closure; systemic invariant still open |
| Backend tests | 323/323 Party, 15/15 HTTP focused, build pass, full solution failures outside Party, provider runtime not run | 26/26 unit mocked, tsc pass | Narrow QA pass ≠ full release integration; isolated DB smoke required later |

## Rules for decisions
- Canonical source over speculation: actual code/tests/runtime > agent prose; latest DRs/architecture > aspirational feature matrix.
- Cross-module CRM should reference Party through stable IDs and contracts, not physical cross-module DB FKs or shadow Customer tables.
- Encrypted/opaque Party ID as *API selection token* does not by itself prove safe durable storage semantics. Check identity resolver, rotation, tenant boundaries before CRM uses it as persisted link.
- Phone numbers/emails are not necessarily unique across persons (shared family lines, office contact). Treat as matching signals not automated merge keys.
- No unknown new API URLs (`/tags`, `/batch`, `/addresses`) until implemented & verified.
- Explicitly separate capabilities needed for CRM Lead/Opportunity from eventual Quote/Invoice/Contracts (addresses may be needed later, not required merely to create a CRM opportunity).
