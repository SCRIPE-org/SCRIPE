# Microservices & Distributed-System Readiness Audit — Instruction Brief

**Purpose of this file:** This is a self-contained instruction brief for an audit session. Paste-able mission: **fully re-audit every corner of the SCRIPE platform and find everything that will break, silently misbehave, or corrupt data when deployed as microservices (`MODULE_NAME` per service) and/or scaled to multiple instances of any process.** Audit only — produce a report, change no code.

**Date:** 2026-06-12
**Related docs:** `docs/signup-flow-redesign.md` (v1.4) and `docs/signup-flow-implementation-spec.md` — the signup feature is **monolith-only in v1 by explicit, guarded decision (R14/G15)**. Do not re-report that as a finding; DO verify its seam (§4 below) and DO report any *other* feature with the same disease.

---

## 1. Mission

The platform advertises three deployment shapes (see CLAUDE.md and `Program.cs` module conditional loading):
1. **Monolith** — `MODULE_NAME=""`, all modules in one process (current reality).
2. **Gateway** — `MODULE_NAME="Gateway"`, YARP proxy only.
3. **Microservice** — `MODULE_NAME="Identity"` etc., one module per process, optionally `Database.Mode="Multi"` (DB per module).

Plus the orthogonal axis nobody configured for yet: **multiple instances of the same process** (horizontal scaling behind a load balancer).

Your job: find every place where code *assumes* shape 1 with exactly one instance. Each assumption is a latent production incident the day deployment changes.

## 2. Operating rules

- **Audit only.** No code changes, no refactors. The deliverable is the report (§6).
- Ground every finding in actual code: file path + line numbers + the concrete failure scenario.
- Severity-rate honestly. Don't pad with theoretical purity complaints — a finding must describe a *real* failure (wrong data, lost event, duplicate side-effect, security gap, dead feature) under shape 2/3 or multi-instance.
- Distinguish the two failure axes in every finding: **(A) module-split** (cross-module in-process coupling) and **(B) multi-instance** (shared in-memory state). Some findings are both.
- Use subagents to fan out across modules; verify each candidate finding by reading the code, not by pattern-matching alone.

## 3. Known starting points (verified in prior sessions — confirm, then hunt for siblings)

These are confirmed instances of the disease. Your main job is finding the **rest of the family**:

| # | Known issue | Where | Axis |
|---|---|---|---|
| K1 | `SubscriptionChangedEvent` published via in-process `IPublisher` in Entitlements, consumed by Identity's permission-sync handler. Module-split ⇒ event silently lost ⇒ tenants with zero permissions. (Signup v1 guards this; **other publishers/consumers of cross-module events are unaudited.**) | Entitlements → Identity | A |
| K2 | `Cache.Mode = "Memory"` in appsettings (Redis configured but not active). Multi-instance ⇒ divergent caches, stale reads up to TTL; write-invalidation only hits the local instance. | Core.Infrastructure caching | B |
| K3 | `DistributedLock.Provider = "Memory"`. Any code relying on it has **zero** cross-instance exclusion. | Core.Infrastructure | B |
| K4 | Background jobs: Hangfire requires SqlServer storage (throws otherwise); Quartz runs **in-memory**; Native = hosted service. Under Quartz/Native every instance runs every job ⇒ duplicate executions of cleanup/reconciliation/billing jobs. Also: which process runs jobs in microservice mode — every module service? | `BackgroundJobsConfiguration.cs` | A+B |
| K5 | Host-level cross-module orchestration: `SelfServiceSignupController` calls Identity command then Entitlements command in separate transactions ("non-fatal" phase 2). Pattern may exist in other Host controllers. | `src/Host/API/Controllers/**` | A |
| K6 | Stripe/PayPal/Paymob webhook handlers live in Entitlements but trigger Identity-side effects (emails, permission sync). | Entitlements.Application/Commands/Billing | A |

## 4. Audit dimensions — sweep ALL of these

### A. Cross-module coupling (breaks on module split)

1. **In-process domain/integration events:** inventory EVERY `IPublisher`/`INotification` publish and every handler; build a publisher-module → consumer-module matrix. Any edge crossing module boundaries is a finding (event lost when split).
2. **Direct cross-module references:** project references, DI registrations, or service interfaces where module X injects an implementation living in module Y (other than via Host orchestration). Check each module's `*.Application`/`*.Infrastructure` csproj references.
3. **Host-orchestrated multi-module sagas:** every controller/endpoint in `src/Host/API` that invokes commands from ≥2 modules in one request — what happens when those modules are different processes? (The Host pattern itself is the designed bridge — the finding is where it assumes both calls are local/fast/transactional.)
4. **Cross-module DB access:** any module reading another module's tables directly (shared DbContext, raw SQL, views, or EF entities mapped across schemas). Critical under `Database.Mode="Multi"` — the table won't exist in that service's DB. Also check seeders for cross-module inserts and FK constraints that span module schemas.
5. **Cross-module transactions:** `IUnitOfWork`/`TransactionScope` usage that spans entities from two modules — impossible across two DBs; silent partial commit risk.
6. **Module-conditional registration gaps:** in `Program.cs` (lines ~66-100), what shared services (seeders, jobs, middleware, permission seeding) run per-module vs. only-in-monolith? E.g., does `PermissionSeeder` run in every module service, and does it need other modules' data?
7. **Gateway completeness:** YARP config — are all module routes mapped? Webhook routes (`/api/*/webhooks/stripe`)? Swagger? SignalR/websocket upgrade paths if any? Auth header forwarding, `ForwardedHeaders` correctness behind the proxy?

