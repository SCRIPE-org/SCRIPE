# REST API Reference

## API Overview

NEXORA exposes **92 REST API endpoints** organized across 18 controllers.

## Base URL
```
https://your-domain.com/api
```

## Authentication

All protected endpoints require a JWT access token:
```
Authorization: Bearer <access_token>
```

## Endpoint Summary

### Authentication (14 endpoints)
| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/admin/auth/login` | Public | Admin login |
| POST | `/admin/auth/register` | Public | Admin registration |
| POST | `/admin/auth/refresh` | Cookie | Refresh access token |
| POST | `/admin/auth/logout` | JWT | Logout |
| POST | `/admin/auth/forgot-password` | Public | Request password reset |
| POST | `/admin/auth/reset-password` | Public | Reset password |
| POST | `/admin/auth/verify-otp` | JWT | Verify OTP code |
| POST | `/admin/auth/resend-otp` | JWT | Resend OTP |
| POST | `/user/auth/login` | Public | User login |
| POST | `/user/auth/register` | Public | User registration |
| POST | `/user/auth/refresh` | Cookie | Refresh token |
| POST | `/user/auth/logout` | JWT | Logout |
| POST | `/user/auth/forgot-password` | Public | Request reset |
| POST | `/user/auth/reset-password` | Public | Reset password |

### Admin Management (10 endpoints)
| Method | Path | Permission | Purpose |
|--------|------|-----------|---------|
| GET | `/admins` | admins.view | List admins |
| GET | `/admins/{id}` | admins.view | Get admin detail |
| POST | `/admins` | admins.create | Create admin |
| PUT | `/admins/{id}` | admins.edit | Update admin |
| DELETE | `/admins/{id}` | admins.delete | Delete admin |
| PUT | `/admins/{id}/block` | admins.block | Block admin |
| PUT | `/admins/{id}/unblock` | admins.block | Unblock admin |
| PUT | `/admins/{id}/roles` | admins.edit | Assign roles |
| POST | `/admins/{id}/image` | admins.edit | Upload image |
| PUT | `/admins/{id}/password` | admins.edit | Reset password |

### Roles (8 endpoints)
| Method | Path | Permission | Purpose |
|--------|------|-----------|---------|
| GET | `/roles` | roles.view | List roles |
| GET | `/roles/{id}` | roles.view | Get role detail |
| POST | `/roles` | roles.create | Create role |
| PUT | `/roles/{id}` | roles.edit | Update role |
| DELETE | `/roles/{id}` | roles.delete | Delete role |
| GET | `/roles/{id}/permissions` | roles.view | Get permissions |
| PUT | `/roles/{id}/permissions` | roles.edit | Assign permissions |
| PUT | `/roles/{id}/restricted-fields` | roles.edit | Set field restrictions |

## Response Format

All responses follow a consistent format:
```json
{
  "isSuccess": true,
  "value": { ... },
  "error": null
}
```

Error responses:
```json
{
  "isSuccess": false,
  "value": null,
  "error": {
    "message": "Email already exists",
    "code": "ADMIN_EMAIL_DUPLICATE",
    "type": "Conflict"
  }
}
```
