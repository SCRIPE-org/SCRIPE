# AstraFlow Ecosystem Lock and Evolution

## Target and package hygiene

- SCRIPE-Backend targets `net10.0`; do not retarget to .NET 11 preview.
- Follow [Dependency upgrades](../../../../AGENTS.md#dependency-upgrades). Resolve the latest compatible stable release shared by every AstraFlow package and the CLI. Update `SCRIPE-Backend/Directory.Packages.props` and the root `.config/dotnet-tools.json` together. Keep explicit tested pins. Never downgrade automatically or introduce a second tool manifest.
- Use Central Package Management. Do not add package versions directly to project references.
- Keep generators and analyzers private, scoped to Application/API consumers, and isolated from runtime references.

## Family capability map

| Package | SCRIPE integration |
| --- | --- |
| `AstraFlow` | Aggregate package for the API host where the framework bundle is composed. |
| `AstraFlow.Analyzers` | Compile-time guidance in Application/API projects; private asset. |
| `AstraFlow.AspNetCore` | ASP.NET Core result/diagnostics integration in the API host. |
| `AstraFlow.Assertions` | Test assertions; use its supported assertion types and overloads. |
| `AstraFlow.Cli` | Pinned local CLI for inspection, validation, reports, graphs, scans, and assertion analysis. |
| `AstraFlow.Contracts` | Domain-level request/event contracts that avoid mediator runtime references. |
| `AstraFlow.Diagnostics` | Startup registration, request coverage, mapper/catalog, plan, projection, and findings reports. |
| `AstraFlow.FluentValidation` | Validation options and mediator pipeline integration; SCRIPE's Result behavior adapts validation failures to `Result` responses. |
| `AstraFlow.Generators` | Compile-time mapping and registration generation; reference as a private analyzer. |
| `AstraFlow.Mapper` | Runtime mapper contract/catalog and generated mapper metadata. |
| `AstraFlow.Mapper.Conventions` | Convention profiles, explicit value resolvers, and sensitive-member allow decisions. |
| `AstraFlow.Mapper.EntityFrameworkCore` | Projection registration, query projection, and provider SQL translation validation. |
| `AstraFlow.Mediator` | CQRS requests, handlers, notifications, and ordered pipeline behavior registration. |
| `AstraFlow.OpenTelemetry` | Request/notification spans and metrics plus validation instrumentation, wired to the host's OpenTelemetry SDK. |
| `AstraFlow.Security` | Sensitive-data metadata, policy, and redaction integration. |
| `AstraFlow.Testing` | Handler harnesses and shared test fakes/utilities. |

Use each package where its feature fits SCRIPE's boundaries. Do not add a package to unrelated projects just to maximize reference counts.

## Integration rules

- Keep commands, queries, streams, notifications, and domain events on AstraFlow contracts and mediator APIs. Preserve SCRIPE's `Result<T>` semantics; do not throw business errors.
- Prefer generated mapping for compile-time member copies. Keep convention maps for justified domain profiles, value resolvers, and explicit sensitive-field decisions. Use EF projections for read paths that can be translated by the active provider.
- Register `AddAstraFlowMapper` before `AddAstraFlowConventionMapping`; register diagnostics after the framework and module services it must report.
- Keep `RequireExplicitSensitiveMemberAllow` enabled. Sensitive destination writes require an explicit mapping decision.
- Verify `StrictMode` and omission handling against the installed release. Keep mapping findings observable, review AFC001/AFC002/AFC006/AFC007 and test the intended startup behavior. Report unsupported mappings without disabling unrelated diagnostics.
- `AstraFlow.Diagnostics` catalog checks and provider-specific SQL translation checks are distinct. Provider checks must use each active relational DbContext's model/provider, must not open a database connection, and must not mix projections from unrelated modules.
- Keep OpenTelemetry payload-free: do not attach DTO values, secrets, raw exception messages, or user-controlled identifiers to framework spans or metric labels.
- Use `AstraFlow.Assertions` when its API supports the semantic check. If an assertion overload is absent, use a supported AstraFlow form or the test runner's assertion API, preserve the test's semantics, and report the API gap. Do not add AwesomeAssertions or FluentAssertions back.
- Use the SCRIPE CLI wrapper (`scripe astraflow ...`) for version status, doctor, package lockstep, and project scans. From the root, run `dotnet tool restore`, check `dotnet tool list --local` against the manifest and run `dotnet tool run astraflow -- --help` to verify the available standalone commands.

## Framework enhancement report

Report every AstraFlow package/CLI defect, limitation, documentation mismatch, or missing API. Include:

1. **Package and version** — exact package/tool and pinned version.
2. **Expected behavior** — the capability SCRIPE needs and why.
3. **Observed behavior** — minimal reproduction, actual diagnostic/compiler/runtime output, and documented API evidence.
4. **Impact and requested change** — affected SCRIPE layer and the smallest compatible fix.
5. **Current path** — supported implementation used while waiting, whether it is behavior-preserving, and whether it blocks any remaining migration work.

Send reports to the internal AstraFlow fixes thread or create a sanitized public AstraFlow issue when authorized. Continue unrelated migration work after reporting. Stop only when the missing AstraFlow behavior makes the remaining change unsafe or impossible, and leave the goal active with the exact blocker documented.
