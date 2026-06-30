# SCRIPE Microservices Readiness and Config-Driven Runtime

## /goal

This document defines the architecture, configuration, and runtime behaviors that make the SCRIPE platform **microservices-ready**. 

### What "Microservices-Ready" Means for SCRIPE
For SCRIPE, being microservices-ready means that any of its business modules (Identity, Entitlements, Compliance, Plugins, Marketplace) can be deployed and run as **completely independent, isolated operating system processes** (e.g., in Docker containers) without requiring any changes to the application source code. 

To achieve this, the following conditions must be met:
1. **Network Independence**: Services communicate asynchronously using a distributed message broker (RabbitMQ) or synchronously via HTTP routed through an API Gateway, rather than relying on in-process memory-sharing or direct assembly references.
2. **Database Isolation**: Each service connects exclusively to its own database schema. No cross-database joins or cross-context transactions are allowed. Cross-module database consistency is maintained via the Outbox pattern.
3. **Authentication Autonomy**: Non-Identity services can validate incoming JSON Web Tokens (JWT) locally using cryptographic signatures and shared configuration, without needing to make database queries or network calls to the Identity module.
4. **Task/Job Isolation**: Background workers and recurring jobs are filtered dynamically so that a process only runs the background jobs of the modules it actually owns. The API Gateway runs zero background jobs.

### What "Config-Driven Deployment Mode" Means
It means that the transition between different deployment topologies is controlled **strictly through configuration files (`appsettings.json`) and environment variables (`MODULE_NAME`, `ASPNETCORE_ENVIRONMENT`)**, with zero code recompilation. The platform supports four distinct runtime modes:
* **Monolith**: A single process hosting all modules, sharing a database (optional), using in-process event delivery.
* **Server Role**: A composed process hosting a selected subset of modules (e.g., a composite Identity + Entitlements role for auth and billing).
* **Gateway**: A pure reverse proxy (YARP) routing traffic to downstream services, exposing no business controllers and running no background jobs.
* **Microservice**: An isolated process hosting exactly one business module, communicating via MassTransit/RabbitMQ.

---

## 1. Deployment Mode Architecture

The deployment topology of a SCRIPE process is determined at startup by the `Architecture:Mode` configuration and the `MODULE_NAME` environment variable.

```mermaid
flowchart TD
    Env[MODULE_NAME Env Var] -->|Empty / Unset| Mono[Monolith Mode]
    Env -->|Gateway| Gate[Gateway Mode]
    Env -->|Identity / Entitlements / etc.| ModeCheck{Architecture:Mode}
    ModeCheck -->|Monolith| Role[Server Role Mode]
    ModeCheck -->|Microservice| SingleCheck{Single vs. Composed}
    SingleCheck -->|Multiple Services in Role| Role
    SingleCheck -->|Single Service in Role| Micro[Microservice Mode]
```

### Configuration Matrix

| Mode | `Architecture:Mode` | `MODULE_NAME` | Loaded Modules | Event Bus | Background Jobs |
|---|---|---|---|---|---|
| **Monolith** | `Monolith` | *Empty* | All | InProcess | All |
| **Server Role** | `Monolith` or `Microservice` | `Identity` (or other composite) | Selected (e.g., Identity + Entitlements) | InProcess / RabbitMQ | Selected |
| **Gateway** | `Microservice` | `Gateway` | None (YARP only) | None | None |
| **Microservice** | `Microservice` | `Compliance` (or other single) | One (e.g., Compliance) | RabbitMQ | Module-specific |

---

## 2. Distributed Event Bus (RabbitMQ & MassTransit)

To support true microservices, the placeholder `RabbitMqEventBus` has been replaced with a production-ready **MassTransit** integration over **RabbitMQ**.

### Polymorphic Generic Consumer Bridging
Since SCRIPE uses AstraFlow (a MediatR-based mediator) for local module communication, we bridge distributed RabbitMQ messages into the local process using a generic MassTransit consumer:

