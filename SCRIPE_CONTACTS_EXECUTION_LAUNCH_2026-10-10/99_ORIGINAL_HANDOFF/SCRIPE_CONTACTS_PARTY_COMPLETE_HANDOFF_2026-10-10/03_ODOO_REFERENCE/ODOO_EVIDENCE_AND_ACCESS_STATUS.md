# Odoo reference status and primary sources — 2026-10-10

## Requested interactive demo
- Home: https://128117268-20-0-all.runbot227.odoo.com/odoo
- Contacts: https://128117268-20-0-all.runbot227.odoo.com/odoo/contacts
- Opened with a text webpage viewer on 2026-10-10: both redirect to `/web/login?...`; no authenticated user interface was available. The container runtime also failed external DNS for that runbot. **Not logged in; no authenticated screenshot, video, menus, view modes or CRM demo behavior observed.**
- The founder provided demo credentials in the conversation. The password is intentionally **not included here**. A future agent with an authorized interactive browser (ChatGPT Work browser session or owner-provided screen captures) can login and record version, scope and actual UI flows; do not store credentials or session cookies in reports.
- The exact runbot version can differ from official Odoo 19 docs. Don't assume docs = exact demo or current installed modules.

## Verified official Odoo documentation

1. **Contacts**: https://www.odoo.com/documentation/19.0/applications/essentials/contacts.html
   - Person / Company types; name required; Person can link to company; email/phone/address; job position, Tax ID, language, tags, website; associated contacts and multiple address purposes (Contact/Invoice/Delivery/Other), notes.
2. **CRM lead→opportunity conversion**: https://www.odoo.com/documentation/19.0/applications/sales/crm/acquire_leads/convert.html
   - Options create new customer **or link to existing customer** during conversion; specific behavior documented. Do not generalize that literally every module prompts for matching automatically.
3. **CRM quotation**: https://www.odoo.com/documentation/19.0/applications/sales/crm/acquire_leads/send_quotes.html
   - Customer linking/creation options before quotation; supports reuse, not always forced creation.
4. **Odoo Contacts Merge/Deduplicate**: https://www.odoo.com/documentation/19.0/es_419/applications/essentials/contacts/merge.html
   - List selection merge, target/master record choice, compare before merge, manual/automatic dedup options; Odoo warns merges may be irreversible. This page is Spanish locale but is official Odoo 19 docs.
5. **Data Cleaning**: https://www.odoo.com/documentation/19.0/applications/productivity/data_cleaning.html
   - Configurable deduplication rules, similarity, manual/automatic; some merge tools Odoo Enterprise. Not all installed in runbot.
6. **Import/Export**: https://www.odoo.com/documentation/19.0/applications/essentials/export_import_data.html
   - Contacts XLSX/CSV bulk imports, field mapping, test import, External IDs for updates/relationships; avoid assuming the exact same screens in runbot.
7. **Separate billing/delivery addresses**: https://www.odoo.com/documentation/19.0/applications/sales/sales/sales_quotations/different_addresses.html
   - Contacts may maintain purpose-specific addresses and linked business context can use defaults.
8. **General activities**: https://www.odoo.com/documentation/19.0/applications/essentials/activities.html
   - Activity scheduling across views; not verified as Contacts screen in this runbot.

## Evidence labels to use in feature comparison

- `ODOO_DOC_CONFIRMED`: Official versioned documentation supports a specific behavior.
- `ODOO_DEMO_NOT_VERIFIED`: Login required, capability unknown in the supplied runbot.
- `SCRIPE_AGENT_REPORTED`: Codex/Antigravity said implemented; no direct local source session.
- `SCRIPE_CONFIRMED_MISSING_BY_REPORT`: The current backend reports explicitly note absence.
- `TARGET_PROPOSED`: Desired SCRIPE behavior, not yet implemented or approved.

## Live review checklist for an authorized interactive session

- Contacts main app: first page and toolbar, Kanban/grid, list, search facets, grouping, saved filters, sort, bulk actions, keyboard and mobile behavior.
- Create Person and Create Company, record detail, Contacts & Addresses tab, tags, channels, company link, legal name distinctions, required-field behavior.
- CRM lead/opportunity: choose existing customer, choose new customer, how search disambiguates homonyms, whether email/phone searches work, what happens on cancellation/retry.
- Duplicate/merge: similarity fields, manual review, irreversible warnings, permissions; screens before/after.
- Import/export: available fields and validation, dedup warnings, safe preview and rollback strategy.
- Capture screenshots with URL and Odoo version, remove any non-demo secrets; label findings as actually observed.
