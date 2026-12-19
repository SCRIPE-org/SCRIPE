# Security Policy

> **Proprietary Closed-Source Platform:** SCRIPE is commercial, confidential software governed by [LICENSE](./LICENSE). Do **not** open public GitHub issues, pull requests, or discussions for security vulnerabilities.

## 1. Supported Versions

Active security maintenance and patch releases apply to the current `SCRIPE` monorepo release stream:

| Stream / Component | Supported | Status |
|---|---|---|
| `development` / current release stream | Yes | Active security maintenance |
| `SCRIPE-Backend` (.NET 10 / AstraFlow 2.4.7) | Yes | Active security maintenance |
| `SCRIPE-Frontend` (Vite + TanStack Router / React 19.3.1) | Yes | Active security maintenance |
| `SCRIPE-Dev-Tools` (`scripe-cli` v5.x / `scripe-studio`) | Yes | Active security maintenance |
| `SCRIPE-Docs-Portal` (Next.js 16.4.6) | Yes | Active security maintenance |
| `SCRIPE-Coach-App` (Flutter / Dart `^3.13.0`) | Yes | Active security maintenance |
| `SCRIPE-Website` (`main` continuous deployment) | Yes | Active security maintenance |
| Legacy unmaintained branches / pre-0.9 tags | No | End of Life (EOL) |

---

## 2. Reporting a Vulnerability

Report security vulnerabilities privately through one of these channels:

1. **GitHub Private Security Advisories (Preferred):**
   - Monorepo (`SCRIPE`): <https://github.com/SCRIPE-org/SCRIPE/security/advisories/new>
   - Backend (`SCRIPE-Backend`): <https://github.com/SCRIPE-org/SCRIPE-Backend/security/advisories/new>
   - Frontend (`SCRIPE-Frontend`): <https://github.com/SCRIPE-org/SCRIPE-Frontend/security/advisories/new>
   - Dev Tools (`SCRIPE-Dev-Tools`): <https://github.com/SCRIPE-org/SCRIPE-Dev-Tools/security/advisories/new>
   - Docs Portal (`SCRIPE-Docs-Portal`): <https://github.com/SCRIPE-org/SCRIPE-Docs-Portal/security/advisories/new>
   - Coach App (`SCRIPE-Coach-App`): <https://github.com/SCRIPE-org/SCRIPE-Coach-App/security/advisories/new>
   - Marketing Website (`SCRIPE-Website`): <https://github.com/SCRIPE-org/SCRIPE-Website/security/advisories/new>
2. **Security Team Direct Email:** `security@scripe.org`
   - Subject prefix: `[SECURITY] SCRIPE — <Short Description>`

### What to Include

- Affected repository, module, endpoint, route, or component
- Severity assessment and potential impact (tenant isolation, auth bypass, secret exposure, XSS, etc.)
- Step-by-step reproduction instructions or minimal proof of concept
- Relevant logs, HTTP traces, or screenshots (with real credentials/PII redacted)
- Suggested remediation, if available

---

## 3. Vulnerability Response Timeline & Severity Targets

| Action / Severity | Target SLA |
|---|---|
| Initial acknowledgment | Within **24 hours** |
| Triage & CVSS assessment | Within **72 hours** |
| Critical (`CVSS >= 9.0`) fix target | Within **7 business days** |
| High (`CVSS 7.0–8.9`) fix target | Within **14 business days** |
| Medium / Low fix target | Next scheduled release window |

---

## 4. Platform Security Architecture & Deployment Checklist

Before deploying any SCRIPE environment to staging or production, verify:

- [ ] Provision unique 256-bit cryptographic keys, HMAC secrets, and X.509 certificates (`scripe secrets generate`) — never reuse dev defaults
- [ ] Enforce Multi-DB Row-Level Security (`scripe db rls apply --all --mode enforce` and `scripe db rls verify --all`) with non-superuser runtime roles
- [ ] Restrict CORS origins strictly to approved production domains and enforce HTTPS/TLS everywhere
- [ ] Disable Swagger UI and development seeders in production (`ASPNETCORE_ENVIRONMENT=Production`)
- [ ] Enable rate limiting, DDoS protection, HttpOnly/Secure/SameSite session cookies, and CSP headers
- [ ] Run automated security and dependency gates: `scripe arch-check`, `scripe audit`, `scripe doctor --full`
- [ ] Never commit `.env`, `appsettings.Secrets.json`, `.studio/token`, or private keystores (`gitleaks` / secret-scan CI enforced)
