# 大师进阶：端到端模块生成全流程

分步进阶大师课：在 15 分钟内构建具备 CQRS 处理程序、多数据库迁移及 Vite + TanStack Router MVVM 前端的生产就绪 Invoicing 模块。

在这一详尽的大师进阶课中，您将为 SCRIPE 体育运营平台构建完整的生产级 Invoicing 能力。遵循严苛的 DDD 与整洁架构规范，快速完成全栈落地。

**大师进阶：端到端模块生成全流程**

#### Execute Primary Step

```bash
$ scripe new-module Invoicing --workspace billing
分步进阶大师课：在 15 分钟内构建具备 CQRS 处理程序、多数据库迁移及 Vite + TanStack Router MVVM 前端的生产就绪 Invoicing 模块。
```

#### Run Quality Gate

```bash
$ scripe check --quick
分步进阶大师课：在 15 分钟内构建具备 CQRS 处理程序、多数据库迁移及 Vite + TanStack Router MVVM 前端的生产就绪 Invoicing 模块。
```

## 大师进阶：端到端模块生成全流程

### Step 1: 大师进阶：端到端模块生成全流程

分步进阶大师课：在 15 分钟内构建具备 CQRS 处理程序、多数据库迁移及 Vite + TanStack Router MVVM 前端的生产就绪 Invoicing 模块。

<!-- Step 1: Module Scaffolding -->
```bash
scripe new-module Invoicing --workspace billing --with-webhooks --idempotent
```

### Step 2: 大师进阶：端到端模块生成全流程

分步进阶大师课：在 15 分钟内构建具备 CQRS 处理程序、多数据库迁移及 Vite + TanStack Router MVVM 前端的生产就绪 Invoicing 模块。

<!-- Step 2: Entity & CQRS Slice -->
```bash
scripe new-feature Invoicing Invoice -p "Title:string:required:max(120),Amount:decimal:required,Status:enum(Draft=0,Sent=1,Paid=2),DueDate:datetime"
```

### Step 3: 大师进阶：端到端模块生成全流程

分步进阶大师课：在 15 分钟内构建具备 CQRS 处理程序、多数据库迁移及 Vite + TanStack Router MVVM 前端的生产就绪 Invoicing 模块。

<!-- Step 3: Domain Event Wiring -->
```bash
scripe new-event Invoicing InvoicePaid -p "InvoiceId:guid,AmountPaid:decimal,PaidAt:datetime"
```

### Step 4: 大师进阶：端到端模块生成全流程

分步进阶大师课：在 15 分钟内构建具备 CQRS 处理程序、多数据库迁移及 Vite + TanStack Router MVVM 前端的生产就绪 Invoicing 模块。

<!-- Step 4: Relational Migrations -->
```bash
scripe db add-migration InitialInvoicing -m Invoicing
scripe db update -m Invoicing --no-build
```

### Step 5: 大师进阶：端到端模块生成全流程

分步进阶大师课：在 15 分钟内构建具备 CQRS 处理程序、多数据库迁移及 Vite + TanStack Router MVVM 前端的生产就绪 Invoicing 模块。

<!-- Step 5: Frontend MVVM Submodule -->
```bash
scripe new-page billing/invoices --permission Invoicing.Invoices.View
```

### Step 6: 大师进阶：端到端模块生成全流程

分步进阶大师课：在 15 分钟内构建具备 CQRS 处理程序、多数据库迁移及 Vite + TanStack Router MVVM 前端的生产就绪 Invoicing 模块。

<!-- Step 6: Universal Gate Verification -->
```bash
scripe check
```

> [!NOTE]
> **大师进阶：端到端模块生成全流程**
> 
> 分步进阶大师课：在 15 分钟内构建具备 CQRS 处理程序、多数据库迁移及 Vite + TanStack Router MVVM 前端的生产就绪 Invoicing 模块。

---

## See Also

- [大师进阶：端到端模块生成全流程](../../technical-docs/27-tutorials/tut-masterclass)
- [大师进阶：多数据库迁移与信封加密实战](../../technical-docs/27-tutorials/tut-masterclass)
- [大师进阶：Studio 画布上的可视化关系建模](../../technical-docs/27-tutorials/tut-masterclass)

