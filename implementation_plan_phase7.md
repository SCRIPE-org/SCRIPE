# Phase 7: Testing Infrastructure

> **Effort**: ~4 days · **Priority**: 🟡 High
>
> *Goal: Build a comprehensive, CI-ready testing infrastructure for both backend and frontend that catches bugs before they ship.*

---

## Master Dashboard

| Layer | Projects | Coverage Target | Status |
|-------|----------|----------------|--------|
| Backend Unit Tests | 4 test projects | 80-90% | ⬜ |
| Backend Integration Tests | 1 test project | 80% | ⬜ |
| Frontend Unit Tests | Vitest (existing) | 70% | ⬜ |
| Frontend E2E Tests | Playwright | 100% critical paths | ⬜ |
| Test Helpers | Builders + Fakers | — | ⬜ |
| CI Pipeline | GitHub Actions | — | ⬜ |

---

## Current State Analysis

### What Exists ✅

| Item | Location | Status |
|------|----------|--------|
| Vitest config | `NEXORA-Frontend/vitest.config.ts` | ✅ Configured (jsdom, v8 coverage, path aliases) |
| Vitest setup | `NEXORA-Frontend/vitest.setup.ts` | ✅ Next.js router mock, localStorage mock |
| @testing-library | `node_modules/@testing-library` | ✅ Installed |

### What's Missing ❌

| Item | Impact |
|------|--------|
| **Backend test projects** | Zero `.Tests.csproj` files in solution |
| **Frontend test files** | No `.test.ts` or `.spec.ts` files exist |
| **E2E framework** | No Playwright installed or configured |
| **Test data builders** | No `Builder` or `Faker` classes |
| **CI pipeline** | No GitHub Actions workflow for testing |

---

## Backend Test Architecture

### Solution Structure After Phase 7

```
NEXORA-Backend/
├── src/
│   ├── Core/
│   │   ├── Core.Domain/
│   │   ├── Core.Application/
│   │   └── Core.Infrastructure/
│   ├── Modules/
│   │   └── Identity/
│   │       ├── Identity.Domain/
│   │       ├── Identity.Application/
│   │       └── Identity.Infrastructure/
│   └── Host/
│       └── API/
│
└── tests/                              [NEW]
    ├── Core.Domain.Tests/              # Entity behavior, value objects
    ├── Core.Application.Tests/         # Pipeline behaviors, shared handlers
    ├── Identity.Application.Tests/     # Auth command/query handler tests
    ├── API.IntegrationTests/           # Full HTTP request tests
    └── TestCommon/                     # Shared builders, fakers, helpers
```

---

## P7.1 — Backend Unit Test Projects (~1.5 days)

### P7.1.1 `TestCommon` — Shared Test Utilities

> Class library referenced by all test projects.

#### [NEW] `tests/TestCommon/TestCommon.csproj`

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Bogus" Version="35.*" />
    <PackageReference Include="NSubstitute" Version="5.*" />
  </ItemGroup>
  <ItemGroup>
    <ProjectReference Include="..\..\src\Core\Core.Domain\Core.Domain.csproj" />
    <ProjectReference Include="..\..\src\Modules\Identity\Identity.Domain\Identity.Domain.csproj" />
  </ItemGroup>
</Project>
```

#### Key Files

| File | Purpose |
|------|---------|
| `Builders/AdminBuilder.cs` | `.WithEmail("x").WithRole("Admin").Build()` fluent builder |
| `Builders/UserBuilder.cs` | User entity builder with all properties |
| `Builders/TenantBuilder.cs` | Tenant entity builder |
| `Builders/RoleBuilder.cs` | Role + permissions builder |
| `Fakers/AdminFaker.cs` | Bogus-based random admin data |
| `Fakers/UserFaker.cs` | Bogus-based random user data |
| `Fakers/TenantFaker.cs` | Bogus-based random tenant data |
| `Helpers/ResultAssertions.cs` | Extension methods: `result.ShouldBeSuccess()`, `result.ShouldBeFailure(ErrorCodes.X)` |

#### Builder Pattern Example

```csharp
public class AdminBuilder
{
    private string _email = "admin@test.com";
    private string _firstName = "Test";
    private string _lastName = "Admin";
    private bool _isBlocked = false;
    private bool _twoFactorEnabled = false;
    private Guid _tenantId = Guid.NewGuid();

