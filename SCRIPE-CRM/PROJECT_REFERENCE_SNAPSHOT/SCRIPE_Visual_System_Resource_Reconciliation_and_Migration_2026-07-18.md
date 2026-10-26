# SCRIPE Visual System Resource Reconciliation and Migration — 2026-07-18

> **Status:** CURRENT RECONCILIATION DECISION  
> **Purpose:** Identify which SCRIPE Project Resources must change after the neutral-first product UI decision, define the authority relationship between brand/showcase material and application UI, and provide exact replacement language for older references.  
> **Governing visual authority:** `SCRIPE_Brand_and_Showcase_System_CURRENT.md`  
> **Machine-readable reference:** `SCRIPE_Design_Tokens_Reference_2026-07-18.json`

---

# 0. Decision Summary

The previous visual resources correctly established SCRIPE's violet, blue, cyan, magenta, and dark-obsidian brand identity. The weakness was that some wording and showcase examples could be interpreted as requiring those colors across the entire application shell.

That interpretation is now superseded.

The canonical application rule is:

```text
Neutral application canvas and surfaces
+ restrained SCRIPE brand accent
+ semantic status colors
+ contextual product accents
+ separately tuned light and dark themes
```

The correction does not abandon SCRIPE's brand. It separates:

```text
Brand palette
from
Application surface palette
```

---

# 1. Files Directly Affected

| File | Action | Reason |
|---|---|---|
| `SCRIPE_Brand_and_Showcase_System_CURRENT.md` | Replace with the 2026-07-18 rewritten edition | The old visual foundation was too easy to interpret as purple-first application theming |
| `SCRIPE_AI_CONTEXT_MASTER_REFERENCE_PACK_2026-07-17.md` | Patch Brand section | It explicitly says “dark obsidian/purple foundation,” which is acceptable for brand/showcase but too broad for product UI |
| `SCRIPE_AI_CONTEXT_MASTER_CURRENT_2026-07-17.md` | Patch Current Branding section | Same ambiguity between brand posture and application canvas |
| `SCRIPE_MASTER_Showcase_EN.html` | Reclassify and optionally restyle | It is a marketing/showcase artifact, not the source of truth for application surfaces |
| `SCRIPE_MASTER_Showcase_AR_RTL.html` | Reclassify and optionally restyle | Same as English showcase; retain RTL correctness |
| `SCRIPE_Project_Resources_Master_Index_REFERENCE_PACK_2026-07-17.md` | Add visual authority note and token resource | Agents must know which files govern product UI |
| `SCRIPE_Project_Resources_UPLOAD_PACK_README.md` | Add the token and reconciliation files | New chats and agents need the corrected references |

---

# 2. Files That Need Cross-Reference, Not Broad Rewrite

The following resources remain conceptually correct. They need only a short pointer to the current visual authority when next regenerated:

| File | Existing content | Required treatment |
|---|---|---|
| `book.md` | Operator-first UX, workspaces, English/Arabic, RTL | Add one sentence that theme/color behavior is governed by the brand/product UI reference |
| `SCRIPE_Ultimate_Master_Blueprint.md` | Experience channels, EN/AR/RTL, accessibility | Do not duplicate palette details; point to the brand/product UI reference |
| `SCRIPE_Sports_Operations_OS_Release_1_Master_Execution_Blueprint.md` | Requires Operations Web, EN/AR/RTL, accessible states | Keep scope; add visual quality gates by reference |
| Specialized Venue/Academy/Football blueprints | Define required screens and workflows | Keep domain behavior; visual implementation follows the canonical theme system |
| `SCRIPE_Product_Knowledge_Base.md` | Product and experience summary | No palette duplication required |
| `SCRIPE_Product_Stories_and_Use_Cases_CURRENT.md` | Human-centered journeys | No palette duplication required |

Do not copy the full palette into every blueprint. One governing source avoids drift.

---

# 3. Exact Patch for AI Context Reference Pack

## 3.1 Existing wording to supersede

```text
- dark obsidian/purple foundation with violet, blue, cyan, and restrained magenta accents;
```

## 3.2 Replacement wording

```text
- neutral-first application foundation in both light and dark themes;
- SCRIPE violet as the primary action and selection accent;
- blue and cyan for controlled operational/informational context;
- restrained magenta only for exceptional or Football Intelligence emphasis;
- stronger dark obsidian/violet expression is permitted for marketing, showcase, authentication, and launch moments, but it does not define every application surface;
- semantic success, warning, danger, and information colors are reserved for meaning;
- English and Arabic parity, RTL, accessibility, and visible focus states are mandatory.
```

