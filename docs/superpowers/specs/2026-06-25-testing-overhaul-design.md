# Architecture & Testing Overhaul Design Spec (Monolith & Microservices)

**Date**: 2026-06-25  
**Topic**: Enterprise-Grade Testing Overhaul utilizing Testcontainers, Respawn, xUnit, Playwright, and Automated CLI Scaffolding  

---

## 1. Executive Summary & Goals

This design spec establishes the absolute gold standard for backend and E2E testing in SCRIPE. We reject compromises like EF Core's InMemory provider or SQLite mocking, which hide relational database bugs, schema issues, and query failures. 

Instead, we introduce **Docker Testcontainers** to orchestrate real database instances dynamically, combined with **Respawn** for sub-millisecond database resets. We enforce a 100% unified multi-module testing architecture, integrate Playwright E2E suites with global authentication caching, and automate test generation via the `scripe-cli`.

---

## 2. Directory & Solution Architecture

To keep the codebase organized, we map tests 1:1 to modules under the `tests/` directory:

```
SCRIPE-Backend/
├── tests/
│   ├── TestCommon/                      # Shared Bogus fakers, NSubstitute helpers
│   ├── Core.Domain.Tests/               # Core domain layer logic
│   ├── Core.Application.Tests/          # Core CQRS behaviors and mapping
│   ├── Identity.Application.Tests/       # Identity module unit tests
│   ├── Entitlements.Application.Tests/   # Entitlements module unit tests
│   ├── Compliance.Application.Tests/     # [NEW] Compliance unit tests
│   ├── Marketplace.Application.Tests/    # [NEW] Marketplace unit tests
│   ├── Plugins.Application.Tests/        # [NEW] Plugins unit tests
│   └── API.IntegrationTests/            # Global integration tests (Controllers, middleware)
```

Each backend module test project will follow these guidelines:
1.  **Reference `TestCommon`**: To utilize shared mock builders and faked entities.
2.  **Namespace Mapping**: Match the namespaces of the tested components.

---

## 3. Real Database Integration Testing Standards (Testcontainers + Respawn)

We replace the current EF Core InMemory provider in `API.IntegrationTests` with **Testcontainers** and **Respawn**.

### A. Infrastructure Lifecycle Management (`DatabaseFixture.cs`)
To keep tests fast, a single database container instance is shared across the test collection. We manage its lifecycle using `IAsyncLifetime`.

```csharp
using Testcontainers.PostgreSql; // Or MsSql depending on default provider

public sealed class DatabaseFixture : IAsyncLifetime
{
    private readonly PostgreSqlContainer _dbContainer = new PostgreSqlBuilder()
        .WithDatabase("scripe_test")
        .WithUsername("postgres")
        .WithPassword("P@ssw0rd_Test")
        .Build();

    public string ConnectionString => _dbContainer.GetConnectionString();

    public Task InitializeAsync() => _dbContainer.StartAsync();

    public Task DisposeAsync() => _dbContainer.DisposeAsync().AsTask();
}
```

### B. Sub-Millisecond DB Reset with Respawn
Re-running database migrations or dropping tables between tests is too slow. Instead, we use **Respawn** to reset the tables back to a clean state after each test execution in milliseconds.

```csharp
public class BaseIntegrationTest : IAsyncLifetime
{
    private readonly DatabaseFixture _fixture;
    private Respawner? _respawner;

    public BaseIntegrationTest(DatabaseFixture fixture)
    {
        _fixture = fixture;
    }

    public async Task InitializeAsync()
    {
        _respawner = await Respawner.CreateAsync(_fixture.ConnectionString, new RespawnerOptions
        {
            DbAdapter = DbAdapter.Postgres,
            TablesToIgnore = new[] { "__EFMigrationsHistory" }
        });
    }

    public async Task DisposeAsync()
    {
        if (_respawner != null)
        {
            await _respawner.ResetAsync(_fixture.ConnectionString);
        }
    }
}
```

---

## 4. CQRS Handler Unit Testing Standards

Every CQRS command or query handler will be tested using the **Arrange-Act-Assert** pattern.

### Requirements:
1.  **Strict Mocking**: All repositories, units of work, and external integrations (e.g., mail, gateways) must be mocked using `NSubstitute`.
2.  **Explicit Verification**: Assert handler success or failure through `FluentAssertions` on `Result<T>` values. Verify repository and unit of work invocations using `Received()`.
3.  **Data Isolation**: Ensure all tests create fresh mock/service instances.

---

## 5. E2E (Playwright) Testing Standards

E2E tests will run in an isolated environment against live frontend and backend servers.

### Standards:
1.  **Auth State Reusability**: Login once using a setup test and export context to a cache file `playwright/.auth/user.json`. Reuse this state for all authenticated tests.
2.  **Database Baseline**: Seed the DB with a known state before E2E tests are executed.
3.  **Selectors**: Standardize on using `data-testid` attributes instead of raw CSS selectors.

---

## 6. CLI Tool Testing Integration

We update `scripe-cli` to handle tests automatically:

### 1. `scripe new-module <Name>` Updates
*   Create `{ModuleName}.Application.Tests` project.
*   Generate `.csproj` containing correct references.
*   Link the test project to the main `SCRIPE-Backend.sln`.

### 2. `scripe new-feature <Module> <Entity>` Updates
*   Scaffold `Create{Entity}CommandHandlerTests.cs` and `Update{Entity}CommandHandlerTests.cs` under the corresponding command directory of the module test project.

---

## 7. CI Pipeline and Metrics Gate

*   **Gatekeeper Command**: `scripe check` will execute linting, format verification, backend tests with `coverlet.collector` coverage output, Vitest frontend tests, and Playwright E2E suites.
*   **Threshold**: Fail build if backend CQRS handlers/Entities coverage falls below **80%**.