    public AdminBuilder WithEmail(string email) { _email = email; return this; }
    public AdminBuilder WithName(string first, string last) { _firstName = first; _lastName = last; return this; }
    public AdminBuilder Blocked() { _isBlocked = true; return this; }
    public AdminBuilder With2FA() { _twoFactorEnabled = true; return this; }
    public AdminBuilder InTenant(Guid id) { _tenantId = id; return this; }

    public Admin Build() => Admin.Create(
        _email, _firstName, _lastName, "hashed_pw", _tenantId
    );
}
```

#### Result Assertion Extensions

```csharp
public static class ResultAssertions
{
    public static void ShouldBeSuccess<T>(this Result<T> result)
    {
        Assert.True(result.IsSuccess, $"Expected Success but got Error: {result.Error?.Code}");
    }

    public static void ShouldBeFailure<T>(this Result<T> result, string expectedCode)
    {
        Assert.True(result.IsFailure, "Expected Failure but got Success");
        Assert.Equal(expectedCode, result.Error!.Code);
    }
}
```

---

### P7.1.2 `Core.Domain.Tests` — Entity Behavior Tests

#### [NEW] `tests/Core.Domain.Tests/Core.Domain.Tests.csproj`

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <IsPackable>false</IsPackable>
    <IsTestProject>true</IsTestProject>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Microsoft.NET.Test.Sdk" Version="17.*" />
    <PackageReference Include="xunit" Version="2.*" />
    <PackageReference Include="xunit.runner.visualstudio" Version="2.*" />
    <PackageReference Include="FluentAssertions" Version="7.*" />
    <PackageReference Include="coverlet.collector" Version="6.*" />
  </ItemGroup>
  <ItemGroup>
    <ProjectReference Include="..\..\src\Core\Core.Domain\Core.Domain.csproj" />
    <ProjectReference Include="..\TestCommon\TestCommon.csproj" />
  </ItemGroup>
</Project>
```

#### Test Categories (Coverage Target: 90%+)

| Test Class | What It Tests |
|-----------|---------------|
| `AuditableEntityTests.cs` | CreatedAt auto-set, UpdatedAt changes, soft delete behavior |
| `ValueObjectTests.cs` | Equality, hash codes, immutability |
| `ResultTests.cs` | Success/Failure creation, `.Map()`, `.Bind()`, error propagation |
| `ErrorTests.cs` | Error code creation, validation errors, not found errors |
| `SpecificationTests.cs` | And/Or/Not composition, expression evaluation |

---

### P7.1.3 `Core.Application.Tests` — Pipeline Behavior Tests

#### Test Categories (Coverage Target: 80%+)

| Test Class | What It Tests |
|-----------|---------------|
| `ValidationBehaviorTests.cs` | Invalid command → returns validation errors |
| `AuditBehaviorTests.cs` | Command execution creates audit trail |
| `UnhandledExceptionBehaviorTests.cs` | Exception → logs + returns 500 |
| `PerformanceBehaviorTests.cs` | Slow commands get logged |

#### Example: ValidationBehavior Test

```csharp
public class ValidationBehaviorTests
{
    [Fact]
    public async Task Handle_WithInvalidCommand_ReturnsValidationErrors()
    {
        // Arrange
        var validators = new List<IValidator<CreateAdminCommand>>
        {
            new CreateAdminCommandValidator(_localizer)
        };
        var behavior = new ValidationBehavior<CreateAdminCommand, Result<Guid>>(validators);
        var command = new CreateAdminCommand { Email = "" }; // invalid

        // Act
        var result = await behavior.Handle(command, () => Task.FromResult(Result.Success(Guid.NewGuid())), CancellationToken.None);

        // Assert
        result.ShouldBeFailure("VALIDATION_ERROR");
    }
}
```

---

### P7.1.4 `Identity.Application.Tests` — Auth Handler Tests

#### Test Categories (Coverage Target: 80%+)

