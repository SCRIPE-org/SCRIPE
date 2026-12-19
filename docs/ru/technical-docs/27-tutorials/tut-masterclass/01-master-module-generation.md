# Мастер-класс: Сквозная генерация модулей

Пошаговый мастер-класс: создание готового к продакшену модуля Invoicing с обработчиками CQRS, мульти-БД миграциями и фронтендом Vite + TanStack Router MVVM.

В этом всеобъемлющем мастер-классе вы создадите полную функциональность Invoicing для платформы SCRIPE в строгом соответствии с DDD и Чистой Архитектурой.

**Мастер-класс: Сквозная генерация модулей**

#### Execute Primary Step

```bash
$ scripe new-module Invoicing --workspace billing
Пошаговый мастер-класс: создание готового к продакшену модуля Invoicing с обработчиками CQRS, мульти-БД миграциями и фронтендом Vite + TanStack Router MVVM.
```

#### Run Quality Gate

```bash
$ scripe check --quick
Пошаговый мастер-класс: создание готового к продакшену модуля Invoicing с обработчиками CQRS, мульти-БД миграциями и фронтендом Vite + TanStack Router MVVM.
```

## Мастер-класс: Сквозная генерация модулей

### Step 1: Мастер-класс: Сквозная генерация модулей

Пошаговый мастер-класс: создание готового к продакшену модуля Invoicing с обработчиками CQRS, мульти-БД миграциями и фронтендом Vite + TanStack Router MVVM.

<!-- Step 1: Module Scaffolding -->
```bash
scripe new-module Invoicing --workspace billing --with-webhooks --idempotent
```

### Step 2: Мастер-класс: Сквозная генерация модулей

Пошаговый мастер-класс: создание готового к продакшену модуля Invoicing с обработчиками CQRS, мульти-БД миграциями и фронтендом Vite + TanStack Router MVVM.

<!-- Step 2: Entity & CQRS Slice -->
```bash
scripe new-feature Invoicing Invoice -p "Title:string:required:max(120),Amount:decimal:required,Status:enum(Draft=0,Sent=1,Paid=2),DueDate:datetime"
```

### Step 3: Мастер-класс: Сквозная генерация модулей

Пошаговый мастер-класс: создание готового к продакшену модуля Invoicing с обработчиками CQRS, мульти-БД миграциями и фронтендом Vite + TanStack Router MVVM.

<!-- Step 3: Domain Event Wiring -->
```bash
scripe new-event Invoicing InvoicePaid -p "InvoiceId:guid,AmountPaid:decimal,PaidAt:datetime"
```

### Step 4: Мастер-класс: Сквозная генерация модулей

Пошаговый мастер-класс: создание готового к продакшену модуля Invoicing с обработчиками CQRS, мульти-БД миграциями и фронтендом Vite + TanStack Router MVVM.

<!-- Step 4: Relational Migrations -->
```bash
scripe db add-migration InitialInvoicing -m Invoicing
scripe db update -m Invoicing --no-build
```

### Step 5: Мастер-класс: Сквозная генерация модулей

Пошаговый мастер-класс: создание готового к продакшену модуля Invoicing с обработчиками CQRS, мульти-БД миграциями и фронтендом Vite + TanStack Router MVVM.

<!-- Step 5: Frontend MVVM Submodule -->
```bash
scripe new-page billing/invoices --permission Invoicing.Invoices.View
```

### Step 6: Мастер-класс: Сквозная генерация модулей

Пошаговый мастер-класс: создание готового к продакшену модуля Invoicing с обработчиками CQRS, мульти-БД миграциями и фронтендом Vite + TanStack Router MVVM.

<!-- Step 6: Universal Gate Verification -->
```bash
scripe check
```

> [!NOTE]
> **Мастер-класс: Сквозная генерация модулей**
> 
> Пошаговый мастер-класс: создание готового к продакшену модуля Invoicing с обработчиками CQRS, мульти-БД миграциями и фронтендом Vite + TanStack Router MVVM.

---

## See Also

- [Мастер-класс: Сквозная генерация модулей](../../technical-docs/27-tutorials/tut-masterclass)
- [Мастер-класс: Мульти-БД миграции и конвертное шифрование](../../technical-docs/27-tutorials/tut-masterclass)
- [Мастер-класс: Визуальное реляционное моделирование на холсте Studio](../../technical-docs/27-tutorials/tut-masterclass)

