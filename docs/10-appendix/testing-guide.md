# NEXORA Testing Guide

Comprehensive guide for testing the entire NEXORA platform — backend, frontend, E2E, and infrastructure.

---

## Testing Stack

| Layer | Tool | Config |
|-------|------|--------|
| Backend Unit/Integration | xUnit + FluentAssertions + Moq | `*.Tests.csproj` |
| Frontend Unit | Vitest + React Testing Library | `vitest.config.ts` |
| Frontend E2E | Playwright | `playwright.config.ts` |
| API Testing | Built-in Swagger + Postman | `/swagger` endpoint |
| GraphQL Testing | Banana Cake Pop | `/graphql` endpoint |
| Load Testing | k6 (recommended) | Custom scripts |
| CI/CD | GitHub Actions | `.github/workflows/test.yml` |

---

## Quick Commands

### Run Everything
```bash
nexora check              # Full quality gate: lint + format + build + test + locales
nexora check --quick      # Skip tests (build + lint only)
nexora check --fix        # Auto-fix then verify
```

### Backend Tests
```bash
nexora test backend                              # All backend tests
dotnet test src/Modules/Identity/Identity.Tests/  # Specific module
dotnet test --filter "Category=Unit"             # Only unit tests
dotnet test --collect:"XPlat Code Coverage"      # With coverage
```

### Frontend Tests
```bash
nexora test frontend             # All frontend tests
nexora test frontend --coverage  # With coverage report
nexora test frontend --watch     # Watch mode during development
pnpm vitest run --reporter=json  # JSON output for CI
```

### E2E Tests
```bash
nexora e2e                     # Headless mode
nexora e2e --headed            # Visible browser
nexora e2e --ui                # Playwright UI mode
nexora e2e auth.spec.ts        # Specific test file
nexora e2e --project=chromium  # Specific browser
```

### Health Checks
```bash
nexora health                  # Liveness: /health
nexora health --ready          # Readiness: /health/ready (checks DB, Redis)
nexora health --watch          # Live polling every 5 seconds
nexora health http://prod.api  # Custom URL
```

### Infrastructure
```bash
nexora docker up               # Start all services
nexora docker status           # Health table for all containers
nexora docker logs -f gateway  # Follow specific service logs
nexora doctor                  # Check all prerequisites (node, dotnet, redis, etc.)
nexora doctor --full           # Include connectivity + build checks
```

---

## Backend Testing Patterns

### Command Handler Test
```csharp
public class CreateAdminCommandHandlerTests
{
    private readonly Mock<IAdminRepository> _repo = new();
    private readonly Mock<IUnitOfWork> _uow = new();

    [Fact]
    public async Task Handle_ValidCommand_CreatesAdmin()
    {
        // Arrange
        var handler = new CreateAdminCommandHandler(_repo.Object, _uow.Object);
        var command = new CreateAdminCommand("admin@test.com", "John", "Doe");

        // Act
        var result = await handler.Handle(command, CancellationToken.None);

        // Assert
        result.IsSuccess.Should().BeTrue();
        _repo.Verify(r => r.AddAsync(It.IsAny<Admin>()), Times.Once);
        _uow.Verify(u => u.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }
}
```

### Integration Test with Real DB
```csharp
public class AdminIntegrationTests : IClassFixture<TestDbFixture>
{
    private readonly TestDbFixture _fixture;

    [Fact]
    public async Task CreateAndRetrieve_Admin_Works()
    {
        // Uses real database in Docker
        using var scope = _fixture.CreateScope();
        var mediator = scope.ServiceProvider.GetRequiredService<ISender>();

        var id = await mediator.Send(new CreateAdminCommand(...));
        var admin = await mediator.Send(new GetAdminByIdQuery(id));

        admin.Should().NotBeNull();
        admin.Email.Should().Be("admin@test.com");
    }
}
```

---

## API Testing

### Swagger UI
- Development: `https://localhost:5001/swagger`
- All endpoints documented with request/response schemas
- **Try It Out** for interactive testing

### GraphQL Explorer
- Development: `https://localhost:5001/graphql`
- Banana Cake Pop built-in UI
- Full schema introspection

### cURL Examples
```bash
# Login
curl -X POST https://localhost:5001/api/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@nexora.com","password":"Admin@123"}'

# Get admins (with auth)
curl https://localhost:5001/api/admins \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Health check
curl https://localhost:5001/health
```

---

## CI/CD Pipeline

The `.github/workflows/test.yml` runs on every push/PR:

1. **Backend Tests** — `dotnet build` → `dotnet test` with coverage
2. **Frontend Unit Tests** — `pnpm install` → `pnpm vitest run --coverage`
3. **Frontend E2E Tests** — Playwright with browser install

Coverage is uploaded to Codecov automatically.