| Test Class | What It Tests |
|-----------|---------------|
| `LoginCommandHandlerTests.cs` | Valid login, invalid creds, locked account, 2FA redirect |
| `Verify2FACommandHandlerTests.cs` | TOTP valid, TOTP invalid, backup code valid, backup code consumed |
| `RefreshTokenCommandHandlerTests.cs` | Valid refresh, expired token, revoked token |
| `CreateAdminCommandHandlerTests.cs` | Success, duplicate email, validator errors |
| `UpdateAdminCommandHandlerTests.cs` | Success, not found, concurrency |
| `DeleteAdminCommandHandlerTests.cs` | Soft delete, admin not found |
| `BlockAdminCommandHandlerTests.cs` | Block, unblock, self-block prevention |
| `ForgotPasswordCommandHandlerTests.cs` | Sends email, user not found (no error leak) |
| `ResetPasswordCommandHandlerTests.cs` | Valid token, expired token |
| `Enable2FACommandHandlerTests.cs` | Generates secret + backup codes |
| `ImpersonateCommandHandlerTests.cs` | Success, insufficient permission, audit trail |

#### Mocking Pattern

```csharp
public class LoginCommandHandlerTests
{
    private readonly IAdminRepository _adminRepo = Substitute.For<IAdminRepository>();
    private readonly ITokenService _tokenService = Substitute.For<ITokenService>();
    private readonly ITfaService _tfaService = Substitute.For<ITfaService>();
    private readonly ILocalizer _localizer = Substitute.For<ILocalizer>();
    private readonly IUnitOfWork _uow = Substitute.For<IUnitOfWork>();
    private readonly LoginCommandHandler _sut;

    public LoginCommandHandlerTests()
    {
        _sut = new LoginCommandHandler(
            _adminRepo, _tokenService, _tfaService, _localizer, _uow
        );
    }

    [Fact]
    public async Task Handle_ValidCredentials_ReturnsTokens()
    {
        // Arrange
        var admin = new AdminBuilder().WithEmail("admin@test.com").Build();
        _adminRepo.GetByEmailAsync("admin@test.com").Returns(admin);
        _tokenService.GenerateJwt(admin).Returns("jwt-token");
        _tokenService.GenerateRefreshToken().Returns("refresh-token");

        var command = new LoginCommand { Email = "admin@test.com", Password = "correct" };

        // Act
        var result = await _sut.Handle(command, CancellationToken.None);

        // Assert
        result.ShouldBeSuccess();
        result.Value.AccessToken.Should().Be("jwt-token");
    }

    [Fact]
    public async Task Handle_InvalidCredentials_ReturnsError()
    {
        _adminRepo.GetByEmailAsync("admin@test.com").Returns((Admin?)null);

        var command = new LoginCommand { Email = "admin@test.com", Password = "wrong" };
        var result = await _sut.Handle(command, CancellationToken.None);

        result.ShouldBeFailure(ErrorCodes.InvalidCredentials);
    }

    [Fact]
    public async Task Handle_BlockedAccount_ReturnsLockedError()
    {
        var admin = new AdminBuilder().WithEmail("admin@test.com").Blocked().Build();
        _adminRepo.GetByEmailAsync("admin@test.com").Returns(admin);

        var command = new LoginCommand { Email = "admin@test.com", Password = "correct" };
        var result = await _sut.Handle(command, CancellationToken.None);

        result.ShouldBeFailure(ErrorCodes.AccountLocked);
    }
}
```

---

## P7.2 — Backend Integration Tests (~1 day)

### P7.2.1 `API.IntegrationTests`

#### [NEW] `tests/API.IntegrationTests/API.IntegrationTests.csproj`

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <IsPackable>false</IsPackable>
    <IsTestProject>true</IsTestProject>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Microsoft.AspNetCore.Mvc.Testing" Version="10.*" />
    <PackageReference Include="Microsoft.NET.Test.Sdk" Version="17.*" />
    <PackageReference Include="xunit" Version="2.*" />
    <PackageReference Include="xunit.runner.visualstudio" Version="2.*" />
    <PackageReference Include="FluentAssertions" Version="7.*" />
    <PackageReference Include="Microsoft.EntityFrameworkCore.InMemory" Version="10.*" />
  </ItemGroup>
  <ItemGroup>
    <ProjectReference Include="..\..\src\Host\API\API.csproj" />
    <ProjectReference Include="..\TestCommon\TestCommon.csproj" />
  </ItemGroup>
