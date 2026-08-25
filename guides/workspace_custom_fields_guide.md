# Custom Fields — Operator & QA Guide

## 1. What this is, who it is for, and how to read it

Custom Fields lets a tenant administrator add a field to a record type once — "Nationality" on a
person, "Kit Size" on a staff member — and have every create/edit form for that record type show it
from then on, with no code change and no deployment.

**This guide is for the person testing or operating the feature.** It answers three questions and
nothing else: *what can I do*, *what actually happens when I do it*, and *how do I test it*. It is
not a build log and not a design document. Where a behaviour is surprising, the reason is given,
because an operator who does not know the reason will file the behaviour as a bug.

### How this guide is organised

- **§2 is the status dashboard.** Every capability, whether it is Done, Partial or Not built, and
  where its test steps are. Start here.
- **§3** defines the vocabulary the rest of the guide uses.
- **§4–§7** are reference: the value types, the validators, field-level security, visibility rules.
- **§8** is the test manual — one block per capability, with the steps and the expected failures.
- **§9** covers what happens to data on delete, retention and subject-access/erasure requests.
- **§10** lists every known limitation *with its reason*. There are no bare limitations in this
  guide; if something does not work, the reason it does not work is stated next to it.
- **§11** lists what is not built, what is built but unreachable, and what each item is waiting on.
  Read it before filing anything as broken: in this module the commonest incompleteness is a
  complete, tested, permission-gated API with no screen in front of it, which looks identical to a
  missing feature from the outside.
- **§12** is the technical reference for whoever changes the code next.
- **§13** is a consolidated error-code and message lookup, for confirming you hit the failure you
  meant to hit rather than a coincidentally similar one.

### What "verified" means in this document

Every claim below was read out of source on **2026-08-22** at these revisions:

| Repository | Branch | Commit at verification |
|---|---|---|
| `SCRIPE-Backend` | `scaling/wave2` | `88b370e9` — *pin a reference field to one target entity type* |
| `SCRIPE-Frontend` | `scaling/wave2` | `2077ed20` — *reference fields on generic screens, unpinned targets* |
| Outer repo (docs) | `scaling/wave2` | `e79d836` |

Two honesty notes that matter more than the hashes:

1. **Both working trees were clean at these commits.** Everything an earlier revision of this guide
   described as "in flight" has landed: the prior-value store, the type-change handler and its
   rollback, field-version drafts and publishing, the shared option-set API, both export screens, and
   the whole `EntityReference`/`UserReference` vertical. Nothing below is written against an
   uncommitted tree.
2. **Where a claim could not be verified, this guide says so** rather than repeating it. Every
   statement that carries no such caveat was read in code, not inherited from the previous revision
   of this file.

**Partial re-verification, 2026-08-23.** The two hashes above are still the last FULL pass over this
guide. Since then, in the same working trees, five specific things were re-read from source and this
guide's claims about them corrected in place: values export (now built, closing the one consumer
P-1 had left open — §11.0, §11.5), schema import (now built, with a drop-zone dialog and a per-group
outcome table — §2.2, §11.5), shared option sets (now a full admin screen missing only its menu
entry, not "zero frontend" — §11.2), and reference cleanup on delete for `organization.team` /
`organization.branch` (now wired — §4.3, §8.20, §10). Nothing else in this document was re-checked in
this pass; a claim outside those five areas that carries no caveat of its own still dates to the
commits above, not to today.

### Where the feature lives

| Thing | Location |
|---|---|
| Admin screens | Administration workspace → **CustomFields** group → Fields / Field Groups / Entity Types / Value Types |
| Routes | `/custom-fields`, `/custom-fields/field-groups`, `/custom-fields/entity-types`, `/custom-fields/value-types` |
| Backend module | `SCRIPE-Backend/src/Modules/CustomFields/` |
| API controllers | `SCRIPE-Backend/src/Host/API/Controllers/CustomFields/` (7 controllers — definitions, values, ops, field groups, visibility rules, option sets, entity lookup) |
| Frontend module | `SCRIPE-Frontend/src/modules/custom-fields/` |
| Integration seam | `SCRIPE-Frontend/src/core/crud/customFieldsExtension.tsx` |
| Server messages (EN/AR) | `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Resources/{en,ar}.json` |

All four admin pages now have real sidebar entries, seeded by `CustomFieldsMenuProvider`. Each entry
carries the permission that actually gates its data (Field Groups takes `custom-field-groups`; the
other three take `custom-fields`), so a page you cannot use is hidden rather than shown and then
403-ing.

---

## 2. Status dashboard

Read the per-area summaries as well as the rows. A count of "done" rows is not a completion figure,
because the rows are not the same size.

### 2.1 Value entry and storage

**Area status: complete for the nineteen shipped types. Three further types are designed and not
built (§11.1).**

| Capability | What it is | Status | Test |
|---|---|---|---|
| 19 value types end to end | Define, fill in, save, reopen, render | **Done** — all 19 have a handler, a DI registration, an edit control and a read formatter | §8.4–§8.21 |
| Required / empty handling | One emptiness rule, applied before any type check | **Done** | §8.2 |
| Select options | Newline-delimited allowed values | **Done** | §8.3 |
| Bilingual Select/MultiSelect options | Arabic label per option, positionally aligned | **Done** (backend + editor) | §8.3 |
| Full-replace save semantics | One PUT carries every field's value | **Done** | §8.1 |
| Table-column rendering | Custom fields as extra list columns, up to 100 records per request | **Done** | §8.1 |
| Cross-record references | A field on one record holding the id of a record in another table | **Done** — two value types, three lookup endpoints, a searchable picker, a write-time read gate | §8.20, §8.21 |
| Reference target pin | Declare on the definition which record type a reference field may point at | **Done** — optional; unpinned means "any allowed type, named per value" | §8.20 |
| Automatic reference cleanup on delete | Clear a reference whose target record was deleted | **Done** — event-driven, both halves wired, six publishing record types | §8.20, §9.1 |
