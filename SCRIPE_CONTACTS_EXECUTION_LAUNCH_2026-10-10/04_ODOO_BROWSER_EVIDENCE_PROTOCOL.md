# Odoo Runbot → SCRIPE Contacts: Browser Evidence Protocol

**Primary live reference:** `https://128117268-20-0-all.runbot227.odoo.com/odoo/contacts`  
**Owner-provided demo login:** hand to **Antigravity in its chat/browser session**, NOT saved in repo, logs, artifacts or long-lived prompts.  
**Public docs (reference only):**
- Contacts: https://www.odoo.com/documentation/19.0/applications/essentials/contacts.html
- CRM lead conversion: https://www.odoo.com/documentation/19.0/applications/sales/crm/acquire_leads/convert.html
- CRM quotation/customer selection: https://www.odoo.com/documentation/19.0/applications/sales/crm/acquire_leads/send_quotes.html
- Contacts merge: https://www.odoo.com/documentation/19.0/applications/essentials/contacts/merge.html
- Search: https://www.odoo.com/documentation/19.0/applications/essentials/search.html

## Evidence integrity

- `DOCUMENTED` = supported by official Odoo docs, but NOT live demo observation.
- `LIVE_VERIFIED` = you actually signed into the supplied Runbot and completed the described action in the browser; screenshot/steps/timestamp available.
- `LIVE_BLOCKED` = login unavailable, feature not installed, session expired or permissions restrict it; precise error captured.
- `SCRIPE_VERIFIED` = current running SCRIPE browser/actual API or inspected source proves behavior; do not infer from reference PNG.
- `SCRIPE_REPORTED` = older agent report only.
- `PROPOSED` = design target, not implemented.

Record actual demo version/build where visible. Runbot may reset/expire/change since link was provided. If login fails, capture the login/error URL and date; continue from official docs + historical handoff and **do not invent live screenshots.**

## Capture sessions — Antigravity only

1. **Directory:** all contacts, list vs Kanban/cards, search filters, sorting, grouping, pagination, bulk actions, keyboard selection and navigation. Report what's actually visible vs documented only.
2. **Person contact:** Create Person → details, primary and secondary phone/email, country/address, communication language, company affiliation, job position, tags/notes if present; optional vs required fields and save behavior.
3. **Company contact:** Create Company → profile, linked people, representatives and nested contacts/addresses; exact semantics of relationship (Odoo may use child contacts rather than SCRIPE Party relationships).
4. **Address purpose:** invoice/delivery/other; validation and multi-address behavior. No assumption that SCRIPE needs Odoo's data model.
5. **Find vs create:** directory search before new contact; linkage from Person to Company. Then **CRM** (only if installed/accessible): lead/opportunity conversion → Link Existing Customer vs Create New Customer; customer selection and preview. Distinguish lead merge from Party merge.
6. **Duplicates and merge:** see if Odoo exposes duplicate warnings/merge permissions; observe only safe non-destructive UI or official docs. Do not actually merge shared/demo records.
7. **Error/recovery:** mandatory fields, validation, empty search, switching views, save/update and back/cancel. Browser interactions can create **fictional demo-only records** if needed and allowed, using unmistakable fake names; do not modify or delete other users' records.
8. **Access/a11y:** inspect keyboard/focus and RTL if toggle available. Treat unobservable states honestly.

## Screenshot set and metadata

Store actual PNG screenshots outside SCRIPE code changes, grouped by `ODOO/` and `SCRIPE/` plus an index `.md` with screenshot filename, feature, URL/path (no credentials), time, viewport, auth/access notes, steps, and evidence status.

**Minimum requested images** (capture only if actually accessible):

- `ODOO/01-directory-list.png`, `02-directory-kanban.png`, `03-search-filters.png`
- `ODOO/04-person-create.png`, `05-person-profile.png`
- `ODOO/06-company-create.png`, `07-company-contacts.png`, `08-address-types.png`
- `ODOO/09-crm-link-existing.png`, `10-crm-create-new.png`
- `SCRIPE/01-directory-list.png`, `02-directory-cards.png`, `03-person-create.png`, `04-org-create.png`, `05-person360.png`, `06-org360.png`, `07-representatives.png`, `08-selector.png`, `09-arabic-rtl.png`, `10-mobile-390.png`, `11-errors-or-partial-save.png`

Do not create dummy screenshots to satisfy filenames. Report uncollected shots explicitly. Blur/redact visible customer PII, addresses, unique identifiers and tokens. Do not capture passwords or login session cookies.

## UX audit dimensions (results, not subjective praise)

For each core workflow compare Odoo (verified) vs current SCRIPE (verified) vs target:

| Criterion | Practical question |
|---|---|
| Time/interaction cost | How many interactions to find/create/link; unnecessary navigation? |
| Information hierarchy | Can user distinguish Person/Organization, contact points, affiliations and state at a glance? |
| Search & result disambiguation | Can user find by name/phone/email, safely preview and reuse without a duplicate? |
| Forms & validation | Clear legal/full name rules? Has save success/recovery? Optional fields not forced? |
| Organization relationships | Can user attach existing Person without duplicating? Are roles explained? |
| Accessibility | Keyboard, focus, semantics, contrast, errors and screen reader labels |
| RTL/responsiveness | Meaningful Arabic layout at 390 / tablet / desktop, not just mirrored icons |
| Truthfulness | No fake Verified, fake completeness, empty decorative widgets or invented activity |
| Integration readiness | Do screens use actual canonical Party APIs and encrypted ID? |

Produce feature matrix fields: `Feature | Odoo documented/live evidence | SCRIPE code/runtime evidence | target now/conditional/later | UX problem | backend dependency | risk | acceptance scenario`.

## Design guardrails

- SCRIPE screenshots in `08_VISUAL_REFERENCES/` are **concept direction**, not implemented screens.
- Historical SCRIPE project resource uses neutral/violet defaults; newer Party references show dark graphite/lime. Current running SCRIPE design system tokens/components and accepted active product rules govern. Do not change global brand/theme without approval; use lime only if present as sanctioned contextual accent.
- Better UX means reliable flows, clear information, accessibility and fast reuse — not more neon, cards, counters or decorative graphs.
- No Odoo scraping/private API automation, no browser script injected into demo, no devtool token extraction, no external changes to SCRIPE.
