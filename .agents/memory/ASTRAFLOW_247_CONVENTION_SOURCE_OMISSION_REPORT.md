# AstraFlow 2.4.7 convention mapping: source omission control

**Status:** Non-blocking enhancement report; continue the SCRIPE migration on 2.4.7.

## Package and version

- `AstraFlow.Mapper.Conventions` 2.4.7
- Related reporting: `AstraFlow.Diagnostics` 2.4.7
- Consumer: SCRIPE backend, targeting .NET 10

## Expected behavior

SCRIPE needs a per-mapping way to explicitly declare source members that are intentionally omitted from a destination DTO. This should suppress only the corresponding `AFC002` finding, keep the omission visible in the mapping plan, and preserve strict checks for unmapped destination members, nullable/numeric conversions, required members, and sensitive destinations.

## Observed behavior and evidence

The 2.4.7 public `ConventionMappingExpression<TSource, TDestination>` API exposes `Include(string)` for destination members and `Ignore(string)` for destination members. It has no source-member ignore or omission-allowlist API. `AFC002` reports a readable source member that is not mapped to the destination. The troubleshooting guide directs consumers to use `Ignore`, `Include`, or temporarily disable strict mode; those APIs do not express intentional source omissions.

Evidence inspected from the 2.4.7 NuGet package:

- `lib/net10.0/AstraFlow.Mapper.Conventions.xml`, members `ConventionMappingExpression<TSource, TDestination>.Include(String)` and `.Ignore(String)`.
- `docs/api-reference.md`, diagnostic `AFC002`.
- `docs/convention-mapping.md`, “Include And Ignore” and “Strict Mode” sections.
- `docs/troubleshooting.md`, “Convention Mapping Fails With AFC001 Or AFC002”.

Upstream source references:

- [Convention mapping API](https://github.com/seifmoustafa/AstraFlow/blob/v2.4.7/src/AstraFlow.Mapper.Conventions/ConventionMappingOptions.cs)
- [Convention mapping guide](https://github.com/seifmoustafa/AstraFlow/blob/v2.4.7/docs/convention-mapping.md)
- [AFC001/AFC002 troubleshooting](https://github.com/seifmoustafa/AstraFlow/blob/v2.4.7/docs/troubleshooting.md#convention-mapping-fails-with-afc001-or-afc002)

## Impact and requested change

SCRIPE entity-to-DTO convention maps intentionally omit audit properties, navigation properties, and other fields outside a response contract. Strict mode currently treats these omissions as `AFC002` failures. Add an explicit source-side API, such as `IgnoreSource(nameof(Source.AuditField))` or `AllowUnmappedSource(...)`, with per-pair scope and plan visibility. It should exempt only the named source members from `AFC002` and leave all other strict diagnostics unchanged.

## Current path and migration status

SCRIPE currently sets `StrictMode = false` for convention mapping. The findings remain available through AstraFlow diagnostics, and the sensitive-member guard remains deny-by-default. In 2.4.7 this also makes warning findings such as `AFC001`, `AFC006`, and `AFC007` non-fatal, so this is a documented validation tradeoff that should be removed when source omission control exists.

This limitation does **not** make the remaining AstraFlow migration unsafe or impossible; continue using 2.4.7 while reviewing emitted diagnostics. No hotfix is required to proceed.
