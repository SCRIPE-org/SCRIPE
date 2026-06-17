# Signup Content Refactoring & Architectural Compliance Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor the `signup-content` sub-module and `SignupContentView.tsx` to fix all architectural violations, extract inline components, decouple the domain layer from the data layer, remove dead DI files, and introduce proper Zod form validation.

**Architecture:** We will clean up the `signup-content` sub-module layout according to SCRIPE's Modular Clean Architecture (MVVM). We will extract presentation components, define rich domain classes for domain entities, decouple domain interfaces from data models, move validation schemas to a dedicated schemas folder, and delete the redundant `signup-content/di.ts`.

**Tech Stack:** Next.js 16, React 19, TypeScript, TanStack Query v5, Zod, React Hook Form, Lucide React, Tailwind CSS.

## Global Constraints
- Do NOT make direct API calls in views or hooks; always route through the Repository.
- Domain layer files must not import from outer layers (data, infrastructure, presentation).
- Always build both frontend and backend to verify 0 errors: `scripe build frontend` and `scripe check`.
- Preserve existing locale keys.

---

### Task 1: Refactor Domain Entities to Rich Classes

**Files:**
- Modify: `src/modules/entitlements/signup-content/src/domain/entities/SignupContent.ts`

**Interfaces:**
- Produces: `SignupContent` domain class entities with immutable getters and `copyWith()` methods.

- [ ] **Step 1: Refactor `SignupContent.ts` to export classes instead of interfaces**

```typescript
"use client";

export const CONTENT_MODES = ["Seeded", "Live"] as const;
export type ContentMode = (typeof CONTENT_MODES)[number];

export interface WelcomeContentData {
  id: string;
  headlineEn: string;
  headlineAr: string;
  subcopyEn: string;
  subcopyAr: string;
  ctaLabelEn: string;
  ctaLabelAr: string;
  trustedByCount: number;
  trustedByLabelEn: string;
  trustedByLabelAr: string;
}

export class WelcomeContent {
  constructor(private readonly data: WelcomeContentData) {}

  get id() { return this.data.id; }
  get headlineEn() { return this.data.headlineEn; }
  get headlineAr() { return this.data.headlineAr; }
  get subcopyEn() { return this.data.subcopyEn; }
  get subcopyAr() { return this.data.subcopyAr; }
  get ctaLabelEn() { return this.data.ctaLabelEn; }
  get ctaLabelAr() { return this.data.ctaLabelAr; }
  get trustedByCount() { return this.data.trustedByCount; }
  get trustedByLabelEn() { return this.data.trustedByLabelEn; }
  get trustedByLabelAr() { return this.data.trustedByLabelAr; }

  copyWith(updates: Partial<WelcomeContentData>): WelcomeContent {
    return new WelcomeContent({ ...this.data, ...updates });
  }
}

export interface TrustMarkData {
  id: string;
  key: string;
  kind: string;
  labelEn: string;
  labelAr: string;
  iconKey: string | null;
  assetUrl: string | null;
  isRealData: boolean;
  sortOrder: number;
  isActive: boolean;
}

export class TrustMark {
  constructor(private readonly data: TrustMarkData) {}

  get id() { return this.data.id; }
  get key() { return this.data.key; }
  get kind() { return this.data.kind; }
  get labelEn() { return this.data.labelEn; }
  get labelAr() { return this.data.labelAr; }
  get iconKey() { return this.data.iconKey; }
  get assetUrl() { return this.data.assetUrl; }
  get isRealData() { return this.data.isRealData; }
  get sortOrder() { return this.data.sortOrder; }
  get isActive() { return this.data.isActive; }

  copyWith(updates: Partial<TrustMarkData>): TrustMark {
    return new TrustMark({ ...this.data, ...updates });
  }
}

export interface CustomerLogoData {
  id: string;
  key: string;
  name: string;
  assetUrl: string;
  isRealData: boolean;
  sortOrder: number;
  isActive: boolean;
}

export class CustomerLogo {
  constructor(private readonly data: CustomerLogoData) {}

  get id() { return this.data.id; }
  get key() { return this.data.key; }
  get name() { return this.data.name; }
  get assetUrl() { return this.data.assetUrl; }
  get isRealData() { return this.data.isRealData; }
  get sortOrder() { return this.data.sortOrder; }
  get isActive() { return this.data.isActive; }

  copyWith(updates: Partial<CustomerLogoData>): CustomerLogo {
    return new CustomerLogo({ ...this.data, ...updates });
  }
}

export interface AdminSignupContentData {
  contentMode: ContentMode;
  welcomeContent: WelcomeContent | null;
  trustMarks: TrustMark[];
  customerLogos: CustomerLogo[];
}

export class AdminSignupContent {
  constructor(private readonly data: AdminSignupContentData) {}

  get contentMode() { return this.data.contentMode; }
  get welcomeContent() { return this.data.welcomeContent; }
  get trustMarks() { return this.data.trustMarks; }
  get customerLogos() { return this.data.customerLogos; }

  copyWith(updates: Partial<AdminSignupContentData>): AdminSignupContent {
    return new AdminSignupContent({ ...this.data, ...updates });
  }
}
```

