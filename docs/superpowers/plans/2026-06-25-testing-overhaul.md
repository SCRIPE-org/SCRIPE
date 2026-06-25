# Backend & E2E Testing Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Establish a premium, highly scalable testing pipeline for SCRIPE utilizing Testcontainers, Respawn, standardized unit tests, and automated CLI scaffolding.

**Architecture:** We will replace InMemory database mocks with Testcontainers (PostgreSQL) running real schemas and using Respawn for instant resets. We will scaffold missing test suites for Compliance, Marketplace, and Plugins, and integrate automated test scaffolding into the `scripe-cli`.

**Tech Stack:** xUnit, Testcontainers, Respawn, FluentAssertions, Playwright, Vitest.

## Global Constraints
- Target Framework: .NET 10 (`net10.0`)
- Minimum backend CQRS coverage threshold: 80%
- Playwright E2E tests must share authenticated context using `playwright/.auth/user.json`
- No direct database writes in application code (use AstraFlow pipelines and unit of work)

---

### Task 1: Infrastructure Setup (Testcontainers & Respawn)

**Files:**
- Modify: `SCRIPE-Backend/tests/API.IntegrationTests/API.IntegrationTests.csproj` (Add PackageReferences)
- Modify: `SCRIPE-Backend/tests/API.IntegrationTests/TestWebApplicationFactory.cs`
- Create: `SCRIPE-Backend/tests/API.IntegrationTests/BaseIntegrationTest.cs`

**Interfaces:**
- Consumes: `IdentityDbContext` and configuration models.
- Produces: `BaseIntegrationTest` class which automatically resets database states before/after each test runs.

