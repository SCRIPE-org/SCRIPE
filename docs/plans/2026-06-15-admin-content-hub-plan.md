# Admin Content Hub Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build complete admin CRUD for onboarding question options + conditions, and full admin CRUD for welcome content, trust marks, and customer logos — with live preview UI.

**Architecture:** Backend: new commands/queries + controllers following the exact OnboardingQuestionsController pattern. Frontend: new 3-panel onboarding editor + welcome content split-view admin module. All entities follow SCRIPE soft-delete and audit patterns.

**Tech Stack:** .NET 10 (C#), Next.js 16, TanStack Query, Tailwind, Aurora Refined Elevate tokens.

**Spec:** `docs/superpowers/specs/2026-06-15-admin-content-hub-design.md`

---

## B1: Onboarding Questions — Options + Conditions

### Task 1: Backend commands for onboarding answer options

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Onboarding/Options/CreateOnboardingAnswerOption/CreateOnboardingAnswerOptionCommand.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Onboarding/Options/CreateOnboardingAnswerOption/CreateOnboardingAnswerOptionCommandHandler.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Onboarding/Options/UpdateOnboardingAnswerOption/UpdateOnboardingAnswerOptionCommand.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Onboarding/Options/UpdateOnboardingAnswerOption/UpdateOnboardingAnswerOptionCommandHandler.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Onboarding/Options/DeleteOnboardingAnswerOption/DeleteOnboardingAnswerOptionCommand.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Onboarding/Options/DeleteOnboardingAnswerOption/DeleteOnboardingAnswerOptionCommandHandler.cs`
- Modify: `SCRIPE-Backend/src/Host/API/Controllers/Entitlements/OnboardingQuestionsController.cs`

**Step 1: Create option commands**

```csharp
// CreateOnboardingAnswerOptionCommand.cs
public sealed record CreateOnboardingAnswerOptionCommand(
    string QuestionId,
    string Value,
    string LabelEn,
    string LabelAr,
    string? IconKey,
    decimal SignalWeight,
    int SortOrder
) : ICommand<Result<string>>;

// UpdateOnboardingAnswerOptionCommand.cs
public sealed record UpdateOnboardingAnswerOptionCommand(
    string QuestionId,
    string OptionId,
    string LabelEn,
    string LabelAr,
    string? IconKey,
    decimal SignalWeight,
    int SortOrder,
    bool IsActive
) : ICommand<Result<Unit>>;

// DeleteOnboardingAnswerOptionCommand.cs
public sealed record DeleteOnboardingAnswerOptionCommand(
    string QuestionId,
    string OptionId
) : ICommand<Result<Unit>>;
```

**Step 2: Create handlers**

For all 3 handlers, follow this pattern (example for Create):
```csharp
public sealed class CreateOnboardingAnswerOptionCommandHandler(
    IOnboardingQuestionRepository questionRepository,
    IIdEncryptionService idEncryption,
    IEntitlementsUnitOfWork unitOfWork
) : IRequestHandler<CreateOnboardingAnswerOptionCommand, Result<string>>
{
    public async Task<Result<string>> Handle(CreateOnboardingAnswerOptionCommand request, CancellationToken ct)
    {
        var questionId = idEncryption.Decrypt(request.QuestionId);
        var question = await questionRepository.GetByIdAsync(questionId, ct);
        if (question is null) return Error.NotFound("question_not_found", "Question not found.");

        var option = new OnboardingAnswerOption
        {
            Id = Guid.NewGuid(),
            QuestionId = questionId,
            Value = request.Value.Trim(),
            LabelEn = request.LabelEn.Trim(),
            LabelAr = request.LabelAr.Trim(),
            IconKey = request.IconKey?.Trim(),
            SignalWeight = request.SignalWeight,
            SortOrder = request.SortOrder,
            IsActive = true,
            IsSystem = false,
        };
        question.Options.Add(option);
        await questionRepository.UpdateAsync(question, ct);
        await unitOfWork.SaveChangesAsync(ct);
        return idEncryption.Encrypt(option.Id);
    }
}
```

For Delete: soft-delete only; guard `isSystem = true` — return `Error.Conflict("system_option", "System options cannot be deleted.")`.

**Step 3: Add condition update command**
```csharp
// UpdateOnboardingQuestionConditionCommand.cs
public sealed record UpdateOnboardingQuestionConditionCommand(
    string QuestionId,
    string? ConditionQuestionKey,  // null = remove condition
    string? ConditionValue
) : ICommand<Result<Unit>>;
```
Handler: find question by id, set `question.ConditionQuestionKey` and `question.ConditionValue`, save.

**Step 4: Add reorder command**
```csharp
// ReorderOnboardingQuestionsCommand.cs
public sealed record ReorderOnboardingQuestionsCommand(
    IReadOnlyList<string> OrderedIds  // encrypted IDs in display order
) : ICommand<Result<Unit>>;
```
Handler: decrypt all IDs, fetch all questions, set `SortOrder` by array position, save.

**Step 5: Add endpoints to OnboardingQuestionsController**

Add nested option routes and condition route:
```csharp
// OPTIONS
[HttpPost("{id}/options")]
[PermissionRequired("onboarding_questions.update")]
public async Task<IActionResult> CreateOption(string id, [FromBody] CreateOnboardingAnswerOptionCommand cmd, CancellationToken ct = default)
{
    var result = await _mediator.Send(cmd with { QuestionId = id }, ct);
    return result.IsSuccess ? Created("", new { id = result.Value }) : BadRequest(new { error = result.Error.Message });
}

[HttpPut("{id}/options/{optionId}")]
[PermissionRequired("onboarding_questions.update")]
public async Task<IActionResult> UpdateOption(string id, string optionId, [FromBody] UpdateOnboardingAnswerOptionCommand cmd, CancellationToken ct = default)
{
    var result = await _mediator.Send(cmd with { QuestionId = id, OptionId = optionId }, ct);
    return result.IsSuccess ? NoContent() : BadRequest(new { error = result.Error.Message });
}

[HttpDelete("{id}/options/{optionId}")]
[PermissionRequired("onboarding_questions.update")]
public async Task<IActionResult> DeleteOption(string id, string optionId, CancellationToken ct = default)
{
    var result = await _mediator.Send(new DeleteOnboardingAnswerOptionCommand(id, optionId), ct);
    return result.IsSuccess ? NoContent() : BadRequest(new { error = result.Error.Message });
}

// CONDITION
[HttpPut("{id}/condition")]
[PermissionRequired("onboarding_questions.update")]
public async Task<IActionResult> UpdateCondition(string id, [FromBody] UpdateOnboardingQuestionConditionCommand cmd, CancellationToken ct = default)
{
    var result = await _mediator.Send(cmd with { QuestionId = id }, ct);
    return result.IsSuccess ? NoContent() : BadRequest(new { error = result.Error.Message });
}

// REORDER
[HttpPut("reorder")]
[PermissionRequired("onboarding_questions.update")]
public async Task<IActionResult> Reorder([FromBody] ReorderOnboardingQuestionsCommand cmd, CancellationToken ct = default)
{
    var result = await _mediator.Send(cmd, ct);
    return result.IsSuccess ? NoContent() : BadRequest(new { error = result.Error.Message });
}
```

**Step 6: Build + commit**
```bash
scripe build backend
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Onboarding/
git add SCRIPE-Backend/src/Host/API/Controllers/Entitlements/OnboardingQuestionsController.cs
git commit -m "feat(onboarding): add answer option CRUD + condition + reorder commands and endpoints"
```

---

### Task 2: Frontend — 3-Panel Onboarding Questions Editor

**Files:**
- Create: `SCRIPE-Frontend/src/modules/entitlements/onboarding-questions/src/presentation/views/OnboardingQuestionsEditorView.tsx`
- Create: `SCRIPE-Frontend/src/modules/entitlements/onboarding-questions/src/presentation/components/QuestionSidebar.tsx`
- Create: `SCRIPE-Frontend/src/modules/entitlements/onboarding-questions/src/presentation/components/QuestionEditor.tsx`
- Create: `SCRIPE-Frontend/src/modules/entitlements/onboarding-questions/src/presentation/components/OptionsEditor.tsx`
- Create: `SCRIPE-Frontend/src/modules/entitlements/onboarding-questions/src/presentation/components/QuestionLivePreview.tsx`
- Modify: `SCRIPE-Frontend/src/modules/entitlements/onboarding-questions/src/presentation/viewmodels/useOnboardingQuestionsViewModel.ts` (add mutation methods)

**Step 1: Add mutations to viewmodel**
Add to the existing viewmodel:
```typescript
const createOptionMutation = useMutation({
  mutationFn: ({ questionId, ...body }) => questionsRepository.createOption(questionId, body),
  onSuccess: (_, { questionId }) => queryClient.invalidateQueries({ queryKey: ["onboarding-question", questionId] }),
});

const updateOptionMutation = useMutation({ /* similar */ });
const deleteOptionMutation = useMutation({ /* similar */ });
const updateConditionMutation = useMutation({ /* similar */ });
const reorderMutation = useMutation({ /* similar */ });
```

**Step 2: Create QuestionSidebar**
```tsx
// QuestionSidebar.tsx — left panel, 260px
// Shows sorted list of questions: drag handle, key, type badge, option count, enable/disable toggle
// "+ Add Question" button at top
// Selected question gets highlighted background
// isSystem questions show lock icon, no delete

export function QuestionSidebar({ questions, selectedId, onSelect, onAdd, onReorder, onToggle, tokens, t }) {
  // Use @dnd-kit/sortable for reorder
  // Each item: drag handle (GripVertical icon), key (monospace), type chip, option count, toggle
  // ...
}
```

**Step 3: Create QuestionEditor**
```tsx
// QuestionEditor.tsx — center panel
// Shows: key (text input, disabled if isSystem), labelEn, labelAr, questionType select, isActive toggle
// Below: OptionsEditor sub-component
// Below: Condition editor: "Show when [question key] is [value]"
// Save button fires updateQuestion mutation

export function QuestionEditor({ question, questions, onUpdateQuestion, onUpdateCondition, tokens, t }) {
  // ...
}
```

**Step 4: Create OptionsEditor**
```tsx
// OptionsEditor.tsx — part of QuestionEditor
// Drag-to-reorder list of options (each: value, labelEn, labelAr, signalWeight input, iconKey input, delete btn)
// System options: show lock, no delete
// "+ Add Option" row at bottom with inline inputs

export function OptionsEditor({ questionId, options, onCreateOption, onUpdateOption, onDeleteOption, tokens, t }) {
  // ...
}
```

**Step 5: Create QuestionLivePreview**
```tsx
// QuestionLivePreview.tsx — right panel, 320px
// Renders the actual signup wizard question step using existing SignupWizard question components
// Takes { question, language } as props
// Shows EN/AR tabs

export function QuestionLivePreview({ question, tokens, t }) {
  // Renders question label, then options as radio buttons (SingleSelect) or checkboxes (MultiSelect)
  // Purely display — no functionality
}
```

**Step 6: Compose in OnboardingQuestionsEditorView**
```tsx
// OnboardingQuestionsEditorView.tsx
// Three-column grid: 260px | 1fr | 320px
// Left: QuestionSidebar
// Center: QuestionEditor (shown when selectedQuestion != null) or empty state
// Right: QuestionLivePreview (shown when selectedQuestion != null)
```

**Step 7: Replace OnboardingQuestionsView**
In `OnboardingQuestionsView.tsx`, replace `OnboardingQuestionsCatalogView` with `OnboardingQuestionsEditorView`.

**Step 8: Build check + commit**
```bash
cd SCRIPE-Frontend && pnpm build 2>&1 | tail -20
git add SCRIPE-Frontend/src/modules/entitlements/onboarding-questions/
git commit -m "feat(onboarding): replace basic CRUD table with 3-panel editor (sidebar + editor + live preview)"
```

---

## B2: Welcome Content / Trust Marks / Customer Logos

### Task 3: SignupContentSettings entity + migration

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/SignupContentSettings.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Configurations/SignupContentSettingsConfiguration.cs`
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/EntitlementsDbContext.cs`
- Create: Migration via scripe CLI

**Step 1: Create domain entity**
```csharp
// SignupContentSettings.cs
namespace Entitlements.Domain.Entities;

/// <summary>Singleton settings row for signup content mode (Seeded vs Live).</summary>
public sealed class SignupContentSettings
{
    public static readonly Guid SingletonId = Guid.Parse("00000000-0000-0000-0000-000000000001");

    public Guid Id { get; set; } = SingletonId;
    public string Mode { get; set; } = "Seeded";  // "Seeded" | "Live"
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string? UpdatedByAdminId { get; set; }
}
```

**Step 2: EF Configuration**
```csharp
// SignupContentSettingsConfiguration.cs
public class SignupContentSettingsConfiguration : IEntityTypeConfiguration<SignupContentSettings>
{
    public void Configure(EntityTypeBuilder<SignupContentSettings> builder)
    {
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Mode).HasMaxLength(20).IsRequired();
        // Seed the singleton row
        builder.HasData(new SignupContentSettings
        {
            Id = SignupContentSettings.SingletonId,
            Mode = "Seeded",
            UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
        });
    }
}
```

**Step 3: Add DbSet to EntitlementsDbContext**
```csharp
public DbSet<SignupContentSettings> SignupContentSettings { get; set; } = null!;
```

**Step 4: Run migration**
```bash
scripe db add-migration AddSignupContentSettings -m Entitlements
```

**Step 5: Commit**
```bash
git add SCRIPE-Backend/src/Modules/Entitlements/
git commit -m "feat(signup-content): add SignupContentSettings singleton entity + migration"
```

---

### Task 4: Backend CRUD commands for Welcome Content, Trust Marks, Logos

**Files (create all):**
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/SignupContent/UpdateSignupWelcomeContentCommand.cs` + Handler
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/SignupContent/CreateSignupTrustMarkCommand.cs` + Handler
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/SignupContent/UpdateSignupTrustMarkCommand.cs` + Handler
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/SignupContent/DeleteSignupTrustMarkCommand.cs` + Handler
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/SignupContent/ReorderSignupTrustMarksCommand.cs` + Handler
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/SignupContent/CreateSignupCustomerLogoCommand.cs` + Handler
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/SignupContent/UpdateSignupCustomerLogoCommand.cs` + Handler
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/SignupContent/DeleteSignupCustomerLogoCommand.cs` + Handler
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/SignupContent/ReorderSignupCustomerLogosCommand.cs` + Handler
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/SignupContent/SetSignupContentModeCommand.cs` + Handler
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/SignupContent/GetAdminSignupContentQuery.cs` + Handler

