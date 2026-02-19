# Resilience & Reliability

## Built-In Resilience

NEXORA includes production-grade resilience patterns for reliable operation:

### Retry Policies
External service calls (email, webhooks, storage) automatically retry on failure:
- 3 retry attempts with exponential backoff
- 2s → 4s → 8s delay between retries
- Logged for observability

### Circuit Breaker
If an external service repeatedly fails, the circuit breaker opens to prevent cascading failures:
- 5 consecutive failures → circuit opens for 30 seconds
- Requests immediately fail-fast during open state
- Automatic recovery probe after timeout

### Saga Orchestration
Multi-step operations use the Saga pattern with compensating actions:
- Each step has a rollback action
- If step 3 fails, steps 2 and 1 are automatically compensated
- Ensures data consistency across complex operations

## High Availability

| Component | HA Strategy |
|-----------|------------|
| API Servers | Multiple instances behind load balancer |
| Database | Provider-native replication (AlwaysOn, RAC, Streaming) |
| Cache | Redis Sentinel / Cluster |
| File Storage | Cloud provider durability (11 nines) |
| Background Jobs | Hangfire with distributed locking |
