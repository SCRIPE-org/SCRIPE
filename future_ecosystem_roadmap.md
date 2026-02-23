# Future Ecosystem Roadmap (Phase 2 & 3)

This document parks the architecture for two massive platform upgrades that will be implemented *after* the Core Edition/Feature Toggling system is stabilized.

## 1. Identity Provider (OIDC Server) Integration

**The Goal**: Turn NEXORA into an OAuth2/OIDC Token Server (like Keycloak or IdentityServer) so third-party applications can authenticate against NEXORA users.

### The Architecture Plan
1.  **Technology Choice**: OpenIddict, because it integrates deeply with ASP.NET Core without the heavy licensing costs of IdentityServer (Duende).
2.  **Database Integration**: We will add the OpenIddict EF Core tables to the `Identity` module (`OpenIddictApplications`, `OpenIddictAuthorizations`, `OpenIddictScopes`, `OpenIddictTokens`).
3.  **Endpoints**:
    *   `/connect/authorize`: The Authorization endpoint where third-party apps redirect users.
    *   `/connect/token`: The Token endpoint where third-party apps exchange Auth Codes for JWTs.
    *   `/connect/userinfo`: Standard OIDC profile endpoint.
4.  **Frontend Changes**: The Next.js frontend will act as an OAuth2 client, replacing direct password submission with an Auth Code + PKCE flow.
5.  **Multi-Tenancy Catch**: OpenIddict does not natively understand our hierarchical multi-tenancy. We will need to inject a custom `IOpenIddictClaimsPrincipalHandler` to map our `TenantId` explicitly into the tokens it issues.

---

## 2. Auto API Controllers (Dynamic REST Endpoints)

**The Goal**: Eliminate the need to write `Controller` files for module features. The system should automatically map MediatR `IRequest` objects to REST APIs.

### The Architecture Plan
1.  **Technology Choice**: ASP.NET Core `IEndpointRouteBuilder` + Reflection (or .NET 8 Source Generators for zero reflection cost).
2.  **The Marker Interface**: We will introduce `IHttpApiCommand` and `IHttpApiQuery` to marker MediatR requests.
    ```csharp
    public record CreateInvoiceCommand : IHttpApiCommand, IRequest<Result<InvoiceDto>> 
    {
        public string Method => "POST";
        public string Route => "api/v1/invoices";
    }
    ```
3.  **The Middleware Bridge**:
    *   During `OnApplicationInitialization`, we scan all loaded module assemblies for classes implementing these markers.
    *   We dynamically call `app.MapMethods(Route, new[] { Method }, ...)` for each one.
    *   The delegate will inject `IMediator`, bind the request body/query to the Command/Query object, send it, and map the `Result<T>` to HTTP status codes recursively.
4.  **Swagger Integration**: We must implement an `IApiDescriptionProvider` to ensure Swagger UI can see these dynamic routes and still generate correct OpenAPI specifications for frontend type syncing.
5.  **Performance Check**: Use Source Generators instead of Reflection if startup time degrades by > 200ms with > 1000 features.