**Step 1: UpdateSignupWelcomeContentCommand**
```csharp
public sealed record UpdateSignupWelcomeContentCommand(
    string HeadlineEn, string HeadlineAr,
    string SubcopyEn, string SubcopyAr,
    string CtaLabelEn, string CtaLabelAr,
    int TrustedByCount,
    string TrustedByLabelEn, string TrustedByLabelAr,
    bool IsActive
) : ICommand<Result<Unit>>;
```
Handler: fetch the single `IsSystem = true` welcome content row (Key = "default"), update all fields, save.

**Step 2: TrustMark commands**
Create/Update/Delete/Reorder follow the same pattern as OnboardingAnswerOption commands. Key constraints:
- Delete: blocked if `isSystem = true`
- Reorder: set `SortOrder` by array position
- Create: generates new `Guid.NewGuid()` ID, `IsSystem = false`

**Step 3: CustomerLogo commands** — identical pattern to TrustMark commands.

**Step 4: SetSignupContentModeCommand**
```csharp
public sealed record SetSignupContentModeCommand(string Mode) : ICommand<Result<Unit>>;
// Handler validates:
// if Mode == "Live": ensure at least 3 trust marks with IsRealData=true AND IsActive=true
// Then update SignupContentSettings singleton row
```

**Step 5: GetAdminSignupContentQuery**
```csharp
// Returns: { welcome, trustMarks, customerLogos, currentMode }
// welcome: full content row
// trustMarks: all (including soft-deleted shown with isDeleted flag for audit)
// customerLogos: same
// currentMode: "Seeded" | "Live"
```

