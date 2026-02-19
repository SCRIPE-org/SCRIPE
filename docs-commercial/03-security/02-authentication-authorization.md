# Authentication & Authorization

> JWT-based authentication with OTP support and hierarchical Role-Based Access Control.

---

## Authentication Methods

### JWT Bearer Authentication

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant DB
    
    Client->>API: POST /auth/login<br/>{email, password}
    API->>DB: Validate credentials
    DB-->>API: Admin entity
    API->>API: Generate JWT (access_token)<br/>Generate Refresh Token
    API-->>Client: Set-Cookie: access_token (httpOnly)<br/>Set-Cookie: refresh_token (httpOnly)<br/>Set-Cookie: csrf_token (JS-readable)
    
    Note over Client,API: Subsequent requests
    Client->>API: GET /api/admins<br/>Cookie: access_token<br/>X-CSRF-Token: csrf_token
    API->>API: Validate JWT + CSRF
    API-->>Client: 200 OK
```

### JWT Token Claims

| Claim | Example | Purpose |
|-------|---------|---------|
| `sub` | `550e8400-...` | Admin ID |
| `email` | `admin@acme.com` | Email address |
| `tenant_id` | `660e8400-...` | Tenant association |
| `admin` | `true` | Admin flag |
| `is_protected` | `true` | Super admin flag |
| `exp` | `1707849600` | Expiration timestamp |
| `jti` | `uuid-v4` | Unique token ID |

### Refresh Token Rotation

```mermaid
sequenceDiagram
    participant Client
    participant API
    
    Client->>API: POST /auth/refresh<br/>Cookie: refresh_token_v1
    API->>API: Validate refresh_token_v1
    API->>API: Invalidate refresh_token_v1 ❌
    API->>API: Generate refresh_token_v2 ✅
    API-->>Client: New access_token<br/>New refresh_token_v2
    
    Note over Client,API: Old token reuse attempt
    Client->>API: POST /auth/refresh<br/>Cookie: refresh_token_v1 (stolen)
    API->>API: Token already invalidated!
    API-->>Client: 401 Unauthorized
    API->>API: Revoke ALL tokens for this admin<br/>(token family theft detected)
```

### OTP (One-Time Password)

| Method | Flow | Expiration |
|--------|------|-----------|
| **TOTP** | Admin scans QR code → generates 6-digit code from authenticator app | 30 seconds |
| **Email OTP** | System sends 6-digit code to registered email | 10 minutes |

---

## Authorization: RBAC Hierarchy

```mermaid
graph TB
    ADMIN[Admin] -->|assigned to| ROLE[Role<br/>tenant-scoped]
    ROLE -->|has many| RP[RolePermission]
    RP -->|references| PERM[Permission<br/>system-wide]
    RP -->|optional| RF[RestrictedFields<br/>field-level control]
    
    TENANT[Tenant] -->|controls| TP[TenantPermission<br/>permission availability]
    TP -->|filters| PERM
```

### Permission Categories (~40 Permissions)

```
admins.*          roles.*          tenants.*        menus.*
├── view          ├── view         ├── view         ├── view
├── create        ├── create       ├── create       ├── create
├── edit          ├── edit         ├── edit         ├── edit
├── delete        ├── delete       ├── delete       └── delete
└── block         └── assign       └── settings

audit.*           webhooks.*       emails.*         templates.*
├── view          ├── view         ├── view         ├── view
└── export        ├── create       ├── create       ├── create
                  └── delete       └── send         ├── edit
                                                    └── delete

dashboard.*       recycle-bin.*    downloads.*      settings.*
├── view          ├── view         └── export       ├── view
└── export        ├── restore                       └── edit
                  └── purge
```

### Tenant Permission Scoping

Parent tenants control which permissions their children can use:

```
System Permissions:     40 total
Enterprise Tenant:      40 granted (all)
Starter Tenant:         20 granted (subset)
│
├── Role "Manager":     15 permissions (from tenant's 20)
└── Role "Viewer":       5 permissions (from tenant's 20)
```

### Field-Level Access Control

Roles can restrict which response fields are visible:

```json
// Role "HR Manager" — can see everything
{ "restrictedFields": [] }

// Role "Department Head" — salary hidden
{ "restrictedFields": ["salary", "ssn", "bankAccount"] }
```

API responses automatically filter restricted fields to `null`.
