# SCRIPE Design Directions

**Status:** Pre-approval design discovery  
**Production UI impact:** None  
**Prototype:** [`prototypes/index.html`](./prototypes/index.html)  
**Evidence index:** [`10-visual-verification-index.md`](./10-visual-verification-index.md)

## Shared product premise

All three directions were applied to the same SCRIPE content and workflow model. They preserve the current product direction:

- one Sports Operations OS spanning Venue, Academy, and Football Intelligence;
- tenant as a commercial, security, administrative, and data boundary;
- capability packs rather than a rigid tenant-type taxonomy;
- booking, pricing, finance, academy sessions, and football evidence shown as related but separately owned concepts;
- dense operator workflows with explicit state, ownership, auditability, and recoverable failure;
- English/Arabic parity, RTL, light/dark, desktop/narrow, and non-happy states as system requirements rather than finishing work.

The comparison is intentionally structural. The directions do not differ only by hue or decoration.

## Direction A — Operational Ledger

### Thesis

A compact, line-led operations console in which status, ownership, scope, and the next valid action are continuously visible. The interface behaves like an operational ledger: information is grouped by accountable workflow and separated with rules, rhythm, and alignment rather than nested decorative cards.

**Dominant tone:** industrial/utilitarian with restrained editorial hierarchy.  
**Differentiation anchor:** a continuous metric strip, hard header baseline, and ledger-like data rows that remain recognizable without the SCRIPE logo.  
**Purpose:** help expert operators scan, compare, and act quickly without obscuring domain boundaries.

### System anatomy

- **Navigation:** narrow product rail for Platform, Venue, Academy, and Football Intelligence; stable contextual sidebar for the selected workspace.
- **Page hierarchy:** breadcrumb, compact title/description/action line, then the primary operational surface. Page titles sit on a shared baseline rather than in hero containers.
- **Data density:** compact by default. Tables, activity logs, quotas, and status fields use aligned rows and tabular numerals.
- **Surfaces:** cards are reserved for bounded operational regions; adjacent metrics share a continuous surface.
- **Forms:** explicit labels and help text; tenant creation is a persistent left-stepper with a large accountable work area.
- **Overlays:** centered, bounded dialogs for short atomic decisions; drawers remain reserved for inspection or long contextual editing.
- **Status:** text plus semantic color and a shape cue. Color never carries state alone.
- **Theme:** neutral gray/near-black foundations, one restrained violet brand accent, and separate positive/warning/critical/info semantics.
- **RTL:** layout uses logical edges; the rail/sidebar, stepper, table alignment, dialog borders, and action ordering mirror together.
- **Responsive:** the contextual sidebar collapses first; the product rail becomes a compact top bar on narrow screens; tables preserve horizontal access rather than deleting fields.
- **Motion:** almost none. State changes may use a short opacity/position transition; no hover scaling, glow, floating cards, or animated gradients.
- **AI-assisted output:** generated suggestions should appear as a clearly labeled draft row or evidence panel with source, confidence, and human review action—not as a magical chat layer.

### Typography and tokens

The prototype deliberately uses the repository's local Inter/Cairo pairing so it works offline and matches the existing localization stack. This is a conscious exception to the generic-font warning in the design skill: introducing a new type family before direction approval would create a brand and loading decision unrelated to the structural comparison. Direction A makes the existing type system distinctive through compact tabular rhythm, small uppercase navigation labels, and strong numeric alignment.

Core token intent:

```text
canvas       neutral 96 / near-black 7
surface      white / neutral 10
line         neutral 86 / neutral 20
brand        restrained violet, used for action and active context
radius       3–6 px for operational surfaces
shadow       overlays only
density      compact, 8–12 px row padding
```

### Representative evidence

![Direction A overview, dark](./evidence/directions/a/03-overview-dark.png)

![Direction A tenant wizard, light](./evidence/directions/a/06-tenant-wizard-light.png)

![Direction A Arabic RTL overview](./evidence/directions/a/10-overview-ar-rtl.png)

![Direction A administrators, narrow](./evidence/directions/a/11-admins-narrow.png)