**Step 6: Build + commit**
```bash
scripe build backend
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/SignupContent/
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Queries/SignupContent/
git commit -m "feat(signup-content): add full admin CRUD commands for welcome content, trust marks, and logos"
```

---

### Task 5: SignupContentController

**Files:**
- Create: `SCRIPE-Backend/src/Host/API/Controllers/Entitlements/SignupContentController.cs`

**Step 1: Create controller following exact OnboardingQuestionsController pattern**

```csharp
[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/signup-content")]
[BelongsToModule("Entitlements")]
[Authorize]
[AdminOnly]
[EnableRateLimiting("per-user")]
public class SignupContentController : ControllerBase
{
    // GET  /signup-content                  → GetAdminSignupContent
    // PUT  /signup-content/welcome          → UpdateSignupWelcomeContent
    // POST /signup-content/trust-marks      → CreateSignupTrustMark
    // PUT  /signup-content/trust-marks/{id} → UpdateSignupTrustMark
    // DELETE /signup-content/trust-marks/{id} → DeleteSignupTrustMark
    // PUT  /signup-content/trust-marks/reorder → ReorderSignupTrustMarks
    // POST /signup-content/customer-logos   → CreateSignupCustomerLogo
    // PUT  /signup-content/customer-logos/{id} → UpdateSignupCustomerLogo
    // DELETE /signup-content/customer-logos/{id} → DeleteSignupCustomerLogo
    // PUT  /signup-content/customer-logos/reorder → ReorderSignupCustomerLogos
    // PUT  /signup-content/mode             → SetSignupContentMode
    
    // Each action uses [PermissionRequired("signup_content.view|update|delete")]
    // Follow the exact pattern from OnboardingQuestionsController for error returns
}
```

