# Drift official documentation — Testing migrations

- URL: https://raw.githubusercontent.com/simolus3/drift/develop/docs/content/migrations/tests.md
- Rendered equivalent: https://drift.simonbinder.eu/migrations/tests/ — **FETCH FAILED**. Retrieved from docs source in the canonical repo.
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — project's own documentation source; command names verified literally.
- Recency: `develop` branch as of 2026-08-16. References "since drift 2.22" for web support.
- Bias: Maintainer-authored.

## Verbatim quotes

> "!!! warning "Important Note"
>
>       If you are using the `make-migrations` command, tests are already generated for you."

> "While migrations can be written manually without additional help from drift, dedicated tools testing
> your migrations help to ensure that they are correct and aren't loosing any data."

The three-step model, verbatim:

> "Drift's migration tooling consists of the following steps:
>
> 1. After each change to your schema, use a tool to export the current schema into a separate file.
> 2. Use a drift tool to generate test code able to verify that your migrations are bringing the database
>    into the expected schema.
> 3. Use generated code to make writing schema migrations easier."

### The exact command (VERIFIED — not guessed)

> "If we wanted to write them to `test/generated_migrations/`, we could use"

```
$ dart run drift_dev schema generate drift_schemas/ test/generated_migrations/
```

### The test shape

> "In general, a test looks like this:
>
> 1. Use `verifier.startAt()` to obtain a connection
>    to a database with an initial schema.
>    This database contains all your tables, indices and triggers from that version, created by using `Migrator.createAll`.
> 2. Create your application database with that connection. ...
> 3. Call `verifier.migrateAndValidate(db, version)`. This will initiate a migration towards the target version (here, `2`).
>    Unlike the database created by `startAt`, this uses the migration logic you wrote for your database."

> "`migrateAndValidate` will extract all `CREATE` statement from the `sqlite_schema` table and semantically compare them.
> If it sees anything unexpected, it will throw a `SchemaMismatch` exception to fail your test."

> "!!! note "Writing testable migrations"
>
>     To test migrations _towards_ an old schema version (e.g. from `v1` to `v2` if your current version is `v3`),
>     your `onUpgrade` handler must be capable of upgrading to a version older than the current `schemaVersion`.
>     For this, check the `to` parameter of the `onUpgrade` callback to run a different migration if necessary.
>     Or, use [step-by-step migrations](step_by_step.md) which do this automatically."

### Data-integrity verification (not just schema shape)

> "In addition to the changes made in your table structure, its useful to ensure that data that was present before a migration
> is still there after it ran.
> You can use `schemaAt` to obtain a raw `Database` from the `sqlite3` package in addition to a connection.
> This can be used to insert data before a migration. After the migration ran, you can then check that the data is still there."

> "To enable this feature, pass the `--data-classes` and `--companions` command-line arguments to the `drift_dev schema generate`
> command"

```
$ dart run drift_dev schema generate --data-classes --companions drift_schemas/ test/generated_migrations/
```

### Runtime schema verification

> "`drift_dev` provides an API  to verify the current schema at runtime without any additional setup on native platforms."

> "When you use `validateDatabaseSchema`, drift will transparently:
>
> - collect information about your database by reading from `sqlite3_schema`.
> - create a fresh in-memory instance of your database and create a reference schema with `Migrator.createAll()`.
> - compare the two. Ideally, your actual schema at runtime should be identical to the fresh one even though it
>   grew through different versions of your app."

> "When a mismatch is found, an exception with a message explaining exactly where another value was expected will
> be thrown."

> "Starting from drift version 2.22, this functionality is also available on the web."

> "!!! tip "Also available in DevTools"
>
>     Ensuring that the current schema matches the expected state is also a feature available in Drift's
>     [DevTools extension](../tools/devtools.md).
>     The extensions also allow resetting a database, which might be useful when working on or debugging migrations."

### Corroborating API docs (https://pub.dev/documentation/drift_dev/latest/api_migrations_native/SchemaVerifier-class.html)

> `startAt(int version)` — "Creates a `DatabaseConnection` that contains empty tables created for the known schema `version`."

> `schemaAt(int version)` — "Creates a new database and instantiates the schema with the given `version`."

> `migrateAndValidate(GeneratedDatabase db, int expectedVersion, {ValidationOptions options, bool? validateDropped})` — "Runs a schema migration and verifies that it transforms the database into a correct state."

> `SchemaVerifier(SchemaInstantiationHelper helper, {void setup(Database raw)?})` — "Creates a schema verifier for the drift-generated `helper`."

## What this supports / refutes

- **Answers question 3 with verified command names.** The real commands are:
  - `dart run drift_dev make-migrations` (the umbrella command; generates steps **and** tests)
  - `dart run drift_dev schema dump <db.dart> <schema_dir>` (see file 126)
  - `dart run drift_dev schema steps <schema_dir> <out.dart>` (see file 127)
  - `dart run drift_dev schema generate <schema_dir> <test_dir>` — and with `--data-classes --companions` for data-integrity tests
  - runtime API: `validateDatabaseSchema`
- **This is the decisive differentiator vs sqflite/sqlite3/sqlite_async.** None of those has schema snapshotting, generated old-schema classes, `SchemaVerifier`, `migrateAndValidate`, `SchemaMismatch`, or runtime schema validation. For an offline-first store where the local schema outlives app versions and cannot be wiped without data loss, this tooling is the single strongest argument for drift.
- **Supports a runtime canary**: `validateDatabaseSchema` should run in debug/staging builds so a coach's device that drifted through several app versions is caught before a bad migration corrupts safeguarding data.
- **Note on rigor**: the page body uses `<Snippet .../>` include tags for its code examples, so the literal test source did not come through in the fetch. The *command lines* and prose above did come through literally and are verified. The exact Dart body of the example test was NOT retrieved — do not fabricate it.
