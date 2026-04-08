# NEXORA Module Builder Guide

> How to build, extend, and publish custom modules for the NEXORA platform.

---

## Overview

NEXORA is built on a modular architecture where each business domain is an independent module. This guide covers creating new modules from scratch.

---

## Quick Start

```bash
# Create a full-stack module (backend + frontend)
nexora new-module Products

# Create backend-only module
nexora new-module Analytics --backend-only

# Create frontend-only module
nexora new-module Dashboard --frontend-only

# Preview without creating files
nexora new-module Inventory --dry-run
```

---

## Backend Module Structure

Every backend module follows the **3-project pattern**:

```
src/Modules/{Module}/
├── {Module}.Domain/           # Entities, Enums, Events, Interfaces
├── {Module}.Application/      # Commands, Queries, DTOs, Mapping
└── {Module}.Infrastructure/   # DbContext, Repositories, EF Config
```

### Domain Layer (No Dependencies)

```csharp
// Entities/Product.cs
public class Product : AuditableEntity<Guid>
{
    public string Name { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public ProductStatus Status { get; set; } = ProductStatus.Draft;
    public Guid CategoryId { get; set; }
    public virtual Category Category { get; set; } = default!;
}
```

### Application Layer (CQRS)

```csharp
// Commands/CreateProduct/CreateProductCommand.cs
public record CreateProductCommand(
    string Name,
    decimal Price,
    Guid CategoryId
) : ICommand<Guid>;

// Commands/CreateProduct/CreateProductHandler.cs
public class CreateProductHandler : ICommandHandler<CreateProductCommand, Guid>
{
    private readonly IProductRepository _repo;
    private readonly IUnitOfWork _uow;

    public async Task<Result<Guid>> Handle(CreateProductCommand request, CancellationToken ct)
    {
        var product = new Product
        {
            Name = request.Name,
            Price = request.Price,
            CategoryId = request.CategoryId
        };
        await _repo.AddAsync(product);
        await _uow.SaveChangesAsync(ct);
        return Result<Guid>.Ok(product.Id);
    }
}
```

### Infrastructure Layer (EF Core)

```csharp
// Persistence/ProductDbContext.cs
public class ProductDbContext : ModuleDbContext
{
    public DbSet<Product> Products => Set<Product>();
    
    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.ApplyConfigurationsFromAssembly(typeof(ProductDbContext).Assembly);
        base.OnModelCreating(builder);
    }
}
```

---

## Adding a Feature (Entity)

```bash
nexora new-feature Products Invoice \
  -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid)"
```

This generates:
- Domain entity + enum
- CRUD commands and queries
- DTOs (Create, Update, Response, ListResponse)
- FluentValidation validators
- AutoMapper profile
- Repository interface + implementation
- EF configuration
- API controller with 5 endpoints

---

## Frontend Module Structure

```
src/modules/{category}/{module-name}/
├── index.ts              # Barrel exports
└── src/
    ├── domain/
    │   ├── entities/     # Rich domain classes
    │   └── interfaces/   # IService, IRepository contracts
    ├── data/
    │   ├── models/       # Raw DTO types
    │   ├── services/     # HTTP API calls
    │   ├── repositories/ # Service + mapper wrapper
    │   └── mappers/      # DTO ↔ Entity converters
    └── presentation/
        ├── viewmodels/   # React hooks (useCrudViewModel)
        ├── views/        # Full page components
        ├── components/   # Reusable UI pieces
        └── schemas/      # Zod validation schemas
```

---

## Module Registration

### Backend Auto-Wiring

`nexora new-module` automatically updates:
- Solution file (`.sln`)
- API project references (`API.csproj`)
- Program.cs module registration
- `appsettings.json` connection strings
- `docker-compose.yml` service block
- Permission seeder
- Feature seeder

### Frontend Auto-Wiring

- `.env` API URL variable
- `api-factory.ts` module entry
- `permissions.ts` constants
- `module-registry.ts` locale registration
- Route pages

---

## Database Migrations

```bash
# Create migration for all providers
nexora db add-migration AddProducts -m Products

# Apply migration
nexora db update -m Products

# Check status
nexora db status -m Products
```

---

## Permission Convention

```
{module}.{entity}.{action}
```

Actions: `View`, `Create`, `Update`, `Delete`

Example: `products.invoices.create`

---

## Publishing a Module

### Module Manifest

```json
{
  "name": "Products",
  "version": "1.0.0",
  "author": "NEXORA Team",
  "description": "Product catalog management",
  "dependencies": ["Identity"],
  "permissions": ["products.*"],
  "features": ["Products.MaxProducts", "Products.ExportEnabled"],
  "requiredEdition": "Business"
}
```

### Marketplace Submission
1. Build and test: `nexora check`
2. Generate documentation
3. Create module manifest
4. Submit to marketplace review

---

## Best Practices

| Practice | Description |
|----------|-------------|
| Keep modules independent | Never reference one module from another |
| Use Core abstractions | `IFeatureChecker`, `IPermissionReader` for cross-module |
| Always use CQRS | No service-layer shortcuts |
| Test at each layer | Unit tests for domain, integration tests for infrastructure |
| Seed permissions | Always include in PermissionSeeder |
| Localize everything | EN + AR locale files minimum |
| Build before commit | `nexora build backend` must pass |
