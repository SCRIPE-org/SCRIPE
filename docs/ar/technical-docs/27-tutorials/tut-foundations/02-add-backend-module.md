# المعمارية النظيفة للواجهة الخلفية ونمط CQRS

برنامج تعليمي شامل حول بناء وحدات الواجهة الخلفية في .NET 10 باستخدام AstraFlow CQRS وتعدد المستأجرين في EF Core ونظام outbox.

نظرة عميقة على إنشاء وحدات واجهة خلفية على مستوى المؤسسات تلتزم بمبادئ SCRIPE DDD ونمط Result واستمرار المخطط المعزول.

## المتطلبات الأساسية

- .NET 10 SDK installed
- Oracle or SQL Server database configured
- Understanding of CQRS, AstraFlow mediator, and Clean Architecture

## دليل المعمارية خطوة بخطوة

### Step 1: الخطوة 1: توليد مشاريع حل الوحدة

أنشئ مشاريع Domain و Application و Infrastructure مع الالتزام بقواعد حدود المعمارية النظيفة.

### Step 2: الخطوة 2: بناء كيان النطاق

اشتق الكيانات من AuditableEntity مع هوية Guid ورموز التزامن التفاؤلي وأحداث النطاق.

### Step 3: الخطوة 3: أوامر واستعلامات CQRS

ابنِ معالجات طلبات AstraFlow التي تعيد Result<T> مع قواعد التحقق من صحة الإدخال FluentValidation.

### Step 4: الخطوة 4: الاستمرارية وتكوينات الكيانات

قم بتكوين مخططات PostgreSQL/SQL Server المعزولة ومطابقات الكيانات والفهارس وجداول outbox في EF Core.

### Step 5: الخطوة 5: الكشف عن وحدات تحكم API

اكشف عن نقاط نهاية REST ذات إصدارات تعيد مغلفات أخطاء متوافقة مع RFC 7807 واستجابات Result مفككة.

### Step 6: الخطوة 6: تجميع حقن التبعيات

سجل الخدمات ومعالجات AstraFlow وعمال الخلفية في ملحق مجموعة خدمات الوحدة.

### Step 7: الخطوة 7: توليد ترحيل قواعد البيانات المتعددة

قم بتوليد ترحيلات EF Core المخصصة لمزود البيانات باستخدام أداة scripe db CLI مع التحقق من المخطط.

### Step 8: الخطوة 8: الاختبار والتحقق الآلي

اكتب اختبارات الوحدة والتكامل للتحقق من سلوك المعالج ومعاملات قاعدة البيانات وقواعد التفويض.

## الخطوة 1: بنية الحل وهيكل المشروع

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

## الخطوة 2: نمذجة النطاق والكيانات القابلة للتدقيق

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

## الخطوة 3: أوامر ومعالجات ومصادقات AstraFlow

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

## الخطوة 4: البنية التحتية واستمرارية EF Core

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

## الخطوة 5: وحدات تحكم ASP.NET Core Web API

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

## الخطوة 6: ربط وتهيئة وحدة النواة وحقن التبعيات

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
> الخطوة 7: توليد وتنفيذ ترحيلات قاعدة البيانات

---

## See Also

- [مسار CQRS](../../technical-docs/02-architecture)
- [حقن التبعيات (Dependency Injection)](../../technical-docs/02-architecture)
- [شرائح الوحدات للواجهة الأمامية ونمط MVVM](../../technical-docs/27-tutorials/tut-foundations)

