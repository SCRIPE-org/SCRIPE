# Backend Clean Architecture & CQRS

Umfassendes Tutorial zum Erstellen von Backend-Modulen in .NET 10 mit AstraFlow CQRS, EF Core Mandantenfähigkeit und Outbox-Ereignisversand.

Tiefgehender Einblick in die Erstellung unternehmensgerechter Backend-Module nach SCRIPE DDD-Prinzipien, Result-Muster und isolierter Schemapersistenz.

## Voraussetzungen

- .NET 10 SDK installed
- Oracle or SQL Server database configured
- Understanding of CQRS, AstraFlow mediator, and Clean Architecture

## Schritt-für-Schritt-Architekturleitfaden

### Step 1: Schritt 1: Modullösungsgerüst

Erstellen Sie Domain-, Application- und Infrastructure-Projekte unter Einhaltung der Clean Architecture-Grenzregeln.

### Step 2: Schritt 2: Konstruktion der Domain-Entity

Leiten Sie Entitäten von AuditableEntity mit Guid-Identität, optimistischen Parallelitätstoken und Domänenereignissen ab.

### Step 3: Schritt 3: CQRS-Befehle und -Abfragen

Erstellen Sie AstraFlow-Request-Handler, die Result<T> zusammen mit FluentValidation-Eingabevalidierungsregeln zurückgeben.

### Step 4: Schritt 4: Persistenz & Entitätskonfigurationen

Konfigurieren Sie isolierte PostgreSQL/SQL Server-Schemata, Entitätszuordnungen, Indizes und Outbox-Tabellen in EF Core.

### Step 5: Schritt 5: API-Controller-Bereitstellung

Stellen Sie versionierte REST-Endpunkte bereit, die RFC 7807-konforme Fehlerumschläge und Result-Antworten liefern.

### Step 6: Schritt 6: Dependency Injection Assembly

Registrieren Sie Dienste, AstraFlow-Handler und Hintergrund-Worker in der Modul-Service-Collection-Erweiterung.

### Step 7: Schritt 7: Multi-DB Migrationsgenerierung

Generieren Sie anbieterspezifische EF Core-Migrationen mit dem scripe db CLI mit Schemaüberprüfung.

### Step 8: Schritt 8: Automatisiertes Testen & Verifikation

Schreiben Sie Unit- und Integrationstests, um das Handler-Verhalten, Datenbanktransaktionen und Autorisierungsregeln zu überprüfen.

## Schritt 1: Lösungsarchitektur & Projektstruktur

<!-- Backend Module — Project Structure -->
```text
src/Modules/Inventory/
├── Inventory.Application/
│   ├── Commands/
│   │   ├── CreateProduct/
│   │   │   ├── CreateProductCommand.cs
│   │   │   ├── CreateProductHandler.cs
│   │   │   └── CreateProductValidator.cs
│   │   └── UpdateProduct/
│   │       ├── UpdateProductCommand.cs
│   │       ├── UpdateProductHandler.cs
│   │       └── UpdateProductValidator.cs
│   ├── Queries/
│   │   ├── GetProducts/
│   │   │   ├── GetProductsQuery.cs
│   │   │   └── GetProductsHandler.cs
│   │   └── GetProductById/
│   │       ├── GetProductByIdQuery.cs
│   │       └── GetProductByIdHandler.cs
│   ├── DTOs/
│   │   ├── ProductDto.cs
│   │   └── CreateProductDto.cs
│   └── Mappings/
│       └── ProductMappingRule.cs
│
├── Inventory.Domain/
│   ├── Entities/
│   │   └── Product.cs
│   ├── Events/
│   │   ├── ProductCreatedEvent.cs
│   │   └── ProductUpdatedEvent.cs
│   └── Interfaces/
│       └── IProductRepository.cs
│
├── Inventory.Infrastructure/
│   ├── Data/
│   │   ├── InventoryDbContext.cs
│   │   └── Configurations/
│   │       └── ProductConfiguration.cs
│   ├── Repositories/
│   │   └── ProductRepository.cs
│   └── DependencyInjection.cs
│
└── Inventory.API/
    └── Controllers/
        └── ProductsController.cs
```

## Schritt 2: Domänenmodellierung & auditierbare Entitäten

<!-- Domain/Entities/Product.cs -->
<!-- highlight lines: 5, 6, 16, 17, 20, 21, 22 -->
```csharp
/// <summary>
/// Product entity — inherits from AuditableEntity for automatic
/// CreatedAt/UpdatedAt/DeletedAt tracking and tenant awareness.
/// </summary>
public class Product : AuditableEntity, ITenantAwareEntity
{
    public string Name { get; set; } = string.Empty;
    public string SKU { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Quantity { get; set; }
    public string Category { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    
    // ITenantAwareEntity
    public Guid TenantId { get; set; }
    public Tenant Tenant { get; set; } = null!;
    
    // Domain Events
    public void MarkCreated()
    {
        AddDomainEvent(new ProductCreatedEvent(Id, Name, SKU));
    }
}
```

