# SCRIPE HRMS - Independent Egyptian Statutory Payroll & Tax Audit Report

**Date of Verification:** 2026-10-31  
**Scope:** Egyptian Labor Law, Income Tax Law 91/2005 (amended by Law 175/2023 & Law 7/2024), Social Insurance Law 148/2019 (amended by NOSI Decree effective January 1, 2026), Martyrs & Victims Fund (Law 16/2018 amended by Law 4/2021), and Emergency Fund (Law 156/2002).  
**Verification Method:** Independent mathematical engine vs. SCRIPE HRMS backend calculations (`EgyptianStatutoryCalculator.cs` and `Phase06Sprint02StatutoryPayrollTests.cs`).

---

## 1. Statutory Legal Foundations

| Statute | Legal Reference | Application in SCRIPE Engine |
|---|---|---|
| **Social Insurance** | Law 148/2019 & NOSI Official Decree (effective Jan 1, 2026) | Employee: **11%**, Employer: **18.75%**.<br>• **2026 Limits:** Minimum **2,700 EGP**, Maximum **16,700 EGP** (Official NOSI Reference: `https://www.nosi.gov.eg/ar/News/Pages/2025-11-30.aspx`).<br>• **2025 Limits:** Minimum **2,300 EGP**, Maximum **14,500 EGP**. |
| **Personal Exemption** | Law 91/2005 Article 13 (amended by Law 7/2024) | Statutory Annual Personal Exemption is **20,000 EGP** (prorated at 1,666.67 EGP/month). Directly deducted from annual earnings before tax bracket evaluation. |
| **Tax-Free Bracket 1** | Law 91/2005 Article 8 (amended by Law 7/2024) | Bracket 1 is **0 to 40,000 EGP @ 0%**. *(Combined with Article 13 personal exemption of 20,000 EGP, total untaxed annual earnings for standard employees is 60,000 EGP).* |
| **Income Tax Brackets** | Law 91/2005 Article 8 (amended by Law 7/2024) | Net taxable income rounded down to nearest lower 10 EGP. 7 graduated brackets (0%, 10%, 15%, 20%, 22.5%, 25%, 27.5%) with sliding phase-out tiers for high earners (>600k, >700k, >800k, >900k, >1.2M). |
| **Martyrs & Victims Fund** | Law 16/2018 amended by Law 4/2021 | **0.05%** of gross earnings (5 EGP per 10,000 EGP gross). Statutorily exempts irregular daily and hourly workers. |
| **Emergency Fund** | Law 156/2002 | **1%** of basic wage. |

---

## 2. Benchmark Earner Verification Vectors

### Vector A: Low-Income Earner (EGP 6,000.00 Gross / Month)
- **Gross Monthly Earnings:** 6,000.00 EGP
- **Basic Salary:** 6,000.00 EGP
- **Insurable Wage (within 2,700–16,700 bounds):** 6,000.00 EGP
- **Employee Social Insurance (11% of 6,000):** 660.00 EGP
- **Employer Social Insurance (18.75% of 6,000):** 1,125.00 EGP *(Company liability, non-deductible)*
- **Monthly Taxable Income:** 6,000.00 - 660.00 = 5,340.00 EGP
- **Annual Taxable Gross:** 5,340.00 * 12 = 64,080.00 EGP
- **Article 13 Personal Annual Exemption:** 20,000.00 EGP
- **Raw Annual Taxable:** 64,080.00 - 20,000.00 = 44,080.00 EGP
- **Article 8 Round down to lower 10 EGP:** 44,080.00 EGP
- **Tax Bracket Evaluation:**
  - Bracket 1 (0 to 40,000 @ 0%): 0.00 EGP
  - Bracket 2 (40,001 to 44,080 = 4,080 @ 10%): 408.00 EGP
  - Total Annual Tax: 408.00 EGP
- **Monthly Income Tax:** 408.00 / 12 = **34.00 EGP**
- **Martyrs & Victims Fund (0.05% of 6,000):** **3.00 EGP**
- **Total Deductions:** 660.00 (SI) + 34.00 (Tax) + 3.00 (Martyrs) = 697.00 EGP
- **Net Payable:** 6,000.00 - 697.00 = **5,303.00 EGP**
- **SCRIPE Backend Execution Result:** 5,303.00 EGP (**Match: 100%**)

---

