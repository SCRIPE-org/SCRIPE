# Meisterklasse: End-to-End Modul-Generierung

Schritt-für-Schritt-Meisterklasse: Erstellung eines produktionsreifen Invoicing-Moduls mit CQRS-Handlern, Multi-DB-Migrationen und Vite + TanStack Router-MVVM-Frontend.

In dieser umfassenden Meisterklasse erstellen Sie eine vollständige Invoicing-Funktion für die SCRIPE-Plattform unter Einhaltung strenger DDD- und Clean Architecture-Richtlinien.

**Meisterklasse: End-to-End Modul-Generierung**

#### Execute Primary Step

```bash
$ scripe new-module Invoicing --workspace billing
Schritt-für-Schritt-Meisterklasse: Erstellung eines produktionsreifen Invoicing-Moduls mit CQRS-Handlern, Multi-DB-Migrationen und Vite + TanStack Router-MVVM-Frontend.
```

#### Run Quality Gate

```bash
$ scripe check --quick
Schritt-für-Schritt-Meisterklasse: Erstellung eines produktionsreifen Invoicing-Moduls mit CQRS-Handlern, Multi-DB-Migrationen und Vite + TanStack Router-MVVM-Frontend.
```

## Meisterklasse: End-to-End Modul-Generierung

### Step 1: Meisterklasse: End-to-End Modul-Generierung

Schritt-für-Schritt-Meisterklasse: Erstellung eines produktionsreifen Invoicing-Moduls mit CQRS-Handlern, Multi-DB-Migrationen und Vite + TanStack Router-MVVM-Frontend.

<!-- Step 1: Module Scaffolding -->
```bash
scripe new-module Invoicing --workspace billing --with-webhooks --idempotent
```

### Step 2: Meisterklasse: End-to-End Modul-Generierung

Schritt-für-Schritt-Meisterklasse: Erstellung eines produktionsreifen Invoicing-Moduls mit CQRS-Handlern, Multi-DB-Migrationen und Vite + TanStack Router-MVVM-Frontend.

<!-- Step 2: Entity & CQRS Slice -->
```bash
scripe new-feature Invoicing Invoice -p "Title:string:required:max(120),Amount:decimal:required,Status:enum(Draft=0,Sent=1,Paid=2),DueDate:datetime"
```

### Step 3: Meisterklasse: End-to-End Modul-Generierung

Schritt-für-Schritt-Meisterklasse: Erstellung eines produktionsreifen Invoicing-Moduls mit CQRS-Handlern, Multi-DB-Migrationen und Vite + TanStack Router-MVVM-Frontend.

<!-- Step 3: Domain Event Wiring -->
```bash
scripe new-event Invoicing InvoicePaid -p "InvoiceId:guid,AmountPaid:decimal,PaidAt:datetime"
```

### Step 4: Meisterklasse: End-to-End Modul-Generierung

Schritt-für-Schritt-Meisterklasse: Erstellung eines produktionsreifen Invoicing-Moduls mit CQRS-Handlern, Multi-DB-Migrationen und Vite + TanStack Router-MVVM-Frontend.

<!-- Step 4: Relational Migrations -->
```bash
scripe db add-migration InitialInvoicing -m Invoicing
scripe db update -m Invoicing --no-build
```

### Step 5: Meisterklasse: End-to-End Modul-Generierung

Schritt-für-Schritt-Meisterklasse: Erstellung eines produktionsreifen Invoicing-Moduls mit CQRS-Handlern, Multi-DB-Migrationen und Vite + TanStack Router-MVVM-Frontend.

<!-- Step 5: Frontend MVVM Submodule -->
```bash
scripe new-page billing/invoices --permission Invoicing.Invoices.View
```

### Step 6: Meisterklasse: End-to-End Modul-Generierung

Schritt-für-Schritt-Meisterklasse: Erstellung eines produktionsreifen Invoicing-Moduls mit CQRS-Handlern, Multi-DB-Migrationen und Vite + TanStack Router-MVVM-Frontend.

<!-- Step 6: Universal Gate Verification -->
```bash
scripe check
```

> [!NOTE]
> **Meisterklasse: End-to-End Modul-Generierung**
> 
> Schritt-für-Schritt-Meisterklasse: Erstellung eines produktionsreifen Invoicing-Moduls mit CQRS-Handlern, Multi-DB-Migrationen und Vite + TanStack Router-MVVM-Frontend.

---

## See Also

- [Meisterklasse: End-to-End Modul-Generierung](../../technical-docs/27-tutorials/tut-masterclass)
- [Meisterklasse: Multi-DB-Migrationen & Umschlagverschlüsselung](../../technical-docs/27-tutorials/tut-masterclass)
- [Meisterklasse: Visuelle relationale Modellierung auf dem Studio-Canvas](../../technical-docs/27-tutorials/tut-masterclass)

