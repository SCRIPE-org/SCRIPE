# Leads CRM Enhancement Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add standalone notes, soft-delete, saga hardening with step-reporting, Kanban view, lead scoring display, and dev seeders to the Leads CRM.

**Architecture:** Backend adds 2 new commands + enhances ConvertLeadToTenant handler for compensation + step reporting. Frontend adds Kanban board view, lead scoring ring, standalone note UI, and 4-step provisioning progress in ConvertToTenantDialog.

**Tech Stack:** .NET 10 (C#), Next.js 16 (React 19), TanStack Query, Tailwind CSS, Aurora Refined Elevate design tokens, @dnd-kit/core for Kanban drag.

**Spec:** `docs/superpowers/specs/2026-06-15-leads-crm-design.md`

---

## Backend Tasks

### Task 1: AddLeadNoteCommand

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/AddLeadNote/AddLeadNoteCommand.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/AddLeadNote/AddLeadNoteCommandHandler.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/AddLeadNote/AddLeadNoteCommandValidator.cs`
- Modify: `SCRIPE-Backend/src/Host/API/Controllers/Entitlements/LeadsController.cs`

**Step 1: Create the command record**
```csharp
// AddLeadNoteCommand.cs
using Core.Application.Abstractions;

namespace Entitlements.Application.Commands.Leads.AddLeadNote;

public sealed record AddLeadNoteCommand(
    string LeadId,
    string Note
) : ICommand<Result<Unit>>;
```

**Step 2: Create the validator**
```csharp
// AddLeadNoteCommandValidator.cs
using FluentValidation;

namespace Entitlements.Application.Commands.Leads.AddLeadNote;

public sealed class AddLeadNoteCommandValidator : AbstractValidator<AddLeadNoteCommand>
{
    public AddLeadNoteCommandValidator()
    {
        RuleFor(x => x.LeadId).NotEmpty();
        RuleFor(x => x.Note).NotEmpty().MaximumLength(2000);
    }
}
```

**Step 3: Create the handler**
```csharp
// AddLeadNoteCommandHandler.cs
using Core.Application.Abstractions;
using Core.Application.Common;
using AstraFlow.Mediator;
using Entitlements.Domain.Entities;
using Entitlements.Domain.Interfaces;

namespace Entitlements.Application.Commands.Leads.AddLeadNote;

public sealed class AddLeadNoteCommandHandler(
    IPlatformLeadRepository leadRepository,
    ILeadActivityRepository activityRepository,
    IIdEncryptionService idEncryption,
    ICurrentUser currentUser,
    IEntitlementsUnitOfWork unitOfWork
) : IRequestHandler<AddLeadNoteCommand, Result<Unit>>
{
    public async Task<Result<Unit>> Handle(AddLeadNoteCommand request, CancellationToken ct)
    {
        var leadId = idEncryption.Decrypt(request.LeadId);
        if (leadId == Guid.Empty)
            return Error.Validation("invalid_lead_id", "Invalid lead ID.");

        var lead = await leadRepository.GetByIdAsync(leadId, ct);
        if (lead is null)
            return Error.NotFound("lead_not_found", "Lead not found.");

        await activityRepository.AddAsync(new LeadActivity
        {
            LeadId = leadId,
            Type = LeadActivityType.NoteAdded,
            Summary = "Note added",
            Note = request.Note.Trim(),
            OccurredAt = DateTime.UtcNow,
            ActorAdminId = currentUser.IsAuthenticated && currentUser.Id.HasValue
                ? idEncryption.Encrypt(currentUser.Id.Value) : null,
            ActorName = currentUser.IsAuthenticated ? (currentUser.Username ?? "Admin") : "System",
        }, ct);

        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
    }
}
```

**Step 4: Add POST endpoint to LeadsController**
Find the existing `LeadsController.cs`. Add:
```csharp
/// <summary>Add a standalone note to a lead without changing its status.</summary>
[HttpPost("{id}/notes")]
[PermissionRequired("leads.update")]
[ProducesResponseType(StatusCodes.Status204NoContent)]
public async Task<IActionResult> AddNote(string id, [FromBody] AddLeadNoteRequest body, CancellationToken ct = default)
{
    var result = await _mediator.Send(new AddLeadNoteCommand(id, body.Note), ct);
    return result.IsSuccess ? NoContent() : BadRequest(new { error = result.Error.Message });
}

public sealed record AddLeadNoteRequest(string Note);
```
Add the using for `AddLeadNote` namespace at the top of the controller.

**Step 5: Run build**
```bash
scripe build backend
```
Expected: 0 errors.

**Step 6: Commit**
```bash
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/AddLeadNote/
git add SCRIPE-Backend/src/Host/API/Controllers/Entitlements/LeadsController.cs
git commit -m "feat(leads): add standalone AddLeadNote command and POST /leads/{id}/notes endpoint"
```

---

### Task 2: DeleteLeadCommand (soft-delete)

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/DeleteLead/DeleteLeadCommand.cs`
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/DeleteLead/DeleteLeadCommandHandler.cs`
- Modify: `SCRIPE-Backend/src/Host/API/Controllers/Entitlements/LeadsController.cs`

**Step 1: Create command + handler**
```csharp
// DeleteLeadCommand.cs
public sealed record DeleteLeadCommand(string LeadId) : ICommand<Result<Unit>>;

// DeleteLeadCommandHandler.cs
public sealed class DeleteLeadCommandHandler(
    IPlatformLeadRepository leadRepository,
    ILeadActivityRepository activityRepository,
    IIdEncryptionService idEncryption,
    ICurrentUser currentUser,
    IEntitlementsUnitOfWork unitOfWork
) : IRequestHandler<DeleteLeadCommand, Result<Unit>>
{
    public async Task<Result<Unit>> Handle(DeleteLeadCommand request, CancellationToken ct)
    {
        var leadId = idEncryption.Decrypt(request.LeadId);
        if (leadId == Guid.Empty) return Error.Validation("invalid_lead_id", "Invalid lead ID.");

        var lead = await leadRepository.GetByIdAsync(leadId, ct);
        if (lead is null) return Error.NotFound("lead_not_found", "Lead not found.");
        if (lead.IsDeleted) return Error.NotFound("lead_not_found", "Lead not found.");
        if (lead.Status == LeadStatus.Converted)
            return Error.Conflict("lead_converted", "Converted leads cannot be deleted.");

        // Soft delete
        lead.IsDeleted = true;
        lead.DeletedAt = DateTime.UtcNow;
        lead.UpdatedAt = DateTime.UtcNow;
        await leadRepository.UpdateAsync(lead, ct);

        await activityRepository.AddAsync(new LeadActivity
        {
            LeadId = leadId,
            Type = LeadActivityType.Closed,
            Summary = "Lead deleted by admin",
            OccurredAt = DateTime.UtcNow,
            ActorAdminId = currentUser.IsAuthenticated && currentUser.Id.HasValue
                ? idEncryption.Encrypt(currentUser.Id.Value) : null,
            ActorName = currentUser.IsAuthenticated ? (currentUser.Username ?? "Admin") : "System",
        }, ct);

        await unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
    }
}
```

**Step 2: Add DELETE endpoint to LeadsController**
```csharp
[HttpDelete("{id}")]
[PermissionRequired("leads.delete")]
[ProducesResponseType(StatusCodes.Status204NoContent)]
public async Task<IActionResult> DeleteLead(string id, CancellationToken ct = default)
{
    var result = await _mediator.Send(new DeleteLeadCommand(id), ct);
    return result.IsSuccess ? NoContent()
        : result.Error.Type == ErrorType.NotFound ? NotFound(new { error = result.Error.Message })
        : BadRequest(new { error = result.Error.Message });
}
```

**Step 3: Build + commit**
```bash
scripe build backend
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/DeleteLead/
git add SCRIPE-Backend/src/Host/API/Controllers/Entitlements/LeadsController.cs
git commit -m "feat(leads): add DeleteLead command with soft-delete and DELETE /leads/{id} endpoint"
```

---

### Task 3: Enhance ConvertLeadToTenant — Step Reporting + Compensation

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/ConvertLeadToTenant/ConvertLeadToTenantResult.cs`
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/ConvertLeadToTenant/ConvertLeadToTenantCommandHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Abstractions/ITenantProvisioner.cs`

**Step 1: Add ConversionStep to result**
Find `ConvertLeadToTenantResult.cs`. Add a `Steps` property:
```csharp
public sealed record ConversionStep(string Name, string Status, string? Error = null);

// Add to ConvertLeadToTenantResult:
public IReadOnlyList<ConversionStep> Steps { get; init; } = [];
```

**Step 2: Add DeleteTenantAsync to ITenantProvisioner**
Find `ITenantProvisioner.cs`. Add:
```csharp
/// <summary>Compensation: delete a newly created tenant if post-provisioning steps fail.</summary>
Task<bool> DeleteTenantAsync(string encryptedTenantId, CancellationToken ct);
```

**Step 3: Enhance the handler — wrap in saga pattern**
In `ConvertLeadToTenantCommandHandler.cs`, replace the `try/catch` around `ProvisionAsync` and the `SaveChangesAsync` with a saga pattern:

```csharp
var steps = new List<ConversionStep>();

// Step 1: Provision tenant
TenantProvisionResult provisionResult;
try
{
    provisionResult = await _tenantProvisioner.ProvisionAsync(...);
    steps.Add(new ConversionStep("provision_tenant", "completed"));
}
catch (Exception ex)
{
    _logger.LogError(ex, "Provisioning failed for lead {LeadId}", lead.Id);
    steps.Add(new ConversionStep("provision_tenant", "failed", ex.Message));
    return Error.Problem("provisioning_failed", $"Tenant creation failed: {ex.Message}");
}

// Step 2: Update lead record
lead.Status = LeadStatus.Converted;
lead.ConvertedAt = DateTime.UtcNow;
lead.ConvertedToTenantId = provisionResult.TenantId;
lead.UpdatedAt = DateTime.UtcNow;
// ... (rest of lead update) ...
await _leadRepository.UpdateAsync(lead, ct);
steps.Add(new ConversionStep("update_lead", "completed"));

// Step 3: Log activity
await _activityRepository.AddAsync(new LeadActivity { ... }, ct);

// Step 4: Save — compensate on failure
try
{
    await _unitOfWork.SaveChangesAsync(ct);
    steps.Add(new ConversionStep("save_changes", "completed"));
}
catch (Exception ex)
{
    steps.Add(new ConversionStep("save_changes", "failed", ex.Message));
    _logger.LogCritical(ex, "SAGA: SaveChanges failed after provisioning tenant {TenantId}", provisionResult.TenantId);
    // Compensate: delete the provisioned tenant to avoid orphaned tenants
    var compensated = await _tenantProvisioner.DeleteTenantAsync(provisionResult.TenantId, ct);
    _logger.LogCritical("SAGA compensation: tenant {TenantId} deletion {Result}",
        provisionResult.TenantId, compensated ? "succeeded" : "FAILED — manual reconciliation required");
    throw;
}

// Return result with step data
return new ConvertLeadToTenantResult(
    TenantId: provisionResult.TenantId,
    AdminId: provisionResult.AdminId,
    AdminUsername: provisionResult.AdminUsername,
    AdminEmail: provisionResult.AdminEmail,
    AccountSetupUrl: provisionResult.AccountSetupUrl,
    SubscriptionId: provisionResult.SubscriptionId,
    EditionAssignmentError: provisionResult.EditionAssignmentError,
    Steps: steps
);
```

**Step 4: Implement DeleteTenantAsync stub in ITenantProvisioner implementation**
Find the concrete `TenantProvisioner` implementation (likely in Identity module). Add `DeleteTenantAsync` that calls the internal tenant delete service. If the implementation is in another module, add a no-op stub that logs a critical warning for now (cross-module compensation is complex):
```csharp
public async Task<bool> DeleteTenantAsync(string encryptedTenantId, CancellationToken ct)
{
    // TODO: implement full cross-module tenant deletion for compensation
    _logger.LogCritical("COMPENSATION REQUESTED for tenant {Id} — implement full deletion", encryptedTenantId);
    return false; // manual reconciliation needed until implemented
}
```

**Step 5: Build + commit**
```bash
scripe build backend
git add -A
git commit -m "feat(leads): enhance ConvertLeadToTenant with step reporting and compensation scaffold"
```

---

### Task 4: Dev Lead Seeder

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/Dev/DevLeadSeeder.cs`
- Modify: The seeder registration file (find where `SignupWelcomeContentSeeder` is registered and add `DevLeadSeeder` alongside it, guarded by `IsDevelopment`)

**Step 1: Create DevLeadSeeder**
```csharp
using Entitlements.Domain.Entities;
using Entitlements.Domain.Interfaces;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Entitlements.Infrastructure.Persistence.Seeding.Dev;

/// <summary>Seeds 12 realistic test leads in Development for CRM UI testing.</summary>
public sealed class DevLeadSeeder(
    IPlatformLeadRepository leadRepository,
    ILeadActivityRepository activityRepository,
    IEntitlementsUnitOfWork unitOfWork,
    IHostEnvironment env,
    ILogger<DevLeadSeeder> logger)
{
    public async Task SeedAsync(CancellationToken ct = default)
    {
        if (!env.IsDevelopment()) return;

        var existing = await leadRepository.GetCountAsync(ct);
        if (existing >= 12) return; // already seeded

        var leads = new[]
        {
            ("Meridian Health", "Sarah Al-Rashidi", "sarah@meridian.health", "healthcare", "medium", "EMR, Appointments", LeadStatus.New),
            ("Atlas ERP Solutions", "Omar Farouk", "omar@atlasrp.com", "erp", "large", "Inventory, Finance", LeadStatus.New),
            ("Northwind Consulting", "James Whitfield", "james@northwind.co", "general", "small", "Projects, Billing", LeadStatus.Contacted),
            ("Vanta Analytics", "Layla Hassan", "layla@vanta.io", "general", "medium", "Analytics, Reports", LeadStatus.Contacted),
            ("Caduceus Pharma", "Ahmed Mostafa", "ahmed@caduceus.eg", "healthcare", "large", "Compliance, EMR", LeadStatus.Qualified),
            ("Nexus Industrial", "Fatima Al-Zahra", "fatima@nexus-ind.sa", "erp", "enterprise", "Manufacturing, Supply Chain", LeadStatus.Qualified),
            ("Lighthouse Media", "Rania Khalil", "rania@lighthouse.media", "general", "small", "Content, Billing", LeadStatus.Qualified),
            ("Summit Financial", "David Chen", "david@summit.finance", "general", "medium", "Finance, Compliance", LeadStatus.New),
            ("Orion Logistics", "Yara Nasser", "yara@orion-log.com", "general", "large", "Inventory, Routes", LeadStatus.Converted),
            ("Phoenix Healthcare", "Mohamed Salah", "m.salah@phoenixhc.com", "healthcare", "medium", "Appointments, Billing", LeadStatus.Converted),
            ("Pinnacle Tech", "Nour Ibrahim", "nour@pinnacle.tech", "erp", "small", "Projects, Finance", LeadStatus.Closed),
            ("Aurora Education", "Khaled Mansour", "khaled@aurora.edu", "general", "medium", "Content, Analytics", LeadStatus.Closed),
        };

        foreach (var (company, contact, email, vertical, size, priorities, status) in leads)
        {
            var lead = new PlatformLead
            {
                Id = Guid.NewGuid(),
                CompanyName = company,
                ContactName = contact,
                Email = email,
                Status = status,
                BusinessType = vertical,
                TeamSize = size,
                PrimaryPriority = priorities.Split(',')[0].Trim(),
                Source = LeadSource.ContactSalesForm,
                RequestedAt = DateTime.UtcNow.AddDays(-Random.Shared.Next(1, 60)),
                UpdatedAt = DateTime.UtcNow,
            };
            await leadRepository.AddAsync(lead, ct);
        }

        await unitOfWork.SaveChangesAsync(ct);
        logger.LogInformation("DevLeadSeeder: seeded 12 test leads.");
    }
}
```

**Step 2: Register in dev seeder pipeline**
Find where seeders are called in the Entitlements module startup. Add `DevLeadSeeder` registration and call guarded by `env.IsDevelopment()`.

**Step 3: Build + commit**
```bash
scripe build backend
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/Dev/
git commit -m "feat(leads): add DevLeadSeeder with 12 realistic test leads for development"
```

---

## Frontend Tasks

### Task 5: Localization additions — leads EN/AR

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/entitlements/leads/locales/leads.en.ts`
- Modify: `SCRIPE-Frontend/src/modules/entitlements/leads/locales/leads.ar.ts`

**Step 1: Add new keys to EN locale**
In `leads.en.ts`, add inside the existing export object:
```typescript
// Kanban
kanban: {
  title: "Pipeline",
  emptyColumn: "No leads",
},
// Lead scoring
score: {
  label: "Lead Score",
  hot: "Hot",
  warm: "Warm",
  cold: "Cold",
},
// Conversion saga steps
saga: {
  step: {
    provision_tenant: "Creating workspace",
    update_lead: "Updating lead record",
    save_changes: "Finalizing",
  },
  status: { completed: "Done", failed: "Failed", pending: "Pending" },
  error: { failedAt: "Failed at: {{step}}" },
  action: { retry: "Retry" },
},
// Standalone note
note: {
  addPlaceholder: "Add an internal note…",
  addButton: "Add Note",
},
```

**Step 2: Mirror in AR locale**
```typescript
kanban: { title: "خط الأنابيب", emptyColumn: "لا توجد عملاء محتملون" },
score: { label: "نقاط العميل المحتمل", hot: "ساخن", warm: "دافئ", cold: "بارد" },
saga: {
  step: { provision_tenant: "إنشاء مساحة العمل", update_lead: "تحديث سجل العميل", save_changes: "الإنهاء" },
  status: { completed: "تم", failed: "فشل", pending: "قيد الانتظار" },
  error: { failedAt: "فشل عند: {{step}}" },
  action: { retry: "إعادة المحاولة" },
},
note: { addPlaceholder: "أضف ملاحظة داخلية…", addButton: "إضافة ملاحظة" },
```

**Step 3: Commit**
```bash
git add SCRIPE-Frontend/src/modules/entitlements/leads/locales/
git commit -m "feat(leads): add kanban, scoring, saga, and note locale keys (EN+AR)"
```

---

### Task 6: Lead Scoring — pure TypeScript utility

**Files:**
- Create: `SCRIPE-Frontend/src/modules/entitlements/leads/src/domain/helpers/leadScoring.ts`

**Step 1: Write scoring function**
```typescript
// leadScoring.ts
import type { PlatformLead } from "../entities/PlatformLead";

const TEAM_SIZE_SCORE: Record<string, number> = {
  solo: 10, small: 30, medium: 60, large: 80, enterprise: 100,
};
const VERTICAL_SCORE: Record<string, number> = {
  erp: 90, healthcare: 85, general: 60,
};

export function calcLeadScore(lead: PlatformLead): number {
  const teamScore = TEAM_SIZE_SCORE[lead.teamSize?.toLowerCase() ?? ""] ?? 30;
  const verticalScore = VERTICAL_SCORE[lead.businessType?.toLowerCase() ?? ""] ?? 50;
  const priorityScore = lead.primaryPriority ? 80 : 40;
  return Math.round((teamScore + verticalScore + priorityScore) / 3);
}

export function scoreToCategory(score: number): "hot" | "warm" | "cold" {
  if (score >= 67) return "hot";
  if (score >= 34) return "warm";
  return "cold";
}
```

**Step 2: Commit**
```bash
git add SCRIPE-Frontend/src/modules/entitlements/leads/src/domain/helpers/
git commit -m "feat(leads): add pure lead scoring utility (teamSize + vertical + priority)"
```

---

### Task 7: Add standalone note + delete to viewmodel + repository

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/entitlements/leads/src/data/repositories/LeadsRepository.ts` (or similar)
- Modify: `SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/viewmodels/useLeadsViewModel.ts`

**Step 1: Add API methods to repository**
In the leads repository, add:
```typescript
async addNote(id: string, note: string): Promise<void> {
  await this.api.post(`/leads/${id}/notes`, { note });
}

async deleteLead(id: string): Promise<void> {
  await this.api.delete(`/leads/${id}`);
}
```

**Step 2: Add mutations to viewmodel**
In `useLeadsViewModel.ts`:
```typescript
const addNoteMutation = useMutation({
  mutationFn: ({ id, note }: { id: string; note: string }) =>
    leadsRepository.addNote(id, note),
  onSuccess: (_, { id }) => {
    queryClient.invalidateQueries({ queryKey: ["leads", id, "activities"] });
    toast.success(t("leads.note.added"));
  },
});

const deleteLeadMutation = useMutation({
  mutationFn: (id: string) => leadsRepository.deleteLead(id),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["leads"] });
    toast.success(t("leads.deleted"));
  },
});
```
Export `addNote: addNoteMutation.mutate` and `deleteLead: deleteLeadMutation.mutate` from the viewmodel.

**Step 3: Commit**
```bash
git add SCRIPE-Frontend/src/modules/entitlements/leads/src/
git commit -m "feat(leads): add addNote and deleteLead to repository and viewmodel"
```

---

### Task 8: AddNote UI in LeadDetailDrawer

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/components/LeadDetailDrawer.tsx`

**Step 1: Read the current file** (required before edit)

**Step 2: Add AddNote section**
After the activity timeline section, add a note-input row. The drawer already has a status-note textarea for status changes — this is a SEPARATE "add standalone note" section that doesn't require a status change:

```tsx
// After the timeline section, before the action buttons:
<div className="mt-4 border-t pt-4" style={{ borderColor: tokens.border }}>
  <AddNoteSection
    onAdd={(note) => addNote({ id: lead.id, note })}
    isLoading={isAddingNote}
    tokens={tokens}
    t={t}
  />
</div>
```

Create `AddNoteSection` as a small local component within the file (or a separate file if >30 lines):
```tsx
function AddNoteSection({ onAdd, isLoading, tokens, t }) {
  const [note, setNote] = useState("");
  const handleAdd = () => { if (note.trim()) { onAdd(note.trim()); setNote(""); } };
  return (
    <div className="flex flex-col gap-2">
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder={t("leads.note.addPlaceholder")}
        className="min-h-[72px] w-full resize-none rounded-lg px-3 py-2 text-sm outline-none ring-1 focus:ring-2"
        style={{ background: tokens.surfaceInput, color: tokens.ink, ringColor: tokens.border }}
      />
      <button
        onClick={handleAdd}
        disabled={!note.trim() || isLoading}
        className="self-end rounded-lg px-4 py-1.5 text-sm font-medium disabled:opacity-50"
        style={{ background: tokens.surfaceRaised, color: tokens.ink, border: tokens.borderCard }}
      >
        {t("leads.note.addButton")}
      </button>
    </div>
  );
}
```

**Step 3: Build check**
```bash
cd SCRIPE-Frontend && pnpm build 2>&1 | tail -20
```

**Step 4: Commit**
```bash
git add SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/components/LeadDetailDrawer.tsx
git commit -m "feat(leads): add standalone AddNote section to LeadDetailDrawer"
```

---

### Task 9: ConvertToTenantDialog — saga step progress view

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/components/ConvertToTenantDialog.tsx`

**Step 1: Read the current file** (required before edit)

**Step 2: Add result/loading phase**
The dialog currently only shows the form. Add two more phases:
- `"loading"` — shown during the mutation, with step indicators animating in
- `"result"` — success or error result

The viewmodel's `convertMutation` already returns the result. Change the dialog to be state-machine-driven:

```tsx
type DialogPhase = "form" | "loading" | "success" | "error";
const [phase, setPhase] = useState<DialogPhase>("form");
const [conversionResult, setConversionResult] = useState<ConvertLeadToTenantResult | null>(null);

// In mutation handlers:
onMutate: () => setPhase("loading"),
onSuccess: (result) => { setConversionResult(result); setPhase("success"); },
onError: (err) => { setPhase("error"); },
```

**Loading phase UI:**
```tsx
{phase === "loading" && (
  <div className="flex flex-col items-center gap-6 py-8">
    <div className="animate-spin rounded-full h-10 w-10 border-2" 
         style={{ borderColor: tokens.accent, borderTopColor: "transparent" }} />
    <p className="text-sm" style={{ color: tokens.inkMuted }}>
      {t("leads.saga.status.running")}…
    </p>
    <div className="w-full space-y-2">
      {["provision_tenant", "update_lead", "save_changes"].map((step, i) => (
        <div key={step} className="flex items-center gap-3 text-sm animate-pulse"
             style={{ animationDelay: `${i * 400}ms` }}>
          <div className="h-1.5 w-1.5 rounded-full" style={{ background: tokens.accent }} />
          <span style={{ color: tokens.inkMuted }}>{t(`leads.saga.step.${step}`)}</span>
        </div>
      ))}
    </div>
  </div>
)}
```

**Success phase UI:**
```tsx
{phase === "success" && conversionResult && (
  <div className="flex flex-col items-center gap-4 py-6 text-center">
    <div className="rounded-full p-3" style={{ background: `${tokens.accent}18` }}>
      <Check size={24} style={{ color: tokens.accent }} />
    </div>
    <div>
      <h3 className="font-semibold text-base" style={{ color: tokens.ink }}>
        {t("leads.convert.success.title")}
      </h3>
      <p className="text-sm mt-1" style={{ color: tokens.inkMuted }}>
        {conversionResult.adminEmail}
      </p>
    </div>
    {conversionResult.accountSetupUrl && (
      <a href={conversionResult.accountSetupUrl} target="_blank" rel="noopener noreferrer"
         className="rounded-xl px-5 py-2.5 text-sm font-semibold"
         style={{ background: tokens.gradientCta, color: tokens.accentContrast }}>
        {t("leads.convert.success.openWorkspace")}
      </a>
    )}
  </div>
)}
```

**Step 3: Build check**
```bash
cd SCRIPE-Frontend && pnpm build 2>&1 | tail -20
```

**Step 4: Commit**
```bash
git add SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/components/ConvertToTenantDialog.tsx
git commit -m "feat(leads): add loading/success/error phases to ConvertToTenantDialog"
```

---

### Task 10: Kanban Board View

**Files:**
- Create: `SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/components/LeadsKanbanView.tsx`
- Create: `SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/components/KanbanCard.tsx`
- Modify: `SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/views/LeadsView.tsx`

**Step 1: Check if @dnd-kit is installed**
```bash
cd SCRIPE-Frontend && grep -r "@dnd-kit" package.json
```
If not installed:
```bash
cd SCRIPE-Frontend && pnpm add @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

**Step 2: Create KanbanCard**
```tsx
// KanbanCard.tsx
"use client";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useSignupTheme } from "@core/providers/signup-theme";
import { calcLeadScore, scoreToCategory } from "../../domain/helpers/leadScoring";
import type { PlatformLead } from "../../domain/entities/PlatformLead";