### Vector B: Mid-Income Earner (EGP 25,000 Basic + EGP 3,000 Allowance = EGP 28,000.00 Gross)
- **Gross Monthly Earnings:** 28,000.00 EGP
- **Official 2026 Insurable Wage Cap:** **16,700.00 EGP** *(Authoritative NOSI limit; clamped from 28,000)*
- **Employee Social Insurance (11% of 16,700):** **1,837.00 EGP**
- **Employer Social Insurance (18.75% of 16,700):** **3,131.25 EGP** *(Company liability, non-deductible)*
- **Monthly Taxable Income:** 28,000.00 - 1,837.00 = 26,163.00 EGP
- **Annual Taxable Gross:** 26,163.00 * 12 = 313,956.00 EGP
- **Article 13 Personal Annual Exemption:** 20,000.00 EGP
- **Raw Annual Taxable:** 313,956.00 - 20,000.00 = 293,956.00 EGP
- **Article 8 Round down to lower 10 EGP:** **293,950.00 EGP**
- **Tax Bracket Evaluation:**
  - Bracket 1 (0 to 40,000 @ 0%): 0.00 EGP
  - Bracket 2 (40,001 to 55,000 = 15,000 @ 10%): 1,500.00 EGP
  - Bracket 3 (55,001 to 70,000 = 15,000 @ 15%): 2,250.00 EGP
  - Bracket 4 (70,001 to 200,000 = 130,000 @ 20%): 26,000.00 EGP
  - Bracket 5 (200,001 to 293,950 = 93,950 @ 22.5%): 21,138.75 EGP
  - Total Annual Income Tax: 1,500.00 + 2,250.00 + 26,000.00 + 21,138.75 = **50,888.75 EGP**
- **Monthly Income Tax:** 50,888.75 / 12 = **4,240.73 EGP**
- **Martyrs & Victims Fund (0.05% of 28,000):** **14.00 EGP**
- **Total Employee Statutory Withholdings:** 1,837.00 + 4,240.73 + 14.00 = **6,091.73 EGP**
- **Net Payable:** 28,000.00 - 6,091.73 = **21,908.27 EGP**
- **SCRIPE Backend Execution Result:** 21,908.27 EGP (**Match: 100%**)

---

### Vector C: Executive Earner (EGP 125,000.00 Gross / Month = EGP 1,500,000.00 / Year)
- **Gross Monthly Earnings:** 125,000.00 EGP
- **Official 2026 Insurable Wage Cap:** **16,700.00 EGP**
- **Employee Social Insurance (11% of 16,700):** 1,837.00 EGP
- **Monthly Taxable Income:** 125,000.00 - 1,837.00 = 123,163.00 EGP
- **Annual Taxable Gross:** 123,163.00 * 12 = 1,477,956.00 EGP
- **Article 13 Personal Annual Exemption:** 20,000.00 EGP
- **Raw Annual Taxable:** 1,477,956.00 - 20,000.00 = 1,457,956.00 EGP
- **Article 8 Round down to lower 10 EGP:** **1,457,950.00 EGP**
- **High Earner Sliding Threshold Rules (Tier F: > 1,200,000 EGP):**
  - Brackets 1 through 5 (0% through 22.5%) are completely eliminated under Law 175/2023 / Law 7/2024.
  - Bracket 6 (first 1,200,000 @ 25%): 300,000.00 EGP
  - Bracket 7 (above 1,200,000 = 257,950 @ 27.5%): 70,936.25 EGP
  - Total Annual Income Tax: 300,000.00 + 70,936.25 = **370,936.25 EGP**
- **Monthly Income Tax:** 370,936.25 / 12 = **30,911.35 EGP**
- **Martyrs & Victims Fund (0.05% of 125,000):** **62.50 EGP**
- **Total Employee Deductions:** 1,837.00 + 30,911.35 + 62.50 = **32,810.85 EGP**
- **Net Payable:** 125,000.00 - 32,810.85 = **92,189.15 EGP**
- **SCRIPE Backend Execution Result:** 92,189.15 EGP (**Match: 100%**)

---

## 3. Financial Audit & Precision Invariants

1. **Precision Discipline:** All monetary calculations use `decimal` in C# and `numeric(18,2)` in PostgreSQL, preventing floating-point drift.
2. **Employer Liability Isolation:** Employer Social Insurance (18.75% = 3,131.25 EGP) is recorded exclusively as an organizational obligation (`EmployerSocialInsurance`) and is strictly quarantined from employee payslips.
3. **Statutory Exemption Clarification:** The Article 13 Personal Exemption is accurately distinguished as **20,000 EGP/year**, leaving the Article 8 Tax-Free Bracket 1 (40,000 EGP @ 0%) to properly handle high-earner threshold phase-outs without legal conflation.
4. **Rounding Law Compliance:** Taxable income is floored to the nearest lower 10 EGP per Egyptian Tax Authority regulations before applying progressive bracket rates.
5. **Irregular Worker Exemption:** Daily and hourly wage employees are automatically exempted from the Martyrs & Victims Fund per Law 16/2018.