**Step 2: Build + commit**
```bash
scripe build backend
git add SCRIPE-Backend/src/Host/API/Controllers/Entitlements/SignupContentController.cs
git commit -m "feat(signup-content): add SignupContentController with full REST API"
```

---

### Task 6: Frontend — Welcome Content Admin Module

**Files (create new module):**
- `SCRIPE-Frontend/src/modules/entitlements/signup-content/di.ts`
- `SCRIPE-Frontend/src/modules/entitlements/signup-content/index.ts`
- `SCRIPE-Frontend/src/modules/entitlements/signup-content/src/domain/entities/SignupContent.ts`
- `SCRIPE-Frontend/src/modules/entitlements/signup-content/src/data/models/SignupContentDto.ts`
- `SCRIPE-Frontend/src/modules/entitlements/signup-content/src/data/mappers/SignupContentMapper.ts`
- `SCRIPE-Frontend/src/modules/entitlements/signup-content/src/data/repositories/SignupContentRepository.ts`
- `SCRIPE-Frontend/src/modules/entitlements/signup-content/src/presentation/viewmodels/useSignupContentViewModel.ts`
- `SCRIPE-Frontend/src/modules/entitlements/signup-content/src/presentation/views/SignupContentView.tsx`
- `SCRIPE-Frontend/src/modules/entitlements/signup-content/src/presentation/components/WelcomeCopyEditor.tsx`
- `SCRIPE-Frontend/src/modules/entitlements/signup-content/src/presentation/components/TrustMarksManager.tsx`
- `SCRIPE-Frontend/src/modules/entitlements/signup-content/src/presentation/components/CustomerLogosManager.tsx`
- `SCRIPE-Frontend/src/modules/entitlements/signup-content/src/presentation/components/GoLiveBar.tsx`
- `SCRIPE-Frontend/src/modules/entitlements/signup-content/src/presentation/components/WelcomeLivePreview.tsx`
- `SCRIPE-Frontend/src/modules/entitlements/signup-content/locales/signup-content.en.ts`
- `SCRIPE-Frontend/src/modules/entitlements/signup-content/locales/signup-content.ar.ts`
- `SCRIPE-Frontend/src/app/(modules)/(entitlements)/entitlements/signup-content/page.tsx`

