# Flutter official docs — SQLite cookbook + SQL architecture recipe (THE OFFICIAL POSITION)
- URLs:
  - https://docs.flutter.dev/cookbook/persistence/sqlite
  - https://docs.flutter.dev/app-architecture/design-patterns/sql
- Retrieved: 2026-08-16
- Type: official-docs (first-party Flutter team)
- Credibility (1-5): 5 — this is Flutter's own documentation, the authoritative statement of the official position.
- Recency: unknown (no publication date rendered on the pages I retrieved)
- Bias: first-party; tends to demonstrate the lowest-common-denominator official plugin rather than endorse third-party libraries.

## Verbatim quotes

### Cookbook: Persist data with SQLite
> "This guide uses the [sqflite package](https://pub.dev/packages/sqflite). This package only supports apps that run on macOS, iOS, or Android."

> "If you are writing an app that needs to persist and query large amounts of data on the local device, consider using a database instead of a local file or key-value store. In general, databases provide faster inserts, updates, and queries compared to other local persistence solutions."

> "Flutter apps can make use of the SQLite databases via the [`sqflite`](https://pub.dev/packages/sqflite) plugin available on pub.dev. This recipe demonstrates the basics of using `sqflite` to insert, read, update, and remove data about various Dogs."

Dependencies instructed:
> `flutter pub add sqflite path`
> `sqflite` — provides classes and functions to interact with a SQLite database
> `path` — provides functions to define the location for storing the database on disk

### App architecture: Persistent Storage Architecture: SQL
> "Most Flutter applications, no matter how small or big they are, might require storing data on the user's device at some point. For example, API keys, user preferences or data that should be available offline."

> "In this recipe, you will learn how to integrate persistent storage for complex data using SQL in a Flutter application following the Flutter Architecture design pattern."

> "This example uses [`sqflite`](https://pub.dev/packages/sqflite) with the [`sqflite_common_ffi`](https://pub.dev/packages/sqflite_common_ffi) plugin, which combined support for mobile and desktop. Support for web is provided in the experimental plugin [`sqflite_common_ffi_web`](https://pub.dev/packages/sqflite_common_ffi_web) but it's not included in this example."

**The architecturally load-bearing quote:**
> "The data layer of this functionality is composed of two classes, the `TodoRepository` and the `DatabaseService`.
>
> The `TodoRepository` acts as the source of truth for all the ToDo items. View models must use this repository to access to the ToDo list, and it should not expose any implementation details on how they are stored.
>
> Internally, the `TodoRepository` uses the `DatabaseService`, which implements the access to the SQL database using the `sqflite` package. **You can implement the same `DatabaseService` using other storage packages like `sqlite3`, `drift` or even cloud storage solutions like `firebase_database`.**"

## What this supports / refutes

- **ANSWERS "does docs.flutter.dev recommend anything":** it *demonstrates* `sqflite` (+ `path`, + `sqflite_common_ffi` for desktop) but **does not mandate it**. It explicitly names `drift` as an interchangeable alternative behind the same interface.
- **THIS IS THE SINGLE STRONGEST SOURCE FOR THE "REPOSITORY BOUNDARY" ARGUMENT.** Flutter's own architecture guidance prescribes a **two-tier data layer**: `Repository` (public, source of truth, "should not expose any implementation details on how they are stored") over `DatabaseService` (swappable implementation). And it says outright that the same `DatabaseService` can be reimplemented with `sqlite3`, `drift`, or even `firebase_database`.
  - Consequence: **the choice of local database is officially framed as a swappable implementation detail behind the repository.** That materially de-risks deferring or changing the storage decision — which is exactly the "defer offline but design the repository boundary for it" position.
- CONFIRMS sqflite's platform limitation from the horse's mouth: "This package only supports apps that run on macOS, iOS, or Android", and web support is via an **"experimental plugin"** (`sqflite_common_ffi_web`). Contrast drift, whose web support has been **stable since 2.9.0** (source 78). For any web target, this is a decisive point in drift's favour.
- Note what is absent: Flutter's official docs **do not name hive, isar, or objectbox** in these pages. The named options are sqflite, sqlite3, drift, firebase_database.

## Not verified
- No publication or last-updated date was rendered on either page in my retrieval, so I cannot date the official position.