## 3.3 Recommended complete replacement section

````markdown
# 10. Brand and Product UI

Use:

```text
SCRIPE
SCRIPE Sports Operations OS
SCRIPE Venue
SCRIPE Academy
SCRIPE Football Intelligence
SCRIPE Club
```

Brand posture:

- premium;
- operational;
- precise;
- trustworthy;
- intelligent without AI hype;
- modern without generic cyberpunk;
- neutral-first application foundation in both light and dark themes;
- SCRIPE violet as the primary action and selection accent;
- blue and cyan for controlled operational/informational context;
- restrained magenta only for exceptional or Football Intelligence emphasis;
- stronger dark obsidian/violet expression is permitted for marketing, showcase, authentication, and launch moments, but it does not define every application surface;
- semantic success, warning, danger, and information colors are reserved for meaning;
- English and Arabic parity, RTL, accessibility, and visible focus states are mandatory.

The governing visual source is:

```text
SCRIPE_Brand_and_Showcase_System_CURRENT.md
```

Primary contact:

```text
support@scripe.org
```

Primary logo:

```text
logo.png
```
````

---

# 4. Exact Patch for Current AI Context

## 4.1 Existing broad color list to supersede

```text
- dark purple/obsidian;
- violet, blue, cyan, restrained magenta;
```

## 4.2 Replacement wording

```text
- neutral-first application surfaces in both light and dark themes;
- violet for primary actions, selection, focus, and limited brand emphasis;
- blue/cyan for controlled operational or informational meaning;
- restrained magenta for rare highlights only;
- branded dark purple/obsidian is acceptable for marketing, showcase, authentication, and launch artwork, not as the default color of every application surface;
- status colors must remain semantic and accessible.
```

## 4.3 Add to Avoid list

```text
- purple-tinted every-surface application themes;
- lavender-washed light mode;
- arbitrary rainbow icon tiles;
- gradients and glows on routine operational cards;
- hard-coded page-level color palettes that bypass semantic theme tokens.
```

---

# 5. Master Showcase Reclassification

The current English and Arabic showcase files use a strong dark, violet, blue, cyan, and magenta presentation. That is acceptable for a public narrative experience.

They must now carry an explicit internal interpretation:

```text
This showcase demonstrates SCRIPE's brand and product story.
It is not the canonical application surface palette.
Operational product UI follows the neutral-first light/dark theme system in SCRIPE_Brand_and_Showcase_System_CURRENT.md.
```

## 5.1 Optional HTML metadata note

Add near the top of each HTML file as a comment:

```html
<!--
  Visual authority note:
  This file is a marketing/showcase experience.
  Do not copy its dark gradient canvas or accent density into all application pages.
  Application themes are governed by SCRIPE_Brand_and_Showcase_System_CURRENT.md.
-->
```

## 5.2 Optional showcase refinements

The showcase may remain brand-forward, but improve it by:

- alternating branded hero sections with neutral or quieter sections;
- embedding product screenshots that reflect the neutral-first application UI;
- reducing repeated glow effects;
- using one dominant accent per section;
- preserving high contrast;
- ensuring the Arabic version remains intentionally RTL rather than mechanically mirrored.

---

# 6. Project Resources Index Patch

Add this rule to the Brand/Experience area of the master index:

```markdown
## Visual authority rule

`SCRIPE_Brand_and_Showcase_System_CURRENT.md` governs both the SCRIPE brand and the product UI theme system.

`SCRIPE_Design_Tokens_Reference_2026-07-18.json` is a machine-readable reference for the neutral-first light/dark theme and must be adapted to the repository's existing token implementation rather than copied blindly.

`SCRIPE_Visual_System_Resource_Reconciliation_and_Migration_2026-07-18.md` records the correction from purple-first application surfaces to neutral-first application surfaces with restrained brand accents.

The master showcase HTML files are marketing/storytelling references. They do not override the application color system.
```

Recommended Tier D/E entries:

```text
SCRIPE_Brand_and_Showcase_System_CURRENT.md
SCRIPE_Design_Tokens_Reference_2026-07-18.json
SCRIPE_Visual_System_Resource_Reconciliation_and_Migration_2026-07-18.md
SCRIPE_MASTER_Showcase_EN.html
SCRIPE_MASTER_Showcase_AR_RTL.html
logo.png
```

---

# 7. Upload Pack README Patch

Add:

