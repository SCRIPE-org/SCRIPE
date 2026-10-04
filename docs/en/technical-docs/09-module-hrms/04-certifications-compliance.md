# Certifications & Compliance Tracking

Coaching licenses, CPR/AED credentials, background check validity, and expiration warning systems.

Certifications tracking ensures all on-duty coaches and staff hold valid regulatory and sporting credentials.

> [!WARNING]
> **Continuous Safety Compliance**
> 
> Automated alerts notify managers 60, 30, and 7 days prior to any certification or safety license expiration.

## Credential Verification Pipeline

Document upload, administrative verification, and external credential registry validation.

## Automated Expiration Warnings

Scheduled notifications and automated scheduling locks that disqualify expired staff from coaching rosters.

## Certification APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/hrms/certifications` | List staff certifications with expiration status | Bearer JWT | `hrms.certifications.view` |
| `POST` | `/api/v1/hrms/certifications` | Record new certification with verification proof | Bearer JWT | `hrms.certifications.manage` |

---

## See Also

- [HRMS & Workforce Management](../../technical-docs/09-module-hrms)
- [Staff Directory & Competency Frameworks](../../technical-docs/09-module-hrms)

