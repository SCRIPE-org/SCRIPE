# Security Policy

## Supported Versions

| Version | Supported          |
|---------|--------------------|
| 0.9.x   | ✅ Currently active |
| < 0.9   | ❌ Not supported    |

## Reporting a Vulnerability

We take the security of NEXORA seriously. If you discover a security vulnerability, please report it responsibly.

### How to Report

**⚠️ Do NOT open a public GitHub issue for security vulnerabilities.**

Instead, please report vulnerabilities via one of these channels:

1. **Email** (preferred): Send details to **seif.moustafa516@gmail.com**
   - Use subject line: `[SECURITY] NEXORA — Brief Description`
   - Encrypt sensitive details if possible

2. **GitHub Private Advisory**: Use [GitHub Security Advisories](https://github.com/seifmoustafa/NEXORA/security/advisories/new) to privately report the vulnerability.

### What to Include

Please provide as much of the following as possible:

- **Description** of the vulnerability
- **Steps to reproduce** (detailed, step-by-step)
- **Affected component** (Backend, Frontend, CLI, Studio, specific module)
- **Impact assessment** (what could an attacker achieve?)
- **Proof of concept** (code, screenshots, or logs if available)
- **Suggested fix** (if you have one)

### Response Timeline

| Action | Timeframe |
|--------|-----------|
| Acknowledgment of report | Within **48 hours** |
| Initial assessment | Within **5 business days** |
| Status update | Within **10 business days** |
| Fix release (critical) | Within **30 days** |
| Fix release (non-critical) | Next scheduled release |

### What to Expect

1. **Acknowledgment** — We'll confirm receipt and assign a tracking reference.
2. **Assessment** — We'll evaluate the severity using CVSS scoring.
3. **Communication** — We'll keep you updated on progress.
4. **Fix** — We'll develop, test, and release a patch.
5. **Credit** — With your permission, we'll credit you in the security advisory.

### Severity Levels

| Level | Description | Examples |
|-------|-------------|----------|
| **Critical** | Full system compromise | RCE, auth bypass, SQL injection |
| **High** | Significant data exposure | Privilege escalation, data leak |
| **Medium** | Limited impact | XSS, CSRF bypass, info disclosure |
| **Low** | Minimal risk | Minor info leak, UI redress |

## Security Best Practices

When deploying NEXORA, ensure you follow these practices:

- [ ] Change `Jwt.Secret` to a unique 256-bit key per environment
- [ ] Change `IdEncryption.Key` to a unique AES key per environment
- [ ] Never use default credentials in production
- [ ] Enable HTTPS/TLS for all endpoints
- [ ] Restrict CORS origins to your production domain
- [ ] Disable Swagger UI in production
- [ ] Keep all dependencies updated (`nexora audit`)
- [ ] Enable rate limiting on all public endpoints
- [ ] Run `nexora doctor --full` to verify security prerequisites

## Acknowledgments

We appreciate the security research community's efforts in helping keep NEXORA secure. Responsible reporters will be acknowledged (with permission) in our security advisories.

---

Thank you for helping keep NEXORA and its users safe.
