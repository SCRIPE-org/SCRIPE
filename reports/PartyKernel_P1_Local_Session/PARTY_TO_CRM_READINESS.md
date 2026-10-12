# PartyKernel to CRM readiness gate (local backend review)

This is a bounded readiness statement, not a claim that Party or CRM is complete.

| Gate | State | Evidence / remaining work |
|---|---|---|
| Typed Person identity | Backend contract ready; deployment gate open | Person + subtype + idempotency receipt + quota are saved through one PartyKernel scoped context/UoW transaction. Existing relational failure/quota/idempotency tests must remain green in the full rerun. |
| Typed Organization identity | Backend contract implemented; apply gate open | Party + Organization profile + quota and optional durable receipt use same scoped transaction. Callers should always send `Idempotency-Key`; migration code is generated for all three providers but not applied. |
| Tenant ownership | Backend selector gate ready | Typed lookups explicitly require authenticated tenant equality on both Party root and matching profile. No request tenant input is accepted. Live multi-provider runtime is unverified. |
| Safe canonical lookup/profile | Backend contract implemented; consumer acceptance pending | Typed lookup returns encrypted Party ID and limited typed names, fails closed when queried identity names are restricted by FLS, and does not return DOB, minor status, TaxId, linked IDs, or contact values. Profile preview is tenant filtered and requires `parties.view` plus the matching typed subtype view permission. |
| Search by contact value | Blocked / out of scope | Email/phone ContactPoint lookup is not included here. No fuzzy matching, contact normalization, or CRM global search was added. A dedicated policy and permission contract is needed before CRM queries contact channels. |
| CRM representative/company affiliation | Blocked | Existing PartyRelationship types only support Guardian/EmergencyContact. `Representative` and company affiliation are not persisted contracts; do not repurpose PartyRole. CRM-owned affiliation lifecycle must be defined in CRM/P2. |
| Contact create atomicity | Separate operation today | ContactPoint create is a later request with its own permission and Party ID. Venue currently suppresses the secondary contact failure before profile refetch; frontend must provide truthful partial-save recovery. No staged multi-request write is atomic. |
| Legacy root-only create | Open system invariant | `POST /api/v1/Parties` remains available for Party Directory compatibility and can create root-only records. Migrate Party Directory in P1; then measure external consumers and retire in P2. No mass repair or deletion. |
| Frontend consumer cutover | Pending frontend owner | See `PARTY_LEGACY_CREATE_CALLER_MATRIX.md`. No frontend/Venue file was touched. |
| Organization retry schema / provider runtime | Schema code generated; runtime gate open | Option B receipt migration generated for SQL Server, Oracle, PostgreSQL; snapshot consistency and offline SQL generation pass. No provider DB was opened and no migration applied. |

## Direct Antigravity handoff

1. Use typed create endpoints, never generic root-only create for new Person/Organization records.
2. Always generate and persist a Person `Idempotency-Key` for the request lifecycle; preserve it across transport retry of the same payload.
3. Use typed Party lookup routes for CRM selector IDs; these are encrypted canonical Party IDs. Do not treat `party.person` / `party.organization` generic lookup IDs as Party IDs.
4. Use the profile route for safe preview. Do not include DOB, minor status, TaxId, raw linked-account IDs, or contact details in the selector result.
5. Keep ContactPoint operations visibly separate until a backend atomic contact-create contract is approved and implemented.
6. Always send a stable Organization `Idempotency-Key`; identical payload retries replay the original encrypted Party ID after the receipt migration is deployed. Until deployment, do not rely on server-side replay behavior.
7. Preserve legacy Party create only for migrated/unknown compatibility consumers; track cutover before retirement.
