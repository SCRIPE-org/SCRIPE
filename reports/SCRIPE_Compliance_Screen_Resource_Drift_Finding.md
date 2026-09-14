# Finding — two Compliance screens declare a permission resource that does not exist

> **Severity: P1.** Two admin screens are unreachable for every admin without a wildcard
> permission grant, and their field-level-security filter can never fire.
> **Status: OPEN. Not fixed.** Fenced by a regression pin so it cannot spread.
> **Found:** 2026-08-19, while building Tier 1 slice 5 (client-side FLS column filtering).
> **Owner:** Compliance module.

---

## 1. The defect

`DsrView` and `InventoryView` both declare `resource: "compliance"`. No such permission
resource exists.

| | Entity type | Frontend `resource` | Backend `PermissionResource` | Controller gate |
|---|---|---|---|---|
| DSR | `compliance.dsr` | `compliance` | `compliance_dsr` | `compliance_dsr.view` |
| Data Inventory | `compliance.data-inventory` | `compliance` | `compliance_data_inventory` | `compliance_data_inventory.view` |

Evidence, all read directly:

- `SCRIPE-Frontend/src/modules/admin/compliance/dsr/src/presentation/views/DsrView.tsx:44` —
  `resource: "compliance"`
- `SCRIPE-Frontend/src/modules/admin/compliance/inventory/src/presentation/views/InventoryView.tsx:28` —
  `resource: "compliance"`
- `SCRIPE-Backend/src/Modules/Compliance/Compliance.Application/ComplianceEntityTypeCatalog.cs:14,19` —
  registers `compliance_dsr` and `compliance_data_inventory`
- `SCRIPE-Backend/src/Host/API/Controllers/Compliance/ComplianceDsrController.cs:32` and
  `ComplianceDataInventoryController.cs:40` — gate on `compliance_dsr.view` /
  `compliance_data_inventory.view`

---

## 2. Two consequences, and the first one is worse than the second

**(a) The screens are unreachable.** `GenericCrudView` falls back to
`usePermission("{resource}.view")` for `canView`, which becomes `compliance.view`. That permission
is never defined, so `matchesPermission` grants it only to a holder of `*` or `compliance.*`. Every
other admin — including one correctly granted `compliance_dsr.view` — gets the Lock empty state at
`generic-crud-view.tsx:914`. **A properly-permissioned admin cannot open a screen they are entitled
to.**

`InventoryView` supplies no `permissions` block at all, so it relies entirely on this fallback.

**(b) Field-level security on those screens is inert.** The restricted-field map is keyed by
permission resource, so `restrictedFields["compliance"]` is never populated. Any restriction an
admin configures against DSR or Data Inventory fields is silently ignored client-side. Less severe
than (a) only because (a) currently prevents anyone from reaching the screen at all — fixing (a)
without (b) would expose it.

---

## 3. The fix

Change `resource` to the registered value on both screens — `compliance_dsr` and
`compliance_data_inventory` — and confirm the intended permissions exist on the roles that should
reach these screens. That is a **permission-gate change on two screens in another module**, which is
why it was not folded into a custom-fields slice: it changes who can open a screen, and that
deserves its own review rather than riding inside unrelated work.

Removing each entry from the pin's allow-list (below) is the last step of the fix, and the pin will
fail until it is done — deliberately, because a stale exception is indistinguishable from a real one.

---

## 4. Why it stayed invisible, and what now catches it

Nothing compared the two strings. They are declared in different repositories by different hands,
and a mismatch produces no error and no log — a screen with an inert security filter looks exactly
like a screen with nothing restricted, and a screen behind an impossible permission looks exactly
like a screen you are not allowed to see.

`SCRIPE-Frontend/src/core/hooks/use-restricted-fields.backendContract.test.ts` now pins every
screen's `resource` against the `PermissionResource` its entity type is registered with, by parsing
the real C# catalogs. Both of these screens are named in its `KNOWN_DRIFT` allow-list, and a
separate assertion requires the actually-drifting set to equal that list **exactly** — so the
exception list cannot quietly grow, and a fix forces the list to shrink.

**The pin also establishes that these two are the only drifting screens.** Of the 31 screens it can
pair unambiguously, every other one matches. That is a measured result, not an assumption.

---

## 5. Scope

Nothing in Tier 1 or CustomFields is implicated. The drift predates this work; slice 5's pin is
simply the first thing to look.
