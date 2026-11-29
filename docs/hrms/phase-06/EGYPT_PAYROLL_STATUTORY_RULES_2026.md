# Egyptian Payroll Statutory Rules (2025–2026)
**Official Legal Reference Document & Implementation Specification**  
**Jurisdiction:** Arab Republic of Egypt (جمهورية مصر العربية)  
**Applicability:** Private Sector Employers & Employees  
**Last Verified:** October 2026  

---

## 1. Legal Authority & Primary Statutes

This document specifies the exact, verified statutory calculation rules for payroll tax and social insurance in Egypt. It serves as the authoritative legal specification for SCRIPE HRMS Phase 06 Sprint 02.

### Primary Legislative Statutes:
1. **Law No. 91 of 2005 (Income Tax Law / قانون الضريبة على الدخل)**:
   - Chapter 3: Tax on Salaries and Wages (ضريبة المرتبات وما في حكمها).
   - Amended by **Law No. 30 of 2023**, **Law No. 175 of 2023**, and **Law No. 7 of 2024 / Law 151 of 2026**.
2. **Law No. 148 of 2019 (Social Insurance and Pensions Law / قانون التأمينات الاجتماعية والمعاشات)**:
   - Articles 19, 20, 21, and Executive Regulations Decree No. 2437 of 2021.
   - National Organization for Social Insurance (NOSI / الهيئة القومية للتأمين الاجتماعي) annual indexation orders.
3. **Law No. 16 of 2018 amended by Law No. 4 of 2021 (Martyrs & Victims Fund / صندوق تكريم الشهداء والضحايا)**:
   - Mandatory employee contribution of 5 per 10,000 (0.05%) on gross remuneration.

---

## 2. Social Insurance (NOSI) Contributions & Caps

