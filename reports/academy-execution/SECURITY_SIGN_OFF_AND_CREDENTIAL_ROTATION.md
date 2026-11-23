# SCRIPE Academy: Security Sign-Off & Credential Rotation Protocol

## Document Meta
- **Classification:** STRICT CONFIDENTIAL — SECURITY GOVERNANCE
- **Target Candidate:**
  - **Root SHA:** `3e67c7ed5886213e59f36a46ce7a4dc121a45180`
  - **Backend SHA:** `c1f21d40af62eb26cc2fa0414dd0417aa849c45a`
  - **Frontend SHA:** `6d8c57cf81778b85618c551f44b5eeacc0e0975f`
- **Assessment Target Date:** 2026-11-23

---

## 1. Zero-Secret Handling Discipline

In strict adherence to SCRIPE security governance policies:
- **NO credential values, API tokens, passwords, private keys, or cryptographic secrets are handled, logged, or printed within this report or any repository artifact.**
- All procedures defined below reference secret identifiers and key names abstractly.
- Real credentials must be injected exclusively at runtime via secure secrets infrastructure (Azure Key Vault, AWS Secrets Manager, or HashiCorp Vault).

---

## 2. Requirement 1: GitHub Personal Access Token (PAT) Rotation

### Context & Scope
During early automated synchronization operations, an in-memory credential lookup was executed. While immediately secured and wiped from temporary task outputs, standard security protocol mandates that any credential accessed during an active synchronization operation must undergo formal revocation and rotation before production release.

### Technical Remediation Implemented
1. All local synchronization workflows have transitioned exclusively to the standard, non-interactive Git Credential Helper protocol over anonymous in-memory standard input pipes.
2. No tokens are passed as command-line arguments, process parameters, or shell history entries.
3. Temporary script logs were completely purged and wiped.

### Mandatory Owner Action Items (GitHub Organization Admin)
1. **Navigate to GitHub Security Settings:**
   Access `GitHub.com -> Settings -> Developer Settings -> Personal Access Tokens (Tokens classic or Fine-grained)`.
2. **Identify & Revoke Existing PAT:**
   Locate the token utilized for repository synchronization and select **Revoke Token** immediately.
3. **Generate Scoped Replacement PAT:**
   Create a new fine-grained personal access token with least-privilege scoping:
   - Resource Owner: `SCRIPE-org`
   - Repository Access: Selected repositories (`SCRIPE`, `SCRIPE-Backend`, `SCRIPE-Frontend`)
   - Permissions: Repository Contents (`Read and Write`), Workflows (`Read and Write`), Metadata (`Read-only`).
   - Expiration: Maximum 30–60 days.
4. **Update Local Credential Store:**
   Store the updated credential securely within the OS credential vault (Windows Credential Manager / Git Credential Manager) using standard Git CLI authentication prompts without script intervention.

---

## 3. Requirement 2: Historical PostgreSQL Credential Rotation

### Context & Scope
Historical integration commit `cd6f3f9a21e4b11e5dbdab1baa2142c4d8d312d0` (dated 2026-11-09) contained a hardcoded plaintext PostgreSQL connection string in integration test files.

### Technical Remediation Implemented
1. All source code, unit test fixtures, and integration suites across `SCRIPE-Backend` and `SCRIPE-Frontend` were completely sanitized.
2. Connection strings strictly read dynamic environment variables (`SCRIPE_UAT_PASSWORD`, `ConnectionStrings__DefaultConnection`).
3. Local validation tests run against ephemeral PostgreSQL loopback containers with ephemeral test credentials.
4. Zero plaintext database credentials exist in the committed candidate trees (`c1f21d40a`, `6d8c57cf8`, `3e67c7ed5`).

### Mandatory DBA Action Items (Lead Database Administrator)
1. **Audit Database User Accounts:**
   Query the staging and production PostgreSQL clusters for the username historically exposed in commit `cd6f3f9a...`.
2. **Revoke Historical Password:**
   Execute a password alteration or user drop on the PostgreSQL cluster:
   ```sql
   ALTER USER scripe_uat_user WITH PASSWORD 'NEW_CRYPTOGRAPHICALLY_RANDOM_PASSWORD_MIN_32_CHARS';
   ```
3. **Update Staging / Production Secret Vaults:**
   Inject the rotated database password directly into Azure Key Vault / AWS Secrets Manager under secret key `SCRIPE_STAGING_POSTGRES_PASSWORD`.
4. **Confirm Cluster Revocation:**
   Verify that any connection attempt using the legacy historical password fails closed with `FATAL: password authentication failed for user`.

---

## 4. Formal Security Sign-Off Matrix

Production traffic cutover is strictly gated upon completion and sign-off of the following security items:

| Item ID | Security Control | Responsible Role | Target Due Date | Verification Method | Status |
|---|---|---|---|---|---|
| **SEC-01** | GitHub PAT Revocation & Least-Privilege Re-issuance | GitHub Org Admin | Prior to Prod Cutover | GitHub Audit Log token revocation event | **PENDING OWNER SIGN-OFF** |
| **SEC-02** | Historical PostgreSQL Credential Rotation | Lead DBA | Prior to Prod Cutover | Database auth rejection test using legacy password | **PENDING DBA SIGN-OFF** |
| **SEC-03** | Working Tree Secret Leak Scan | Antigravity QA Lead | Completed | Automated Secret Scan (0 leaked secrets detected) | **VERIFIED PASS** |
| **SEC-04** | Package Vulnerability Gate (Pkcs 10.0.15, Next.js 16.4.6) | Antigravity QA Lead | Completed | `dotnet list package --vulnerable` (0 vulnerable packages) | **VERIFIED PASS** |
| **SEC-05** | Youth Safeguarding PII Masking in CSV Exports | Antigravity QA Lead | Completed | Parent phone numbers & names masked in exports | **VERIFIED PASS** |

---

## 5. Security Officer Authorization

- **Staging / UAT Deployment Authorization:** **APPROVED (GO)**  
  The candidate working trees are completely free of plaintext secrets, package vulnerabilities, and unauthorized bypasses. Deployment to isolated staging environments is safe and authorized.

- **Production Traffic Cutover Authorization:** **CONDITIONAL GO**  
  Production deployment is authorized immediately upon execution of SEC-01 (PAT Rotation) and SEC-02 (PostgreSQL Credential Rotation).

