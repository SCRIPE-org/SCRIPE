# SCRIPE Contacts Frontend State & Fixes Ledger

**Date:** 2026-10-10  
**Branch:** `feat/party-enterprise-directory` (Uncommitted / Local Only)  
**Author:** Antigravity (Principal Frontend Architect & Enterprise UX)  
**Workspace:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`  

---

## 1. Executive Summary

This document records the exact modifications applied to the SCRIPE Contacts / PartyKernel frontend during Wave 1 closure and Odoo reference alignment. In strict accordance with platform invariants:
- **Zero remote Git operations** (no fetch, pull, push, branch checkout, commit, or reset).
- **Zero modifications to unrelated modules** (Backend, Venue, CRM, HRMS, and Shared Foundations remain untouched).
- **Zero database writes** (no unapproved migrations, seeds, or destructive schema changes).
- **100% `@core/ui/*` Design System compliance** (all UI controls use shared primitives; zero native HTML elements).
- **React 19 & Next.js 16 compiler safe** (zero light-weight useMemo bloat, zero optional chaining in dependency arrays).

---

## 2. Inventory of Modified and Created Files

| File Path | Nature of Change | Architectural & UX Rationale |
|---|---|---|
| `src/modules/party-kernel/party-kernel/party/locales/party.en.ts` | **Modified** | Rebranded user-facing copy exclusively to **Contacts** ("Contacts Directory", "All Contacts", "People", "Organizations", "Contact Methods", "Representatives"). Added keys for partial contact save warnings and `party.picker` interactions. |
| `src/modules/party-kernel/party-kernel/party/locales/party.ar.ts` | **Modified** | Full Arabic RTL translation parity ("دليل جهات الاتصال", "كل جهات الاتصال", "الأفراد", "المؤسسات", "وسائل التواصل", "الممثلون"). 100% key parity with English dictionary. |
| `src/modules/party-kernel/party-kernel/party/src/domain/interfaces/IPartyRepository.ts` | **Modified** | Extended `CreatePersonParams` and `CreateOrganizationParams` with `onContactPointFailure?: (error: Error, partyId: string) => void` callback to cleanly handle secondary contact point failures without failing identity creation. |
| `src/modules/party-kernel/party-kernel/party/src/data/repositories/PartyRepository.ts` | **Modified** | Updated `createPerson` and `createOrganization` to invoke `onContactPointFailure` when secondary phone/email attachment fails, returning the valid created `PartyId` while notifying callers. |
| `src/modules/party-kernel/party-kernel/party/src/presentation/viewmodels/usePartyDirectoryViewModel.ts` | **Modified** | Destructured `warning` from `useEnhancedToast()`. Intercepts `onContactPointFailure` in create mutations to trigger truthful warning toast `t("party.toast.partialContactSave")`. Ensured handlers return `Promise<string>`. |
| `src/modules/party-kernel/party-kernel/party/src/presentation/views/PartyProfileView.tsx` | **Modified** | Replaced gamified 100% "Data Completeness" progress bar with a truthful **Profile Attributes Summary** count (`3/4 recorded`) with checkmarks, avoiding unverified score bluffing. |
| `src/modules/party-kernel/party-kernel/party/src/presentation/components/PartyPicker.tsx` | **Created** | Implemented CRM-ready `PartyPicker` component adhering to the selection contract: Find Existing (debounced typeahead) → Safe Preview (card with avatar, type badge, phone/email) → Select, or Create New Person/Organization. |
| `src/modules/party-kernel/party-kernel/party/src/presentation/components/index.ts` | **Created** | Presentation components barrel exporting `PartyPicker`, `PartyQuickPreviewSheet`, and dialogs. |
| `src/modules/party-kernel/party-kernel/index.ts` | **Modified** | Exported `PartyPicker` and `PartySelectionResult` from root module barrel for cross-module consumption by CRM and Venue. |
| `src/modules/party-kernel/party-kernel/party/src/presentation/PartyPresentation.test.ts` | **Modified** | Updated title assertion to "Contacts Directory" / "دليل جهات الاتصال" to reflect approved user-facing rebranding. |
| `src/modules/party-kernel/party-kernel/party/src/presentation/viewmodels/usePartyDirectoryViewModel.test.ts` | **Modified** | Updated mutation spy assertions using `expect.objectContaining()` to allow `onContactPointFailure` handler. |

---

## 3. P0 Integrity & UX Rules Resolved

### 3.1 Partial Contact Save Truthfulness
- **The Problem:** In staged or separate writes, creating a Person succeeds on the backend, but the secondary request to attach a Phone or Email could fail (due to format validation, duplicate value, or network glitch). Previous UI either threw a complete error (leaving an orphan record) or pretended everything succeeded.
- **The Solution:** The repository now completes the identity write, catches secondary contact write errors, invokes `onContactPointFailure`, and the ViewModel displays an honest warning toast:
  > *"Contact created with warnings: The contact was created, but phone or email could not be linked. You can add them from the contact profile."*
  The user is guided directly to the profile where they can retry adding the contact method against the existing encrypted `PartyId`. No duplicate identity is created!

### 3.2 Elimination of Gamified / Fake Verification Indicators
- **The Problem:** The profile view previously displayed a "100% Completeness" progress bar and "Verified" badges that had no backend verification authority behind them.
- **The Solution:** Replaced with a factual **Data Summary Checklist** showing exactly which attributes have been recorded (e.g. `3 / 4 recorded: ✓ Full Name, ✓ Telephone, ✓ Email, ○ Active Roles`). Missing evidence is displayed honestly as unrecorded or unverified.

### 3.3 CRM-Ready Entity Selection Contract
- **The Problem:** Consuming modules (CRM, Venue) had to implement bespoke customer search dropdowns or were tempted to store raw names without Party IDs.
- **The Solution:** Created `PartyPicker.tsx` exporting a clean `PartySelectionResult`. Consuming modules now embed a single, polished component that handles search, safe display, and atomic creation out of the box.
