# Clase Maestra: Generación de Módulos de Extremo a Extremo

Clase maestra paso a paso: Creación de un módulo de facturación listo para producción con manejadores CQRS, migraciones multi-BD y frontend Vite + TanStack Router MVVM.

En esta clase maestra completa, creará una funcionalidad de facturación completa para la plataforma SCRIPE siguiendo estrictas directrices de DDD y Arquitectura Limpia.

**Clase Maestra: Generación de Módulos de Extremo a Extremo**

#### Execute Primary Step

```bash
$ scripe new-module Invoicing --workspace billing
Clase maestra paso a paso: Creación de un módulo de facturación listo para producción con manejadores CQRS, migraciones multi-BD y frontend Vite + TanStack Router MVVM.
```

#### Run Quality Gate

```bash
$ scripe check --quick
Clase maestra paso a paso: Creación de un módulo de facturación listo para producción con manejadores CQRS, migraciones multi-BD y frontend Vite + TanStack Router MVVM.
```

## Clase Maestra: Generación de Módulos de Extremo a Extremo

### Step 1: Clase Maestra: Generación de Módulos de Extremo a Extremo

Clase maestra paso a paso: Creación de un módulo de facturación listo para producción con manejadores CQRS, migraciones multi-BD y frontend Vite + TanStack Router MVVM.

<!-- Step 1: Module Scaffolding -->
```bash
scripe new-module Invoicing --workspace billing --with-webhooks --idempotent
```

### Step 2: Clase Maestra: Generación de Módulos de Extremo a Extremo

Clase maestra paso a paso: Creación de un módulo de facturación listo para producción con manejadores CQRS, migraciones multi-BD y frontend Vite + TanStack Router MVVM.

<!-- Step 2: Entity & CQRS Slice -->
```bash
scripe new-feature Invoicing Invoice -p "Title:string:required:max(120),Amount:decimal:required,Status:enum(Draft=0,Sent=1,Paid=2),DueDate:datetime"
```

### Step 3: Clase Maestra: Generación de Módulos de Extremo a Extremo

Clase maestra paso a paso: Creación de un módulo de facturación listo para producción con manejadores CQRS, migraciones multi-BD y frontend Vite + TanStack Router MVVM.

<!-- Step 3: Domain Event Wiring -->
```bash
scripe new-event Invoicing InvoicePaid -p "InvoiceId:guid,AmountPaid:decimal,PaidAt:datetime"
```

### Step 4: Clase Maestra: Generación de Módulos de Extremo a Extremo

Clase maestra paso a paso: Creación de un módulo de facturación listo para producción con manejadores CQRS, migraciones multi-BD y frontend Vite + TanStack Router MVVM.

<!-- Step 4: Relational Migrations -->
```bash
scripe db add-migration InitialInvoicing -m Invoicing
scripe db update -m Invoicing --no-build
```

### Step 5: Clase Maestra: Generación de Módulos de Extremo a Extremo

Clase maestra paso a paso: Creación de un módulo de facturación listo para producción con manejadores CQRS, migraciones multi-BD y frontend Vite + TanStack Router MVVM.

<!-- Step 5: Frontend MVVM Submodule -->
```bash
scripe new-page billing/invoices --permission Invoicing.Invoices.View
```

### Step 6: Clase Maestra: Generación de Módulos de Extremo a Extremo

Clase maestra paso a paso: Creación de un módulo de facturación listo para producción con manejadores CQRS, migraciones multi-BD y frontend Vite + TanStack Router MVVM.

<!-- Step 6: Universal Gate Verification -->
```bash
scripe check
```

> [!NOTE]
> **Clase Maestra: Generación de Módulos de Extremo a Extremo**
> 
> Clase maestra paso a paso: Creación de un módulo de facturación listo para producción con manejadores CQRS, migraciones multi-BD y frontend Vite + TanStack Router MVVM.

---

## See Also

- [Clase Maestra: Generación de Módulos de Extremo a Extremo](../../technical-docs/27-tutorials/tut-masterclass)
- [Clase Maestra: Migraciones Multi-BD y Cifrado de Sobre](../../technical-docs/27-tutorials/tut-masterclass)
- [Clase Maestra: Modelado Relacional Visual en el Lienzo de Studio](../../technical-docs/27-tutorials/tut-masterclass)