</Project>
```

#### Key Infrastructure Files

| File | Purpose |
|------|---------|
| `TestWebApplicationFactory.cs` | Replaces DB with InMemory, disables auth for some tests, seeds base data |
| `AuthHelper.cs` | Creates JWT for test requests: `AuthHelper.GetAdminToken(factory)` |
| `SeedHelper.cs` | Seed data per test: `SeedHelper.CreateAdmin(factory.DbContext)` |
| `HttpClientExtensions.cs` | Extension: `client.WithAuth(token).GetAsync("/api/admins")` |

#### TestWebApplicationFactory

```csharp
public class TestWebApplicationFactory : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureServices(services =>
        {
            // Replace real DB with InMemory
            var descriptor = services.SingleOrDefault(
                d => d.ServiceType == typeof(DbContextOptions<AppDbContext>));
            if (descriptor != null) services.Remove(descriptor);

            services.AddDbContext<AppDbContext>(options =>
                options.UseInMemoryDatabase($"TestDb_{Guid.NewGuid()}"));

            // Seed test data
            var sp = services.BuildServiceProvider();
            using var scope = sp.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            db.Database.EnsureCreated();
            SeedHelper.SeedDefaults(db);
        });

        builder.UseEnvironment("Testing");
    }
}
```

#### Test Categories (Coverage Target: 80%)

| Test Class | Endpoints Tested |
|-----------|-----------------|
| `AdminAuthControllerTests.cs` | POST `/api/auth/admin/login`, `/logout`, `/refresh`, `/forgot-password` |
| `UserAuthControllerTests.cs` | POST `/api/auth/user/login`, `/logout`, `/refresh` |
| `AdminControllerTests.cs` | GET/POST/PUT/DELETE `/api/v1/admins` |
| `RoleControllerTests.cs` | GET/POST/PUT/DELETE `/api/v1/roles` |
| `TenantControllerTests.cs` | GET/POST/PUT/DELETE `/api/v1/tenants` |
| `MenuControllerTests.cs` | GET/POST/PUT/DELETE `/api/v1/menus` |
| `AuditControllerTests.cs` | GET `/api/v1/audit-logs` |
| `HealthCheckTests.cs` | GET `/health` |
| `RateLimitingTests.cs` | Verify 429 after limit exceeded |
| `LocalizationTests.cs` | `Accept-Language: ar` → Arabic error messages |

#### Integration Test Example

```csharp
public class AdminAuthControllerTests : IClassFixture<TestWebApplicationFactory>
{
    private readonly HttpClient _client;

