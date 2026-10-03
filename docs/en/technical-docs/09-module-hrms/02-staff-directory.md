# Staff Directory & Competency Frameworks

Employee and coach profiles, skill matrices, background checks, and organizational assignments.

The staff directory maintains workforce profiles, qualifications, and operational branch associations.

> [!TIP]
> **Role-Based Workforce Management**
> 
> Unified profiles link system security accounts, employment contracts, and operational capability tags.

## Staff Profile & Competency Matrix

Track coaching badges, medical first-aid certifications, language proficiencies, and sport specialties.

## Facility & Branch Allocations

Assign staff members to primary and secondary athletic centers with branch-scoped scheduling rights.

## Staff Directory APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/hrms/staff-members` | List staff members with competency and branch filters | Bearer JWT | `hrms.staff.view` |
| `POST` | `/api/v1/hrms/staff-members` | Onboard new staff profile with contract parameters | Bearer JWT | `hrms.staff.manage` |

---

## See Also

- [HRMS & Workforce Management](../../technical-docs/09-module-hrms)
- [Shift Scheduling & Availability Matrices](../../technical-docs/09-module-hrms)
- [Certifications & Compliance Tracking](../../technical-docs/09-module-hrms)

