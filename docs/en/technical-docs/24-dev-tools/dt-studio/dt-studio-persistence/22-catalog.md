# Catalog Sync

Visual baseline reconciliation (/catalog) comparing code-defined permissions, roles, features, editions, workspaces, and menus against the database.

The Catalog Sync page (/catalog) provides a visual interface over `scripe catalog discover`, `diff`, and `sync`, detecting missing, modified, renamed, or orphaned baseline records across environments.

```mermaid
graph LR
    discover(["Code Discovery"])
    diff(["DB Diff"])
    review{{"Domain Filter"}}
    sync(["Catalog Sync"])
    discover -->|"Inspect"| diff
    diff -->|"Classify"| review
    review -->|"Reconcile"| sync
```

## Page Controls

| Control | Behavior |
| --- | --- |
| Environment Selector | Switch between development, local, and production targets for diffing and reconciliation. |
| Domain Tabs | Inspect Permissions, Roles, Features, Editions, Workspaces, Menus, and Internal Tenant health. |
| Drift Filter | Filter items by all, missing, modified, renamed, or orphaned status. |
| Prune Orphans Guard | Opt-in toggle protected by an explicit ConfirmationDialog when targeting production. |
| Dry Run & Live Sync | Preview exact reconciliation actions before applying changes to the database. |

## Engine API

| Method | Endpoint | Behavior |
| --- | --- | --- |
| GET | /api/catalog/discover | Discover code-defined baseline catalog definitions. |
| GET | /api/catalog/diff?env=development | Compute drift between code catalogs and persisted DB state. |
| POST | /api/catalog/sync | Execute `scripe catalog sync` with optional `--prune-orphans` and `--dry-run`. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe catalog discover
$ scripe catalog diff -e development --fail-on-drift
$ scripe catalog sync -e development --dry-run
$ scripe catalog sync -e development --confirm
```

> [!WARNING]
> **Production Safety**
> 
> Orphan pruning in production requires explicit confirmation through the Critical ConfirmationDialog and `--confirm` flag.

---

## See Also

- [Database](../../technical-docs/24-dev-tools/dt-studio/dt-studio-persistence)
- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)

