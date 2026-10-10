# Contacts name strategy — decision-grade recommendation

## The important separation

**Product vocabulary:** Contacts is familiar to operators and Odoo users, means a workspace where you find and work with people and organizations. **Domain vocabulary:** Party is a neutral legal/business identity abstraction; a Party need not have a phone, email, contactability or customer relationship; identities may later participate in CRM, HRMS, Academy and other bounded contexts. Renaming `Party` entity itself to `Contact` can silently narrow semantics and collide with existing `ContactPoint` data types.

### Proposed nomenclature

| Audience | Current technical concept | User-facing proposal | Technical decision |
|---|---|---|---|
| Left navigation | PartyKernel module | **Contacts / جهات الاتصال** | UI label replace after existing navigation check |
| Directory | Party Directory | **All Contacts** or **People & Organizations** | Keep domain Party APIs initially |
| Kind | Party.Type Person | Person / شخص | Preserve Person subtype |
| Kind | Party.Type Organization | Organization / مؤسسة | Preserve Organization subtype; could use Company *only* if business covers non-company orgs? Prefer Organization |
| Unique identity | PartyId | Contact ID (display alias) / معرف جهة الاتصال | Keep actual immutable `PartyId` at protocol/entity level |
| Phone/email | ContactPoint | Contact Methods / وسائل التواصل | Avoid naming collision with Contacts workspace |
| PartyRole | Business Roles | Business Roles & Associations | Do not conflate Identity/security roles |
| PartyRelationship | Relationships | Relationships / العلاقات | Keep type/direction/effective date semantics |
| MergeCandidate | Identity Candidates | Possible Duplicates / احتمالات التكرار | Not actual merge |
| Company person link | Relationship | People & Representatives | Avoid duplicate person creation; link existing canonical Person |

## Why not globally rename now

1. `PartyKernel` spans `.NET` projects, namespaces, EF contexts/migrations/provider snapshots, module discovery, entity IDs and relationships, compiled tests, CLI scopes.
2. API clients and external integrations may depend on `POST /api/v1/Parties`, typed `/people` and `/organizations`, profile endpoints, DTO names, encrypted IDs, and literal permission/feature/quota strings.
3. Backend feature defaults (`PartyKernel.Access`, `PartyKernel.Enabled`, `PartyKernel.Parties.MaxPerTenant`) gate actual subscriptions/tenant functionality. Renaming can silently disable tenants or break role grants.
4. The route name may be referenced in navigation, bookmarks, browser tests and documentation; deep-link compatibility matters.
5. Adding `Contacts` next to `ContactPoint` makes code semantics ambiguous if identity and communication channel are treated as one type.
6. 116 dirty/uncommitted changes with unrelated edits reported in existing local worktree. A sweeping rename in parallel could destroy concurrent work.

## Recommended migration stages

**Stage 0 (now)**: read-only inventory and explicit vocabulary choice. Distinguish user-visible label from technical namespace.

**Stage 1 (low risk)**: when owner approves, user-facing navigation/menu/heading/localization copy to Contacts, preserve existing route, permissions, module registration and IDs; tests EN/AR/RTL/accessibility, screenshots. For optional `/contacts` route use safe redirect/alias **only after route audit**, not silent replacement.

**Stage 2 (optional)**: public-facing frontend names (`ContactsWorkspaceView`) under internal Party service aliases, only with compatibility. Don't churn stable domain types unless they block work. Evaluate maintenance overhead of synonyms.

**Stage 3 (usually unnecessary)**: major internal module rename requires documented business value, compatibility map, exhaustive search-based inventory, provider-neutral schema/API plans, migration + rollback + external consumer notices, staged deployment and end-to-end proof. Explicit owner approval required before starting.

## Anti-goals

- No automatic rename of `PartyId` to `ContactId` in persisted entities or consumer FKs.
- No automatic rename of storage tables or migrations purely for branding.
- No sudden replacement of `parties.*` permissions or `PartyKernel.Enabled` feature strings.
- No forced Party phone/email because the UI workspace is called Contacts.
- No Odoo schema mimicry or ownership crossover into CRM.