- [ ] **Step 2: Commit entity changes**

```bash
git add src/modules/entitlements/signup-content/src/domain/entities/SignupContent.ts
git commit -m "refactor(signup-content): implement domain entities as rich classes"
```

---

### Task 2: Decouple Domain Interfaces from Data Models

**Files:**
- Modify: `src/modules/entitlements/signup-content/src/domain/interfaces/ISignupContentService.ts`
- Modify: `src/modules/entitlements/signup-content/src/data/services/SignupContentService.ts`
- Modify: `src/modules/entitlements/signup-content/src/data/repositories/SignupContentRepository.ts`
- Modify: `src/modules/entitlements/signup-content/src/data/mappers/SignupContentMapper.ts`

**Interfaces:**
- `ISignupContentService` returns `unknown` or a domain-specific result shape, which is mapped inside the service, or we define a simple interface/raw response parser in Domain. To avoid circular imports, `ISignupContentService` will return the raw parsed object structure rather than importing data model files.

- [ ] **Step 1: Modify `ISignupContentService.ts` to return unknown or plain objects**

```typescript
// Remove: import type { AdminSignupContentModel } from "../../data/models/SignupContentModels";
import type { ContentMode } from "../entities/SignupContent";
import type {
  CreateCustomerLogoParams,
  CreateTrustMarkParams,
  UpdateCustomerLogoParams,
  UpdateTrustMarkParams,
  UpdateWelcomeParams,
} from "./ISignupContentRepository";

export interface ISignupContentService {
  getAdminContent(): Promise<unknown>; // decouples from Data Layer
  setMode(mode: ContentMode): Promise<void>;
  updateWelcome(data: UpdateWelcomeParams): Promise<void>;
  createTrustMark(data: CreateTrustMarkParams): Promise<string>;
  updateTrustMark(id: string, data: UpdateTrustMarkParams): Promise<void>;
  deleteTrustMark(id: string): Promise<void>;
  reorderTrustMarks(orderedIds: string[]): Promise<void>;
  createCustomerLogo(data: CreateCustomerLogoParams): Promise<string>;
  updateCustomerLogo(id: string, data: UpdateCustomerLogoParams): Promise<void>;
  deleteCustomerLogo(id: string): Promise<void>;
  reorderCustomerLogos(orderedIds: string[]): Promise<void>;
}
```

- [ ] **Step 2: Update `SignupContentService.ts` to implement decoupled signature**

Change the return type of `getAdminContent()` to `Promise<unknown>`.

- [ ] **Step 3: Update `SignupContentMapper.ts` to accept `unknown` in mapping function**

