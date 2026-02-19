# Testing Infrastructure

> Comprehensive guide to testing in NEXORA (Backend + Frontend).

---

## 1. Quick Start (CLI)

Use the `nexora` CLI to run tests easily:

```bash
# Run everything
nexora test all

# Run specific suites
nexora test backend     # .NET Unit & Integration Tests
nexora test frontend    # Vitest Unit Tests
nexora test e2e         # Playwright E2E Tests
```

---

## 2. Backend Testing

### Projects Structure

| Project | Type | Purpose |
|---------|------|---------|
| `TestCommon` | Shared | Builders, Fakers, AuthHelpers, Assertions |
| `Core.Domain.Tests` | Unit | Entity logic, Value Objects, Domain Events |
| `Core.Application.Tests` | Unit | Behaviors (Validation, Logging), Command Handlers |
| `Identity.Application.Tests` | Unit | Auth logic (Login, 2FA, User Mgmt) |
| `API.IntegrationTests` | Integration | Full HTTP capabilities with `WebApplicationFactory` |

### Key Patterns

#### Fluent Builders (`TestCommon`)
We use builders to create test data easily.

```csharp
var command = new CreateAdminCommandBuilder()
    .WithEmail("test@nexora.com")
    .Build();

var tenant = new TenantBuilder()
    .WithSubscription("Pro")
    .Build();
```

#### Result Assertions
Fluent assertions for the Result pattern.

```csharp
result.ShouldBeSuccess();
result.ShouldBeFailure(ErrorCodes.InvalidCredentials);
```

#### Integration Tests
Uses `TestWebApplicationFactory` to spin up an in-memory database and test the API.

```csharp
// Authenticated user
await _client.LoginAsAdminAsync();
var response = await _client.GetAsync("/api/v1/admin/users");
response.EnsureSuccessStatusCode();
```

---

## 3. Frontend Testing

### Unit Tests (Vitest)
Located in `__tests__` folders next to source code.

- **Tools**: `vitest`, `@testing-library/react`, `msw` (mock service worker)
- **Scope**: Utilities, Hooks, ViewModels.

#### ViewModel Testing Pattern
We test ViewModels to ensure logic is correct without UI noise.

```typescript
import { renderHook, act } from "@testing-library/react";

test("should login successfully", async () => {
  const { result } = renderHook(() => useLoginViewModel());

  act(() => {
    result.current.form.setValue("email", "admin@nexora.com");
    result.current.onSubmit();
  });

  expect(result.current.isLoading).toBe(true);
});
```

### E2E Tests (Playwright)
Located in `e2e/` folder at frontend root.

- **Tools**: `playwright`
- **Scope**: Critical user flows (Login, Admin Management).
- **Setup**: Requires browsers installed via `npx playwright install`.

```typescript
test("should login", async ({ page }) => {
  await page.goto("/login");
  await page.fill('input[name="email"]', "admin@nexora.com");
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL("/dashboard");
});
```

---

## 4. CI/CD Integration

Tests are automatically run on Pull Request via GitHub Actions.
See `.github/workflows/ci.yml`.

---
