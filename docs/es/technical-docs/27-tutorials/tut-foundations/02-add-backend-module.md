# Clean Architecture en Backend y CQRS

Tutorial completo sobre la creación de módulos de backend en .NET 10 con AstraFlow CQRS, multitenencia de EF Core y despacho de eventos outbox.

Profundice en la creación de módulos de backend de nivel empresarial adheridos a los principios DDD de SCRIPE, el patrón Result y esquemas aislados.

## Requisitos previos

- .NET 10 SDK installed
- Oracle or SQL Server database configured
- Understanding of CQRS, AstraFlow mediator, and Clean Architecture

## Guía de arquitectura paso a paso

### Step 1: Paso 1: Creación de la solución del módulo

Cree proyectos Domain, Application e Infrastructure siguiendo las reglas de límites de Clean Architecture.

### Step 2: Paso 2: Construcción de la entidad de dominio

Derive entidades de AuditableEntity con identidad Guid, tokens de concurrencia optimista y eventos de dominio.

### Step 3: Paso 3: Comandos y consultas CQRS

Cree controladores de solicitudes AstraFlow que devuelvan Result<T> junto con reglas de validación FluentValidation.

### Step 4: Paso 4: Persistencia y configuraciones de entidad

Configure esquemas aislados de PostgreSQL/SQL Server, mapeos de entidades, índices y tablas outbox en EF Core.

### Step 5: Paso 5: Exposición de controladores de API

Exponga puntos finales REST versionados que devuelvan envolturas de error compatibles con RFC 7807 y respuestas Result.

### Step 6: Paso 6: Ensamblado de inyección de dependencias

Registre servicios, controladores AstraFlow y trabajadores en segundo plano en la extensión de colección de servicios.

### Step 7: Paso 7: Generación de migraciones multibasedatos

Genere migraciones de EF Core específicas del proveedor utilizando la CLI scripe db con verificación de esquemas.

### Step 8: Paso 8: Pruebas automatizadas y verificación

Escriba pruebas unitarias y de integración para verificar el comportamiento de los controladores y transacciones.

## Paso 1: Arquitectura de la solución y estructura de proyectos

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

## Paso 2: Modelado de dominio y entidades auditables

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

## Paso 3: Comandos, controladores y validadores de AstraFlow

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

## Paso 4: Infraestructura y persistencia con EF Core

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

## Paso 5: Controladores de API web de ASP.NET Core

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

## Paso 6: Inicialización del módulo monolítico y cableado DI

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
> Paso 7: Generación y ejecución de migraciones de base de datos

---

## See Also

- [Pipeline CQRS](../../technical-docs/02-architecture)
- [Inyección de Dependencias (DI)](../../technical-docs/02-architecture)
- [Slices de Módulos Frontend y MVVM](../../technical-docs/27-tutorials/tut-foundations)