- [ ] **Step 1: Update API.IntegrationTests.csproj with required dependencies**
  Modify [API.IntegrationTests.csproj](file:///D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/API.IntegrationTests/API.IntegrationTests.csproj) to include `Testcontainers.PostgreSql` and `Respawn` packages:
  ```xml
  <PackageReference Include="Testcontainers.PostgreSql" Version="3.10.0" />
  <PackageReference Include="Respawn" Version="6.2.1" />
  ```
- [ ] **Step 2: Re-architect TestWebApplicationFactory to start Postgres container**
  Rewrite [TestWebApplicationFactory.cs](file:///D:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/API.IntegrationTests/TestWebApplicationFactory.cs) to manage container lifetime using `IAsyncLifetime`:
  ```csharp
  using Testcontainers.PostgreSql;
  using Microsoft.AspNetCore.Hosting;
  using Microsoft.AspNetCore.Mvc.Testing;
  using Microsoft.EntityFrameworkCore;
  using Microsoft.Extensions.DependencyInjection;
  using Identity.Infrastructure.Persistence;

  namespace API.IntegrationTests;

  public class TestWebApplicationFactory : WebApplicationFactory<Program>, IAsyncLifetime
  {
      private readonly PostgreSqlContainer _dbContainer = new PostgreSqlBuilder()
          .WithDatabase("scripe_test")
          .Build();

      public string ConnectionString => _dbContainer.GetConnectionString();

      public async Task InitializeAsync() => await _dbContainer.StartAsync();

      protected override void ConfigureWebHost(IWebHostBuilder builder)
      {
          builder.ConfigureServices(services =>
          {
              var descriptor = services.SingleOrDefault(d => d.ServiceType == typeof(DbContextOptions<IdentityDbContext>));
              if (descriptor != null) services.Remove(descriptor);

              services.AddDbContext<IdentityDbContext>(options =>
              {
                  options.UseNpgsql(_dbContainer.GetConnectionString());
              });

              var sp = services.BuildServiceProvider();
              using var scope = sp.CreateScope();
              var db = scope.ServiceProvider.GetRequiredService<IdentityDbContext>();
              db.Database.EnsureCreated();
          });
          builder.UseEnvironment("Testing");
      }

      public new async Task DisposeAsync() => await _dbContainer.DisposeAsync().AsTask();
  }
  ```
- [ ] **Step 3: Create BaseIntegrationTest using Respawn to clear tables**
  Create `SCRIPE-Backend/tests/API.IntegrationTests/BaseIntegrationTest.cs` to reset the database in milliseconds between test classes:
  ```csharp
  using Respawn;
  using Respawn.Graph;
  using Xunit;

  namespace API.IntegrationTests;

  [Collection("DatabaseCollection")]
  public abstract class BaseIntegrationTest : IAsyncLifetime
  {
      protected readonly TestWebApplicationFactory Factory;
      protected readonly HttpClient Client;
      private Respawner? _respawner;

      protected BaseIntegrationTest(TestWebApplicationFactory factory)
      {
          Factory = factory;
          Client = factory.CreateClient();
      }

      public async Task InitializeAsync()
      {
          _respawner = await Respawner.CreateAsync(Factory.ConnectionString, new RespawnerOptions
          {
              DbAdapter = DbAdapter.Postgres,
              TablesToIgnore = new Table[] { "__EFMigrationsHistory" }
          });
      }

      public async Task DisposeAsync()
      {
          if (_respawner != null)
          {
              await _respawner.ResetAsync(Factory.ConnectionString);
          }
      }
  }

  [CollectionDefinition("DatabaseCollection")]
  public class DatabaseCollection : ICollectionFixture<TestWebApplicationFactory> { }
  ```
- [ ] **Step 4: Verify integration tests compile and run**
  Run: `dotnet test --project SCRIPE-Backend/tests/API.IntegrationTests`
  Expected: All integration tests pass.

---

### Task 2: Scaffold Missing Module Test Projects

**Files:**
- Create: `SCRIPE-Backend/tests/Compliance.Application.Tests/Compliance.Application.Tests.csproj`
- Create: `SCRIPE-Backend/tests/Marketplace.Application.Tests/Marketplace.Application.Tests.csproj`
- Create: `SCRIPE-Backend/tests/Plugins.Application.Tests/Plugins.Application.Tests.csproj`
- Modify: `SCRIPE-Backend/SCRIPE-Backend.sln`

- [ ] **Step 1: Create project files with correct dependencies**
  Scaffold the three test projects under `tests/` with target framework `net10.0` referencing `TestCommon` and the target module's application project.
- [ ] **Step 2: Add the test projects to the solution**
  Run `dotnet sln SCRIPE-Backend/SCRIPE-Backend.sln add` commands to register all new test projects in the main solution.
- [ ] **Step 3: Verify the full solution compiles**
  Run: `dotnet build SCRIPE-Backend/SCRIPE-Backend.sln`
  Expected: 0 compilation errors.

---

### Task 3: CLI Testing Scaffolding Support

**Files:**
- Modify: `tools/scripe-cli/src/generators/backend/module-generator.ts`
- Modify: `tools/scripe-cli/src/generators/backend/feature-generator.ts`

- [ ] **Step 1: Update module generator to bootstrap tests**
  Modify `module-generator.ts` to automatically create a `{ModuleName}.Application.Tests` project directory, copy the template `.csproj` referencing `TestCommon`, and invoke `dotnet sln` to register it into the solution file.
- [ ] **Step 2: Update feature generator to scaffold handler tests**
  Modify `feature-generator.ts` to generate `Create{Entity}CommandHandlerTests.cs` and `Update{Entity}CommandHandlerTests.cs` using NSubstitute mocks whenever a feature is created.
- [ ] **Step 3: Run dry-run features using the CLI to verify template output**
  Run: `scripe new-feature Identity TestFeature -p "Title:string" --dry-run`
  Expected: Console logs show generating `CreateTestFeatureCommandHandlerTests.cs` and `UpdateTestFeatureCommandHandlerTests.cs`.

---

### Task 4: CI Quality Gate Configuration

**Files:**
- Modify: `tools/scripe-cli/src/commands/run-tests.ts`
- Modify: `tools/scripe-cli/src/commands/check.ts`

- [ ] **Step 1: Enforce Coverlet code coverage during check runs**
  Modify `run-tests.ts` to append coverage flags to the test command:
  `dotnet test /p:CollectCoverage=true /p:CoverletOutputFormat=cobertura`
- [ ] **Step 2: Add validation threshold logic to `check.ts`**
  Modify the `scripe check` logic to parse the generated coverage XML reports and exit with a code `1` if backend coverage falls below 80%.
- [ ] **Step 3: Verify code checks pass**
  Run: `scripe check`
  Expected: Full build, lint, and test pass with coverage statistics logged.
