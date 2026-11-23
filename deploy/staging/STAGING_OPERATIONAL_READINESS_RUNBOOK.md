# SCRIPE Academy Staging Operational Readiness & Verification Runbook

## Document Identity
- **Environment:** Staging / Pre-Production UAT
- **Target Candidate:**
  - **Root SHA:** `3e67c7ed5886213e59f36a46ce7a4dc121a45180`
  - **Backend SHA:** `c1f21d40af62eb26cc2fa0414dd0417aa849c45a`
  - **Frontend SHA:** `6d8c57cf81778b85618c551f44b5eeacc0e0975f`
- **Assessment Target Date:** 2026-11-23

---

## 1. Staging Topology & Service Architecture

The staging environment deploys the complete SCRIPE service topology in containerized microservice mode:

```mermaid
flowchart TD
    Client([Browser / Mobile / Public QR Scanner]) -->|HTTPS: 443/5443| Gateway[API Gateway / YARP Reverse Proxy]
    Gateway -->|HTTP: 8080| BackendAPI[Backend API Daemon .NET 10]
    Gateway -->|HTTP: 3000| FrontendWeb[Frontend Next.js 16 Web]
    BackendAPI -->|TCP: 5432| Postgres[(PostgreSQL 18.x - academy schema)]
    BackendAPI -->|TCP: 6379| Redis[(Redis 7.2 Cache & Data Protection)]
    BackendAPI -->|TCP: 5672| RabbitMQ[(RabbitMQ 3.12 Event Bus)]
    BackendAPI -->|gRPC: 4317| Aspire[Aspire Observability Dashboard]
```

### Port Mappings & External Surfaces
| Service | Internal Port | External Staging Port | Protocol | Health Check Path |
|---|---|---|---|---|
| **API Gateway (YARP)** | 8080 / 8443 | 5000 / 5443 | HTTP / HTTPS | `/health` |
| **Backend API Daemon** | 8080 / 8443 | 5136 / 5200 | HTTP / HTTPS | `/health/live`, `/health/ready` |
| **Frontend Next.js Web** | 3000 | 3000 | HTTP (Reverse Proxied) | `/api/health` |
| **PostgreSQL Database** | 5432 | 5432 | TCP | `pg_isready` |
| **Redis Cache** | 6379 | 6379 | TCP | `redis-cli ping` |
| **RabbitMQ Broker** | 5672 / 15672 | 5672 / 15672 | AMQP / HTTP | `rabbitmq-diagnostics ping` |
| **Aspire Dashboard** | 18888 / 18889 | 18888 / 4317 | HTTP / gRPC OTLP | UI Dashboard |

---

## 2. Configuration & Environment Variables Validation

### Zero Plaintext Secrets Mandate
- Staging environment variables are injected dynamically from Azure Key Vault or AWS Secrets Manager into the deployment container runtime.
- Never commit `.env.staging` to Git. Only `.env.staging.example` is committed as an immutable schema template.
- Mandatory secret keys requiring vault injection:
  1. `POSTGRES_PASSWORD`: Minimum 32-character random string.
  2. `REDIS_PASSWORD`: Minimum 32-character random string.
  3. `RABBITMQ_PASSWORD`: Minimum 32-character random string.
  4. `JWT_SECRET_KEY`: Minimum 64-character (256-bit) cryptographic token.

---

## 3. Database Migrations & Multi-DB Schema Isolation

### Schema Sovereignty
- All 17 Academy entities reside exclusively within the dedicated `"academy"` schema:
  - `academy.Seasons`, `academy.Programs`, `academy.Offerings`, `academy.ExternalLocations`
  - `academy.Athletes`, `academy.TenantSports`, `academy.AthleteNumberSequences`, `academy.Trials`
  - `academy.Enrollments`, `academy.TrainingGroups`, `academy.GroupMemberships`, `academy.GroupCoaches`
  - `academy.TrainingSessions`, `academy.SessionCoaches`, `academy.SessionAttendances`
  - `academy.AttendanceBulkReceipts`, `academy.AttendanceCorrections`, `academy.SessionNotificationDispatches`
- **Zero Cross-Module Foreign Keys:** Inter-module entity references (e.g., between Academy and SportsCore or Identity) are logical `Guid` values only, strictly prohibiting direct EF navigation properties or foreign key constraints across schemas.

### Multi-DB Provider Support
The candidate implements dedicated DbContext providers for all three target relational database engines:
- `PostgreSqlAcademyDbContext` (PostgreSQL 16.x / 18.x)
- `OracleAcademyDbContext` (Oracle 19c / 23c)
- `SqlServerAcademyDbContext` (SQL Server 2022)

### Applied Migrations Inventory
All 8 Academy migrations have been validated with zero migration drift:
1. `20261031125933_Initial` — Initial Academy core schema (Seasons, Programs, Offerings).
2. `20261101184342_Sprint4_TrainingGroups` — Training group definitions, memberships, coaches.
3. `20261107072045_Sprint5_TrainingSessions` — Session scheduling, recurrence, branch timezone bindings.
4. `20261109045418_Sprint6_SessionAttendance` — Attendance registers, bulk receipts, audit corrections.
5. `20261110120000_Sprint7_AthleteIdentity_MultiSport` — Multi-sport athlete profiles, number sequences.
6. `20261110140000_Sprint7_TrainingGroup_WeeklySchedule` — Weekly training schedules and slot capacities.
7. `20261111080000_Sprint8_SessionLifecycleNotifications` — Outbox notification dispatch records.
8. `20261115160000_DEF005_TrialsRubricBreakdown` — Decimal scoring rubric and trial evaluation snapshots.

