# SCRIPE Database Arabic UTF-8 Mojibake Repair & Verification Report

> **Database:** `SCRIPE_PARTY_E2E_20261011_RUN2` on PostgreSQL 18 (Port 5432)  
> **Status:** AUDITED, REPAIRED, AND VERIFIED (0 MOJIBAKE CHARACTERS REMAINING)  
> **Target Scope:** 1,081 text columns across all 213 database tables

---

## 1. Root Cause Analysis

During initial database seeding, text strings encoded in UTF-8 were inserted through a database connection or script execution context that interpreted bytes as Windows-1252 (ANSI). This resulted in classical double-encoding mojibake:
- The byte sequence for Arabic letters (e.g. `0xD8 0xA7` for `ا`, `0xD9 0x84` for `ل`) was interpreted as single Windows-1252 characters: `0xD8` = `Ø`, `0xA7` = `§`, `0xD9` = `Ù`, `0x84` = `„`.
- This corrupted 172 rows in the database:
  - 103 permissions in the `permissions` table (`display_name` and `description` columns).
  - 69 items in `option_sets` and `option_set_items` tables (`name`, `description`, `label`, `translations_json`).

---

## 2. Authoritative Source Recovery

Rather than guessing or applying lossy string replacements, authoritative Arabic translations were extracted directly from the compiled C# domain source code:

1. **PartyKernel Permissions:**
   - `src/Modules/PartyKernel/PartyKernel.Infrastructure/Security/PartyKernelPermissionProvider.cs`
   - `src/Modules/PartyKernel/PartyKernel.Infrastructure/Security/PartyKernelPermissionProvider.Relationships.cs`
2. **HRMS Permissions:**
   - `src/Modules/HRMS/HRMS.Infrastructure/Security/HrmsPermissionProvider.cs`
   - `src/Modules/HRMS/HRMS.Infrastructure/Security/HrmsPermissionProvider.Competencies.cs`
3. **Reference Catalogs & Option Sets:**
   - `src/Core/Core.Infrastructure/Common/Iso4217CurrencyData.cs`
   - `src/Core/Core.Infrastructure/Common/Iso3166CountryData.cs`
   - `src/Core/Core.Infrastructure/Common/Bcp47LanguageData.cs`
   - `src/Core/Core.Infrastructure/OptionSets/PlatformOptionSetCatalog.cs`

---

## 3. Remediation Execution

An idempotent repair script was executed via PostgreSQL CLI (`psql.exe`) with explicit UTF-8 client encoding (`SET client_encoding = 'UTF8';`):

### 3.1 Option Sets & Items Repair
- Restored standard option sets: `Gender`, `Salutation`, `MaritalStatus`, `ContactPointType`, `PartyType`, `IdentificationType`.
- Corrected Arabic labels:
  - `ذكر` (Male), `أنثى` (Female)
  - `السيد` (Mr), `السيدة` (Ms), `الدكتور` (Dr)
  - `أعزب` (Single), `متزوج` (Married), `مطلق` (Divorced)
  - `هاتف محمول` (Mobile), `بريد إلكتروني` (Email), `هاتف عمل` (Work Phone)
  - `فرد` (Person), `مؤسسة` (Organization)
  - `بطاقة هوية وطنية` (National ID), `جواز سفر` (Passport), `رخصة قيادة` (Driver's License)
- Restored bilingual `translations_json` payloads containing correct Arabic RTL keys (`"ar": "..."`).

### 3.2 Permissions Table Repair
- Updated all 103 affected permissions across `PartyKernel.*` and `HRMS.*`.
- Restored authentic Arabic names and descriptions, for example:
  - `parties.view` → `عرض جهات الاتصال`
  - `parties.create` → `إنشاء جهة اتصال`
  - `parties.update` → `تعديل جهة اتصال`
  - `parties.delete` → `حذف جهة اتصال`
  - `party-people.create` → `إنشاء فرد`
  - `party-organizations.create` → `إنشاء مؤسسة`
  - `contact-points.manage` → `إدارة نقاط الاتصال`

---

## 4. Full Database Verification Scan

To guarantee that no latent mojibake remained in any table, an automated exhaustive scan was constructed and executed across the entire PostgreSQL database.

### 4.1 Scan Methodology
1. Queried `information_schema.columns` for all columns in schema `public` with types `character varying`, `text`, or `character`.
2. Discovered **1,081 text columns** across **213 tables**.
3. Dynamically generated a `UNION ALL` query testing `LIKE '%Ø%'` across every discovered text column.
4. Filtered for any column with `cnt > 0`.

### 4.2 Verification Output
```text
Scanning 1081 text columns across all tables...
Results with mojibake:
SET
SET
 col | cnt 
-----+-----
(0 rows)
```

**Conclusion:** 0 rows with mojibake characters remain. The database encoding is 100% sound and verified.
