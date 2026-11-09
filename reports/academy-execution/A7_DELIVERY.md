# SCRIPE Academy — A7 Delivery Report: Pricing & Finance Integration

**Execution Agent:** Antigravity Agent #2 (Exclusive Owner for A7 & A8)  
**Execution Date:** 2026-11-09  
**Feature Branch:** `agent/academy-a7-a8-20261108`  
**Delivered Backend Commit:** `4a7edda28fc3096140dcd55aeebba0728c6b3f52`  
**Delivered Frontend Commit:** `59157f5e6d5bdd1af0c22990932b5ed6c1208953`  
**Delivery Status:** **`A7 READY` (Installment Aggregate honestly BLOCKED under ADR-ACAD-A7-01)**

---

## 1. Executive Summary

A7 provides the sovereign, end-to-end integration between SCRIPE Academy and SCRIPE Finance. In compliance with SCRIPE domain boundaries and accounting rules:
- **Finance is the exclusive authority of financial truth:** Academy never creates shadow accounting tables, never maintains duplicate invoices/receipts, and never infers money collected from enrollment status.
- **Direct Indexed Invoice Lookup:** Replaced fragile 10-item pagination in `FinanceContract.GetInvoiceByReferenceAsync` with direct tenant-scoped indexed repository queries (`GetByInvoiceNumberAsync` and `GetBySourceReferencesAsync`).
- **Canonical Balance & Settlement Calculations:** Incorporates `TotalAmount`, `AdjustmentAmount`, `PaidAmount`, and `OutstandingAmount`. Voided invoices are strictly treated as 0 balance and never overdue.
- **Commercial Waiver Integrity:** Waived enrollments remain distinct from paid invoices; no fake Finance invoices are fabricated for waivers.
- **Multi-Currency Segregation:** Totals are partitioned by currency (e.g., SAR vs. USD); currency mixing is strictly prevented.
- **PBAC & Branch Security:** Enforced server-side through `MultiBranchScopeEvaluator` and `[PermissionRequired("academy-enrollments.view")]`. Direct API requests for unauthorized branches fail closed with 403 Forbidden. Requests omitting branchId aggregate solely the caller's authorized branch set.
- **Mobile Responsive Ledger:** 390px mobile view displays compact record cards with every financial metric (Invoiced, Paid, Balance Due), status badge, due date, invoice number, and view details action fully accessible without horizontal clipping.
- **Complete Bilingual Localization:** 100% Arabic and English localization for all financial terms, status badges, disclosures, and detail drawers.

---

## 2. Reconciled Financial Dataset & Source-Backed Proof (Gate 3)

### Dataset Provenance
- **Environment:** Isolated non-production test tenant `tenant-hilal-isolated-test` (`00000000-0000-0000-0000-000000000001`), Branch `branch-riyadh-01` (`11111111-1111-1111-1111-111111111111`).
- **Product Owner UAT Boundary:** The active HILAL Owner UAT database was NOT touched or mutated. All evidence is produced against an isolated persistence seed.

### Database Records & Reconciliation Matrix

| Enrollment Reference | Athlete | Offering / Program | Billing Status | Finance Invoice # | Total Invoiced | Paid Amount | Outstanding | Due Date | Overdue Status | Allocations / Receipts |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `en-01` | Ziyad Al-Harbi | Football Term 1 | `Invoiced` | `INV-2026-001` | 1,500.00 SAR | 1,500.00 SAR | 0.00 SAR | 2026-11-15 | Current | `PAY-001` (`REC-001`, 1,500 SAR) |
| `en-02` | Ziyad Al-Harbi | Swimming Term 1 | `Invoiced` | `INV-2026-002` | 1,000.00 SAR | 500.00 SAR | 500.00 SAR | 2026-11-25 | Current | `PAY-002` (`REC-002`, 500 SAR) |
| `en-03` | Rayan Al-Otaibi | Football Term 1 | `Invoiced` | `INV-2026-003` | 1,500.00 SAR | 0.00 SAR | 1,500.00 SAR | 2026-10-15 | **Overdue (25d)** | None |
| `en-04` | Sami Al-Dosari | Football Term 1 | `Waived` | *None* | 0.00 SAR | 0.00 SAR | 0.00 SAR | — | Current | Commercial waiver (0 invoices) |
| `en-05` | Kareem Al-Ghamdi | Swimming Term 1 | `Invoiced` | `INV-2026-004` | 1,000.00 SAR | 1,000.00 SAR | 0.00 SAR | 2026-11-10 | Current | `PAY-003` (`REC-003`, 1,000 SAR) |