    public AdminAuthControllerTests(TestWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task Login_ValidCredentials_Returns200WithTokens()
    {
        var response = await _client.PostAsJsonAsync("/api/auth/admin/login", new
        {
            Email = "superadmin@nexora.com",
            Password = "Admin@123"
        });

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var body = await response.Content.ReadFromJsonAsync<TokenResponse>();
        body!.AccessToken.Should().NotBeNullOrEmpty();
        body.RefreshToken.Should().NotBeNullOrEmpty();
    }

    [Fact]
    public async Task Login_InvalidCredentials_Returns400()
    {
        var response = await _client.PostAsJsonAsync("/api/auth/admin/login", new
        {
            Email = "wrong@test.com", Password = "wrong"
        });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Login_ArabicAcceptLanguage_ReturnsArabicError()
    {
        _client.DefaultRequestHeaders.Add("Accept-Language", "ar");

        var response = await _client.PostAsJsonAsync("/api/auth/admin/login", new
        {
            Email = "wrong@test.com", Password = "wrong"
        });

        var body = await response.Content.ReadAsStringAsync();
        body.Should().Contain("بيانات"); // Arabic content
    }
}
```

---

## P7.3 — Frontend Unit Tests (~0.5 days)

### Test File Structure

```
NEXORA-Frontend/src/
├── core/
│   └── __tests__/
│       ├── Result.test.ts              # Result utility tests
│       └── LanguageProvider.test.tsx    # Locale switching, RTL
├── modules/
│   ├── auth/
│   │   └── src/
│   │       ├── data/__tests__/
│   │       │   └── AuthRepository.test.ts
│   │       └── presentation/__tests__/
│   │           └── useLoginViewModel.test.ts
│   └── admin/
│       └── user-management/
│           └── src/presentation/__tests__/
│               └── useUserManagementViewModel.test.ts
└── test/
    ├── helpers/
    │   ├── renderWithProviders.tsx     # Wraps QueryClient + Language
    │   ├── mockFactories.ts           # Mock admin, user, tenant data
    │   └── apiMocks.ts                # MSW handlers
    └── setup.ts                       # Global test setup (existing vitest.setup.ts)
```

### Key Test Patterns

#### ViewModel Test Example

```typescript
import { renderHook, waitFor } from "@testing-library/react";
import { useLoginViewModel } from "../useLoginViewModel";
import { renderWithProviders } from "@/test/helpers/renderWithProviders";
import { server } from "@/test/helpers/apiMocks";
import { http, HttpResponse } from "msw";

describe("useLoginViewModel", () => {
  it("should handle successful login", async () => {
    server.use(
      http.post("/api/auth/admin/login", () =>
        HttpResponse.json({ accessToken: "jwt", refreshToken: "refresh" })
      )
    );

    const { result } = renderHook(() => useLoginViewModel(), {
      wrapper: renderWithProviders,
    });

    await result.current.handleLogin("admin@test.com", "password");

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });

  it("should show error on invalid credentials", async () => {
    server.use(
      http.post("/api/auth/admin/login", () =>
        HttpResponse.json({ error: "Invalid credentials" }, { status: 400 })
      )
    );

    const { result } = renderHook(() => useLoginViewModel(), {
      wrapper: renderWithProviders,
    });

    await result.current.handleLogin("wrong@test.com", "wrong");

    await waitFor(() => {
      expect(result.current.error).toBeTruthy();
    });
  });
});
```

---

## P7.4 — Frontend E2E Tests (~0.5 days)

### Playwright Setup

#### [NEW] `NEXORA-Frontend/playwright.config.ts`

```typescript
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? "github" : "html",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
  ],
  webServer: {
    command: "npm run dev",
    port: 3000,
    reuseExistingServer: !process.env.CI,
  },
});
```

#### E2E Test Specs

```
NEXORA-Frontend/e2e/
├── login.spec.ts                    # Login flow (admin + user)
├── admin-management.spec.ts         # CRUD admin: create, edit, delete, block
├── role-permissions.spec.ts         # Create role, assign permissions
├── tenant-management.spec.ts        # Create tenant, configure settings
├── two-factor-auth.spec.ts          # Enable 2FA, verify TOTP, backup codes
├── language-switch.spec.ts          # EN → AR, verify RTL layout
└── helpers/
    ├── auth.ts                      # Login helper: `await login(page, email, pw)`
    └── selectors.ts                 # Common selectors
```

#### E2E Test Example

```typescript
import { test, expect } from "@playwright/test";
import { login } from "./helpers/auth";

