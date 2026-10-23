# ADR and signoff state

**APPROVED (founder conversation):** ADR-001 internal SCRIPE HQ tenant / one reusable CRM / separate control plane; ADR-002 atomic Person/Org, immutable type and stable canonical id, preserve full name; contextual data completeness per consumer; no Venue reservation without contact phone, but Venue booking payment/deposit changes deferred.

**PRODUCT DESIGN AGREED IN PRINCIPLE, PHYSICAL DB STILL PROPOSED:** FullName primary source as entered; DisplayName; structured given/family names optional; alternative names; tenant-scoped Party master; `Person` and `Organization` lifecycle/required facts must be correct. Do not mark proposed PRD exact columns or entity definitions as founder-approved.

**OPEN AND NONBLOCKING P1:** how to represent normalized contact, unique phone/ID policies, actual fuzzy search implementation/ranking, merge survivor/redirect. Treat P2 as next slice after a short micro-ADR.

**OPEN AND BLOCKING CRM WRITE:** six CRM domain/product choices D1-D6 in `05_CRM/CRM_FAST_PRODUCT_DECISION_BOARD_RC2.md`, Entitlements data migration/cutover mechanics, server authority for fulfillment. The CRM read-only agent prepares recommended choices while Party code ships.

All earlier drafts included in this pack are preserved for knowledge but are superseded by this state sheet for *approval labels*. No assistant or implementation agent may approve unresolved decisions on behalf of the founder.