### B. Shared in-memory state (breaks on multiple instances)

8. **Caching:** every `IMemoryCache`/in-memory fallback usage — which cached values are correctness-critical (permissions, tenant resolution, feature flags/entitlements, rate-limit counters, idempotency keys) vs. merely perf? Stale permission/entitlement caches after a write on another instance = security-relevant.
9. **Rate limiting:** ASP.NET rate limiter partitions are in-memory per instance — N instances ⇒ N× every limit (OTP 3/15min becomes 3N). Auth/OTP/signup limits are security controls; flag each.
10. **Idempotency & nonce/replay stores:** the replay-protection (timestamp+nonce), processed-webhook-event-id store, OTP attempt counters, any "already processed" check — DB-backed or memory? Memory ⇒ replay/duplicate processing across instances.
11. **Static/singleton mutable state:** `static` fields, singletons holding dictionaries/counters, in-memory queues (email queue before outbox? token blacklists? connection registries).
12. **Local filesystem:** file uploads/media storage, Serilog rolling files, data-protection key ring (`DataProtection` — if not persisted to shared store, cookies/tokens/encrypted IDs minted by instance A fail validation on instance B), temp files.
13. **In-memory schedulers:** (overlaps K4) — also recurring-job overlap with itself (no skip-if-running guard).
14. **SignalR/sockets/Studio:** any realtime hub without a backplane (Redis) breaks with >1 instance.

### C. Distributed-system correctness (applies to both axes)

15. **At-least-once delivery assumptions:** webhook handlers, event handlers, job steps — are they idempotent? Duplicate event ⇒ duplicate email/invoice/permission grant?
16. **Ordering assumptions:** code assuming event B always observes the effects of event A (read-your-writes across services).
17. **Clock usage:** `DateTime.Now` vs `UtcNow`; TTL/expiry comparisons that break across timezone-differing hosts.
18. **JWT & auth across services:** same signing key/issuer/audience config in every module service? Token validation middleware registered in module mode? Permission checks that query Identity tables from a non-Identity service?
19. **Encrypted entity IDs:** `IdEncryption.Key` — same key in all services? An ID encrypted by Identity service must decrypt at Entitlements service.
20. **CSRF double-submit + cookies:** behind gateway/LB — cookie domain/secure flags, sticky-session assumptions.
21. **Health checks/readiness:** does each module service expose health endpoints the gateway/orchestrator can use? Startup ordering dependencies (module X seeds data module Y reads)?
22. **Outbox coverage:** email outbox exists — what *other* side effects (notifications, audit events, cache invalidations) are fire-and-forget in-process and would need an outbox when split?
23. **Multi-DB migrations & seeding:** under `Database.Mode="Multi"`, do migrations/seeders for each module run in the right service? Cross-module seed ordering (Features → Editions → Permissions)?

### D. Signup-seam verification (limited — don't re-audit the design)

24. Confirm the planned G15 startup guard semantics make sense against your findings (guard fires when `Signup:Enabled && MODULE_NAME != ""`).
25. Verify the future fix path is real: the `SubscriptionChangedEvent` boundary is cleanly replaceable by an outbox+bus integration event (no other hidden Identity↔Entitlements coupling inside the signup/activation path that the v1.4 docs missed).

## 5. Method (suggested)

1. **Inventory pass (parallel subagents):** one per module (Identity, Entitlements, Tenancy, Communication, Media, Plugins, Marketplace, Compliance, Modules) + one for Core.* + one for Host/Gateway + one for frontend assumptions (API base URLs per module, `NEXT_PUBLIC_ENTITLEMENTS_API_URL` routing). Each returns candidate findings with file:line.
2. **Cross-module event matrix:** grep all `Publish(`/`INotificationHandler<` and join publisher module × consumer module.
3. **Verification pass:** adversarially re-read each candidate — is the failure real under shape 2/3 or multi-instance? Kill speculative ones.
4. **Classify + write the report.**

## 6. Deliverable

Write `docs/microservices-readiness-report.md`:

1. **Executive summary** — can SCRIPE run as microservices today? As multi-instance monolith? What's the minimum work for each?
2. **Findings table** — for each: ID, title, axis (A/B/C), severity (**BLOCKER** = data loss/corruption/security/dead feature; **MAJOR** = wrong behavior, recoverable; **MINOR** = degraded/ops pain), file:line, failure scenario (one concrete paragraph), remediation sketch (one line — outbox, Redis, DB-backed store, config, etc.).
3. **The cross-module event matrix** (publisher → consumer → transport → verdict).
4. **Remediation roadmap** — ordered tiers: (T1) "safe multi-instance monolith" prerequisites (Redis cache mode, distributed locks, DB-backed rate limits/idempotency, data-protection key persistence, job leader-election); (T2) "module-split ready" (outbox + message bus, integration events, per-module DB cleanup, gateway completeness); (T3) nice-to-have hygiene. Estimate relative effort (S/M/L) per item.
5. **Config matrix** — every appsettings key whose value must differ or be replicated per service/instance (JWT secret, IdEncryption key, HmacKeys, connection strings, Redis, webhook secrets).

Severity discipline: if the platform is honestly "monolith-single-instance only today," say so plainly in the executive summary — the point of this audit is an accurate map, not reassurance.
