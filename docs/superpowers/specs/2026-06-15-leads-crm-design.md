# Leads CRM Enhancement Design
**Date:** 2026-06-15  
**Stream:** A

## What Already Exists (Keep, Don't Rebuild)
- `LeadDetailDrawer` — full drawer with activity timeline, status dropdown, note textarea, assignment
- `ConvertToTenantDialog` — form with custom deal pricing
- `AssignLeadDialog`, `CreateLeadDialog`, `BulkActionBar`, `StatPill`
- Backend: `UpdateLeadStatusCommand`, `AssignLeadCommand`, `ConvertLeadToTenantCommand`, `GetLeadActivityQuery`
- `PlatformLead`, `LeadActivity`, `LeadActivityType` entities

## Gaps to Fill

### Backend

**1. AddLeadNoteCommand**  
Standalone note (no status change). Appends a `LeadActivity` of type `NoteAdded` with the note text.  
`POST /api/v1/admin/entitlements/leads/{id}/notes`  
Command: `{ note: string }`

**2. DeleteLeadCommand (soft-delete)**  
Sets `IsDeleted = true`, `DeletedAt = now`. Adds `LeadActivity.Closed`.  
`DELETE /api/v1/admin/entitlements/leads/{id}`  
Only allowed when `!lead.IsConverted`.

**3. LeadConversionSaga entity + table**  
Tracks provisioning steps per conversion attempt. Schema:
```
LeadConversionSaga { Id, LeadId, Status (Running|Completed|Failed|Compensating), 
  Steps: [{ Name, Status, StartedAt, CompletedAt, Error }],
  CreatedAt, UpdatedAt }
```
Steps: `CreateTenant`, `AssignPlan`, `SendWelcomeEmail`, `MarkLeadConverted`

**4. ConvertLeadToTenantCommand enhancement**  
Wrap existing 4-step logic in saga. Record each step status to `LeadConversionSaga`. On step failure: compensate (delete tenant if plan-assignment fails, etc.), set saga `Status = Failed`.  
Migration: `AddLeadConversionSagaTable`

**5. GetLeadConversionStatusQuery**  
`GET /api/v1/admin/entitlements/leads/{id}/conversion-status`  
Returns: `{ sagaId, status, steps: [{name, status, error}], completedAt, failedStep }`

**6. Dev seeder: LeadSeeder**  
12 sample leads covering all statuses (New×3, Contacted×2, Qualified×3, Converted×2, Closed×2) with varied verticals, team sizes, discovery answers. Only runs in Development.

### Frontend

**7. AddLeadNote UI**  
In `LeadDetailDrawer`: add a "Add note" row after the activity timeline — a compact textarea + "Add note" button (no status change required). Fires `addLeadNote(id, text)` on the viewmodel.

**8. ConvertToTenantDialog — 4-Step Saga Progress**  
After form submit, replace the form with a step-progress view:
- Step indicators: `Create workspace → Assign plan → Send welcome email → Done`
- Poll `GetLeadConversionStatus` every 2s until `status = Completed | Failed`
- On Completed: show success card (tenant URL, open workspace button)
- On Failed: show which step failed, "Retry" and "Dismiss" options

**9. Kanban Board View**  
New view mode (toggle next to table view button).  
5 columns: `New | Contacted | Qualified | Converted | Closed`  
Each card: company, contact, vertical badge, team size, plan interest, time-in-stage, score ring.  
Drag card between columns → fires `updateLeadStatus(id, newStatus)`. Uses `@dnd-kit/core` (check if installed; if not, add dep).

**10. Lead Scoring Display**  
Score = `(teamSizeScore + verticalScore + prioritiesScore) × 100 / 3` (0–100).  
Display: a small ring gauge + numeric score in `LeadDetailDrawer` header and Kanban cards.  
Pure frontend calculation from discovery fields (no extra API call).  
Score legend: 0–33 Cold (gray), 34–66 Warm (amber), 67–100 Hot (green accent).

**11. Admin Search in AssignLeadDialog**  
Currently assigns by hardcoded or pre-loaded list. Add a search input that calls `GET /api/v1/admin/identity/admins?search={q}` (existing admin list endpoint — verify endpoint path). Debounced 300ms. Shows admin name + email in dropdown.

### Localization (EN/AR)

Add to frontend locale files (`leads.en.ts` / `leads.ar.ts`):
```
leads.kanban.title, leads.kanban.emptyColumn
leads.score.label, leads.score.hot, leads.score.warm, leads.score.cold
leads.saga.step.createTenant, leads.saga.step.assignPlan, leads.saga.step.sendEmail, leads.saga.step.done
leads.saga.status.running, leads.saga.status.completed, leads.saga.status.failed
leads.saga.error.failedAt, leads.saga.action.retry
leads.note.addPlaceholder, leads.note.addButton
```

## Architecture Constraints
- Soft delete only (never hard delete leads)
- Activity timeline is append-only (immutable audit trail)
- `IUnitOfWork` wraps each command handler
- Kanban drag uses optimistic UI (update local state instantly, revert on API error)
- Saga polling uses `useInterval` hook with exponential backoff on error
- Score calculation is pure TypeScript (no server round-trip)
- All admin endpoints require `[AdminOnly]` attribute
