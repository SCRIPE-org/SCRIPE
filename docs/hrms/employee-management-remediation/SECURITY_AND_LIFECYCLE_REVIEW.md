# SCRIPE HRMS Employee Management — Security, Permissions & Lifecycle Review

> **Document Code:** `HRMS-EMP-SEC-REV-01`  
> **Status:** Production Remediation Completed & Verified  
> **Target Scope:** PBAC Enforcement, Tenant Isolation, Soft Delete Pattern, and Lifecycle State Transitions

---

## 1. Executive Summary

Employee data contains confidential personally identifiable information (PII), statutory records, banking details, and sensitive organizational reporting lines. Strict security, tenant isolation, and lifecycle governance must be preserved at every layer.

This review documents:
1. **Permission-Based Access Control (PBAC):** Verification of permissions required to read, create, update, delete, and view compensation details.
2. **Tenant Isolation:** Rigorous tenant filtering across EF Core query specifications, commands, and repositories to prevent cross-tenant information disclosure.
3. **Soft-Delete Governance:** Compliance with the platform-wide `AuditableEntity` soft-delete pattern (`IsDeleted = true`, `DeletedAt = DateTime.UtcNow`), ensuring personnel history is never physically destroyed.
4. **Controlled Lifecycle Transitions:** Enforced state changes (Probation Evaluation, Branch Transfer, Promotion, Manager Reassignment, Termination) through dedicated command handlers that write immutable audit events.

---

## 2. Permission Matrix & Boundary Protection

| Operation | Backend Permission Check | Frontend Permission Hook | Fallback / Guard Behavior |
|---|---|---|---|
| **View Employee Directory** | `[PermissionRequired("hrms.staff.view")]` | `usePermission(HRMS_PERMISSIONS.STAFF_VIEW)` | Access denied page / redirected |
| **Quick Add Employee** | `[PermissionRequired("hrms.staff.create")]` | `usePermission(HRMS_PERMISSIONS.STAFF_CREATE)` | "Add Employee" button hidden |
| **Edit Employee Profile** | `[PermissionRequired("hrms.staff.edit")]` | `usePermission(HRMS_PERMISSIONS.STAFF_EDIT)` | "Edit Profile" button hidden |
| **Delete Employee Profile** | `[PermissionRequired("hrms.staff.delete")]` | `usePermission(HRMS_PERMISSIONS.STAFF_DELETE)` | Delete trash icon button hidden |
| **View Compensation Rates** | `[PermissionRequired("hrms.compensation.view")]` | `usePermission(HRMS_PERMISSIONS.COMPENSATION_VIEW)` | Compensation tab completely hidden |
| **Manage Compensation Rates** | `[PermissionRequired("hrms.compensation.manage")]` | `usePermission(HRMS_PERMISSIONS.COMPENSATION_MANAGE)` | "Register Rate" action button hidden |

---

## 3. Multi-Tenant Data Isolation

- All queries and commands operate strictly through `ITenantContext`.
- Database schema: `hrms.staff_members`, `hrms.staff_documents`, `hrms.employment_records` all enforce the multi-tenant discriminator `tenant_id`.
- Foreign key lookups (Branches, Departments, Job Definitions, Job Grades, Managers) are strictly bounded to the active `tenant_id`.
- Replaying or submitting an entity ID belonging to another tenant returns `404 Not Found` indistinguishable from non-existent records, preventing tenant enumeration attacks.

---

## 4. Soft-Delete & Audit Retention Lifecycle

```
[User initiates Delete Employee Profile]
                       │
                       ▼
          Confirmation Dialog (Destructive)
                       │
                       ▼
         DELETE /api/v1/StaffMembers/{id}
                       │
                       ▼
         DeleteStaffMemberCommandHandler
                       │
                       ├── 1. Fetch StaffMember where TenantId matches
                       ├── 2. Set IsDeleted = true
                       ├── 3. Set DeletedAt = DateTime.UtcNow
                       ├── 4. Set DeletedBy = CurrentAdminId
                       ├── 5. Raise StaffMemberDeletedEvent
                       └── 6. Commit transaction (Outbox pattern)
                       │
                       ▼
                 HTTP 200 OK
                       │
                       ▼
       Global Query Filter (EF Core) auto-excludes
          soft-deleted rows from Directory queries.
       History & Audit trail permanently preserved.
```

---

## 5. Lifecycle Action Handlers

In the Employee Profile Employment tab, official HR lifecycle events are governed by explicit mutation commands:
1. **Transfer Branch (`TransferStaffBranchCommand`):** Records previous branch, updates home branch assignment, and logs audit timeline item.
2. **Change Job / Role (`ChangeStaffJobCommand`):** Updates position and job grade; allows flagging as an official promotion event.
3. **Change Manager (`ChangeStaffManagerCommand`):** Updates direct manager reference while validating the tenant reporting hierarchy.
4. **Evaluate Probation (`EvaluateStaffProbationCommand`):** Sets probation outcome (`Passed`, `Extended`, `Failed`) with administrative notes.
5. **Terminate Employment (`TerminateStaffEmploymentCommand`):** Records termination date and structured operational reason.
