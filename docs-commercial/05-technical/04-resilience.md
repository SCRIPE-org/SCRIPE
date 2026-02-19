# Resilience & Fault Tolerance

> Production-grade resilience using Polly v8 for retry, circuit breaker, and timeout policies.

---

## Resilience Pipeline

```mermaid
graph TB
    REQ[External Service Call] --> TIMEOUT[Timeout Policy<br/>30s max wait]
    TIMEOUT --> CB[Circuit Breaker<br/>5 failures → 30s break]
    CB --> RETRY[Retry Policy<br/>3 attempts, exponential backoff]
    RETRY --> SERVICE[External Service<br/>Email, Webhook, Storage]
    
    RETRY -->|All retries failed| FALLBACK[Fallback<br/>Queue for later / return cached]
```

## Policy Types

### Retry Policy

```
Attempt 1: Immediate
Attempt 2: Wait ~1 second (+ random jitter)
Attempt 3: Wait ~2 seconds (+ random jitter)
All failed → propagate error
```

**Jitter** prevents the "thundering herd" — when a service recovers, all clients don't retry at the exact same moment.

### Circuit Breaker

```mermaid
stateDiagram-v2
    [*] --> Closed: Normal operation
    Closed --> Open: 5 failures in 30s
    Open --> HalfOpen: After 30s cooldown
    HalfOpen --> Closed: Test request succeeds
    HalfOpen --> Open: Test request fails
```

| State | Behavior | Duration |
|-------|----------|----------|
| **Closed** | All requests pass through | Normal |
| **Open** | All requests fail immediately (fast fail) | 30 seconds |
| **Half-Open** | One test request allowed | Until result |

### Timeout Policy

| Service | Timeout |
|---------|---------|
| External API calls | 30 seconds |
| Email sending | 15 seconds |
| Webhook delivery | 10 seconds |
| Database queries | 30 seconds |

## Per-Service Resilience

| Service | Retry | Circuit Breaker | Timeout | Fallback |
|---------|-------|----------------|---------|---------|
| **SMTP Email** | 3 retries | 5 failures → 30s break | 15s | Queue for Hangfire |
| **Webhook Delivery** | 5 retries | 10 failures → 60s break | 10s | Log failed delivery |
| **Blob Storage** | 3 retries | 5 failures → 30s break | 30s | Return error |
| **Redis Cache** | 2 retries | 3 failures → 15s break | 5s | Fall back to in-memory |

## Resilience Benefits

| Without Resilience | With NEXORA Resilience |
|-------------------|----------------------|
| SMTP server down → app crash | Queue emails, retry later |
| Webhook timeout → request hangs | Fast-fail after 10s, log delivery |
| Redis down → cache errors everywhere | Fall back to in-memory cache |
| Brief network blip → 500 errors | Automatic retry with jitter |
| Long outage → all requests fail | Circuit breaker fast-fails, reduces load |

## Monitoring

Failed resilience operations are logged with structured data:

```json
{
  "event": "CircuitBreakerOpened",
  "service": "SmtpEmailSender",
  "failureCount": 5,
  "breakDuration": "00:00:30",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

Health check endpoints report circuit breaker states at `/health/ready`.