interface KanbanCardProps {
  lead: PlatformLead;
  onClick: () => void;
}

export function KanbanCard({ lead, onClick }: KanbanCardProps) {
  const { tokens } = useSignupTheme();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: lead.id });
  const score = calcLeadScore(lead);
  const category = scoreToCategory(score);
  const scoreColor = { hot: "#22c55e", warm: "#f59e0b", cold: tokens.inkFaint }[category];

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1,
               background: tokens.surfaceCard, border: tokens.borderCard }}
      className="rounded-xl p-3 cursor-pointer select-none hover:shadow-sm transition-shadow"
      onClick={onClick}
      {...attributes}
      {...listeners}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium leading-tight" style={{ color: tokens.ink }}>{lead.companyName}</p>
        <div className="flex items-center gap-1 shrink-0">
          <div className="h-2 w-2 rounded-full" style={{ background: scoreColor }} />
          <span className="text-[0.6875rem] font-mono" style={{ color: tokens.inkFaint }}>{score}</span>
        </div>
      </div>
      <p className="mt-0.5 text-[0.75rem]" style={{ color: tokens.inkMuted }}>{lead.contactName}</p>
      {lead.businessType && (
        <span className="mt-2 inline-block rounded-full px-2 py-0.5 text-[0.625rem] font-medium"
              style={{ background: `${tokens.accent}18`, color: tokens.accent }}>
          {lead.businessType}
        </span>
      )}
    </div>
  );
}
```

**Step 3: Create LeadsKanbanView**
```tsx
// LeadsKanbanView.tsx
"use client";
import { DndContext, DragEndEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useSignupTheme } from "@core/providers/signup-theme";
import { useI18n } from "@core/providers/i18n-provider";
import { KanbanCard } from "./KanbanCard";
import type { PlatformLead, LeadStatus } from "../../domain/entities/PlatformLead";

