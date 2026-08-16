# Drift official documentation — Migrations (overview)

- URL: https://raw.githubusercontent.com/simolus3/drift/develop/docs/content/migrations/index.md
- Rendered equivalent: https://drift.simonbinder.eu/migrations/ — **FETCH FAILED** (site returned no output). Retrieved from docs source in the canonical repo instead.
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — project's own documentation source.
- Recency: `develop` branch as of 2026-08-16.
- Bias: Maintainer-authored; promotional about drift's tooling. The warning about manual migrations being error-prone cuts against self-interest and is credible.

## Verbatim quotes

Page description:

> "Tooling and APIs to safely change the schema of your database."

> "Drift enforces type-safe queries through a strict schema. Modifying this schema requires writing migrations. The framework offers various APIs, command-line tools, and testing utilities to streamline and enhance the reliability of database migration development."

### Configuration (`build.yaml`)

```yaml
targets:
  $default:
    builders:
      drift_dev:
        options:
          databases:
            # Required: A name for the database and its path
            my_database: lib/database.dart

            # Optional: Add more databases
            another_db: lib/database2.dart
```

```yaml
targets:
  $default:
    builders:
      drift_dev:
        options:
          # The directory where the test files are stored:
          test_dir: test/drift/ # (default)

          # The directory where the schema files are stored:
          schema_dir: drift_schemas/  # (default)
```

### The primary command

> "Generate the initial schema file before modifying your database schema:"

```bash
dart run drift_dev make-migrations
```

> "After making changes, increment the `schemaVersion` in your database class and run the command again"

> "This generates:
>
> - A step-by-step migration file adjacent to your database class for incremental migration writing
> - A test file for migration validation, including sample data integrity tests"

### Worked example

```dart
import 'package:drift/drift.dart';

import 'database.steps.dart';

part 'database.g.dart';

@DriftDatabase(...)
class MyDatabase extends _$MyDatabase {
  MyDatabase(super.e);

  @override
  int get schemaVersion => 2; // bump because the tables have changed.

  @override
  MigrationStrategy get migration {
    return MigrationStrategy(
      onUpgrade: _schemaUpgrade,
    );
  }
}

extension Migrations on GeneratedDatabase {
  OnUpgrade get _schemaUpgrade => stepByStep(
    from1To2: (m, schema) async {
      await m.createTable(schema.groups);
    },
  );
}
```

### Warning against manual migrations

> "!!! warning "Manual migrations are error-prone"
>     Manual migration writing is error-prone and risks data loss. Use the `make-migrations` command instead."

> "Higher-level query APIs like `select`, `update`, or `delete` work in migration callbacks, but Drift expects the latest schema for SQL statements and result mapping. Avoid running queries in migrations when possible."

### During development

> "During active development, frequently changing schemas don't require migrations yet. Delete your app's data and reinstall—the database will be recreated with all tables. Note that uninstalling alone may not remove backed-up database files on Android."

### `beforeOpen`

> "Use the `beforeOpen` parameter in `MigrationStrategy` to populate data after database creation. It runs after migrations but before other queries, executing whenever the database opens"

```dart
beforeOpen: (details) async {
  if (details.wasCreated) {
    // ...
  }
  await customStatement('PRAGMA foreign_keys = ON');
}
```

## What this supports / refutes

- **Supports**: drift has first-class, versioned migration machinery — `schemaVersion` (int), `MigrationStrategy`, `onCreate`/`onUpgrade`/`beforeOpen`, plus a **single generator command (`dart run drift_dev make-migrations`)** that emits both the step-by-step migration scaffold *and* the migration tests. This is exactly what an offline-first store needs, where the local schema outlives app versions.
- **Supports**: `beforeOpen` is the documented hook for pragmas. This is where `PRAGMA foreign_keys = ON` and (relevant to the purge question) `PRAGMA secure_delete` would go. Note that the *encryption* key pragma goes earlier, in `NativeDatabase`'s `setup`, not `beforeOpen` (see file 123).
- **Directly relevant warning**: "uninstalling alone may not remove backed-up database files on Android." **This is a purge/logout finding, not just a dev-convenience note** — Android auto-backup can carry the database off-device. Combined with the `flutter_secure_storage` auto-backup warning (file 134), this means Android backup rules must be explicitly configured to exclude both the DB and the key store. Otherwise "purge on logout/revocation" is defeated by a cloud copy.
- **Supports the "don't hand-roll migrations" position**: drift's own docs label manual migrations "error-prone" and a data-loss risk, and route users to the generator.