```typescript
export class SignupContentMapper {
  static toEntity(model: unknown): AdminSignupContent {
    const parsed = safeParseApiResponse(AdminSignupContentSchema, model, "AdminSignupContent");

    return new AdminSignupContent({
      contentMode: parsed.contentMode as ContentMode,
      welcomeContent: parsed.welcomeContent ? this.toWelcomeContent(parsed.welcomeContent) : null,
      trustMarks: parsed.trustMarks.map(this.toTrustMark),
      customerLogos: parsed.customerLogos.map(this.toCustomerLogo),
    });
  }
  // Rest of the mapping stays equivalent but instantiates class entities
}
```

- [ ] **Step 4: Update mapper calls in `SignupContentRepository.ts`**

Ensure that `SignupContentRepository` maps the result of `service.getAdminContent()` successfully.

- [ ] **Step 5: Commit changes**

```bash
git add src/modules/entitlements/signup-content/src/domain/interfaces/ISignupContentService.ts src/modules/entitlements/signup-content/src/data/services/SignupContentService.ts src/modules/entitlements/signup-content/src/data/repositories/SignupContentRepository.ts src/modules/entitlements/signup-content/src/data/mappers/SignupContentMapper.ts
git commit -m "refactor(signup-content): decouple domain interfaces from data layer models"
```

---

### Task 3: Extract Dedicated Zod Validation Schemas

**Files:**
- Create: `src/modules/entitlements/signup-content/src/presentation/schemas/signup-content.schema.ts`
- Modify: `src/modules/entitlements/signup-content/src/data/mappers/SignupContentMapper.ts`

**Interfaces:**
- Produces: Shared schemas for form validation and data mapping.

- [ ] **Step 1: Create `signup-content.schema.ts`**

Extract the mapper validation schemas and define validation constraints for Dialog forms:

```typescript
import { z } from "zod";
import { CONTENT_MODES } from "../../domain/entities/SignupContent";

// Data schemas (used by mapper)
export const WelcomeContentDtoSchema = z.object({
  id: z.string(),
  headlineEn: z.string().default(""),
  headlineAr: z.string().default(""),
  subcopyEn: z.string().default(""),
  subcopyAr: z.string().default(""),
  ctaLabelEn: z.string().default(""),
  ctaLabelAr: z.string().default(""),
  trustedByCount: z.number().default(0),
  trustedByLabelEn: z.string().default(""),
  trustedByLabelAr: z.string().default(""),
});

export const TrustMarkDtoSchema = z.object({
  id: z.string(),
  key: z.string().default(""),
  kind: z.string().default(""),
  labelEn: z.string().default(""),
  labelAr: z.string().default(""),
  iconKey: z.string().nullable().optional(),
  assetUrl: z.string().nullable().optional(),
  isRealData: z.boolean().default(false),
  sortOrder: z.number().default(0),
  isActive: z.boolean().default(true),
});

export const CustomerLogoDtoSchema = z.object({
  id: z.string(),
  key: z.string().default(""),
  name: z.string().default(""),
  assetUrl: z.string().default(""),
  isRealData: z.boolean().default(false),
  sortOrder: z.number().default(0),
  isActive: z.boolean().default(true),
});

export const AdminSignupContentDtoSchema = z.object({
  contentMode: z.enum(CONTENT_MODES).default("Seeded"),
  welcomeContent: WelcomeContentDtoSchema.nullable().optional(),
  trustMarks: z.array(TrustMarkDtoSchema).optional().default([]),
  customerLogos: z.array(CustomerLogoDtoSchema).optional().default([]),
});

// Form schemas
export const WelcomeContentFormSchema = z.object({
  headlineEn: z.string().min(1, "Headline (EN) is required"),
  headlineAr: z.string().min(1, "Headline (AR) is required"),
  subcopyEn: z.string().min(1, "Subcopy (EN) is required"),
  subcopyAr: z.string().min(1, "Subcopy (AR) is required"),
  ctaLabelEn: z.string().min(1, "CTA Label (EN) is required"),
  ctaLabelAr: z.string().min(1, "CTA Label (AR) is required"),
  trustedByCount: z.number().nonnegative(),
  trustedByLabelEn: z.string().min(1, "Label (EN) is required"),
  trustedByLabelAr: z.string().min(1, "Label (AR) is required"),
});

export const TrustMarkFormSchema = z.object({
  key: z.string().min(1, "Key is required"),
  kind: z.string().min(1, "Kind is required"),
  labelEn: z.string().min(1, "Label (EN) is required"),
  labelAr: z.string().min(1, "Label (AR) is required"),
  iconKey: z.string().optional().default(""),
  assetUrl: z.string().optional().default(""),
  isRealData: z.boolean(),
  sortOrder: z.number(),
  isActive: z.boolean(),
});

export const CustomerLogoFormSchema = z.object({
  key: z.string().min(1, "Key is required"),
  name: z.string().min(1, "Name is required"),
  assetUrl: z.string().url("Must be a valid URL"),
  isRealData: z.boolean(),
  sortOrder: z.number(),
  isActive: z.boolean(),
});
```