```text
SCRIPE_Design_Tokens_Reference_2026-07-18.json
SCRIPE_Visual_System_Resource_Reconciliation_and_Migration_2026-07-18.md
```

Add this warning:

```text
Do not infer the application theme from the showcase HTML background colors.
Read the current Brand and Product UI reference first.
```

---

# 8. Current UI Assessment

The current UI direction shown in the available screenshots is not a failed design. It has a solid structure and a recognizable brand. The problem is the distribution and semantic use of color.

## 8.1 Authentication screen

### Keep

- strong SCRIPE identity;
- memorable central artwork;
- clear split between brand story and form;
- dark launch atmosphere;
- logo recognition.

### Correct

- reduce the amount of purple ambient haze;
- reduce simultaneous rings, grid, glow, borders, and stars;
- make the form card more neutral;
- ensure the primary sign-in button looks active and has clear contrast;
- use violet for focus and primary action, not for every outline;
- treat alternative sign-in methods as secondary;
- validate compliance claims before displaying them.

## 8.2 Dark dashboard

### Keep

- strong overall layout;
- useful sidebar hierarchy;
- compact operational density;
- coherent dark mode;
- clear page title and action groupings.

### Correct

- change the base canvas from purple-black to neutral charcoal;
- change cards from purple-tinted surfaces to neutral dark surfaces;
- reserve violet for active navigation, primary actions, focus, and selected states;
- make borders neutral;
- remove arbitrary different colors from quick-action icon tiles unless their meaning is documented;
- improve surface separation through neutral elevation and border hierarchy;
- ensure secondary text remains comfortably readable.

## 8.3 Light dashboard

### Keep

- clean layout;
- usable spacing;
- readable primary content;
- consistent shell structure with dark mode.

### Correct

- remove the lavender page wash;
- use a neutral gray canvas and white primary surfaces;
- make borders more visible but still subtle;
- reduce pastel icon backgrounds;
- use violet only on selected and interactive elements;
- ensure card hierarchy does not depend only on shadow;
- keep text and metadata contrast strong.

---

# 9. Migration Decision

The implementation agent must not rebuild the UI from zero unless repository evidence proves that the current styling architecture is irreparable.

Preferred sequence:

```text
Audit current system
→ classify color roles
→ establish tokens
→ refactor shared theme and components
→ refactor shell
→ migrate route groups page by page
→ verify light/dark/RTL/responsive/accessibility
→ remove obsolete values
→ produce evidence and gap report
```

---

# 10. Supersession Matrix

| Old interpretation | Current decision |
|---|---|
| SCRIPE is a dark purple application | SCRIPE has a recognizable brand, while daily application surfaces are neutral |
| Light mode is a pale version of the purple palette | Light mode uses neutral gray canvas and white surfaces |
| Dark mode is obsidian plus purple on all surfaces | Dark mode uses neutral charcoal levels with restrained brand accents |
| Every product gets a heavily recolored shell | Products share one shell and use scoped accents |
| Every quick action can use a different decorative color | Icon color must have stable meaning or remain neutral |
| Showcase colors define product UI | Showcase is a marketing/storytelling experience |
| Hex values can be chosen per page | Semantic tokens are the application source of truth |
| Dark mode can be generated by inversion | Light and dark modes are tuned separately |
| Color can carry status alone | Status also requires text/icon/shape or other cues |

---

# 11. Required Files for the Implementation Agent

The implementation agent should receive and read:

```text
SCRIPE_Brand_and_Showcase_System_CURRENT.md
SCRIPE_Design_Tokens_Reference_2026-07-18.json
SCRIPE_Visual_System_Resource_Reconciliation_and_Migration_2026-07-18.md
SCRIPE_Project_Resources_Master_Index_REFERENCE_PACK_2026-07-17.md
SCRIPE_AI_CONTEXT_MASTER_REFERENCE_PACK_2026-07-17.md
book.md
SCRIPE_Ultimate_Master_Blueprint.md
SCRIPE_Sports_Operations_OS_Release_1_Master_Execution_Blueprint.md
relevant specialized product blueprints
repository AGENTS.md / CLAUDE.md
```

The token JSON is guidance, not permission to ignore the existing framework. The agent must discover and adapt to the repository.

---

# 12. Final Reconciliation Rule

No older phrase such as “dark obsidian/purple foundation” may be interpreted as requiring purple-tinted application surfaces.

The correct interpretation is:

```text
SCRIPE brand expression may be dark and violet-led.
SCRIPE operational product UI must be neutral-first, semantic, accessible, and restrained.
```