**Step 1: Domain entity + Zod schema**
```typescript
// SignupContent.ts
import { z } from "zod";

export const TrustMarkSchema = z.object({
  id: z.string(), key: z.string(), labelEn: z.string(), labelAr: z.string(),
  iconKey: z.string().nullable(), assetUrl: z.string().nullable(),
  sortOrder: z.number(), isActive: z.boolean(), isSystem: z.boolean(), isRealData: z.boolean(),
  isDeleted: z.boolean().default(false),
});
export type TrustMark = z.infer<typeof TrustMarkSchema>;

export const CustomerLogoSchema = z.object({
  id: z.string(), key: z.string(), name: z.string(), assetUrl: z.string().nullable(),
  sortOrder: z.number(), isActive: z.boolean(), isSystem: z.boolean(), isRealData: z.boolean(),
  isDeleted: z.boolean().default(false),
});
export type CustomerLogo = z.infer<typeof CustomerLogoSchema>;

export const WelcomeContentSchema = z.object({
  headlineEn: z.string(), headlineAr: z.string(),
  subcopyEn: z.string(), subcopyAr: z.string(),
  ctaLabelEn: z.string(), ctaLabelAr: z.string(),
  trustedByCount: z.number(), trustedByLabelEn: z.string(), trustedByLabelAr: z.string(),
  isActive: z.boolean(),
});
export type WelcomeContent = z.infer<typeof WelcomeContentSchema>;

export const AdminSignupContentSchema = z.object({
  welcome: WelcomeContentSchema,
  trustMarks: z.array(TrustMarkSchema),
  customerLogos: z.array(CustomerLogoSchema),
  currentMode: z.enum(["Seeded", "Live"]),
});
export type AdminSignupContent = z.infer<typeof AdminSignupContentSchema>;
```

