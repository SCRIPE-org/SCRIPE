# Backend module extraction readiness

**Recommendation** — Keep the modular monolith as the release baseline. Prove one complete cross-process workflow before separating a module. Start with deletion of a referenced entity and cleanup of its CustomFields references. This exercises delivery, tenant isolation, retries and recovery without introducing a payment dependency.

**Evidence scope** — Static review of SCRIPE-Backend `f005766ed` and the root Compose file. Backend paths below are relative to that revision. No broker, container, multi-database or failover run was performed for this review.

## What is isolated today

The 21 modules have 63 projects. The project scan found no direct references between sibling modules. A separate scan of non-generated module source found no direct use of another module's named EF context. Neither scan can rule out shared runtime services, raw SQL or indirect dependencies.

The API remains one compilation and composition boundary. `src/Host/API/API.csproj` references 42 module projects. All 21 module contexts inherit `src/Core/Core.Infrastructure/Database/BaseDbContext.cs`, including the outbox and inbox sets at lines 45–58. Shared EF infrastructure does not establish independent database ownership.

## Resolve before splitting hosts

1. **Build the deployment artifact.** All six builds in root `docker-compose.microservices.yml` use context `./SCRIPE-Backend` and request `src/Host/API/Dockerfile`. The pinned backend contains only `Dockerfile` at its root. Align the paths and build every named service from a clean checkout. Compose configuration validation alone cannot prove the image builds.
2. **Respect startup dependencies.** `src/Host/API/Extensions/ModuleRegistration.cs:74–191` pairs Identity with CustomFields and requires Media for CustomFields. Venue needs PartyKernel and OrganizationCore, CRM needs PartyKernel, and HRMS needs OrganizationCore. Academy activates SportsCore and requires PartyKernel and OrganizationCore. Keep each required set together until its calls have explicit remote or replicated equivalents. Exercise catalog sync separately. `src/Host/API/Catalog/EssentialCatalogSyncService.cs:74–78` resolves Identity and Entitlements contexts and enumerates local menu and permission providers. Assign one sync owner and verify it sees every expected provider.
3. **Bridge the deletion workflow.** `src/Core/Core.Infrastructure/Outbox/OutboxProcessor.cs:153–178` sends integration events to the bus and dispatches other domain events locally. `src/Core/Core.Domain/Events/EntityDeletedEvent.cs:49–55` explicitly describes local delivery. The cleanup listener lives in `src/Modules/CustomFields/CustomFields.Application/EventHandlers/EntityDeletedEventHandler.cs:51–54`. A separate process could miss cleanup even with RabbitMQ enabled. Publish a versioned integration contract through the transactional outbox and implement a tenant-scoped consumer. Verify deletion and cleanup with the consumer offline, then restarted.

## Risks to test before promotion

| Risk | Evidence and limit | Required proof |
| --- | --- | --- |
| Broker activation and service lifetime | `src/Core/Core.Infrastructure/DependencyInjection.cs:469–477` defaults to InProcess and registers RabbitMqEventBus as a singleton. `Events/RabbitMqEventBus.cs:13–18` takes MassTransit's normally scoped IPublishEndpoint. `Architecture/DeploymentModeValidator.cs:66–70` warns about in-process delivery in split mode. A lifetime failure has not been reproduced. | Start the RabbitMQ profile with scope validation, resolve the publisher and deliver a message across two hosts. Align lifetimes if the endpoint is scoped. Reject process-local delivery where remote subscribers are mandatory. |
| Duplicate effects | `Events/IntegrationEventConsumer.cs:38–58` forwards to the local publisher. Inbox use is explicit in Finance's `Persistence/FinanceUnitOfWork.cs:31–39` and CRM's `Persistence/Repositories/CrmLeadRepository.QuotaSync.cs:34–69`. The generic consumer alone does not establish deduplication for all handlers. | Redeliver the same event after commit and before acknowledgement. Assert one effect per handler, correct tenant and atomic receipt persistence. |
| Worker contention | `Outbox/OutboxProcessor.cs:35,64–65` uses a fixed dispatch key. `BackgroundJobs/NativeRecurringJobService.cs:151–153` keys by job ID. Roles sharing a lock namespace could contend despite owning different stores. | Run two roles and two replicas per role against the intended lock provider. Confirm both queues drain and replicas coordinate. Scope keys by ownership only where stores are disjoint. |
| Accidental database sharing | `Database/DatabaseOptions.cs:140–168` falls back to the shared connection when a module override is missing in Multi mode. | Validate runtime and migration destinations at startup. Omit a required override and verify isolated roles fail before any write. Check schema ownership and tenant isolation on each supported provider. |

Short infrastructure paths in the table start at `src/Core/Core.Infrastructure/`. Finance and CRM paths start in the respective module infrastructure projects.

## Checks for a reduced host

- **CRM assignees.** `CRM.Infrastructure/DependencyInjection.cs:97–104` installs fallback readers. Both `FallbackCrmTenantUserLookupReader` and `FallbackCrmTenantTeamLookupReader` can return empty results. Resolve the readers used by `LookupCrmAssigneesQueryHandler` and look up known active users and teams in two tenants. Confirm Identity and OrganizationCore supply the real providers or install equivalent adapters. A successful startup can hide missing results.
- **Licensed quotas.** Core registers `NoOpQuotaCounterService` in `Core.Infrastructure/DependencyInjection.cs:290`. Entitlements replaces it in `Entitlements.Infrastructure/DependencyInjection.cs:162`. Prove that a licensed CRM role rejects a second reservation under a positive limit of one, including concurrent requests. Verify release and replay with a real quota owner.
- **Host data access.** `src/Host/API/Middleware/ApiKeyUsageMiddleware.cs:360,595,624` resolves `IntegrationsDbContext` in new scopes. Assign API key usage to a single owner and exercise its failure behavior before removing the local store. Compare runtime and migration destinations separately using the [database checklist](../../.agents/skills/scripe-database/references/multi-db-cheatsheet.md).
- **Consumer recovery.** Interrupt `OutboxProcessor` after publication and before saving dispatch state. Redeliver to two replicas. Verify a single durable business effect per tenant and message. `src/Core/Core.Infrastructure/Events/IntegrationEventConsumer.cs` forwards notifications locally. Inspect each consequential handler for an atomic receipt.

These are proposed tests based on the source revision above. No reduced production role or customer data was used.

## Regression gates

Run `ModuleRegistrationSplitHostTests`, `RuntimeArchitectureTests`, `OutboxProcessorConcurrencyTests` and `EntityDeletedEventHandlerTests` first. The RabbitMQ check in `tests/API.IntegrationTests/Runtime/RuntimeArchitectureTests.cs:344` inspects source. Record actual cross-host delivery, duplicate handling, lock recovery and database destination evidence separately. Keep the current single-host deployment available for rollback until the outstanding messages can be reconciled without duplicate writes.
