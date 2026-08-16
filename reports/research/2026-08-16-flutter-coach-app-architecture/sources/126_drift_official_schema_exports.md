# Drift official documentation — Exporting schemas

- URL: https://raw.githubusercontent.com/simolus3/drift/develop/docs/content/migrations/exports.md
- Rendered equivalent: https://drift.simonbinder.eu/migrations/exports/ — **FETCH FAILED**. Retrieved from docs source in the canonical repo.
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — project's own documentation source.
- Recency: `develop` branch as of 2026-08-16.
- Bias: Maintainer-authored. Notably candid about a design flaw ("two __fatal flaws__") in drift's own earlier approach, which raises credibility.

## Verbatim quotes

> "!!! warning "Important Note"
>
>     This command is specifically for exporting schemas.
>     If you are using the `make-migrations` command, this is already done for you."

> "By design, drift's code generator can only see the current state of your database
> schema. When you change it, it can be helpful to store a snapshot of the older
> schema in a file.
> Later, drift tools can take a look at all the schema files to validate the migrations
> you write."

> "We recommend exporting the initial schema once. Afterwards, each changed schema version
> (that is, every time you change the `schemaVersion` in the database) should also be
> stored."

Recommended layout:

```
my_app
  .../
  lib/
    database/
      database.dart
      database.g.dart
  test/
    generated_migrations/
      schema.dart
      schema_v1.dart
      schema_v2.dart
  drift_schemas/
    drift_schema_v1.json
    drift_schema_v2.json
  pubspec.yaml
```

> "Exporting schemas and generating code for them can't be done with `build_runner` alone, which is
> why this setup described here is necessary."

> "We hope it's worth it though! Verifying migrations can give you confidence that you won't run
> into issues after changing your database."

### The exact command (VERIFIED)

```
$ mkdir drift_schemas
$ dart run drift_dev schema dump lib/database/database.dart drift_schemas/
```

> "You'll need to run this command every time you change the schema of your database and increment the `schemaVersion`."

> "Drift will name the files in the folder `drift_schema_vX.json`, where `X` is the current `schemaVersion` of your
> database."

Explicit path form when version extraction fails:

```
$ dart run drift_dev schema dump lib/database/database.dart drift_schemas/drift_schema_v3.json
```

> "!!! tip "Dumping a database"
>
>     If, instead of exporting the schema of a database class, you want to export the schema of an existing sqlite3
>     database file, you can do that as well! `drift_dev schema dump` recognizes a sqlite3 database file as its first
>     argument and can extract the relevant schema from there."

> "The goal of these exported schemas is to match the actual `CREATE` statements making up your database.
> For this reason, some columns like booleans and date time values get generated as the inner SQL type.
> Using the actual source of truth as a snapshot instead of higher-level drift types makes exported schemas more
> resilient to changes in your app or drift that could affect how the schema gets generated."

### The Flutter-import landmine (important, under-documented elsewhere)

> "while drift has a pretty good idea about your database schema just by looking at your code ... some details require running Dart."

> "Since drift schemas aim to be a complete representation of your database (which includes default
> values), we have to run parts of the code like `computeDefaultContent`!"

On the previous approach, verbatim including drift's own emphasis:

> "This approach has two __fatal flaws__:
>
> 1. When you later remove the `computeDefaultContent` method because later schema versions don't
>    require it anymore, generated code for older schema versions calls a method that doesn't exist.
> 2. When you later change the implementation of `computeDefaultContent`, that implicitly changes the
>    schema (and requires a migration)."

> "You run `drift_dev` with `dart`, but your app may well import Flutter-specific APIs"

> "To evaluate the default value here, we'd have to evaluate `Colors.red.shade600.value`. And since
> `Color` is defined in `dart:ui` (which is not available to Dart CLI apps), drift won't be able to analyze
> the schema."

> "On the other hand, importing Flutter into the database file alone is not a problem"

Debug escape hatch:

```
dart run drift_dev make-migrations --export-schema-startup-code=schema_description.dart
```

```
dart run schema_description.dart
```

> "While we hope that this will not affect most users, it can be a challenging issue to resolve."

## What this supports / refutes

- **Confirms the exact command name `dart run drift_dev schema dump <database.dart> <schema_dir>`** — verified literally, not guessed. Output files are named `drift_schema_vX.json`.
- **Supports**: the schema-snapshot workflow is a **committed-artifact discipline**. `drift_schemas/*.json` must be checked into git and reviewed like migrations. This is a CI gate, not a developer convenience: without the snapshot for version N, you cannot generate or test the migration into N+1.
- **Supports**: `schema dump` can also read an **existing sqlite3 database file**. Useful for capturing the schema off a real device pulled from a pilot to diagnose drift between expected and actual.
- **Concrete adoption risk for SCRIPE** (this is the most actionable finding on this page): `drift_dev` runs under plain `dart`, not Flutter. If any column default transitively references a Flutter/`dart:ui` symbol (a `Color`, or even a constant defined in a file that imports Flutter), **schema export breaks**. Mitigation is an architectural rule to write into the coach app's conventions from day one: *column defaults must only reference core-Dart constants; keep the table definitions in files that do not transitively import Flutter.* Cheap to enforce upfront, painful to retrofit.
- **Supports the CI design**: `make-migrations` must run in CI on a `dart`-only toolchain, and a diff in `drift_schemas/` without a `schemaVersion` bump should fail the build.