### 2.1 Contribution Rates
Social insurance contributions under Law No. 148 of 2019 are computed strictly on the **Insurable Wage (أجر الاشتراك التأميني)**:
- **Employee Share:** **11.00%** (Withheld from the employee's gross earnings).
  - Old Age, Disability & Death Pension: 9.00%
  - Sickness / Health Insurance: 1.00%
  - Sickness (temporary disability cash benefits): 1.00%
  - *Total Employee Rate:* **11%**
- **Employer Share:** **18.75%** (Employer-only liability; **NEVER** deducted from employee pay).
  - Old Age, Disability & Death Pension: 12.00%
  - Work Injury Insurance: 1.50%
  - Unemployment Insurance: 1.00%
  - Sickness / Health Insurance: 4.25%
  - *Total Employer Rate:* **18.75%**
- **Total Combined Contribution:** **29.75%**

### 2.2 Date-Effective Insurable Wage Limits (Caps)
In accordance with Article 156 of the Executive Regulations of Law 148/2019, the minimum and maximum insurable wage limits are indexed annually on January 1st:

| Calendar Year | Minimum Insurable Wage (EGP/mo) | Maximum Insurable Wage (EGP/mo) |
|---|---|---|
| **2024** | EGP 2,000.00 | EGP 12,600.00 |
| **2025** | EGP 2,300.00 | EGP 14,500.00 |
| **2026** | EGP 2,700.00 | EGP 16,700.00 |

### 2.3 Insurable Wage Determination Rules
1. **Bounded Insurable Wage:**
   $$\text{InsurableWage} = \max(\text{MinCap}, \min(\text{MaxCap}, \text{ActualBasicWage}))$$
2. **Exempt Allowances:** Under Article 11 of the Executive Regulations, certain cost-of-living and nature-of-work allowances are exempt from the insurable wage up to a maximum cap of **30%** of the basic subscription wage.
3. **Missing Insurance Data:** If an employee has no recorded insurable wage or exemption documentation, the system **MUST NOT** invent numbers or silently default to zero. The employee calculation is flagged as **`RequiresReview`**.

---

## 3. Wage & Salary Income Tax (ضريبة المرتبات)

### 3.1 The Annualized Calculation Principle
Egyptian income tax on employment earnings is an **annual tax computed on a monthly withholding basis**.
- Monthly gross earnings subject to tax are annualized ($\times 12$).
- Statutory exemptions and deductible employee social insurance are subtracted to determine **Net Annual Taxable Income**.
- Annual tax is calculated according to the progressive brackets.
- The annual tax is divided by 12 to determine the **Monthly Tax Withholding**.

### 3.2 Statutory Exemptions & Deductions from Tax
1. **Employee Social Insurance Contribution:** The 11% employee contribution calculated under Law 148/2019 is fully deductible from taxable gross income.
2. **Annual Personal Exemption (الإعفاء الشخصي):**
   - **EGP 20,000.00 per year** (EGP 1,666.67 per month) under Law No. 7 of 2024 / Law 151 of 2026.
3. **Statutory Tax-Free Threshold:**
   - The first progressive tax bracket (EGP 0 to EGP 40,000) is taxed at **0%**.
   - Combining the Personal Exemption (EGP 20,000) and the Zero Bracket (EGP 40,000) provides a total tax-free threshold of **EGP 60,000.00 per year** (EGP 5,000.00 per month).

### 3.3 Progressive Tax Brackets (Effective 2024–2026)

For employees whose **Total Net Annual Income** does not exceed EGP 600,000:

| Bracket # | Annual Taxable Income Slice (EGP) | Tax Rate | Max Tax in Bracket (EGP) |
|---|---|---|---|
| **Bracket 1** | EGP 1 to EGP 40,000 | **0%** | EGP 0.00 |
| **Bracket 2** | EGP 40,001 to EGP 55,000 (Slice: 15,000) | **10%** | EGP 1,500.00 |
| **Bracket 3** | EGP 55,001 to EGP 70,000 (Slice: 15,000) | **15%** | EGP 2,250.00 |
| **Bracket 4** | EGP 70,001 to EGP 200,000 (Slice: 130,000) | **20%** | EGP 26,000.00 |
| **Bracket 5** | EGP 200,001 to EGP 400,000 (Slice: 200,000) | **22.5%** | EGP 45,000.00 |
| **Bracket 6** | EGP 400,001 to EGP 1,200,000 (Slice: 800,000) | **25%** | EGP 200,000.00 |
| **Bracket 7** | Exceeding EGP 1,200,000 | **27.5%** | Surcharge rate |

### 3.4 High-Earner Bracket Substitution (تدرج استبعاد الشرائح الأولى)
For high earners, the lower brackets are phased out progressively:
- **Net Annual Income > EGP 600,000 to EGP 700,000:** Bracket 1 (0%) is eliminated. Tax begins at 10% on the first EGP 55,000.
- **Net Annual Income > EGP 700,000 to EGP 800,000:** Brackets 1 & 2 are eliminated. Tax begins at 15% on the first EGP 70,000.
- **Net Annual Income > EGP 800,000 to EGP 900,000:** Brackets 1, 2 & 3 are eliminated. Tax begins at 20% on the first EGP 200,000.
- **Net Annual Income > EGP 900,000 to EGP 1,200,000:** Brackets 1, 2, 3 & 4 are eliminated. Tax begins at 22.5% on the first EGP 400,000.
- **Net Annual Income > EGP 1,200,000:** Brackets 1, 2, 3, 4 & 5 are eliminated. Tax begins at 25% on the first EGP 1,200,000.

---

## 4. Martyrs & Victims Fund Contribution (Law 16/2018 amended by Law 4/2021)

- **Mandatory Deduction:** **0.05%** (5 per 10,000) applied to total gross remuneration.
$$\text{MartyrsFundDeduction} = \text{GrossEarnings} \times 0.0005$$

---

## 5. The Master Payroll Net Pay Reconciliation Equation

For every employee in a payroll run:
$$\text{NetPayable} = \text{GrossEarnings} - \text{EmployeeSocialInsurance} - \text{IncomeTaxWithholding} - \text{MartyrsFundDeduction} - \text{AuthorizedOtherDeductions} \pm \text{DocumentedAdjustments}$$

### Critical Prohibitions:
1. **Employer Social Insurance (18.75%)** is an employer operating cost; it **MUST NEVER** be deducted from employee net pay.
2. **Missing punches** must not be automatically converted to cash deductions.
3. Unverified deductions without explicit legal/HR backing must not reduce net pay.

---

## 6. Authoritative Worked Calculation Vectors (Golden Vectors)

### Vector 1: Standard Private Sector Employee (EGP 10,000 Gross) — 2026 Limits
- **Gross Monthly Salary:** EGP 10,000.00 (All insurable).
- **Social Insurance Insurable Wage:** EGP 10,000.00 (Within 2,700–16,700 bounds).
  - *Employee Share (11%):* **EGP 1,100.00**
  - *Employer Share (18.75%):* **EGP 1,875.00** (Employer cost only)
- **Income Tax Calculation:**
  - Annual Gross: $10,000 \times 12 = 120,000.00$
  - Less Annual Employee Insurance: $1,100 \times 12 = 13,200.00$
  - Less Annual Personal Exemption: EGP 20,000.00
  - *Net Annual Taxable Income:* $120,000 - 13,200 - 20,000 = \mathbf{86,800.00}$
  - Tax by Brackets:
    - Bracket 1 (0% on 40,000): EGP 0.00
    - Bracket 2 (10% on 15,000): EGP 1,500.00
    - Bracket 3 (15% on 15,000): EGP 2,250.00
    - Bracket 4 (20% on remaining 16,800): $16,800 \times 0.20 = 3,360.00$
    - *Total Annual Tax:* $0 + 1,500 + 2,250 + 3,360 = \mathbf{7,110.00}$
  - *Monthly Tax Withholding:* $7,110.00 / 12 = \mathbf{592.50}$
- **Martyrs Fund (0.05% of 10,000):** **EGP 5.00**
- **Net Payable:**
  $$\text{Net} = 10,000.00 - 1,100.00 - 592.50 - 5.00 = \mathbf{EGP\ 8,302.50}$$

### Vector 2: High Earner (EGP 30,000 Gross) — 2026 Limits
- **Gross Monthly Salary:** EGP 30,000.00.
- **Social Insurance Insurable Wage:** Capped at 2026 Maximum: **EGP 16,700.00**.
  - *Employee Share (11% of 16,700):* **EGP 1,837.00**
  - *Employer Share (18.75% of 16,700):* **EGP 3,131.25**
- **Income Tax Calculation:**
  - Annual Gross: $30,000 \times 12 = 360,000.00$
  - Less Annual Employee Insurance: $1,837 \times 12 = 22,044.00$
  - Less Annual Personal Exemption: EGP 20,000.00
  - *Net Annual Taxable Income:* $360,000 - 22,044 - 20,000 = \mathbf{317,956.00}$
  - Tax by Brackets:
    - Bracket 1 (0% on 40,000): EGP 0.00
    - Bracket 2 (10% on 15,000): EGP 1,500.00
    - Bracket 3 (15% on 15,000): EGP 2,250.00
    - Bracket 4 (20% on 130,000): EGP 26,000.00
    - Bracket 5 (22.5% on remaining 117,956): $117,956 \times 0.225 = 26,540.10$
    - *Total Annual Tax:* $0 + 1,500 + 2,250 + 26,000 + 26,540.10 = \mathbf{56,290.10}$
  - *Monthly Tax Withholding:* $56,290.10 / 12 = \mathbf{4,690.84}$
- **Martyrs Fund (0.05% of 30,000):** **EGP 15.00**
- **Net Payable:**
  $$\text{Net} = 30,000.00 - 1,837.00 - 4,690.84 - 15.00 = \mathbf{EGP\ 23,457.16}$$