- [ ] **Step 2: Modify `SignupContentMapper.ts` to import schemas from dedicated file**

Remove inline schemas and import `AdminSignupContentDtoSchema` from the newly created schemas file.

- [ ] **Step 3: Commit changes**

```bash
git add src/modules/entitlements/signup-content/src/presentation/schemas/signup-content.schema.ts src/modules/entitlements/signup-content/src/data/mappers/SignupContentMapper.ts
git commit -m "feat(signup-content): extract schemas to dedicated schema file"
```

---

### Task 4: Extract Components from SignupContentView.tsx

**Files:**
- Create: `src/modules/entitlements/signup-content/src/presentation/components/ContentModeSection.tsx`
- Create: `src/modules/entitlements/signup-content/src/presentation/components/TrustMarksSection.tsx`
- Create: `src/modules/entitlements/signup-content/src/presentation/components/CustomerLogosSection.tsx`
- Modify: `src/modules/entitlements/signup-content/src/presentation/views/SignupContentView.tsx`

**Interfaces:**
- Extracted components will consume ViewModel instance as prop.

- [ ] **Step 1: Extract `ContentModeSection.tsx`**

Move the code from `SignupContentView.tsx` lines 28–81 into `src/modules/entitlements/signup-content/src/presentation/components/ContentModeSection.tsx`.

- [ ] **Step 2: Extract `TrustMarksSection.tsx`**

Move the code from `SignupContentView.tsx` lines 85–205 into `src/modules/entitlements/signup-content/src/presentation/components/TrustMarksSection.tsx`.

- [ ] **Step 3: Extract `CustomerLogosSection.tsx`**

Move the code from `SignupContentView.tsx` lines 209–327 into `src/modules/entitlements/signup-content/src/presentation/components/CustomerLogosSection.tsx`.

- [ ] **Step 4: Update `SignupContentView.tsx` to render the extracted components**

