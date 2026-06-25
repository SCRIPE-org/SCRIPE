# Enterprise-Grade Testing & Automation Design Spec

**Date**: 2026-06-25  
**Topic**: High-Fidelity Testcontainers Integration, Respawn Database Cleansing, Multi-Module Test Scaffolding, Parallelized E2E Testing, and CLI Code Generation  

---

## 1. Executive Summary & Philosophy

This specification defines the ultimate testing architecture for the SCRIPE modular monolith/microservices platform. 

### Core Testing Pillars:
1.  **High-Fidelity DB Integration (No SQLite Mismatch)**: We abandon standard "InMemory" and SQLite providers for backend integration tests. Because SCRIPE supports SQL Server, PostgreSQL, and Oracle in production, integration tests must run against real database engines via **Testcontainers**. This catches EF Core query translation issues, unique constraints, and schema migration failures.
2.  **Deterministic Isolation with Respawn**: Instead of destroying and recreating databases (which takes seconds), we use **Respawn** to reset the database state (truncating mutable tables while keeping migrations and seed metadata) between tests in milliseconds.
3.  **Unified Modular Coverage**: All 5 core backend modules (`Identity`, `Entitlements`, `Compliance`, `Marketplace`, and `Plugins`) will have dedicated test suites mapping 1:1 to their source code namespaces.
4.  **Optimized E2E Parallelization**: E2E tests run in parallel by assigning an isolated logical database/schema to each Playwright worker to prevent state collisions.

---

## 2. Directory & Architecture Mapping

Backend test projects live under `tests/` and mirror the core layers and modules:

```
SCRIPE-Backend/
├── tests/
│   ├── TestCommon/                      # Shared Bogus fakers, NSubstitute helpers
│   ├── Core.Domain.Tests/               # Core domain business rule tests
│   ├── Core.Application.Tests/          # Core CQRS behaviors and mapping profiles
│   ├── Identity.Application.Tests/       # Identity module unit & spec tests
│   ├── Entitlements.Application.Tests/   # Entitlements module unit & spec tests
│   ├── Compliance.Application.Tests/     # [NEW] Compliance unit & spec tests
│   ├── Marketplace.Application.Tests/    # [NEW] Marketplace unit & spec tests
│   ├── Plugins.Application.Tests/        # [NEW] Plugins unit & spec tests
│   └── API.IntegrationTests/            # Global API, route, middleware & behavior tests
```

---

## 3. SQLite vs. Testcontainers: The Enterprise Standard

To guarantee reliability, we replace InMemory/SQLite mocks with **Testcontainers** for all SQL provider options configured in `appsettings.json`.

```
                    +------------------------------------+
                    |       IntegrationTestFactory       |
                    | (Inherits WebApplicationFactory)  |
                    +-----------------+------------------+
                                      |
                                      v
                    +------------------------------------+
                    |        PostgreSqlContainer         |
                    |    (Spun up once per test run)     |
                    +-----------------+------------------+
                                      |
                                      v
                    +------------------------------------+
                    |              Respawner             |
                    |   (Reset database between tests)   |
                    +------------------------------------+
```

### Setup Pattern: `IntegrationTestFactory.cs`
The container is spun up once per test collection. The database state is wiped before/after each test run via `Respawner`.

```csharp
public class IntegrationTestFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly PostgreSqlContainer _dbContainer = new PostgreSqlBuilder()
        .WithImage("postgres:16-alpine")
        .Build();

    private Respawner? _respawner;
    private DbConnection? _dbConnection;

    public async Task InitializeAsync()
    {
        // 1. Start Docker Container
        await _dbContainer.StartAsync();

        // 2. Override connection string and apply migrations
        _dbConnection = new NpgsqlConnection(_dbContainer.GetConnectionString());
        await _dbConnection.OpenAsync();

        var options = new DbContextOptionsBuilder<IdentityDbContext>()
            .UseNpgsql(_dbConnection)
            .Options;

        using var context = new IdentityDbContext(options);
        await context.Database.MigrateAsync();

        // 3. Initialize Respawner
        _respawner = await Respawner.CreateAsync(_dbConnection, new RespawnerOptions
        {
            DbAdapter = DbAdapter.Postgres,
            TablesToIgnore = ["__EFMigrationsHistory"]
        });
    }

    public async Task ResetDatabaseAsync()
    {
        if (_respawner != null && _dbConnection != null)
        {
            await _respawner.ResetAsync(_dbConnection);
        }
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureTestServices(services =>
        {
            // Override real DB connections with container connection string
            services.RemoveAll(typeof(DbContextOptions<IdentityDbContext>));
            services.AddDbContext<IdentityDbContext>(options =>
                options.UseNpgsql(_dbContainer.GetConnectionString()));
        });
    }

    public new async Task DisposeAsync() => await _dbContainer.DisposeAsync();
}
```

---

## 4. Test Isolation Base Class

To ensure a clean slate, all database-access tests inherit from a base integration class:

```csharp
[Collection(nameof(DatabaseTestCollection))]
public abstract class BaseIntegrationTest : IAsyncLifetime
{
    private readonly IntegrationTestFactory _factory;

    protected BaseIntegrationTest(IntegrationTestFactory factory)
    {
        _factory = factory;
    }

    public Task InitializeAsync() => Task.CompletedTask;

    public async Task DisposeAsync()
    {
        await _factory.ResetDatabaseAsync(); // Wipes data in ms
    }
}
```

---

## 5. Playwright E2E Parallelization Strategy

To scale E2E testing without database race conditions:
1.  **Multi-Tenant Isolation**: E2E tests run against separate created Tenants. Because the database isolates data by `TenantId`, parallel workers will execute checks in isolated tenant accounts without cross-talk.
2.  **Cached Auth State**: Use Playwright's `storageState` to log in once during `globalSetup` and save session credentials to `playwright/.auth/user.json`.
3.  **Deterministic Test IDs**: Frontends will strictly enforce `data-testid` on interactive elements to decoupling selectors from visual/layout changes.

---

## 6. CLI Testing Automation (`scripe-cli`)

We integrate testing into the CLI commands to enforce quality from day one:

### 1. `scripe new-module <Name>`
When bootstrapping a module, the CLI will:
*   Scaffold `tests/{Name}.Application.Tests/{Name}.Application.Tests.csproj`.
*   Establish directory layouts (`Commands`, `Queries`, `Domain`).
*   Reference the module projects and `TestCommon`.
*   Link the project file to `SCRIPE-Backend.sln`.

### 2. `scripe new-feature <Module> <Entity>`
When generating a feature, the CLI will generate test files:
*   `Create{Entity}CommandHandlerTests.cs`
*   `Update{Entity}CommandHandlerTests.cs`
*   Stub tests verify validation logic and database persistence under the `Arrange-Act-Assert` pattern.

---

## 7. Quality Gate (CI/CD)

*   **Gate Command**: `scripe check` is the pre-push quality gate.
*   **Gate Thresholds**:
    *   **Unit Coverage**: Handlers and Domain entities must hit **80%+**.
    *   **Linting**: Strict 0 format/lint violations.
    *   **Arch Check**: 0 architecture reference violations (monolith integrity check).

