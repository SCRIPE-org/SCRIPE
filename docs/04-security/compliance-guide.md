# NEXORA Compliance & Regulatory Guide

> Enterprise compliance readiness for SOC 2, GDPR, HIPAA, ISO 27001, PCI-DSS, and SOX.

---

## Overview

NEXORA provides built-in compliance evidence generation, data residency controls, and regulatory workflows that map to major enterprise certifications.

---

## SOC 2 Type II

### Trust Service Criteria Mapping

| Criteria | NEXORA Feature | Evidence |
|----------|---------------|----------|
| **CC6.1** Logical Access | RBAC + Permission system | Audit logs, role assignments |
| **CC6.2** Authentication | JWT + MFA + Session management | Login audit trail |
| **CC6.3** Authorization | Permission-based access control | Permission matrix export |
| **CC6.6** System Boundaries | Tenant isolation | Multi-tenancy architecture docs |
| **CC7.1** Monitoring | Anomaly detection + SIEM export | CEF logs, alert history |
| **CC7.2** Incident Response | Security events + notifications | Incident timeline exports |
| **CC8.1** Change Management | Audit trail + version history | Change log exports |

### Evidence Generation
```
POST /api/compliance/evidence
{
  "framework": "SOC2",
  "startDate": "2026-01-01",
  "endDate": "2026-03-31"
}
```

---

## GDPR

### Data Subject Rights (DSR) Support

| Right | API Endpoint | Description |
|-------|-------------|-------------|
| Access (Art. 15) | `POST /api/compliance/dsr/access` | Export all personal data |
| Rectification (Art. 16) | `PUT /api/users/{id}` | Update personal data |
| Erasure (Art. 17) | `POST /api/compliance/dsr/erasure` | Right to be forgotten |
| Portability (Art. 20) | `POST /api/compliance/dsr/export` | Machine-readable export |
| Restriction (Art. 18) | `POST /api/compliance/dsr/restrict` | Restrict processing |

### Consent Tracking
- Consent records stored with timestamp, purpose, and method
- Withdrawal tracking with full audit trail
- Cookie consent integration ready

### Data Retention Policies
- Configurable per-entity retention periods
- Automated purge jobs after retention expiry
- Soft-delete → hard-delete lifecycle (30 days default)

### Cross-Border Data Transfers
- Data residency controls per tenant
- EU-only processing mode available
- Adequacy framework documentation

---

## HIPAA

### Technical Safeguards

| Safeguard | Implementation |
|-----------|---------------|
| Access Control | RBAC with tenant isolation |
| Audit Controls | Comprehensive audit logging |
| Integrity | Row-level versioning + checksums |
| Encryption | AES-256 field-level encryption |
| Transmission Security | TLS 1.3 mandatory |

### Administrative Safeguards
- BAA (Business Associate Agreement) template provided
- Risk assessment documentation generator
- Workforce training record tracking

---

## ISO 27001

### Annex A Control Mapping

| Control | NEXORA Feature |
|---------|---------------|
| A.5.1 Policies | Security policy engine |
| A.6.1 Organization | Role hierarchy + delegation |
| A.8.1 Asset Management | Entity registry + classification |
| A.9.1 Access Control | RBAC + MFA + session management |
| A.10.1 Cryptography | AES-256, key rotation |
| A.12.4 Logging | Structured audit logging |
| A.14.1 Secure Development | CI/CD security gates |

---

## PCI-DSS v4.0

### Requirements Mapping

| Requirement | Status |
|-------------|--------|
| Req 1: Network Security | ✅ Helm NetworkPolicy templates |
| Req 2: Secure Config | ✅ Environment validation |
| Req 3: Protect Stored Data | ✅ AES-256 field encryption |
| Req 4: Encrypt Transmission | ✅ TLS 1.3 enforced |
| Req 5: Anti-Malware | ⚠️ External (host-level) |
| Req 6: Secure Systems | ✅ Dependency scanning |
| Req 7: Access Restriction | ✅ RBAC + least privilege |
| Req 8: Identify Users | ✅ JWT + MFA |
| Req 9: Physical Access | ⚠️ Cloud provider (AWS/Azure) |
| Req 10: Logging & Monitoring | ✅ Audit + SIEM + alerting |
| Req 11: Security Testing | ✅ Automated scanning |
| Req 12: Info Security Policy | ✅ Policy documentation |

---

## SOX (Sarbanes-Oxley)

### Internal Controls

| Control | Implementation |
|---------|---------------|
| Segregation of Duties | Role-based access, no single admin |
| Change Management | Audit trail for all modifications |
| Access Reviews | Permission matrix exports |
| Financial Data Integrity | Row versioning + checksums |
| Audit Trail | Immutable audit log |

---

## Compliance Dashboard

Access via: `/compliance` (requires `compliance.view` permission)

### Features
- Real-time compliance score per framework
- Evidence gap identification
- One-click evidence bundle generation
- Upcoming audit preparation checklists
- Regulatory change tracking

---

## Data Classification

| Level | Description | Controls |
|-------|-------------|----------|
| **Public** | No restrictions | Standard access |
| **Internal** | Organization only | Authentication required |
| **Confidential** | Role-restricted | RBAC + field-level encryption |
| **Restricted** | Highest sensitivity | Encryption + access logging + MFA |

---

## Audit Trail Retention

| Environment | Default | Maximum |
|-------------|---------|---------|
| Development | 30 days | 90 days |
| Staging | 90 days | 365 days |
| Production | 365 days | 7 years |

Retention is configurable per tenant in the compliance settings.
