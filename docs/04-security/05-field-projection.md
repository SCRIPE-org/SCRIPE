# Field Projection

> **Source**: `Middleware/FieldProjectionMiddleware.cs` (8KB)
> **Depth**: Role-based field filtering, JSON tree manipulation, response interception.

---

## What It Does

Field Projection removes sensitive fields from API responses based on the authenticated user's role. If a role has `restrictedFields` configured, those fields are stripped from every API response.

## Example

Role "Junior HR" has `restrictedFields: ["salary", "ssn", "bankAccount"]`

```json
// Original API response (before FieldProjection)
{
  "id": "abc-123",
  "name": "John Doe",
  "email": "john@company.com",
  "salary": 75000,            // ← RESTRICTED
  "ssn": "123-45-6789",       // ← RESTRICTED
  "bankAccount": "1234567890"  // ← RESTRICTED
}

// Filtered response (after FieldProjection)
{
  "id": "abc-123",
  "name": "John Doe",
  "email": "john@company.com"
  // salary, ssn, bankAccount REMOVED
}
```

---

## How It Works

```mermaid
sequenceDiagram
    participant Client
    participant FP as FieldProjectionMiddleware
    participant Controller
    
    Client->>FP: GET /api/users
    FP->>FP: Check user's role restrictedFields
    
    alt No restricted fields
        FP->>Controller: Pass through (no interception)
        Controller->>Client: Full response
    else Has restricted fields
        FP->>FP: Replace Response.Body with MemoryStream
        FP->>Controller: Forward request
        Controller->>FP: Write response to MemoryStream
        FP->>FP: Read MemoryStream content
        FP->>FP: Parse JSON → remove restricted fields
        FP->>FP: Write filtered JSON to original body
        FP->>Client: Filtered response
    end
```

### Step-by-Step

1. **Check**: Read user's role `restrictedFields` from JWT claims or cache
2. **Buffer**: Replace `Response.Body` with a `MemoryStream` to capture the controller's output
3. **Execute**: Let the controller write to the buffered stream
4. **Deserialize**: Parse the JSON response into a `JsonDocument`
5. **Filter**: Recursively walk the JSON tree, removing properties that match `restrictedFields`
6. **Write**: Serialize the filtered JSON back to the original `Response.Body`

---

## Recursive Filtering

The filtering works on nested objects and arrays:

```json
// restrictedFields: ["salary"]
// Input
{
  "users": [
    { "name": "Alice", "salary": 80000 },
    { "name": "Bob", "salary": 90000 }
  ]
}

// Output (salary removed from each array element)
{
  "users": [
    { "name": "Alice" },
    { "name": "Bob" }
  ]
}
```

---

## Performance Impact

| Aspect | Impact |
|--------|--------|
| Response buffering | Additional memory allocation (full response in memory) |
| JSON parse + filter | CPU cost proportional to response size |
| Activation | Only when role has `restrictedFields` |
| Pass-through | Zero overhead when no restrictions |

The middleware is designed to be **zero-cost when inactive** — if the user's role has no restricted fields, the middleware passes through without buffering.

---

## RestrictedFields Storage

The `restrictedFields` is stored as a JSON string on the `Role` entity:

```csharp
public class Role : AuditableEntity<Guid>
{
    public string? RestrictedFields { get; set; }
    // JSON: ["salary", "ssn", "bankAccount"]
}
```

Parsed by the middleware at request time:
```csharp
var restrictedFields = JsonSerializer.Deserialize<List<string>>(role.RestrictedFields);
```