## Schritt 3: AstraFlow-Befehle, Handler & Validatoren

#### Command

<!-- Commands/CreateProduct/CreateProductCommand.cs -->
```csharp
public record CreateProductCommand(
    string Name,
    string SKU,
    decimal Price,
    int Quantity,
    string Category
) : ICommand<ProductDto>;
```

#### Handler

<!-- Commands/CreateProduct/CreateProductHandler.cs -->
```csharp
public class CreateProductHandler
    : ICommandHandler<CreateProductCommand, ProductDto>
{
    private readonly IProductRepository _repo;
    private readonly AstraFlow.Mapper.IMapper _mapper;
    private readonly IDataScopeService _scope;

    public async Task<Result<ProductDto>> Handle(
        CreateProductCommand request, CancellationToken ct)
    {
        var product = new Product
        {
            Name = request.Name,
            SKU = request.SKU,
            Price = request.Price,
            Quantity = request.Quantity,
            Category = request.Category,
            TenantId = _scope.TenantId, // Auto tenant-scoped
        };

        product.MarkCreated(); // Raises domain event
        await _repo.AddAsync(product, ct);

        return Result.Success(_mapper.Map<ProductDto>(product));
    }
}
```

#### Validator

<!-- Commands/CreateProduct/CreateProductValidator.cs -->
```csharp
public class CreateProductValidator
    : AbstractValidator<CreateProductCommand>
{
    public CreateProductValidator(IProductRepository repo)
    {
        RuleFor(x => x.Name)
            .NotEmpty().MaximumLength(200);
        
        RuleFor(x => x.SKU)
            .NotEmpty().MaximumLength(50)
            .MustAsync(async (sku, ct) =>
                !await repo.ExistsAsync(p => p.SKU == sku))
            .WithMessage("SKU already exists");
        
        RuleFor(x => x.Price)
            .GreaterThan(0);
        
        RuleFor(x => x.Quantity)
            .GreaterThanOrEqualTo(0);
    }
}
```

## Schritt 4: Infrastruktur & EF Core Persistenz

<!-- Infrastructure/DependencyInjection.cs -->
```csharp
public static class DependencyInjection
{
    public static IServiceCollection AddInventoryModule(
        this IServiceCollection services, IConfiguration config)
    {
        // DbContext
        services.AddDbContext<InventoryDbContext>(options =>
            options.UseOracle(config.GetConnectionString("DefaultConnection")));

        // Repositories
        services.AddScoped<IProductRepository, ProductRepository>();

        // Request handlers and validators are scanned centrally by AddCoreApplication
        // from the module marker types collected in API ModuleRegistration.

        return services;
    }
}
```

## Schritt 5: ASP.NET Core Web API Controller

<!-- API/Controllers/ProductsController.cs -->
<!-- highlight lines: 4, 15, 21, 27 -->
```csharp
[ApiController]
[Route("api/v1/[controller]")]
[Authorize]
[PermissionRequired("products.view")]
public class ProductsController : ControllerBase
{
    private readonly ISender _sender;

    [HttpGet]
    public async Task<IActionResult> GetProducts(
        [FromQuery] GetProductsQuery query)
        => HandleResult(await _sender.Send(query));

    [HttpPost]
    [PermissionRequired("products.create")]
    public async Task<IActionResult> CreateProduct(
        [FromBody] CreateProductCommand command)
        => HandleResult(await _sender.Send(command));

    [HttpPut("{id}")]
    [PermissionRequired("products.update")]
    public async Task<IActionResult> UpdateProduct(
        Guid id, [FromBody] UpdateProductCommand command)
        => HandleResult(await _sender.Send(command with { Id = id }));

    [HttpDelete("{id}")]
    [PermissionRequired("products.delete")]
    public async Task<IActionResult> DeleteProduct(Guid id)
        => HandleResult(await _sender.Send(new DeleteProductCommand(id)));
}
```

## Schritt 6: Modul-Bootstrapping & DI-Verdrahtung

<!-- Host/API/Extensions/ModuleRegistration.cs — Add Module -->
<!-- highlight lines: 2, 3, 4, 5, 6 -->
```csharp
// Add to ModuleRegistration.RegisterModules:
if (isMonolith || moduleName.Equals("Inventory", StringComparison.OrdinalIgnoreCase))
{
    mediatorAssemblies.Add(typeof(Inventory.Application.DependencyInjection));
    builder.Services.AddInventoryModule(builder.Configuration); // Register module DI
}
```

> [!WARNING]
> Schritt 7: Generierung & Ausführung von Datenbankmigrationen

---

## See Also

- [CQRS-Pipeline](../../technical-docs/02-architecture)
- [Dependency Injection (DI)](../../technical-docs/02-architecture)
- [Frontend-Modulslices & MVVM](../../technical-docs/27-tutorials/tut-foundations)

