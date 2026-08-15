# HRMS Module

Human Resource Management System governing staff profiles, employment, qualifications, certifications, availability, and assignments.

The HRMS module is the source of truth for the platform's workforce resources. It manages staff member profiles, employment records, qualifications, professional certifications, availabilities, and assignments. Each staff member can be mapped to an Identity actor if they need platform access.

> [!NOTE]
> **Design Principle**
> 
> HRMS records point to Identity actors by stable ID references, not by database foreign keys. This keeps authentication and HR profiles decoupled, allowing them to scale and deploy independently.

## What is HRMS?

It is the administrative core for managers, coaches, and staff. It tracks their personal details, legal contracts, active certifications, skills, and schedules.

### UserCheck Staff Profiles

Personal and professional details, including emergency contacts, employment status, and linkages to login credentials.

### ShieldAlert Qualifications & Certifications

Bilingual certificates, verification dates, expiry notifications, and compliance validation for coaching sessions.

## Data Model

Governs entities like StaffMember, EmploymentRecord, Qualification, Certification, StaffAvailability, and StaffAssignment.

## Permissions

Access is controlled via permissions: hrms.staff.view, hrms.staff.create, hrms.staff.update, and hrms.staff.delete.

---

## See Also

- [Party Kernel Module](../../technical-docs/09-modules/party-kernel)
- [Organization Core Module](../../technical-docs/09-modules/organization-core)

