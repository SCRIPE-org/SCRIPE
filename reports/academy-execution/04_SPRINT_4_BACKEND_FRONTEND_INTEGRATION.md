# SCRIPE Academy — Sprint 4 Backend & Frontend Integration

---

## 1. Integration Overview

The Sprint 4 integration connects the operational frontend submodule (`src/modules/academy/groups/`) with the ASP.NET Core backend API endpoints (`AcademyGroupsController.cs`), maintaining strict Clean Architecture and PBAC enforcement.

```
┌─────────────────────────────────────────────────────────────┐
│                       Frontend UX                           │
│  TrainingGroupsListView.tsx / TrainingGroupDetailView.tsx    │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                   ViewModels & Repositories                 │
│  useTrainingGroupsViewModel / TrainingGroupsRepository      │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTP JSON (Bearer JWT + TenantId)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                   AcademyGroupsController                    │
│  /api/v1/academy/groups                                      │
│  [BelongsToModule("Academy")] [PermissionRequired]           │
└──────────────────────────────┬──────────────────────────────┘
                               │ AstraFlow Mediator
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                 CQRS Handlers & Domain Rules                │
│  GroupCommands / GroupQueries / MultiBranchScopeEvaluator   │
└──────────────────────────────┬──────────────────────────────┘
                               │
               ┌───────────────┴───────────────┐
               ▼                               ▼
┌──────────────────────────────┐ ┌─────────────────────────────┐
│       AcademyDbContext       │ │ Cross-Module Contracts      │
│  TrainingGroups              │ │ - IStaffReader (HRMS)       │
│  GroupMemberships            │ │ - ISportsCoreContract       │
│  GroupCoaches                │ └─────────────────────────────┘
└──────────────────────────────┘
```

---

## 2. API Contract Mapping

| Frontend Method | HTTP Verb & Endpoint | PBAC Permission | Backend Command / Query |
|---|---|---|---|
| `getGroups(offeringId, branchId, status)` | `GET /api/v1/academy/groups` | `academy-groups.view` | `GetTrainingGroupsQuery` |
| `getGroupById(id)` | `GET /api/v1/academy/groups/{id}` | `academy-groups.view` | `GetTrainingGroupByIdQuery` |
| `createGroup(payload)` | `POST /api/v1/academy/groups` | `academy-groups.create` | `CreateTrainingGroupCommand` |
| `updateGroup(id, payload)` | `PUT /api/v1/academy/groups/{id}` | `academy-groups.update` | `UpdateTrainingGroupCommand` |
| `archiveGroup(id)` | `DELETE /api/v1/academy/groups/{id}` | `academy-groups.delete` | `ArchiveTrainingGroupCommand` |
| `getRoster(id, activeOnly)` | `GET /api/v1/academy/groups/{id}/roster` | `academy-groups.view` | `GetGroupRosterQuery` |
| `assignAthlete(id, payload)` | `POST /api/v1/academy/groups/{id}/memberships` | `academy-groups.update` | `AssignAthleteToGroupCommand` |
| `removeAthlete(id, memId, reason)` | `DELETE /api/v1/academy/groups/{id}/memberships/{memId}` | `academy-groups.update` | `RemoveAthleteFromGroupCommand` |
| `transferAthlete(id, memId, payload)` | `POST /api/v1/academy/groups/{id}/memberships/{memId}/transfer` | `academy-groups.update` | `TransferAthleteGroupCommand` |
| `assignCoach(id, payload)` | `POST /api/v1/academy/groups/{id}/coaches` | `academy-groups.update` | `AssignGroupCoachCommand` |
| `removeCoach(id, coachId)` | `DELETE /api/v1/academy/groups/{id}/coaches/{coachId}` | `academy-groups.update` | `RemoveGroupCoachCommand` |

---

## 3. Invariants & Security Parity
1. **Branch Scoping**: Frontend and backend enforce the same branch constraints via `MultiBranchScopeEvaluator`. An attempt by a single-branch coach or coordinator to query or transfer across unauthorized branches receives a `403 Forbidden` response.
2. **Capacity Concurrency**: `ProgramOffering.RowVersion` and `TrainingGroup.RowVersion` prevent over-allocation if two coordinators concurrently assign athletes to the same group or offering.
3. **Cross-Module Coach Suitability**: Coach assignments require verified HRMS staff existence and valid SportsCore coach qualifications for the offering's sport curriculum.
