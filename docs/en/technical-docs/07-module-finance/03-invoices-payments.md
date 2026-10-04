# Customer Invoices & Payment Tracking

Automated VAT/tax calculations, PDF invoice generation, payment allocations, and credit memos.

Invoicing manages billing lifecycles, collecting payments through gateways and reconciling receipts against customer accounts.

> [!TIP]
> **Tax & VAT Compliance**
> 
> Configurable tax calculation engines support jurisdiction-specific sales taxes, VAT, and GST rules.

## Invoice State Machine & Aging

Track status through Draft, Issued, Overdue, Paid, and Void states with automatic dunning.

## Payment Allocation Engine

Match partial or bulk payments against specific invoice line items with audit trails.

## Invoicing & Payment APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/finance/customer-invoices` | List tenant customer invoices with status filters | Bearer JWT | `finance.invoices.view` |
| `POST` | `/api/v1/finance/recorded-payments` | Allocate received payment against outstanding invoice | Bearer JWT | `finance.payments.create` |

---

## See Also

- [Finance & Payment Settlement](../../technical-docs/07-module-finance)
- [Double-Entry Ledger & Chart of Accounts](../../technical-docs/07-module-finance)

