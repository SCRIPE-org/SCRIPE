# SCRIPE Direction Evaluation and Approval Gate

**Decision status:** Awaiting owner approval  
**Recommendation:** Direction A — Operational Ledger  
**Production refactor:** Not started

## Evaluation method

Each direction was evaluated against the same seven seed workflows and fixed theme, locale, viewport, and state matrix. The criteria and integer weights below are reproduced exactly from the supplied `SCRIPE_Design_Direction_Evaluation_Matrix.md`; only scores and evidence notes are added.

| Criterion | Weight | A — Operational Ledger | B — Command Canvas | C — Structured Atlas | Evidence / notes |
|---|---:|---:|---:|---:|---|
| Operational clarity and scanability | 10 | 5.0 | 4.5 | 4.0 | Overview activity, exceptions, utilization, receivable risk, and status ownership |
| Information hierarchy | 10 | 4.5 | 4.5 | 5.0 | A uses a strict ledger baseline; B uses canvas/inspector; C uses the strongest workspace map |
| Dense-table usability | 8 | 5.0 | 4.5 | 4.0 | Same five-row administrator table, compact actions, status, filtering, and narrow reference |
| Form and wizard efficiency | 8 | 4.5 | 3.5 | 5.0 | Four-step tenant activation flow with capability packs, edition, date, note, and policy notice |
| Modal and drawer behavior | 6 | 4.5 | 5.0 | 4.0 | Same long API-key task; A/C use bounded modal while B uses contextual inline-end drawer |
| Long-session comfort | 8 | 5.0 | 4.0 | 5.0 | Neutral foundations, restrained accent, no operational gradients/glow/glass, bounded density |
| Brand recognition without saturation | 7 | 4.0 | 4.5 | 4.0 | Canonical logo plus a single violet context marker; no violet canvas wash |
| Light-theme quality | 7 | 4.5 | 4.0 | 5.0 | Login, overview, tenant, billing, RTL, and empty references rendered in light mode |
| Dark-theme quality | 7 | 4.5 | 4.5 | 4.5 | Near-black neutral canvases and semantic raised surfaces across five dark references |
| Arabic/RTL quality | 7 | 4.5 | 4.0 | 4.5 | Arabic overview rendered with authoritative `lang=ar`, `dir=rtl`, and logical placement |
| Accessibility and keyboard clarity | 9 | 4.5 | 3.5 | 4.5 | One main/skip link, explicit labels/names, semantic states; B carries extra inspector focus risk |
| Responsive behavior | 6 | 4.0 | 3.5 | 4.5 | 390 × 844 administrator reference with no page-level horizontal overflow |
| Distinctiveness / avoids generic AI look | 7 | 4.0 | 5.0 | 4.0 | Ledger strip, event spine/inspector, and workspace atlas are structural anchors, not hue swaps |
| Design-system coherence | 7 | 5.0 | 4.0 | 4.5 | Shared semantic token/state contract with direction-specific shell and surface grammar |
| Implementation risk and migration cost | 6 | 5.0 | 3.0 | 4.0 | Higher is safer: A maps closest to current primitives; B requires the deepest IA/state change |
| Visual regression testability | 4 | 5.0 | 3.5 | 4.5 | A is most deterministic; B adds inspector selection state; all use the same fixed capture matrix |
| **Weighted result** | **117** | **538 / 585 · 92.0%** | **482.5 / 585 · 82.5%** | **521 / 585 · 89.1%** | Score × weight, divided by the maximum 585 points |

Weighted totals use the supplied matrix as decision evidence, not as an automatic selection rule. Non-negotiable strengths, unacceptable risks, hybrid limits, re-prototype needs, and owner approval remain explicit below.

### DFII normalization

The selected `frontend-design` skill defines:

```text
DFII = Impact + Fit + Feasibility + Performance − Consistency Risk
published range = −5 to +15
```

