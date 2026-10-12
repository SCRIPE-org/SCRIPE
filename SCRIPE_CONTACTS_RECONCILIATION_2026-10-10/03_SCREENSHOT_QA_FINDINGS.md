# Screenshot Evidence QA — inspection of uploaded ZIP bytes (2026-10-10)

Source: `SCRIPE_ACTUAL_SCREENSHOTS.zip` (11 entries), `ODOO_SCREENS.zip` (31 entries). This is **file/screenshot inspection**, not execution of the local Next.js runtime.

## SCRIPE issues (observable)
| Claimed screenshot | Observed issue | Consequence |
|---|---|---|
| `01-directory-list.png` vs `02-directory-cards.png` | Identical SHA256 content (`a848e720698f17e2…`), both show a directory list | Card view not visually demonstrated |
| `05-person360.png` | Profile main content appears blank/near empty | Person 360 isn't proven by this artifact |
| `07-representatives.png` | Mostly organization profile/header+tabs; linked representatives not visibly shown | Representative linking not proven |
| `08-selector.png` | Shows New Person creation modal, not selection search results / preview | PartyPicker UX not proven |
| `09-arabic-rtl.png` | English content visible | Arabic layout not demonstrated |
| `11-errors-or-partial-save.png` | Creation dialog shows a temporary guard message; does not document a real committed-identity / failed-contact-point network response | Partial-save claim unproven |
| Screens index metadata | Most PNGs are 1280x720; index states 1440x900 | Evidence provenance inaccurate |

## Odoo evidence
Odoo ZIP contains **31 distinct filenames**, 1440x900 PNGs. `odoo-actions-03-action-menu.png` and `odoo-actions-bulk-menu.png` are byte-identical. Most reviewed Odoo visuals correspond to the described surfaces (List, Kanban, config, Map, Hierarchy, Activity, Contacts, CRM). This supports observed interface features, NOT exhaustiveness of all possible Odoo versions/permissions/actions.

## Required proof for replacement screenshot index
For each capture record: source code commit/dirty branch, actual URL, session/actor role, timestamp, viewport, mock or live backend, exact UI interaction, response status and console errors when relevant, SHA256, screenshot path. A screenshot alone does not prove database write or security enforcement.