**Step 2: Repository + DI**
Follow the exact pattern from `src/modules/entitlements/leads/src/data/repositories/LeadsRepository.ts`.  
All API calls go through the DI-injected `IApiService`.

**Step 3: ViewModel**
```typescript
export function useSignupContentViewModel() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-signup-content"],
    queryFn: () => signupContentRepository.getAdminContent(),
  });

  const updateWelcomeMutation = useMutation({ ... });
  const createTrustMarkMutation = useMutation({ ... });
  const updateTrustMarkMutation = useMutation({ ... });
  const deleteTrustMarkMutation = useMutation({ ... });
  const reorderTrustMarksMutation = useMutation({ ... });
  const createLogoMutation = useMutation({ ... });
  const updateLogoMutation = useMutation({ ... });
  const deleteLogoMutation = useMutation({ ... });
  const reorderLogosMutation = useMutation({ ... });
  const setModeMutation = useMutation({ ... });

  // On each mutation success: refetch admin content
  return { data, isLoading, updateWelcome, createTrustMark, ... setMode, refetch };
}
```

**Step 4: WelcomeCopyEditor component**
Split-view: left 55% = form fields (headlineEn/Ar, subcopyEn/Ar, ctaLabelEn/Ar, trustedByCount, trustedByLabelEn/Ar), right 45% = `WelcomeLivePreview`.
Language tabs (EN | AR) control which fields are shown for editing.
"Save Changes" button at the bottom.

**Step 5: WelcomeLivePreview**
Renders the actual signup welcome panel with current form values — real-time (no save needed).
Reuse the existing `SignupWelcomePanel` component (or a subset of it) from the signup module.
Show both EN and AR previews in tabs.

**Step 6: TrustMarksManager**
Drag-to-reorder list (using @dnd-kit). Each row:
- Drag handle, icon preview (iconKey → Lucide icon or assetUrl image), labelEn, kind badge
- `isRealData` toggle — green = verified, gray = placeholder
- isActive toggle
- Edit button (inline edit row)
- Delete button (disabled if isSystem)
"+ Add Trust Mark" button opens an inline form row at the bottom.

**Step 7: CustomerLogosManager**  
Same pattern as TrustMarksManager but for logos (image URL preview instead of icon).

**Step 8: GoLiveBar**
Sticky bottom bar (or section footer):
- Mode badge: SEEDED (amber) | LIVE (green)
- Requirements checklist (checked/unchecked based on current data counts)
- "Switch to Live Mode" button → opens confirmation dialog → fires `setMode("Live")`
- When already Live: shows "In Live Mode" with a "Revert to Seeded" option

**Step 9: SignupContentView — tabs**
```tsx
// Two tabs: "Welcome Copy" | "Trust & Logos"
// Tab 1: WelcomeCopyEditor
// Tab 2: TrustMarksManager + CustomerLogosManager + GoLiveBar
```

**Step 10: Route page**
```tsx
// app/(modules)/(entitlements)/entitlements/signup-content/page.tsx
import { SignupContentView } from "@modules/entitlements/signup-content";
export default function SignupContentPage() { return <SignupContentView />; }
```

**Step 11: Localization files**
```typescript
// signup-content.en.ts
export const signupContentEn = {
  welcome: { headline: "Headline", subcopy: "Sub-copy", ctaLabel: "CTA Label", 
             trustedByCount: "Trusted by count", trustedByLabel: "Trusted by label" },
  trustMarks: { title: "Trust Marks", add: "Add Trust Mark", verified: "Verified", 
                unverified: "Placeholder", delete: "Delete", save: "Save" },
  logos: { title: "Customer Logos", add: "Add Logo", delete: "Remove" },
  mode: { seeded: "SEEDED", live: "LIVE", switchToLive: "Switch to Live Mode",
          revertToSeeded: "Revert to Seeded",
          confirmSwitch: "This will show real trust marks to all signup visitors. Are you sure?",
          requirements: { trustMarks: "3+ verified trust marks required", logos: "1+ active logo required" } },
  save: "Save Changes", saving: "Saving…", saved: "Saved",
};
// signup-content.ar.ts — Arabic translation of all keys
```

**Step 12: Build check + commit**
```bash
cd SCRIPE-Frontend && pnpm build 2>&1 | tail -20
git add SCRIPE-Frontend/src/modules/entitlements/signup-content/
git add SCRIPE-Frontend/src/app/(modules)/(entitlements)/entitlements/signup-content/
git commit -m "feat(signup-content): add full admin welcome content + trust marks + logos module with live preview"
```