```typescript
"use client";

import { useSignupContentViewModel } from "../viewmodels/useSignupContentViewModel";
import { WelcomeContentForm } from "../components/WelcomeContentForm";
import { ContentModeSection } from "../components/ContentModeSection";
import { TrustMarksSection } from "../components/TrustMarksSection";
import { CustomerLogosSection } from "../components/CustomerLogosSection";
import { Card, CardContent, CardHeader, CardTitle } from "@core/ui/card";
import { useI18n } from "@core/providers/i18n-provider";
import { Star } from "lucide-react";

export function SignupContentView() {
  const vm = useSignupContentViewModel();
  const { t } = useI18n();

  if (vm.isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-sm text-zinc-500">{t("signupContent.loading")}</p>
      </div>
    );
  }

  if (vm.error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-sm text-red-400">{t("signupContent.error.load")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-semibold text-white">{t("signupContent.title")}</h1>
        <p className="mt-1 text-sm text-zinc-400">{t("signupContent.subtitle")}</p>
      </div>

      {/* Section A: Content Mode */}
      <ContentModeSection vm={vm} />

      {/* Section B: Welcome Content */}
      <Card className="border-zinc-800 bg-zinc-900">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base text-white">
            <Star className="h-4 w-4 text-indigo-400" />
            {t("signupContent.welcome.title")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <WelcomeContentForm
            welcome={vm.content?.welcomeContent ?? null}
            onSave={vm.handleUpdateWelcome}
            isSaving={vm.isUpdatingWelcome}
          />
        </CardContent>
      </Card>

      {/* Section C: Trust Marks */}
      <TrustMarksSection vm={vm} />

      {/* Section D: Customer Logos */}
      <CustomerLogosSection vm={vm} />
    </div>
  );
}
```

- [ ] **Step 5: Commit changes**

```bash
git add src/modules/entitlements/signup-content/src/presentation/components/ContentModeSection.tsx src/modules/entitlements/signup-content/src/presentation/components/TrustMarksSection.tsx src/modules/entitlements/signup-content/src/presentation/components/CustomerLogosSection.tsx src/modules/entitlements/signup-content/src/presentation/views/SignupContentView.tsx
git commit -m "refactor(signup-content): extract sub-sections to separate components"
```

---

### Task 5: Refactor Forms to use React Hook Form + Zod Validation

**Files:**
- Modify: `src/modules/entitlements/signup-content/src/presentation/components/WelcomeContentForm.tsx`
- Modify: `src/modules/entitlements/signup-content/src/presentation/components/TrustMarkDialog.tsx`
- Modify: `src/modules/entitlements/signup-content/src/presentation/components/CustomerLogoDialog.tsx`

**Interfaces:**
- Interacts with form schemas from Task 3 to enforce correctness and display errors.

- [ ] **Step 1: Refactor `WelcomeContentForm.tsx`**

Integrate `react-hook-form` and `@hookform/resolvers/zod`. Show user validation feedback on fields.

- [ ] **Step 2: Refactor `TrustMarkDialog.tsx`**

Refactor the dialog form to use schema-based validation.

- [ ] **Step 3: Refactor `CustomerLogoDialog.tsx`**

Refactor the customer logo form to validate the asset URL and key format.

- [ ] **Step 4: Commit form refactoring**

```bash
git add src/modules/entitlements/signup-content/src/presentation/components/WelcomeContentForm.tsx src/modules/entitlements/signup-content/src/presentation/components/TrustMarkDialog.tsx src/modules/entitlements/signup-content/src/presentation/components/CustomerLogoDialog.tsx
git commit -m "refactor(signup-content): apply react-hook-form and Zod validation schemas"
```

---

### Task 6: Delete Redundant signup-content/di.ts

**Files:**
- Delete: `src/modules/entitlements/signup-content/di.ts`

**Interfaces:**
- The redundant DI container factory is deleted. Parent container `entitlements/di.ts` continues to manage DI instantiation.

- [ ] **Step 1: Remove `di.ts` from sub-module root**

Remove the file `src/modules/entitlements/signup-content/di.ts`.

- [ ] **Step 2: Commit removal**

```bash
git rm src/modules/entitlements/signup-content/di.ts
git commit -m "clean(signup-content): remove unused di.ts file from sub-module root"
```

---

## Verification Plan

### Automated Tests
- Build and lint command to verify structure and compilation:
  `scripe check`

### Manual Verification
- Deploy to development environment and test standard admin features:
  1. Switching Content Mode between Seeded and Live.
  2. Saving Welcome Content and verifying input validation errors are displayed.
  3. Creating, updating, reordering, and deleting Trust Marks and Customer Logos.
