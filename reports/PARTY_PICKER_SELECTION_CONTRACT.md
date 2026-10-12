# PartyPicker Selection Contract & CRM Integration Guide

**Document Version:** 1.0.0  
**Target Milestone:** Wave 1 Closure & CRM Ingestion Readiness  
**Component Location:** `src/modules/party-kernel/party-kernel/party/src/presentation/components/PartyPicker.tsx`  
**Barrel Export:** `src/modules/party-kernel/party-kernel/index.ts`  

---

## 1. Executive Summary

The `PartyPicker` is the authoritative, shared presentation component designed for cross-module entity selection across SCRIPE. It enables consuming modules (such as **CRM Opportunities/Leads**, **Venue Facility Booking Customer Selection**, and **Academy Athlete Registration**) to find and associate existing Person or Organization records, or atomically create a new contact inline without losing presentation context.

### Non-Negotiable Invariants
1. **Canonical Encrypted Party ID:** The picker strictly returns the canonical encrypted `PartyId` (string). It never exposes or relies on raw database GUIDs.
2. **Safe Projected Attributes:** Only canonical safe lookup fields (`id`, `type`, `displayName`, `fullName`, `legalName`) are projected per backend contracts. No phone, email, minor status, tax ID, or sensitive metadata are returned by the lookup API.
3. **No Shadow Duplicates:** Consuming modules **must NOT** create shadow copies of Party records in their own module databases. They store only the foreign key `PartyId`.
4. **Typed Creation Parity:** Inline creation triggers typed backend endpoints (`POST /api/v1/Parties/people` and `POST /api/v1/Parties/organizations`) with idempotent intent protection.

---

## 2. Selection Data Contract

```typescript
export interface PartySelectionResult {
  /** Canonical encrypted Party ID string (authoritative foreign key for CRM/Venue) */
  id: string;

  /** Immutable party classification */
  type: "Person" | "Organization";

  /** Display label for UI representation */
  displayName: string;

  /** Typed human name if Person; null/undefined if Organization */
  fullName?: string | null;

  /** Registered corporate legal entity name if Organization; null/undefined if Person */
  legalName?: string | null;
}
```

---

## 3. Component API Specification

```typescript
export interface PartyPickerProps {
  /** Currently selected value (controlled) */
  value?: PartySelectionResult | null;

  /** Callback fired upon selection or clearing */
  onSelect: (party: PartySelectionResult | null) => void;

  /** Filter selectable entities by type */
  filterType?: "all" | "Person" | "Organization";

  /** Custom input placeholder string */
  placeholder?: string;

  /** Disable picker interaction */
  disabled?: boolean;

  /** Allow inline modal creation of new Person or Organization */
  allowCreate?: boolean;

  /** Optional custom CSS classes */
  className?: string;

  /** Label rendered above the picker */
  label?: string;

  /** Validation error message rendered below the picker */
  error?: string;

  /** Whether the field is mandatory */
  required?: boolean;
}
```

---

## 4. Interaction Lifecycle & State Flow

```mermaid
flowchart TD
    A["Operator clicks PartyPicker"] --> B{"Has Selected Value?"}
    B -- Yes --> C["Display Selected Card (Name, Type Badge, Full/Legal Name)"]
    C --> D["Operator clicks Clear (X) or Change (v)"]
    D --> E["Open Search Popover"]
    B -- No --> E
    E --> F["Typeahead Search Input (250ms debounce)"]
    F --> G["partyRepository.lookupContacts({ page: 1, pageSize: 20, search, type })"]
    G --> H{"Results Found?"}
    H -- Yes --> I["Render Result List with Canonical Identity Details"]
    I --> J["Click Existing Record"] --> K["onSelect(PartySelectionResult)"]
    H -- No --> L["Show Empty State + 'Create New' Options"]
    E --> M{"Operator clicks '+ New'"}
    M -- Person --> N["Open CreatePersonDialog (Atomic POST /people)"]
    M -- Organization --> O["Open CreateOrganizationDialog (Atomic POST /organizations)"]
    N --> P["Submit with Idempotency-Key"] --> Q["On Success -> onSelect(newResult)"]
    O --> R["Submit LegalName & DisplayName"] --> Q
```

---

## 5. CRM Integration Blueprint (Upcoming Wave)

When integrating `PartyPicker` into the CRM Opportunity form (`src/modules/crm/src/presentation/components/OpportunityCustomerField.tsx`):

```tsx
import { PartyPicker, type PartySelectionResult } from "@/modules/party-kernel";

export function OpportunityCustomerField({ form, fieldName }: Props) {
  const currentPartyId = form.watch("partyId");
  const currentPartyName = form.watch("partyDisplayName");
  const currentPartyType = form.watch("partyType");

  const currentValue: PartySelectionResult | null = currentPartyId ? {
    id: currentPartyId,
    displayName: currentPartyName || "Selected Customer",
    type: currentPartyType || "Person",
  } : null;

  return (
    <PartyPicker
      label="Account / Customer"
      required
      value={currentValue}
      onSelect={(selected) => {
        form.setValue("partyId", selected?.id ?? "");
        form.setValue("partyDisplayName", selected?.displayName ?? "");
        form.setValue("partyType", selected?.type ?? "");
      }}
      filterType="all"
      placeholder="Search company or individual customer..."
      allowCreate={true}
    />
  );
}
```

---

## 6. Backend Contracts & Authoritative Reality

1. **Canonical Lookup Endpoints:** `PartyPicker` uses `GET /api/v1/Parties/people/lookup` and `GET /api/v1/Parties/organizations/lookup`. These endpoints return strictly `{ id, type, displayName, fullName, legalName }`. Name search matches authorized tenant names only. No search over `ContactPoint.Value`, email, or phone is supported.
2. **Canonical Encrypted Party ID:** Returned `id` is the encrypted canonical Party ID, never a subtype row ID (`party.person` or `party.organization`).
3. **Durable Organization Idempotency:** Person creation supports durable server-side receipt replay. Organization creation receipt schema (`20261010170537` / `20261010170555`) is generated on backend but deployment-gated until migration is applied; frontend sends stable `Idempotency-Key` and handles 409 conflict gracefully.
4. **Relationship Invariant:** Backend relationship domain supports strictly `Guardian` and `EmergencyContact`. Corporate `Representative` is deferred in V1 backend. CRM must not overload existing Guardian/EmergencyContact types.