```csharp
public class IntegrationEventConsumer<TEvent> : IConsumer<TEvent>
    where TEvent : class, IIntegrationEvent
{
    private readonly IPublisher _publisher;

    public IntegrationEventConsumer(IPublisher publisher)
    {
        _publisher = publisher;
    }

    public async Task Consume(ConsumeContext<TEvent> context)
    {
        // Wrap the RabbitMQ message in an AstraFlow notification and publish it locally
        var notification = new IntegrationEventNotification<TEvent>(context.Message);
        await _publisher.Publish(notification, context.CancellationToken);
    }
}
```

At startup, the DI container scans all loaded and local bin directory assemblies for any types implementing `IIntegrationEvent` and dynamically registers this consumer for each type:

```csharp
var integrationEventTypes = assemblies
    .SelectMany(a => a.GetTypes())
    .Where(t => typeof(IIntegrationEvent).IsAssignableFrom(t) && !t.IsInterface && !t.IsAbstract && t != typeof(IntegrationEvent))
    .ToList();

foreach (var eventType in integrationEventTypes)
{
    var consumerType = typeof(IntegrationEventConsumer<>).MakeGenericType(eventType);
    x.AddConsumer(consumerType);
}
```

### Queue Isolation (Anti-Stealing)
In a microservices deployment, multiple independent services might want to consume the same event type (e.g., `TenantCreatedEvent` consumed by both `Entitlements` and `Compliance`). If they shared a queue, RabbitMQ would round-robin the messages, causing one service to steal events from the other.

To prevent this, we configure MassTransit to prefix all queue names with the active `MODULE_NAME` (or `monolith` if running as a monolith):

```csharp
x.UsingRabbitMq((context, cfg) =>
{
    cfg.Host(options.RabbitMqHost, "/", h => { ... });
    
    // e.g., identity-integration-event-consumer-tenant-created
    cfg.ConfigureEndpoints(context, new KebabCaseEndpointNameFormatter(prefix, false));
});
```

---

## 3. Localized JWT Authentication (Auth Autonomy)

Previously, JWT authentication was configured entirely inside `Identity.Infrastructure`, meaning non-Identity services could not validate tokens. We have decoupled this:

1. **Core JWT Validation**: Registered at the `Core.Infrastructure` level. It configures the JWT Bearer authentication scheme, validates the cryptographic signature using the shared `Jwt:Secret`, and verifies the issuer, audience, and lifetime. Non-Identity services use this to authenticate requests with **zero database or network calls**.
2. **Identity DB Validation**: The `Identity` module extends this configuration by hooking into the `OnTokenValidated` event. If the `Identity` module is active in the current process, it queries the database to ensure the user/admin still exists and is active, preventing revoked or deleted tokens from being accepted.

```csharp
// Inside Identity.Infrastructure/DependencyInjection.cs
services.Configure<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme, options =>
{
    options.Events ??= new JwtBearerEvents();
    options.Events.OnTokenValidated = async context =>
    {
        // Query IdentityDbContext to verify user status...
    };
});
```

---

## 4. Background Job Filtering and Guards

Running background jobs (like soft-delete cleanups or billing reconciliations) in incorrect process roles can cause database locks, duplicate execution, or crashes due to missing services. We have implemented two layers of guards:

### 1. `JobOwnershipAttribute`
Developers annotate background jobs to declare which modules they belong to:

```csharp
[JobOwnership("Identity")]
public class AuthSessionCleanupJob : IAutoRegisteredJob { ... }

[JobOwnership("Entitlements")]
public class SubscriptionReconciliationJob : IAutoRegisteredJob { ... }
```

### 2. Dynamic Discovery Filtering
During job registration (for both Hangfire/Quartz and the native in-memory timer loop), the system filters out any jobs whose ownership does not match the active module services loaded by the current `MODULE_NAME` role:

