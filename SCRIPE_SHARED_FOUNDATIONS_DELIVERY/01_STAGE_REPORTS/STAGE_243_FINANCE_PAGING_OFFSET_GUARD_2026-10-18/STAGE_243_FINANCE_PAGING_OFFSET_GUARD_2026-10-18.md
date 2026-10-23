# Stage 243 — Finance paging offset guard

Date: 2026-10-18

## Change

`CustomerInvoiceRepository.GetPagedAsync` and `RecordedPaymentRepository.GetPagedAsync` now normalize page and page size once, calculate the offset in `long`, and return an empty page with the filtered total when the requested offset is beyond the result set. The existing page-size cap of 100 and query filters are preserved. This avoids signed 32-bit overflow in `(page - 1) * pageSize`, which could otherwise pass a negative offset to EF for large page numbers.

## Verification

Command, from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build src\Modules\Finance\Finance.Infrastructure\Finance.Infrastructure.csproj -c Release --no-restore -m:1 -nr:false -p:UseSharedCompilation=false --verbosity minimal
```

Result: **exit 0**, Finance Infrastructure Release build succeeded with **0 warnings and 0 errors**.

Finance integration tests were **not run for this slice**. The latest bounded attempt in Stage 241 failed before test discovery/assertions because VSTest could not connect to its testhost; no test counts or database assertions were produced. Do not treat the build as runtime or test acceptance.

## Scope and status

- Changed files: `src/Modules/Finance/Finance.Infrastructure/Persistence/Repositories/CustomerInvoiceRepository.cs`, `src/Modules/Finance/Finance.Infrastructure/Persistence/Repositories/RecordedPaymentRepository.cs`.
- No database, migration, Party source, or Git metadata was changed or inspected.
- No commit was made because this slice lacks relevant passing test evidence.
- PostgreSQL Finance runtime status is unchanged; historical successful runs remain in earlier stage reports, while final-source verification remains open.

## Follow-up verification (Stage 247)

The missing regression evidence was added and executed in Stage 247. `Finance_list_repositories_handle_maximum_page_without_offset_overflow` verifies the invoice and payment repositories both preserve `TotalCount=1` and return an empty page for `int.MaxValue` page/page size on the guarded PostgreSQL scratch. The focused Finance test project Release build passes with 0 warnings/errors and the PostgreSQL fact passes **1/1**, exit 0. See `../STAGE_247_FINANCE_PAGING_OVERFLOW_POSTGRESQL_VERIFICATION_2026-10-18/STAGE_247_FINANCE_PAGING_OVERFLOW_POSTGRESQL_VERIFICATION_2026-10-18.md`.
