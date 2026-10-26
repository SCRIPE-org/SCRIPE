# 后端整洁架构与 CQRS

在 .NET 10 中利用 AstraFlow CQRS、EF Core 多租户及发件箱（Outbox）事件分发构建后端模块的综合教程。

深入探索如何遵循 SCRIPE DDD 原则、Result 模式和隔离架构持久化来构建企业级后端模块。

## 先决条件

- .NET 10 SDK installed
- Oracle or SQL Server database configured
- Understanding of CQRS, AstraFlow mediator, and Clean Architecture

## 逐步架构指南

### Step 1: 步骤 1：模块解决方案脚手架搭建

遵循整洁架构边界规则创建 Domain、Application 和 Infrastructure 项目。

### Step 2: 步骤 2：领域实体构建

从 AuditableEntity 派生实体，包含 Guid 标识、乐观并发令牌及领域事件。

### Step 3: 步骤 3：CQRS 命令与查询

构建返回 Result<T> 的 AstraFlow 请求处理器，并配合 FluentValidation 输入验证规则。

### Step 4: 步骤 4：持久化与实体配置

在 EF Core 中配置隔离的 PostgreSQL/SQL Server 模式、实体映射、索引和 Outbox 表。

### Step 5: 步骤 5：API 控制器公开

公开版本化 REST 端点，返回符合 RFC 7807 标准的错误包装信封与 Result 解包响应。

### Step 6: 步骤 6：依赖注入程序集装配

在模块服务集合扩展中注册服务、AstraFlow 处理器和后台工作任务。

### Step 7: 步骤 7：多数据库迁移生成

使用 scripe db CLI 生成针对特定提供程序的 EF Core 迁移并进行模式验证。

### Step 8: 步骤 8：自动化测试与验证

编写单元测试与集成测试，验证处理器行为、数据库事务与授权规则。

## 步骤 1：解决方案架构与项目结构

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

## 步骤 2：领域建模与可审计实体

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

## 步骤 3：AstraFlow 命令、处理器与验证器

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

## 步骤 4：基础设施与 EF Core 持久化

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

## 步骤 5：ASP.NET Core Web API 控制器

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

## 步骤 6：单体模块启动与 DI 装配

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
> 步骤 7：生成并执行数据库迁移

---

## See Also

- [CQRS 管道](../../technical-docs/02-architecture)
- [依赖注入 (DI)](../../technical-docs/02-architecture)
- [前端模块切片与 MVVM](../../technical-docs/27-tutorials/tut-foundations)

