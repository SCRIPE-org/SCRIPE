# Result Pattern

> **Source**: `Core.Application/Common/Result.cs`, `Core.Application/Common/AppError.cs`
> **Depth**: Discriminated union, error types, controller mapping.

---

## Result\<T\> Pattern

Instead of throwing exceptions for business errors, handlers return `Result<T>`:

```csharp
public class Result<T>
{
    public bool IsSuccess { get; }
    public T? Value { get; }
    public AppError? Error { get; }

    private Result(T value)
    {
        IsSuccess = true;
        Value = value;
    }

    private Result(AppError error)
    {
        IsSuccess = false;
        Error = error;
    }

    public static Result<T> Success(T value) => new(value);
    public static Result<T> Failure(AppError error) => new(error);
    public static Result<T> Failure(string message) => new(new AppError(message));
}
```

## Non-Generic Result

For commands that don't return a value:

```csharp
public class Result
{
    public bool IsSuccess { get; }
    public AppError? Error { get; }

    public static Result Success() => new() { IsSuccess = true };
    public static Result Failure(AppError error) => new() { Error = error };
}
```

---

## AppError

```csharp
public record AppError(
    string Message,
    string? Code = null,
    ErrorType Type = ErrorType.Validation);

public enum ErrorType
{
    Validation,     // 400 Bad Request
    NotFound,       // 404 Not Found
    Conflict,       // 409 Conflict
    Unauthorized,   // 401 Unauthorized
    Forbidden,      // 403 Forbidden
    Internal        // 500 Internal Server Error
}
```

---

## Controller Mapping

```csharp
// Extension method on controller
protected IActionResult FromResult<T>(Result<T> result)
{
    if (result.IsSuccess)
        return Ok(result.Value);

    return result.Error!.Type switch
    {
        ErrorType.NotFound => NotFound(result.Error),
        ErrorType.Validation => BadRequest(result.Error),
        ErrorType.Conflict => Conflict(result.Error),
        ErrorType.Unauthorized => Unauthorized(result.Error),
        ErrorType.Forbidden => Forbid(),
        _ => StatusCode(500, result.Error)
    };
}
```

---

## Why Not Exceptions?

| Aspect | Exceptions | Result Pattern |
|--------|-----------|---------------|
| Performance | Stack unwinding (expensive) | Simple object return (cheap) |
| Control flow | `try/catch` at multiple levels | Pattern matching at call site |
| Type safety | Unchecked — any exception anywhere | Checked — compiler enforces handling |
| Debuggability | Breaks on first-chance exceptions | Clean breakpoints on error paths |