const COLUMNS: LeadStatus[] = ["New", "Contacted", "Qualified", "Converted", "Closed"];
const COL_LABELS: Record<LeadStatus, string> = {
  New: "leads.status.new", Contacted: "leads.status.contacted",
  Qualified: "leads.status.qualified", Converted: "leads.status.converted", Closed: "leads.status.closed",
};

interface Props {
  leads: PlatformLead[];
  onSelectLead: (lead: PlatformLead) => void;
  onUpdateStatus: (id: string, status: LeadStatus) => void;
}

export function LeadsKanbanView({ leads, onSelectLead, onUpdateStatus }: Props) {
  const { tokens } = useSignupTheme();
  const { t } = useI18n();

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    // over.id is a column ID (status string) or a card ID
    const targetStatus = COLUMNS.find(c => c === over.id) as LeadStatus | undefined;
    if (targetStatus) onUpdateStatus(active.id as string, targetStatus);
  }

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="flex gap-3 overflow-x-auto pb-4" style={{ minHeight: "60vh" }}>
        {COLUMNS.map(status => {
          const columnLeads = leads.filter(l => l.status === status);
          return (
            <div key={status} className="flex-none w-56 flex flex-col gap-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-[0.75rem] font-semibold uppercase tracking-widest"
                      style={{ color: tokens.inkMuted }}>{t(COL_LABELS[status])}</span>
                <span className="text-[0.75rem]" style={{ color: tokens.inkFaint }}>{columnLeads.length}</span>
              </div>
              <SortableContext items={columnLeads.map(l => l.id)} strategy={verticalListSortingStrategy}>
                <div className="flex flex-col gap-2 min-h-[100px] rounded-xl p-2"
                     style={{ background: tokens.surfaceSubtle }}>
                  {columnLeads.length === 0 && (
                    <p className="text-center text-[0.75rem] py-4" style={{ color: tokens.inkFaint }}>
                      {t("leads.kanban.emptyColumn")}
                    </p>
                  )}
                  {columnLeads.map(lead => (
                    <KanbanCard key={lead.id} lead={lead} onClick={() => onSelectLead(lead)} />
                  ))}
                </div>
              </SortableContext>
            </div>
          );
        })}
      </div>
    </DndContext>
  );
}
```

**Step 4: Add toggle to LeadsView**
In `LeadsView.tsx`, read the file, then add a view-mode toggle (Table | Kanban) at the top of the page, switching between the existing table and the new `LeadsKanbanView`. Default to table view.

**Step 5: Build check**
```bash
cd SCRIPE-Frontend && pnpm build 2>&1 | tail -20
```

**Step 6: Commit**
```bash
git add SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/components/LeadsKanbanView.tsx
git add SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/components/KanbanCard.tsx
git add SCRIPE-Frontend/src/modules/entitlements/leads/src/presentation/views/LeadsView.tsx
git commit -m "feat(leads): add Kanban board view with drag-and-drop status transitions"
```
