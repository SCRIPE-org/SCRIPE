# Outbox Pattern

SCRIPE persists domain-event messages with the owning module's database changes and dispatches them asynchronously. Delivery is at least once. Consumers must tolerate duplicate delivery; the outbox does not promise exactly-once effects.

## Persistence ownership

Core defines the shared OutboxMessage and InboxMessage records and maps them from BaseDbContext. Module contexts use their own database or schema. By default, EF migrations exclude these tables; OutboxTableInitializer provisions them for registered contexts at application startup using provider-aware, idempotent DDL. A context may opt into EF migration ownership with IncludeOutboxInMigrations; the startup initializer then skips that context.

This keeps the table lifecycle in Core infrastructure while each module owns its own persisted messages. It does not give Core ownership of module business data.

Outbox and inbox timestamps are UTC. PostgreSQL provisioning uses `timestamp with time zone`, matching the Npgsql model snapshots. The initializer creates missing tables; it does not silently rewrite existing timestamp columns, which require a reviewed module-owned migration if their types differ.

Provisioned identifiers follow the provider model: PostgreSQL uses lowercase snake case, SQL Server uses `OutboxMessages` / `InboxMessages`, and Oracle uses uppercase snake case. The initializer does not rename or delete legacy tables created under other names; reconcile existing persisted messages with a module-owned migration before relying on a renamed schema.

## Writing messages

BaseDbContext captures pending domain events before SaveChanges and adds their serialized messages to the same context. The database transaction therefore commits or rolls back the entity change and its outbox rows together.

Entity-change audit events follow a separate path through AuditableEntityInterceptor and are published after the owning transaction commits. Their central audit persistence is not a distributed transaction with the module database; the outbox provides redelivery where that path is configured.

## Dispatch and retries

OutboxProcessorJob scans registered contexts in batches of up to 50 messages and runs once per minute. It publishes integration events through the event bus and domain events through the domain-event publisher. Successful messages are marked processed. Failures store a bounded exception type and are retried up to five times before dead-letter handling.

The processor uses the configured distributed lock with a ten-minute lease. The current lock contract does not renew that lease or provide a fencing token, so it does not prove that stale workers can never overlap after a long pause. Physical crash recovery and multi-host exclusion require runtime verification.

## Provider support and evidence

OutboxTableInitializer contains provider-aware provisioning paths for PostgreSQL, SQL Server, and Oracle. The presence of those paths does not establish runtime parity. Each provider needs integration evidence for table provisioning, transaction behavior, retries, and redelivery.

The current delivery ledger and stage reports record the exact provider tests that ran. Do not infer provider support or completion from the shared Core abstraction alone.
