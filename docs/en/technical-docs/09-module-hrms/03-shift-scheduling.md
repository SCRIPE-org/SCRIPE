# Shift Scheduling & Availability Matrices

Roster patterns, overtime prevention, shift swaps, and working hour compliance.

Shift scheduling coordinates workforce deployment across venues, matching coach certifications to session requirements.

> [!NOTE]
> **Labor Law & Compliance**
> 
> Automated rules prevent scheduling conflicts, maximum consecutive working hours, and mandatory rest periods.

## Weekly Roster Generation

Visual scheduling grid matching staff availability with facility operating hours and booked sessions.

## Shift Swapping & Leave Management

Employee self-service workflows for requesting time off, submitting availability, and swapping shifts.

## Shift Scheduling APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/hrms/staff-availabilities` | Query staff availability for requested date window | Bearer JWT | `hrms.shifts.view` |
| `POST` | `/api/v1/hrms/staff-assignments` | Assign staff member to scheduled shift or session | Bearer JWT | `hrms.shifts.manage` |

---

## See Also

- [HRMS & Workforce Management](../../technical-docs/09-module-hrms)
- [Staff Directory & Competency Frameworks](../../technical-docs/09-module-hrms)

