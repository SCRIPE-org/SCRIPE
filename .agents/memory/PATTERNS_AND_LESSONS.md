# SCRIPE Engineering Patterns & Lessons Learned

> Known edge cases, pitfalls avoided, and battle-tested patterns for the SCRIPE platform.

---

## 1. EF Core & Database Persistence

- **Avoid `.Include()` without `.Select()` in Queries:**
  - *Pitfall:* Large unprojected entity graphs cause severe memory spikes and N+1 queries.
  - *Rule:* Always project using `.Select(x => new Dto { ... })` and apply `.AsNoTracking()`.
- **String Column Max Lengths:**
  - *Pitfall:* Unbounded strings default to `nvarchar(max)` / `text`, preventing index creation.
  - *Rule:* Always specify `.HasMaxLength(N)` on all string properties in `IEntityTypeConfiguration<T>`.
- **RowVersion Handling in DTOs:**
  - *Pitfall:* Forgetting `RowVersion` in update requests breaks optimistic concurrency checks.
  - *Rule:* Always include `byte[] RowVersion` in update command payloads and verify on update.

---

## 2. Next.js & React 19 Frontend

- **React 19 Compiler Dependency Arrays:**
  - *Pitfall:* Passing `[item?.id]` into `useEffect` causes hydration and memoization churn.
  - *Rule:* Always extract to a stable local scalar variable (`const itemId = item?.id;`) before passing into dependencies.
- **Lightweight Derived Values:**
  - *Pitfall:* Wrapping `.find()` or `.filter()` on small arrays in manual `useMemo` adds overhead.
  - *Rule:* Calculate directly in render. Let the React Compiler handle auto-memoization.
- **Sub-Module Locale Registration:**
  - *Pitfall:* Adding locale files inside a sub-module without registering in `core/locales/module-registry.ts` results in missing translation keys in production.
  - *Rule:* Every new sub-module locale file pair must be exported and registered in `module-registry.ts`.
