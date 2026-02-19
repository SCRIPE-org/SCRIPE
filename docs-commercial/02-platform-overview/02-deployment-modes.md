# Deployment Modes

## Mode 1: Monolith (Default)

All modules run in a single process. Simplest deployment, lowest infrastructure cost.

**Best for**: Small to medium organizations, development, staging environments.

| Pros | Cons |
|------|------|
| Simple deployment | Single point of failure |
| Low latency (in-process calls) | Vertical scaling only |
| Easy debugging | All modules share resources |

## Mode 2: Gateway

An API gateway sits in front of individual module deployments.

**Best for**: Medium organizations needing independent scaling of specific modules.

## Mode 3: Microservice

Each module runs as an independent service with its own database.

**Best for**: Large enterprises requiring independent deployment, scaling, and team autonomy.

| Aspect | Detail |
|--------|--------|
| Communication | Event-driven (Outbox + Event Bus) |
| Database | Per-module database |
| Deployment | Per-module containers |
| Scaling | Independent per module |

## Switching Modes

```bash
# Monolith (default)
MODULE_NAME=""

# Microservice: Identity module only
MODULE_NAME="Identity"

# Microservice: Inventory module only
MODULE_NAME="Inventory"
```

No code changes, no recompilation. The same binary supports all three modes.