---

## 4. Multi-Tenant Context & PBAC Entitlement Validation

### Tenant Context Guard Invariant
- Multi-tenancy isolation is enforced at the domain boundary via `SportsCoreContract.RequireTenantContext`.
- When an API request arrives:
  1. The caller's authenticated JWT claim `tenant_id` is extracted.
  2. The caller's target tenant context argument is validated against the authenticated claim.
  3. Mismatched tenant contexts immediately terminate with HTTP 403 Forbidden or HTTP 404 Not Found, preventing cross-tenant data leakage or IDOR mutations.
- **SeedingScope Exemption:** Administrative database migrations and system seeding routines execute within an explicit `SeedingScope` that bypasses tenant filters safely during container startup.

### Role-Based Access Control (PBAC) Permissions Matrix
| Role | Route / Capability | Permissions Required | Expected Status |
|---|---|---|---|
| **Academy Director** | Setup, Sports, Programs, Financials, Reports | `academy-programs.view`, `academy-programs.update`, `academy-reports.export` | **HTTP 200 OK** |
| **Assigned Coach** | View assigned sessions, mark attendance registers | `academy-sessions.view`, `academy-attendance.record` | **HTTP 200 OK** |
| **Unassigned Coach** | Attempting to access other coach's session registers | Lacks specific group/session assignment | **HTTP 404 / 403 (Denial)** |
| **Foreign Tenant Admin** | Attempting to access Hilal Academy resources | Different `tenant_id` in JWT claim | **HTTP 404 / 403 (Denial)** |
| **Anonymous User** | Public digital athlete card QR scan (`/card/{token}`) | Public unauthenticated token route | **HTTP 200 OK (Non-PII only)** |

---

## 5. Health Checks, HTTPS & Transport Security

### Health Check Probes
- **Liveness Probe (`/health/live`):**
  - Evaluates internal ASP.NET Core process responsiveness.
  - Returns HTTP 200 `{"status": "Healthy"}`.
- **Readiness Probe (`/health/ready`):**
  - Probes live connections to PostgreSQL, Redis, and RabbitMQ.
  - Returns HTTP 200 when all dependencies respond; returns HTTP 503 Service Unavailable if any required infrastructure is disconnected.
- **Reverse Proxy Gateway Probe (`/health`):**
  - Probes YARP reverse proxy route health.

### Transport Security & Header Hardening
- HTTPS enforced via TLS 1.3 / 1.2 termination at the API Gateway.
- Strict-Transport-Security: `max-age=31536000; includeSubDomains`.
- `X-Content-Type-Options: nosniff`.
- `X-Frame-Options: DENY`.
- `Referrer-Policy: strict-origin-when-cross-origin`.
- Cookie security: `HttpOnly`, `Secure`, `SameSite=Strict`.

---

## 6. Automated Backup & Disaster Recovery Verification Procedure

### Pre-Deployment Backup Protocol
Before applying any container or schema updates in staging:
```bash
# Execute isolated PostgreSQL schema dump
pg_dump -h staging-db -U scripe_staging_user -d scripe_staging \
  --schema=academy \
  --format=custom \
  --file=/backups/academy_pre_deploy_$(date +%Y%m%d_%H%M%S).dump
```

### Ephemeral Restore Validation Test
To verify backup viability without affecting active staging data:
```bash
# Create temporary verification database
createdb -h staging-db -U scripe_staging_user scripe_staging_verify

# Restore backup into verification database
pg_restore -h staging-db -U scripe_staging_user -d scripe_staging_verify \
  /backups/academy_pre_deploy_*.dump

# Verify table count (must equal 17 entities + 1 history table)
psql -h staging-db -U scripe_staging_user -d scripe_staging_verify \
  -c "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'academy';"

# Drop verification database after successful check
dropdb -h staging-db -U scripe_staging_user scripe_staging_verify
```

---

## 7. Zero-Downtime Rollback Runbook

### Rollback Triggers
- Any critical health check failure persisting > 60 seconds after cutover.
- Data integrity violation or tenant isolation regression.
- Critical UAT regression reported by Product Owner during acceptance walkthrough.

### Step-by-Step Rollback Procedure
1. **Container Traffic Shift:**
   Re-route gateway traffic to previous container release tag using Docker Compose:
   ```bash
   docker compose -f docker-compose.staging.yml down
   # Roll back image tags in environment or compose
   docker compose -f docker-compose.staging.yml up -d
   ```
2. **Database Backward Compatibility:**
   - All 8 Academy migrations introduced additive columns and tables only. Zero columns or tables were dropped or modified destructively.
   - Therefore, rolling back container application images requires **NO destructive database rollback** or manual data repair.
3. **Cache Purge:**
   Flush Redis keys matching `academy:*` and `sportscore:*`:
   ```bash
   redis-cli -a $REDIS_PASSWORD --scan --pattern "scripe:staging:academy:*" | xargs redis-cli -a $REDIS_PASSWORD del
   ```
4. **Post-Rollback Health Verification:**
   Query `/health/ready` and execute smoke tests to confirm healthy baseline state restored.