The stated formula can produce 19 when the four positive dimensions are 5 and risk is 1. To avoid silently changing the rubric, this evaluation reports the raw result and caps only the display score at the published maximum of 15.

| Direction | Impact | Fit | Feasibility | Performance | Risk penalty | Raw | Normalized | Interpretation |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| A — Operational Ledger | 4 | 5 | 5 | 5 | 1 | 18 | 15 | Excellent |
| B — Command Canvas | 5 | 4 | 3 | 4 | 4 | 12 | 12 | Excellent threshold; highest governance risk |
| C — Structured Atlas | 4 | 5 | 4 | 5 | 2 | 16 | 15 | Excellent |

## Recommendation

Approve **Direction A — Operational Ledger** as the production foundation.

It best matches SCRIPE's high-density operational work, is the least disruptive path through the existing semantic-variable and shared-component architecture, and provides the strongest common denominator for Venue, Academy, Football Intelligence, Finance, and platform administration. Its restraint directly addresses the observed gradient, glow, glass, colored-shadow, and card-grid sprawl while preserving task throughput.

If the owner wants a bounded hybrid, the evidence supports exactly two optional borrowings:

1. Use Direction B's contextual inspector only for review-heavy, evidence-heavy workflows such as booking conflict resolution, privileged-access review, safeguarding review, and Football Intelligence head-coach review.
2. Offer Direction C's comfortable density only for onboarding, configuration, and lower-frequency read workflows; keep the Operational Ledger compact density for tables, schedules, attendance, receivables, and audit trails.

This is not approval to merge all three systems. The foundation, navigation, token contract, surface hierarchy, table behavior, and default density should remain Direction A unless the owner explicitly specifies otherwise.

## Why not B as the universal foundation?

B is the most memorable and strongest for decision queues, but universal adoption would require a deeper information-architecture change. The current route surface is broad—145 pages, including many lower-frequency configuration and exploratory routes. Replacing contextual navigation with command/search plus inspectors would raise discoverability, focus, URL-state, and responsive complexity before the visual foundation is stable.

## Why not C as the universal foundation?

C gives the best product-map orientation, but SCRIPE's most critical Release 1 operations are dense: availability, reservations, attendance, receivables, evidence, permissions, and audit. Those screens would converge back toward A's ledger pattern, leaving the product with two default surface grammars. C is valuable as a density mode and onboarding/configuration pattern, not as the most economical universal base.

## Approval choices

The owner can approve one of the following:

- **A:** Operational Ledger as designed.
- **B:** Command Canvas as designed, accepting the higher IA and state-management cost.
- **C:** Structured Atlas as designed, accepting a secondary compact grammar for operational data.
- **Bounded hybrid:** A as the foundation, plus the two named B/C borrowings above.
- **Revise:** request concrete changes to one or more directions before approval.

## What approval unlocks

Only after explicit approval, the next phase may produce:

- the production migration/implementation plan;
- canonical token decisions and compatibility mapping;
- shared foundation/component contract changes;
- a route-by-route rollout sequence;
- visual regression and accessibility automation design;
- the first production pilot slice.

Approval does **not** waive behavior preservation, backend authorization, tenant isolation, locale parity, RTL, or test gates.

## What remains stopped

Until approval, do not:

- replace production theme tokens;
- refactor the shared component library;
- change navigation, route behavior, forms, tables, dialogs, or dashboards;
- remove existing customization settings;
- alter API contracts, backend/domain logic, migrations, or schemas;
- claim the new direction is implemented.

## Runtime evidence limitation

The existing local `next start -p 3000` process returned the `/login` HTML shell but all referenced Next.js chunks returned errors because the running process and `.next` output no longer matched. The rendered result was a blank canvas. A service restart was not authorized, so the discovery did not stop or replace that process. Static repository evidence and isolated file-based prototypes were used for the direction comparison. A production migration plan should begin by capturing fresh baseline screens after the owner authorizes restarting the local frontend.
