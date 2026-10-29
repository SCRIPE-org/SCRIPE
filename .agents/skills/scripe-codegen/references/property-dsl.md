# SCRIPE Property DSL & Codegen Specification

Specification for the property definition syntax used by all SCRIPE codegen and scaffolding commands.

---

## 1. Syntax Format

```
<PropertyName>:<Type>[:<modifier1>[:<modifier2>...]]
```
Multiple properties are separated by spaces or commas:
```
"Name:string:required:max(100) Price:decimal:required:default(0.00) IsActive:bool:default(true)"
```

---

## 2. Supported Types

| DSL Type | .NET C# Equivalent | TypeScript / Zod Equivalent | SQL Database Type |
|---|---|---|---|
| `string` | `string` | `string` / `z.string()` | `nvarchar(max)` / `varchar` |
| `int` | `int` | `number` / `z.number().int()` | `int` |
| `decimal` | `decimal` | `number` / `z.number()` | `decimal(18,2)` / `numeric` |
| `bool` | `bool` | `boolean` / `z.boolean()` | `bit` / `boolean` |
| `datetime` | `DateTime` (UTC) | `Date` / `z.date()` | `datetime2` / `timestamp` |
| `guid` | `Guid` | `string` / `z.string().uuid()` | `uniqueidentifier` / `uuid` |
| `enum(A,B,C)` | `public enum {Name} { A=0, B=1, C=2 }` | `enum` / `z.enum([...])` | `int` (mapped to string in JSON) |
| `<Type>[]` | `ICollection<<Type>>` | `Array<<Type>>` / `z.array(...)` | Child table relationship |
| `<Type>?` | Nullable (e.g. `decimal?`) | `type \| null` / `.nullable()` | Nullable column |

---

## 3. Supported Modifiers

| Modifier | Description | Generated Code Impact |
|---|---|---|
| `required` | Mandatory field | `builder.Property(x => x.Prop).IsRequired()`, FluentValidation rule `.NotEmpty()`, Zod required |
| `max(N)` | Maximum character length | `HasMaxLength(N)`, FluentValidation `.MaximumLength(N)`, Zod `.max(N)` |
| `min(N)` | Minimum character length | FluentValidation `.MinimumLength(N)`, Zod `.min(N)` |
| `email` | Valid email format | FluentValidation `.EmailAddress()`, Zod `.email()` |
| `phone` | Phone number formatting | Normalizer & validation rule |
| `url` | URL string formatting | FluentValidation `.Must(BeValidUrl)`, Zod `.url()` |
| `default(V)` | Default property value | C# initialization `= V;`, EF Core `.HasDefaultValue(V)` |
| `searchable` | Full-text / query filter | Added to Ardalis Specification search predicate |
| `index` | Database index | `builder.HasIndex(x => x.Prop)` |
| `unique` | Unique database index | `builder.HasIndex(x => x.Prop).IsUnique()` |
