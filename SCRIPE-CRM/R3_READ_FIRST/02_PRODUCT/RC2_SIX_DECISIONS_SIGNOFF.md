# Six Founder Product Decisions — Signoff Form (UNSIGNED)

**Source:** original `CRM_P0_DECISION_PACKAGE_RC2.md` (2026-10-08), section A. Recommendations are explicitly *not approvals*. Approval of one choice does not approve implementation or migration.

| # | Question | Choices | Historic recommendation | Founder signed choice/date |
|---|---|---|---|---|
| 1 | Individual buyers B2C | A B2B only · B B2B-first Person & Organization · C equal B2B/B2C | B | **PENDING** |
| 2 | Direct Opportunity without Lead | A always require Lead · B direct permitted with source/rationale · C managers only | B | **PENDING** |
| 3 | Pipelines in P0 | A one fixed global · B one tenant-editable default · C multiple configurable | B | **PENDING** |
| 4 | Record ACL / visibility | A owner only · B owner + assigned team + explicit manager grant · C tenant-wide | B | **PENDING** |
| 5 | Follow-up tasks & messaging | A CRM duplicate own engines · B WorkManagement + Communication integration · C timeline only | B | **PENDING** |
| 6 | Bespoke/custom handoff | A delivery inside CRM · B project-as-task · C typed handoff to delivery owner | C | **PENDING** |

**Decision record fields for each:** option, rationale, approval actor, date, constraints, impact, C1 contract version, Jira reference SCRIPE-730, authorizing statement.

**Additional approved detail needed before concrete stage coding:** default stages + stage IDs/keys, transition graph, required close facts, override ACL, currency semantics, tenant admin permissions. RC2 proposes stable keys and terminal Won/Lost; Figma depicts six stage columns and often an ordinary CLOSED WON column, **a known mismatch** to reconcile before coding.

**Example signoff block:** `#3 B; 2026-MM-DD; authorized by <owner>; exceptions <...>; approved *for product rules only*.` Without explicit content, agent must label proposed.