test.describe("Admin Management", () => {
  test.beforeEach(async ({ page }) => {
    await login(page, "superadmin@nexora.com", "Admin@123");
  });

  test("should create a new admin", async ({ page }) => {
    await page.goto("/admin/user-management");
    await page.click('[data-testid="create-button"]');

    await page.fill('[name="email"]', "new@admin.com");
    await page.fill('[name="firstName"]', "New");
    await page.fill('[name="lastName"]', "Admin");
    await page.click('[data-testid="submit-button"]');

    await expect(page.getByText("new@admin.com")).toBeVisible();
  });
});
```

---

## P7.5 — CI Pipeline (~0.5 days)

### [NEW] `.github/workflows/test.yml`

```yaml
name: Tests
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with: { dotnet-version: "10.0.x" }
      - run: dotnet restore NEXORA-Backend/NEXORA-Backend.sln
      - run: dotnet build --no-restore
      - run: dotnet test --no-build --collect:"XPlat Code Coverage"
      - uses: codecov/codecov-action@v4

  frontend-unit-tests:
    runs-on: ubuntu-latest
    defaults:
      run: { working-directory: NEXORA-Frontend }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: "22" }
      - run: npm ci
      - run: npx vitest run --coverage

  frontend-e2e:
    runs-on: ubuntu-latest
    defaults:
      run: { working-directory: NEXORA-Frontend }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: "22" }
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: NEXORA-Frontend/playwright-report/
```

---

## Coverage Targets

| Layer | Target | Enforced By |
|-------|--------|-------------|
| Domain entities / value objects | 90%+ | CI pipeline |
| Command handlers | 80%+ | CI pipeline |
| Query handlers | 70%+ | CI pipeline |
| Controllers (integration) | 80%+ | CI pipeline |
| Frontend ViewModels | 70%+ | CI pipeline |
| E2E critical paths | 100% of login, CRUD, permission flows | CI pipeline |

---

## Implementation Order

```
Day 1:    TestCommon (builders, fakers, helpers) + Core.Domain.Tests
Day 2:    Core.Application.Tests + Identity.Application.Tests
Day 3:    API.IntegrationTests (TestWebApplicationFactory + controller tests)
Day 4:    Frontend unit tests (MSW + ViewModel tests) + Playwright E2E + CI pipeline
```

---

## File Creation Checklist

### Backend (New Projects)

- [ ] `tests/TestCommon/TestCommon.csproj`
- [ ] `tests/TestCommon/Builders/AdminBuilder.cs`
- [ ] `tests/TestCommon/Builders/UserBuilder.cs`
- [ ] `tests/TestCommon/Builders/TenantBuilder.cs`
- [ ] `tests/TestCommon/Builders/RoleBuilder.cs`
- [ ] `tests/TestCommon/Fakers/AdminFaker.cs`
- [ ] `tests/TestCommon/Fakers/UserFaker.cs`
- [ ] `tests/TestCommon/Helpers/ResultAssertions.cs`
- [ ] `tests/Core.Domain.Tests/Core.Domain.Tests.csproj`
- [ ] `tests/Core.Domain.Tests/ResultTests.cs`
- [ ] `tests/Core.Domain.Tests/AuditableEntityTests.cs`
- [ ] `tests/Core.Domain.Tests/SpecificationTests.cs`
- [ ] `tests/Core.Application.Tests/Core.Application.Tests.csproj`
- [ ] `tests/Core.Application.Tests/ValidationBehaviorTests.cs`
- [ ] `tests/Identity.Application.Tests/Identity.Application.Tests.csproj`
- [ ] `tests/Identity.Application.Tests/LoginCommandHandlerTests.cs`
- [ ] `tests/Identity.Application.Tests/Verify2FACommandHandlerTests.cs`
- [ ] `tests/Identity.Application.Tests/CreateAdminCommandHandlerTests.cs`
- [ ] `tests/API.IntegrationTests/API.IntegrationTests.csproj`
- [ ] `tests/API.IntegrationTests/TestWebApplicationFactory.cs`
- [ ] `tests/API.IntegrationTests/AuthHelper.cs`
- [ ] `tests/API.IntegrationTests/SeedHelper.cs`
- [ ] `tests/API.IntegrationTests/Controllers/AdminAuthControllerTests.cs`
- [ ] `tests/API.IntegrationTests/Controllers/AdminControllerTests.cs`
- [ ] Update `NEXORA-Backend.sln` — add all 5 test projects

### Frontend (New Files)

- [ ] `src/test/helpers/renderWithProviders.tsx`
- [ ] `src/test/helpers/mockFactories.ts`
- [ ] `src/test/helpers/apiMocks.ts`
- [ ] `src/modules/auth/src/presentation/__tests__/useLoginViewModel.test.ts`
- [ ] `e2e/login.spec.ts`
- [ ] `e2e/admin-management.spec.ts`
- [ ] `e2e/helpers/auth.ts`
- [ ] `playwright.config.ts`

### CI

- [ ] `.github/workflows/test.yml`

---

## Verification Plan

### Backend
```bash
cd NEXORA-Backend
dotnet test --verbosity normal
dotnet test --collect:"XPlat Code Coverage" --results-directory ./coverage
```

### Frontend Unit
```bash
cd NEXORA-Frontend
npx vitest run
npx vitest run --coverage
```

### Frontend E2E
```bash
cd NEXORA-Frontend
npx playwright test
npx playwright show-report
```

### All Green = Phase 7 ✅
- `dotnet test` → 0 failures
- `vitest run` → 0 failures
- `playwright test` → 0 failures
- Coverage meets targets
