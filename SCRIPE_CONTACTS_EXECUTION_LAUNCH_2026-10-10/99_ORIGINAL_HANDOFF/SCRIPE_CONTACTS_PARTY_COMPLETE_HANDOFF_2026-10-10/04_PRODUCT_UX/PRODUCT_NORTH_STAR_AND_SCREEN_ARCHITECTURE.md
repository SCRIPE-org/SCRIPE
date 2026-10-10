# SCRIPE Contacts Workspace — product north star and information architecture

## North star

An operator opens **Contacts**, searches for the real human/organization, sees trustworthy identity and relationships, decides whether to reuse or create, manages channels/addresses and governed roles, and always knows what has been verified versus merely entered. All other business modules reference a canonical Party rather than maintaining duplicates.

## UX principles

- **Search before create** as affordance, not an unsafe duplicate gate; clear create anyway when evidence weak.
- **Both People and Organizations** in one directory, with distinct profile experiences.
- **One clean workspace**: table/list as high-density primary, cards as secondary, optional preview drawer; no isolated CRUD navigation sprawl.
- **Progressive details** and no mandatory fabricated first/last or universal phone.
- **Known record vs new record** chooser with labeled evidence and keyboard navigation; Party-owned query policies; consumer modules will adopt later.
- **Meaningful type** and affordances: Person FullName, Organization LegalName; Organization profile representatives support link-existing Person rather than duplicate creation.
- **Domain truth**: `Verified` only if actual verification evidence, score meaning explicit, audit real, no fabricated activity or analytics.
- **Privacy first**: masked/restricted IDs, DOB/minor, tenant scope, FLS, role-authorized actions; do not surface secrets in previews/search.
- **Design authority**: actual SCRIPE app screenshot + dark graphite/lime palette and existing shared UI primitives; don't globally recolor architecture/design token scheme to match a concept.
- **Accessibility/performance**: AR/EN RTL, screen reader labels, keyboard-first CRUD and selectable results, no mobile horizontal overflow, semantic focus/escape behavior.

## Recommended frontend information architecture

```
Contacts  /  جهات الاتصال
├─ All Contacts (People + Organizations)
│  ├─ Search | Filters | Saved views (if supported) | Sort | Table | Cards
│  ├─ Preview Drawer
│  ├─ New Person
│  └─ New Organization
├─ Person 360 /contacts/people/{encryptedId}? (alias, not agreed)
│  ├─ Overview & Identity
│  ├─ Contact Methods
│  ├─ Addresses
│  ├─ Relationships & Roles
│  ├─ Identifiers & Evidence (restricted)
│  └─ Activity & Data Quality
├─ Organization 360 /contacts/organizations/{encryptedId}? (alias, not agreed)
│  ├─ Overview & Legal Identity
│  ├─ Contact Methods & Addresses
│  ├─ People & Representatives
│  ├─ Affiliations & Relationships
│  ├─ Identifiers & Evidence (restricted)
│  └─ Activity & Data Quality
└─ Governance (permissioned; later)
   ├─ Possible Duplicates
   ├─ Identity Resolution Comparison
   ├─ Data Stewardship
   └─ Import/Export (governed)
```

The proposed URLs are *design placeholders*, not approved API/routes. Existing `/party-kernel/parties` must remain until a compatibility plan.

## Operational journeys

### Journey A — Find, preview and reuse Person
Enter Arabic/English/phone/email query; auto-detect query intent with safe bounds; rank exact contact/ID if authorized; show candidate list with context and explanation; select existing canonical PartyId; if not found and role permits, start typed Create Person preserving full name; ensure Person idempotency stable; return selected Party.

### Journey B — Create organization and link an existing person
Create legal name distinct from display; save canonical org; search Person directory for representative; create directional relationship with effective dates/authority evidence where needed; don't create a new Person automatically just because representative fields are typed.

### Journey C — Contact management
Add multiple categorized phone/email entries, normalize for search without losing user-entered originals; verification separate from format; show primary within proper purpose; failed secondary save does not roll back Party; recovery UI reuses existing PartyId.

### Journey D — Identity conflict
Show possible duplicate signals from multiple evidence types; never auto-merge; reviewer compares fields, provenance, roles, references, chooses survivor under documented policy; preserve history. Cross-module reference redirect pending consumer integration gate.

### Journey E — Consumer (future interface contract only)
Contextual consumer uses Party lookup to find existing Person or Organization or create typed new; after selection consumer checks domain-specific readiness. Don't modify consumer now.

## Frontend target screens and honest status

| Screen | Agent-reported current state | Next design gate |
|---|---|---|
| Directory | Search, list/cards, chips, drawer, pagination | Server-truth search and visual fidelity evidence |
| Person create | FullName typed create, optional contact | Stable retry, no false verified, usable partial save |
| Org create | Legal/Display separation | Stable future idempotency support, truth of secondary writes |
| Person 360 | Basic tabs and completeness meter | Real data semantics, contact privacy, accessible UI |
| Org 360 | Representative tab and legal identity | Real relationship creation/reuse, org semantics |
| Contact methods | Basic list/actions | Status, purpose, verification, lifecycle (contract needed) |
| Addresses | Informational note | Backend + UI not implemented |
| Identifiers | Not complete | Restricted exact lookup and typed storage |
| Relationships/Roles | Basic CRUD/tab | Temporal/directional/representative validity |
| Duplicate workbench | Candidate infrastructure only | Review/compare/merge process |
| Audit and quality | Timestamps/score | Real events, provenance, scored policy |
| Import/Export | Not proven | Domain security + idempotent mapping plan |

## Avoid UI parity theater

An attractive screenshot doesn't prove functioning role restrictions, form persistence, real query results, keyboard access, or backend E2E. Test and inspect each separately.