```csharp
return scope.ServiceProvider
    .GetServices<IAutoRegisteredJob>()
    .Where(job =>
    {
        var ownership = job.GetType().GetCustomAttribute<JobOwnershipAttribute>();
        if (ownership == null) return true; // Core jobs (like Outbox) run everywhere
        if (isMonolith) return true;        // Monolith runs all jobs
        
        // Run only if the active server role loads the owner module
        return ownership.AllowedModules.Any(m => dynamicModule.Equals(m, StringComparison.OrdinalIgnoreCase));
    });
```

* **Gateway Guard**: If `MODULE_NAME=Gateway`, the discovery immediately returns an empty list, ensuring the gateway runs **zero background jobs**.

---

## 5. Database Isolation and the Outbox Pattern

SCRIPE supports two database modes:
* **Single**: All modules share a single database and connection string.
* **Multi**: Each module has its own connection string under `Database:Modules:{ModuleName}`.

### Outbox Table Initialization
In `Multi` database mode, modules that do not run Identity's migrations still need `OutboxMessages` and `InboxMessages` tables in their isolated databases. 

The `OutboxTableInitializer` (a startup `IHostedService`) scans the `OutboxContextRegistry` and executes provider-aware, idempotent SQL at startup to ensure these tables exist in every registered DbContext's database:

```csharp
// e.g. For SQL Server:
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='OutboxMessages' AND xtype='U')
CREATE TABLE OutboxMessages (
    Id UNIQUEIDENTIFIER PRIMARY KEY,
    Type NVARCHAR(500) NOT NULL,
    Content NVARCHAR(MAX) NOT NULL,
    OccurredOn DATETIME2 NOT NULL,
    ProcessedOn DATETIME2 NULL,
    Error NVARCHAR(MAX) NULL,
    RetryCount INT NOT NULL
);
```

This ensures the Outbox pattern works immediately upon spinning up any isolated microservice database.

---

## 6. API Gateway Routing (YARP)

When running in `Microservice` or `Gateway` mode, the YARP reverse proxy is activated on the gateway host. It reads downstream routing targets from the `ServiceDiscovery:Services` configuration block:

```json
"ServiceDiscovery": {
  "Services": {
    "Identity": "http://identity-service:8080",
    "Entitlements": "http://entitlements-service:8080"
  }
}
```

The gateway exposes no business controllers itself, acting as a pure routing and SSL-termination layer.

---

## 7. Verified Code and Test Results

We have verified these changes by running the full suite of runtime architecture tests in `RuntimeArchitectureTests.cs`:

* **`RabbitMqEventBus_UsesMassTransitPublishEndpoint`**: Passes. Confirms that `RabbitMqEventBus` no longer silently falls back to in-process and instead publishes to RabbitMQ via MassTransit's `IPublishEndpoint`.
* **`CoreJwtAuth_IsAvailableForNonIdentityServices`**: Passes. Confirms that non-Identity services have JWT authentication registered and can validate tokens locally.
* **`GatewayMode_DiscoversZeroBackgroundJobs`**: Passes. Confirms that the API Gateway runs zero background jobs.
* **`MicroserviceMode_FiltersUnownedBackgroundJobs`**: Passes. Confirms that a microservice only loads and schedules background jobs belonging to its active module.
* **`DeploymentModeValidator_GatewayWithoutServiceDiscovery_Throws`**: Passes. Confirms that the gateway fails fast at startup if downstream service discovery mappings are missing.
* **`FeatureFlags_DoNotDeclareMissingBusinessModules`**: Passes. Confirms that non-existent modules (CRM, HRMS, etc.) have been removed from the configuration.

---

## 8. Microservices Roadmap

While SCRIPE is now fully code-ready for microservices, the following steps are recommended for production deployments:

1. **Distributed Tracing**: Configure the OpenTelemetry OTLP exporter to send traces from all services to a central APM (like Jaeger or Zipkin).
2. **Kubernetes Helm Charts**: Package the docker-compose topology into Helm charts for deployment on Kubernetes, including horizontal pod autoscaling (HPA) for high-traffic services like `Identity` and `Entitlements`.
3. **Secrets Management**: Replace the plain-text secrets in `appsettings.json` with references to a secure vault (like HashiCorp Vault or Azure Key Vault) in production.