The full 14-view matrix includes login, overview, administrator table, tenant wizard, API-key dialog, billing, edition configuration, both themes, Arabic RTL, narrow, loading, empty, and error evidence. See the [visual verification index](./10-visual-verification-index.md#direction-a--operational-ledger).

### Strengths

- Best fit for high-frequency administration, booking, attendance, finance, and configuration work.
- Smallest conceptual distance from the current shared component architecture while still replacing the glass/gradient/card-heavy visual language.
- Strong density and comparison behavior without making every screen feel like a dashboard.
- Clear migration path through semantic tokens and shared foundations before route work.
- The most predictable RTL and accessibility profile because hierarchy is largely logical and flow-based.

### Risks and implementation cost

- Precision matters: weak typography or inconsistent row spacing would make it feel merely plain.
- Compact density needs a supported comfortable mode for lower-frequency and touch-heavy workflows.
- The existing generic table/form abstractions are large and highly configurable; simplifying them without changing behavior needs contract tests.
- **Relative implementation cost:** medium. **Migration risk:** lowest of the three.

### DFII

Raw: `4 impact + 5 fit + 5 feasibility + 5 performance − 1 consistency risk = 18`. The skill publishes a maximum range of 15 even though its formula can produce 19; the normalized score is therefore **15/15 — Excellent**. The normalization rule is documented in the evaluation artifact.

---

## Direction B — Command Canvas

### Thesis

An action-first console organized around exceptions, pending decisions, and contextual inspection. Global product navigation becomes a slim rail, the center becomes a work canvas, and review-heavy tasks open in a persistent inspector or edge drawer.

**Dominant tone:** severe minimalist command center.  
**Differentiation anchor:** a colored event spine and persistent contextual inspector that turn lists into prioritized action queues.  
**Purpose:** reduce time-to-decision for operators who work primarily from alerts, reviews, and exceptions.

### System anatomy

- **Navigation:** product rail only; command search and workspace switcher carry more of the movement burden.
- **Page hierarchy:** larger task title, open work canvas, exception queue, and a contextual inspector for the currently selected item.
- **Data density:** compact within queues and tables, but with more breathing space between work regions.
- **Surfaces:** fewer container boundaries; metric values live on a ruled band rather than in independent cards.
- **Forms:** long review/edit forms become inspector panels; bounded creation flows retain a dedicated work canvas.
- **Overlays:** API-key creation becomes an edge drawer, keeping the credential list visible behind the decision.
- **Status:** semantic status remains explicit, while a narrow event spine adds priority and selection context.
- **Theme/RTL:** the inspector and drawers use logical inline-end placement and mirror in Arabic.
- **Responsive:** the inspector collapses into an explicit full-screen detail step; rail becomes a top command strip.
- **Motion:** a single 140–180 ms inspector reveal and selection transition; reduced-motion removes both.
- **AI-assisted output:** a review suggestion can occupy the inspector with cited evidence, uncertainty, and approve/edit/reject controls.

### Typography and tokens

The same repository-local Inter/Cairo base is used for fair comparison. Direction B derives identity from scale contrast, longer line lengths, the event spine, and the edge inspector rather than a novelty font or effect.

```text
canvas       open neutral field
surface      bounded only where ownership changes
brand        selection spine and primary commands
radius       6–10 px
shadow       edge drawer only
density      mixed: compact queues, open canvas
```

### Representative evidence

![Direction B overview with inspector](./evidence/directions/b/03-overview-dark.png)

![Direction B API key edge drawer](./evidence/directions/b/07-api-key-dark.png)

![Direction B billing, light](./evidence/directions/b/08-billing-light.png)

![Direction B administrators error state](./evidence/directions/b/14-admins-error.png)

See the [full Direction B matrix](./10-visual-verification-index.md#direction-b--command-canvas).

### Strengths

- Strongest immediate identity and most memorable task-management model.
- Excellent for approval, conflict resolution, head-coach review, safeguarding review, and operational exception handling.
- Reduces modal stacking by preserving context in an inspector.
- Creates a natural, non-chat-shaped home for explainable AI assistance.

### Risks and implementation cost

- Removing the contextual sidebar increases dependence on global search, command routing, and user memory.
- The inspector adds selection, URL, focus, keyboard, responsive, and stale-state complexity.
- Less suitable as a universal default for broad configuration and exploratory navigation.
- Can hide important context if the inspector becomes a generic dumping ground.
- **Relative implementation cost:** highest. **Migration risk:** high.

### DFII

`5 impact + 4 fit + 3 feasibility + 4 performance − 4 consistency risk = 12/15 — Excellent threshold, but execute with discipline.`

---

## Direction C — Structured Atlas

### Thesis

A calm, structured workspace map that makes SCRIPE's broad product family legible through stable sections, generous reading rhythm, and progressive disclosure. It favors comprehension and orientation over maximum density.

**Dominant tone:** refined institutional minimalism.  
**Differentiation anchor:** a workspace band and generous columnar section map that makes capability hierarchy visible before details.  
**Purpose:** support mixed-frequency administrators who need to understand where they are across a large modular platform.

### System anatomy

- **Navigation:** wider contextual navigation with stronger product and section grouping; global workspace band across the top.
- **Page hierarchy:** more generous title rhythm, comfortable section headers, and explicit configuration maps.
- **Data density:** comfortable by default with compact mode available for tables and scheduling surfaces.
- **Surfaces:** bounded sections are more prominent than in A or B, but remain neutral, line-led, and free of decorative glass or gradient treatment.
- **Forms:** grouped into readable stages with more explanation; strong fit for tenant onboarding, editions, permissions, and compliance configuration.
- **Overlays:** bounded modal for atomic creation and a full-page flow for complex work.
- **Status/theme/RTL:** identical semantic contract to A, with more space around labels and field help; all placement uses logical edges.
- **Responsive:** the workspace map collapses into a top product strip and section picker; metrics form a two-column ledger.
- **Motion:** short disclosure transitions only.
- **AI-assisted output:** recommendations live in dedicated evidence sections within the page hierarchy, preserving the sense of source and ownership.

### Typography and tokens

The repository-local Inter/Cairo pair is retained. Larger typographic intervals and calmer measure distinguish C from the compact ledger rather than a different palette.

```text
canvas       neutral 96 / near-black 7
surface      quiet bounded sections
brand        workspace marker and active navigation
radius       8–12 px
shadow       overlays only
density      comfortable default, compact option
```

### Representative evidence

![Direction C overview, dark](./evidence/directions/c/03-overview-dark.png)

![Direction C login, light](./evidence/directions/c/02-login-light.png)

![Direction C edition configuration](./evidence/directions/c/09-edition-dark.png)

![Direction C administrators empty state](./evidence/directions/c/13-admins-empty.png)

See the [full Direction C matrix](./10-visual-verification-index.md#direction-c--structured-atlas).

### Strengths

- Best orientation and learnability across SCRIPE's broad module and product family.
- Strong for onboarding, configuration, entitlements, compliance, and lower-frequency administration.
- Comfortable reading and touch profile.
- Clean migration path for product-level navigation and taxonomy.

### Risks and implementation cost

- The wider navigation and more generous spacing reduce data area on operational routes.
- Bounded sections can regress into generic card grids unless the design system strictly distinguishes sections from decorative cards.
- Scheduling, attendance, finance, and large-data screens would still need the compact ledger pattern, creating a two-density governance obligation.
- **Relative implementation cost:** medium-high. **Migration risk:** medium.

### DFII

Raw: `4 impact + 5 fit + 4 feasibility + 5 performance − 2 consistency risk = 16`; normalized to **15/15 — Excellent** under the published DFII range.

## Explicit design-system contract comparison

This table makes every prompt-required system decision explicit. Prototype evidence remains authoritative for actual composition and responsive behavior.

| Dimension | A — Operational Ledger | B — Command Canvas | C — Structured Atlas |
|---|---|---|---|
| Shell and navigation | Product rail plus persistent contextual sidebar | Product rail plus command search; no persistent contextual sidebar | Full-width workspace band plus wide section map |
| Canvas, surface, elevated, overlay hierarchy | Neutral canvas; ruled operational surfaces; elevation only for overlays | Open canvas; sparse bounded surfaces; persistent inspector and edge overlays | Neutral canvas; readable bounded sections; elevation only for modal/temporary layers |
| Page hierarchy | Breadcrumb → compact title/actions → primary ledger | Task title → priority queue/canvas → selected-item inspector | Workspace context → generous title → section map → detail |
| Typography scale and weights | 11–12 px metadata, 14 px body, 22–30 px titles; 650–750 emphasis; tabular numerals | 11–12 px queue metadata, 14 px body, 28–32 px task titles; stronger scale contrast | 12 px metadata, 14–15 px body, 24–32 px titles; calmer intervals and reading measure |
| Spacing and density | 4/8 px rhythm; compact rows; comfortable mode only where justified | 8 px rhythm; compact queues with open gaps between work regions | 8/12 px rhythm; comfortable default with explicit compact operational mode |
| Radius and borders | 3–6 px; rules and alignment lead | 6–10 px; fewer borders, event spine indicates selection/priority | 8–12 px; quiet section boundaries with strict anti-card-grid governance |
| Buttons and actions | Primary action in page header; secondary neutral; destructive semantic and confirmed | Current decision lives in inspector; queue actions remain compact; destructive action stays contextual | Page-level primary plus section actions; destructive actions isolated in lifecycle/danger sections |
| Inputs and validation | Persistent labels, concise help, inline field error plus form summary; server error code retained | Labels and errors remain in the canvas/inspector owning the decision; stale/conflict state explicit | More explanatory help and staged validation; summary links back to invalid section |
| Tables and row actions | Compact, aligned, horizontally accessible; uniquely named row menu; no hover elevation | Tables support queues; selection drives inspector; row actions avoid modal stacking | Comfortable default with density switch; explicit horizontal data scroller on narrow screens |
| Cards and summaries | Cards only for bounded ownership; metrics share a continuous strip | Minimal cards; ruled metric band and priority queues | Neutral bounded sections; summaries must represent real grouped ownership, never decorative tiling |
| Tabs | Compact secondary view switch inside a stable resource/detail context | Switch the inspector/canvas mode without replacing global navigation | Prominent detail-view tabs beneath the workspace hierarchy |
| Accordions | Used for optional advanced policy or lifecycle disclosure, not primary navigation | Used sparingly inside the inspector for evidence groups | First-class progressive disclosure for long configuration and compliance detail |
| Steppers | Persistent left stepper for tenant creation and complex accountable flows | Horizontal/compact progress in the canvas; inspector handles the current decision | Spacious staged flow with explanations and review checkpoint |
| Modals and drawers | Centered modal for short atomic work; drawer for long inspection/edit | Inline-end drawer/inspector is primary; modal reserved for irreversible confirmation | Modal for atomic creation; full page for complex work; drawer for secondary inspection |
| Dashboards and analytics | Operational ledger: exceptions, activity, utilization, and finance with purposeful charts | Action canvas: priority and review queues first, analytics subordinate to decisions | Orientation dashboard: product/section overview with comfortable analytical sections |
| Icon strategy | Existing Lucide line set, one optical size per density; text labels retained; directional icons mirror | Minimal line icons; event spine and text carry hierarchy; no decorative icon tiles | Line icons support section mapping; consistent stroke and baseline; no colored icon-card pattern |
| Semantic color strategy | Brand for action/context only; positive/warning/critical/info each pair text, shape, and surface | Same semantics; priority spine may use semantic state but never color alone | Same semantics with more surrounding neutral space; charts use a restrained categorical extension |
| Brand expression | Canonical logo, violet active context, compact precision; no operational gradients/glow/glass | Canonical logo, violet command/selection spine, assertive scale | Canonical logo, violet workspace marker, calmer institutional rhythm |
| Light-theme strategy | Neutral white/gray ledger with strong lines and dark copy | Open neutral canvas with bounded white decision surfaces | Soft neutral canvas with white readable sections and restrained borders |
| Dark-theme strategy | Near-black neutral canvas, neutral raised surfaces, light text; no violet wash | Near-black command field with clear inspector boundary and sparse accent | Near-black canvas with layered neutral sections and comfortable contrast |
| Arabic/RTL behavior | Logical rail/sidebar, stepper, action order, table alignment, and overlay anchoring; identifiers isolated LTR | Inspector/drawer moves to inline-end; queue order and event spine mirror; codes remain LTR islands | Workspace map and disclosure controls mirror; generous copy measure accommodates Arabic expansion |
| Responsive behavior | Sidebar collapses, rail becomes top strip, tables keep labeled horizontal access | Inspector becomes an explicit full-screen detail step; rail becomes command strip | Section map becomes product/section picker; comfortable layout collapses to one column |
| Accessibility posture | One main/skip link; explicit names and focus; modal focus trap/return; compactness cannot reduce targets | Same baseline plus URL-backed selection, inspector announcement, and robust focus transfer | Same baseline plus disclosure state, section navigation, and zoom/reflow emphasis |
| Motion posture | Nearly static; 120–160 ms state transition only; reduced-motion disables | One 140–180 ms inspector/selection transition; no decorative movement | Short disclosure transition only; reduced-motion disables |
| Implementation cost and risk | Medium cost; lowest migration risk; precision and density governance are critical | Highest cost/risk due IA, URL selection, focus, and responsive inspector state | Medium-high cost/risk due dual-density governance and possible card-grid regression |

## Direction boundary

These are decision prototypes, not hidden production implementation. The HTML, CSS, JavaScript, screenshots, and verification report live only in this workbench output. No shared component, token, route, API, test, or localization production file was changed.

The recommended decision is documented in [`05-direction-evaluation.md`](./05-direction-evaluation.md). Broad implementation planning and production refactoring remain stopped until the owner explicitly approves Direction A, B, C, or a precisely bounded hybrid.
