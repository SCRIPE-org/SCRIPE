# Specifications

> **Source**: `Core.Domain/Specifications/`
> **Depth**: The Specification pattern implementation with expression trees.

---

## The Specification Pattern

Specifications encapsulate business rules as reusable, composable expressions:

```mermaid
graph LR
    SPEC["Specification&lt;T&gt;"] --> EXPR["ToExpression()"]
    EXPR --> EF["EF Core Query Filter"]
    EXPR --> MEM["In-Memory Filter"]
```

---

## Base Specification

```csharp
public abstract class Specification<T>
{
    public abstract Expression<Func<T, bool>> ToExpression();

    public bool IsSatisfiedBy(T entity)
    {
        var predicate = ToExpression().Compile();
        return predicate(entity);
    }

    // Operators for composition
    public Specification<T> And(Specification<T> other) => new AndSpecification<T>(this, other);
    public Specification<T> Or(Specification<T> other) => new OrSpecification<T>(this, other);
    public Specification<T> Not() => new NotSpecification<T>(this);
}
```

### Dual Usage
1. **Database queries**: `ToExpression()` returns an `Expression<Func<T, bool>>` that EF Core translates to SQL
2. **In-memory checks**: `IsSatisfiedBy()` compiles the expression and evaluates it

---

## Built-in Specifications

### IsDeletedSpec\<T\>

```csharp
public class IsDeletedSpec<T> : Specification<T> where T : ISoftDeletable
{
    public override Expression<Func<T, bool>> ToExpression()
        => entity => entity.IsDeleted;
}
```

**Used in**: `BaseDbContext` global query filters to hide soft-deleted entities.

**Inverse**: `new IsDeletedSpec<T>().Not()` → entities that are NOT deleted.

---

## Composition Example

```csharp
// "Active admins in tenant X who are not blocked"
var spec = new IsNotDeletedSpec<Admin>()
    .And(new InTenantSpec<Admin>(tenantId))
    .And(new IsNotBlockedSpec<Admin>());

// Use as EF Core filter
var admins = await dbContext.Admins
    .Where(spec.ToExpression())
    .ToListAsync();
```

---

## Why Specifications over Inline Lambdas?

| Aspect | Inline Lambda | Specification |
|--------|---------------|---------------|
| Reusability | ❌ Copy-paste | ✅ Named, reusable |
| Testability | ❌ Embedded in query | ✅ `IsSatisfiedBy()` unit tests |
| Composability | ❌ Manual `&&` chaining | ✅ `And()`, `Or()`, `Not()` |
| Readability | ❌ Long expressions | ✅ Domain-named classes |