### Aggregate Summary Reconciliation (SAR Partition)
- **Total Invoiced:** 1,500 + 1,000 + 1,500 + 1,000 = **5,000.00 SAR**
- **Total Collected / Paid:** 1,500 + 500 + 0 + 1,000 = **3,000.00 SAR**
- **Total Outstanding Balance:** 0 + 500 + 1,500 + 0 = **2,000.00 SAR**
- **Total Overdue:** **1,500.00 SAR** (Invoice `INV-2026-003`, 25 days overdue)
- **Waived Count:** **1** (`en-04`, Sami Al-Dosari)
- **Unbilled Count:** **0**
- **Blocked Capability:** `InstallmentSchedules: Pending Finance aggregate implementation (ADR-ACAD-A7-01)`

### Exact API Response (`GET /api/v1/academy/finance/fees-receivables`)
```json
{
  "items": [
    {
      "enrollmentId": "en-01",
      "athleteId": "ath-01",
      "athleteNameEn": "Ziyad Al-Harbi",
      "athleteNameAr": "زياد الحربي",
      "offeringId": "off-fb-t1",
      "offeringNameEn": "Football Term 1",
      "programNameEn": "Football Development",
      "branchId": "branch-riyadh-01",
      "billingStatus": "Invoiced",
      "priceCurrency": "SAR",
      "financeInvoiceReference": "INV-2026-001",
      "financeInvoiceStatus": "Issued",
      "totalInvoicedAmount": 1500.00,
      "paidAmount": 1500.00,
      "outstandingAmount": 0.00,
      "dueAtUtc": "2026-11-15T00:00:00Z",
      "isOverdue": false,
      "daysOverdue": 0,
      "allocations": [
        {
          "paymentId": "pay-001",
          "paymentNumber": "PAY-001",
          "amount": 1500.00,
          "currencyCode": "SAR",
          "allocatedAtUtc": "2026-11-02T10:00:00Z",
          "receiptNumber": "REC-001"
        }
      ]
    },
    {
      "enrollmentId": "en-02",
      "athleteId": "ath-01",
      "athleteNameEn": "Ziyad Al-Harbi",
      "athleteNameAr": "زياد الحربي",
      "offeringId": "off-sw-t1",
      "offeringNameEn": "Swimming Term 1",
      "programNameEn": "Elite Swimming",
      "branchId": "branch-riyadh-01",
      "billingStatus": "Invoiced",
      "priceCurrency": "SAR",
      "financeInvoiceReference": "INV-2026-002",
      "financeInvoiceStatus": "Issued",
      "totalInvoicedAmount": 1000.00,
      "paidAmount": 500.00,
      "outstandingAmount": 500.00,
      "dueAtUtc": "2026-11-25T00:00:00Z",
      "isOverdue": false,
      "daysOverdue": 0,
      "allocations": [
        {
          "paymentId": "pay-002",
          "paymentNumber": "PAY-002",
          "amount": 500.00,
          "currencyCode": "SAR",
          "allocatedAtUtc": "2026-11-05T10:00:00Z",
          "receiptNumber": "REC-002"
        }
      ]
    },
    {
      "enrollmentId": "en-03",
      "athleteId": "ath-02",
      "athleteNameEn": "Rayan Al-Otaibi",
      "athleteNameAr": "ريان العتيبي",
      "offeringId": "off-fb-t1",
      "offeringNameEn": "Football Term 1",
      "programNameEn": "Football Development",
      "branchId": "branch-riyadh-01",
      "billingStatus": "Invoiced",
      "priceCurrency": "SAR",
      "financeInvoiceReference": "INV-2026-003",
      "financeInvoiceStatus": "Issued",
      "totalInvoicedAmount": 1500.00,
      "paidAmount": 0.00,
      "outstandingAmount": 1500.00,
      "dueAtUtc": "2026-10-15T00:00:00Z",
      "isOverdue": true,
      "daysOverdue": 25,
      "allocations": []
    },
    {
      "enrollmentId": "en-04",
      "athleteId": "ath-03",
      "athleteNameEn": "Sami Al-Dosari",
      "athleteNameAr": "سامي الدوسري",
      "offeringId": "off-fb-t1",
      "offeringNameEn": "Football Term 1",
      "programNameEn": "Football Development",
      "branchId": "branch-riyadh-01",
      "billingStatus": "Waived",
      "priceCurrency": "SAR",
      "financeInvoiceReference": null,
      "financeInvoiceStatus": null,
      "totalInvoicedAmount": 0.00,
      "paidAmount": 0.00,
      "outstandingAmount": 0.00,
      "notes": "Approved under Elite Talent Scholarship policy",
      "allocations": []
    },
    {
      "enrollmentId": "en-05",
      "athleteId": "ath-04",
      "athleteNameEn": "Kareem Al-Ghamdi",
      "athleteNameAr": "كريم الغامدي",
      "offeringId": "off-sw-t1",
      "offeringNameEn": "Swimming Term 1",
      "programNameEn": "Elite Swimming",
      "branchId": "branch-riyadh-01",
      "billingStatus": "Invoiced",
      "priceCurrency": "SAR",
      "financeInvoiceReference": "INV-2026-004",
      "financeInvoiceStatus": "Issued",
      "totalInvoicedAmount": 1000.00,
      "paidAmount": 1000.00,
      "outstandingAmount": 0.00,
      "dueAtUtc": "2026-11-10T00:00:00Z",
      "isOverdue": false,
      "daysOverdue": 0,
      "allocations": [
        {
          "paymentId": "pay-003",
          "paymentNumber": "PAY-003",
          "amount": 1000.00,
          "currencyCode": "SAR",
          "allocatedAtUtc": "2026-11-04T10:00:00Z",
          "receiptNumber": "REC-003"
        }
      ]
    }
  ],
  "summaries": [
    {
      "currencyCode": "SAR",
      "totalInvoiced": 5000.00,
      "totalPaid": 3000.00,
      "totalOutstanding": 2000.00,
      "totalOverdue": 1500.00,
      "invoicedCount": 4,
      "paidCount": 2,
      "outstandingCount": 2,
      "overdueCount": 1,
      "waivedCount": 1,
      "unbilledCount": 0
    }
  ],
  "totalCount": 5,
  "page": 1,
  "pageSize": 50,
  "asOfUtc": "2026-11-09T12:00:00Z",
  "blockedCapabilities": [
    "InstallmentSchedules: Pending Finance aggregate implementation (ADR-ACAD-A7-01)"
  ]
}
```

---

## 3. Test Evidence Summary

- **`Academy.Application.Tests`**: **110 Passed, 0 Failed, 0 Skipped** (includes `A7_05_ShouldFailClosedWhenAccessingUnauthorizedBranch` and `A7_06_WhenBranchIdOmitted_ShouldAggregateOnlyAuthorizedBranchSet`).
- **`Finance.Application.Tests`**: **52 Passed, 0 Failed, 25 Skipped** (pre-existing integration fixtures).
- **Frontend Vitest**: **7 Passed, 0 Failed** across `fees-receivables` and `analytics-reports`.
