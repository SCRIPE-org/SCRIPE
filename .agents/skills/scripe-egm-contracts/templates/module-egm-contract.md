# `<Module / Package Name>` — EGM Architectural Contract

> **Scope:** `<Relative path>` · **Classification:** `<Peanut (Component) | Hay (Blueprint)>`

## Interface (Code-Grounded Symbols)
- `[FileName.cs:SymbolName]` — `<Public contract, command/query, hook, or component responsibility>`

## Invariants
- `<Tenant isolation / PBAC / Result<T> / 10-state precedence / schema boundary>`

## Side Effects & Persistence
- **Database Schema / Tables:** `<e.g., crm.leads (SqlServer, PostgreSql, Oracle) or None>`
- **Outbox / Events / Cache:** `<e.g., LeadStageSyncedEvent, MemoryCache prefix invalidation, or None>`

## Verification
```shell
<Exact verified build/test/arch-check command>
```

## Child Contracts
- `<Relative links ONLY to existing child EGM.md files>`
