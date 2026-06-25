# Architecture & Testing Overhaul Design Spec (Monolith & Microservices)

**Date**: 2026-06-25  
**Topic**: Unified Backend & E2E Testing Standards, SQLite Integration, Multi-Module Coverage, and CLI Scaffolding  

---

## 1. Executive Summary & Goals

This design spec outlines the strategy to establish the most robust, high-fidelity testing suite in the project's history. We will transition our backend integration testing to use real relational engines (SQLite in-memory), ensure all 5 core modules (`Identity`, `Entitlements`, `Compliance`, `Marketplace`, and `Plugins`) have full test projects, standardize E2E testing using Playwright with optimized auth sharing, and automate test scaffolding via the `scripe-cli`.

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
2.  **Namespace Mapping**: Match the namespaces of the tested components (e.g., namespace `Identity.Application.Tests.Commands.Admin` for tests targeting namespace `Identity.Application.Commands.Admin`).

---

## 3. SQLite In-Memory Integration Standards

We replace the current EF Core InMemory provider in `API.IntegrationTests` with SQLite in-memory.

### SQLite Connection & Lifetime Management
SQLite database exists only as long as its connection is open. To prevent the database schema from being dropped between test runs:
*   We initialize a single `SqliteConnection` at the `WebApplicationFactory` class level and keep it open.
*   We use EF Core's `EnsureCreated()` to construct tables, indexes, and constraints.

```csharp
public class TestWebApplicationFactory : WebApplicationFactory<Program>
{
    private readonly SqliteConnection _sqliteConnection;

    public TestWebApplicationFactory()
    {
        _sqliteConnection = new SqliteConnection("DataSource=:memory:");
        _sqliteConnection.Open();
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureServices(services =>
        {
            // Remove existing DbContext registrations
            var descriptor = services.SingleOrDefault(d => d.ServiceType == typeof(DbContextOptions<IdentityDbContext>));
            if (descriptor != null) services.Remove(descriptor);

            // Add SQLite
            services.AddDbContext<IdentityDbContext>(options =>
            {
                options.UseSqlite(_sqliteConnection);
            });

            // Re-seed metadata/permissions
            var sp = services.BuildServiceProvider();
            using var scope = sp.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<IdentityDbContext>();
            db.Database.EnsureCreated();
        });
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        _sqliteConnection.Dispose();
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
