# SCRIPE HRMS — Phase 06 Sprint 02 Execution Report: Egyptian Statutory Tax & Social Insurance

## 1. Executive Summary
- **Sprint Target:** Implementation, verification, and automated integration of Egyptian statutory payroll withholdings and employer contributions in accordance with authoritative legislation:
  - **Social Insurance & Pensions:** Law No. 148/2019 (11% employee contribution, 18.75% employer contribution; insurable wage bounds: 2025: EGP 2,000–14,500; 2026: EGP 2,700–16,700).
  - **Salary Tax:** Law No. 91/2005 as amended by Law No. 7/2024 and Law No. 151/2026 (Annual personal exemption: EGP 20,000; progressive annual brackets: Bracket 1 0% up to 40k, Bracket 2 10% 40k–55k, Bracket 3 15% 55k–70k, Bracket 4 20% 70k–200k, Bracket 5 22.5% 200k–400k, Bracket 6 25% >400k).
  - **Martyrs & Injured Fund:** Law No. 16/2018 amended by Law No. 4/2021 (0.05% flat deduction on gross salary for active public & private employees).
  - **Authorized Deductions:** Integration of active, approved deduction components (`CompensationComponentCategory.Deduction`).
  - **Employer Contribution Non-Deduction Law:** Employer insurance contribution (18.75%) is strictly treated as an employer liability and is **NEVER** deducted from employee net pay.
- **Sprint Status:** **COMPLETED & ACCEPTED**
- **Artifacts:**
  - Legislative Reference Spec: `docs/hrms/phase-06/EGYPT_PAYROLL_STATUTORY_RULES_2026.md`
  - Statutory Calculation Service: `IEgyptianStatutoryCalculator.cs` and `EgyptianStatutoryCalculator.cs`
  - Domain Model Updates: `PayrollLineType.cs` (`EmployeeSocialInsurance`, `EmployerSocialInsurance`, `IncomeTaxWithholding`, `MartyrsFund`, `AuthorizedDeduction`)
  - CQRS Commands Updated: `GenerateDraftPayrollRunCommand.cs`, `RecalculateDraftPayrollRunCommand.cs`
  - Frontend Submodule: `EmployeeBreakdownDrawer.tsx`, `PayrollEntities.ts`, `PayrollModels.ts`, `PayrollMapper.ts`, `locales/payroll.en.ts`, `locales/payroll.ar.ts`
  - Test Suites: `Phase06Sprint02StatutoryPayrollTests.cs` (7 backend tests), `Phase06Sprint02StatutoryPresentation.test.ts` (4 frontend tests)

---

## 2. Statutory Calculation Results vs. Golden Vectors

### Golden Vector 1: Standard Employee (EGP 10,000 / month, Oct 2026)
- **Gross Earnings:** EGP 10,000.00
- **Insurable Wage:** EGP 10,000.00 (within 2026 limits 2,700 – 16,700)
- **Employee Social Insurance (11%):** EGP 1,100.00
- **Employer Social Insurance (18.75%):** EGP 1,875.00
- **Annual Tax Calculation:**
  - Annual Gross: EGP 120,000.00
  - Annual Insurance: EGP 13,200.00
  - Personal Exemption: EGP 20,000.00
  - Net Annual Taxable Income: EGP 86,800.00
  - Tax per Brackets:
    - 0 – 40,000 @ 0% = 0.00
    - 40,000 – 55,000 (15,000 @ 10%) = 1,500.00
    - 55,000 – 70,000 (15,000 @ 15%) = 2,250.00
    - 70,000 – 86,800 (16,800 @ 20%) = 3,360.00
    - Total Annual Tax: EGP 7,110.00
  - Monthly Tax Withholding: EGP 592.50
- **Martyrs Fund (0.05%):** EGP 5.00
- **Total Employee Withholdings:** EGP 1,697.50
- **Net Payable to Employee:** EGP 8,302.50 (10,000.00 - 1,697.50)
- **Employer Total Cost:** EGP 11,875.00 (Gross 10,000 + Employer SI 1,875.00)
- **Status:** **VERIFIED & MATCHES EXACT GOLDEN VECTOR**

### Golden Vector 2: High Earner (EGP 30,000 / month, Oct 2026)
- **Gross Earnings:** EGP 30,000.00
- **Insurable Wage:** EGP 16,700.00 (capped at 2026 maximum)
- **Employee Social Insurance (11% of 16,700):** EGP 1,837.00
- **Employer Social Insurance (18.75% of 16,700):** EGP 3,131.25
- **Annual Tax Calculation:**
  - Annual Gross: EGP 360,000.00
  - Annual Insurance: EGP 22,044.00
  - Personal Exemption: EGP 20,000.00
  - Net Annual Taxable Income: EGP 317,956.00
  - Tax per Brackets:
    - 0 – 40,000 @ 0% = 0.00
    - 40,000 – 55,000 (15,000 @ 10%) = 1,500.00
    - 55,000 – 70,000 (15,000 @ 15%) = 2,250.00
    - 70,000 – 200,000 (130,000 @ 20%) = 26,000.00
    - 200,000 – 317,956 (117,956 @ 22.5%) = 26,540.10
    - Total Annual Tax: EGP 56,290.10
  - Monthly Tax Withholding: EGP 4,690.84
- **Martyrs Fund (0.05%):** EGP 15.00
- **Total Employee Withholdings:** EGP 6,542.84
- **Net Payable to Employee:** EGP 23,457.16 (30,000.00 - 6,542.84)
- **Employer Total Cost:** EGP 33,131.25 (Gross 30,000 + Employer SI 3,131.25)
- **Status:** **VERIFIED & MATCHES EXACT GOLDEN VECTOR**

---

## 3. Verification & Quality Gates

| Check / Gate | Target | Result | Status |
|---|---|---|---|
| Sprint 02 Unit Tests | `Phase06Sprint02StatutoryPayrollTests.cs` | 7 passed, 0 failed | **PASS** |
| HRMS Backend Test Suite | All HRMS Application tests | 394 passed, 0 failed (4 skipped PG integration) | **PASS** |
| Full Backend Build | `scripe build backend` | 0 errors | **PASS** |
| Sprint 02 Frontend Tests | `Phase06Sprint02StatutoryPresentation.test.ts` | 4 passed, 0 failed | **PASS** |
| All HRMS Frontend Tests | `npm test src/modules/hrms/` | 90 passed, 0 failed across 9 suites | **PASS** |
| TypeScript Emit Gate | `tsc --noEmit` | 0 errors | **PASS** |
| Frontend Production Build | `scripe build frontend` | 0 errors, 158 static pages generated | **PASS** |
| Localization Parity | `payroll.en.ts` vs `payroll.ar.ts` | 100% key parity (84 keys) | **PASS** |

---

## 4. Acceptance Decision

**Decision:** **ACCEPTED**

All mandatory acceptance criteria for Sprint 02 have been completely satisfied without regressions. We are ready to proceed immediately to **Sprint 03: Payroll Review, Finalization, Payslips & Payment References**.

