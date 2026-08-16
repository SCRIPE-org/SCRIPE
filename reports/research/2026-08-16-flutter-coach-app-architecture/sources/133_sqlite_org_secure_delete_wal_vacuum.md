# SQLite.org official documentation — secure_delete, auto_vacuum, journal_mode, WAL, VACUUM

- URL: https://www.sqlite.org/pragma.html#pragma_secure_delete
- Additional URLs retrieved:
  - https://www.sqlite.org/wal.html
  - https://www.sqlite.org/lang_vacuum.html
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — sqlite.org is the authoritative primary source for SQLite semantics. Nothing outranks it here.
- Recency: sqlite.org documentation is continuously maintained; no per-page revision date was surfaced. The `secure_delete=FAST` note dates itself: "added circa 2017-08-01".
- Bias: None material. SQLite's documentation is unusually candid about its own limitations (the "Limitation:" heading on secure_delete is a good example).

## Verbatim quotes

### PRAGMA secure_delete

> "Query or change the secure-delete setting. When secure_delete is on, SQLite overwrites deleted content with zeros. The default setting for secure_delete is determined by the SQLITE_SECURE_DELETE compile-time option and is normally off. The off setting for secure_delete improves performance by reducing the number of CPU cycles and the amount of disk I/O. Applications that wish to avoid leaving forensic traces after content is deleted or updated should enable the secure_delete pragma prior to performing the delete or update, or else run VACUUM after the delete or update."

> "The "fast" setting for secure_delete (added circa 2017-08-01) is an intermediate setting in between "on" and "off". When secure_delete is set to "fast", SQLite will overwrite deleted content with zeros only if doing so does not increase the amount of I/O. In other words, the "fast" setting uses more CPU cycles but does not use more I/O. This has the effect of purging all old content from b-tree pages, but leaving forensic traces on freelist pages."

> "When there are attached databases and no database is specified in the pragma, all databases have their secure-delete setting altered. The secure-delete setting for newly attached databases is the setting of the main database at the time the ATTACH command is evaluated."

> "When multiple database connections share the same cache, changing the secure-delete flag on one database connection changes it for them all."

**The limitation, verbatim and in full:**

> "**Limitation:** The secure_delete pragma only causes deleted content to be scrubbed from ordinary tables. If virtual tables store content in shadow tables, then deleting content from the virtual table does not necessarily remove forensic traces from the shadow tables. In particular, the FTS3 and FTS5 virtual tables that come bundled with SQLite might leave forensic traces in their shadow tables even if the secure_delete pragma is enabled."

### PRAGMA auto_vacuum

> "When auto-vacuum is disabled and data is deleted from a database, the database file remains the same size. Unused database file pages are added to a "freelist" and reused for subsequent inserts. So no database file space is lost. However, the database file does not shrink."

> "Auto-vacuuming is only possible if the database stores some additional information that allows each database page to be traced backwards to its referrer. Therefore, auto-vacuuming must be turned on before any tables are created. It is not possible to enable or disable auto-vacuum after a table has been created."

> "auto-vacuum only truncates the freelist pages from the file. Auto-vacuum does not defragment the database nor repack individual database pages the way that the VACUUM command does. In fact, because it moves pages around within the file, auto-vacuum can actually make fragmentation worse."

### PRAGMA journal_mode

> "The WAL journaling mode uses a write-ahead log instead of a rollback journal to implement transactions. The WAL journaling mode is persistent; after being set it stays in effect across multiple database connections and after closing and reopening the database."

> "The PERSIST journaling mode prevents the rollback journal from being deleted at the end of each transaction. Instead, the header of the journal is overwritten with zeros."

### WAL (wal.html)

> "The WAL approach inverts this. The original content is preserved in the database file and the changes are appended into a separate WAL file. A COMMIT occurs when a special record indicating a commit is appended to the WAL. Thus a COMMIT can happen without ever writing to the original database, which allows readers to continue operating from the original unaltered database while changes are simultaneously being committed into the WAL. Multiple transactions can be appended to the end of a single WAL file."

> "A checkpoint operation takes content from the WAL file and transfers it back into the original database file. A checkpoint can run concurrently with readers, however the checkpoint must stop when it reaches a page in the WAL that is past the end mark of any current reader."

> "The WAL file exists for as long as any database connection has the database open. Usually, the WAL file is deleted automatically when the last connection to the database closes. However, if the last process to have the database open exits without cleanly shutting down the database connection, or if the SQLITE_FCNTL_PERSIST_WAL file control is used, then the WAL file might be retained on disk after all connections to the database have been closed."

> "In normal cases, new content is appended to the WAL file until the WAL file accumulates about 1000 pages (and is thus about 4MB in size) at which point a checkpoint is automatically run and the WAL file is recycled. The checkpoint does not normally truncate the WAL file (unless the journal_size_limit pragma is set). Instead, it merely causes SQLite to start overwriting the WAL file from the beginning."

> "When the last connection to a database closes, that connection does one last checkpoint and then deletes the WAL and its associated shared-memory file, to clean up the disk."

> "Unlike the other journaling modes, PRAGMA journal_mode=WAL is persistent. If a process sets WAL mode, then closes and reopens the database, the database will come back in WAL mode."

### VACUUM (lang_vacuum.html)

> "The VACUUM command rebuilds the database file, repacking it into a minimal amount of disk space."

> "The VACUUM command works by copying the contents of the database into a temporary database file and then overwriting the original with the contents of the temporary file."

> "When overwriting the original, a rollback journal or write-ahead log WAL file is used just as it would be for any other database transaction. This means that when VACUUMing a database, as much as twice the size of the original database file is required in free disk space."

> "Unless SQLite is running in "auto_vacuum=FULL" mode, when a large amount of data is deleted from the database file it leaves behind empty space, or "free" database pages. This means the database file might be larger than strictly necessary. Running VACUUM to rebuild the database reclaims this space and reduces the size of the database file."

## What this supports / refutes

Answering question 5 — **does deleting rows actually remove the bytes? No, not by default.**

- **Refutes naive `DELETE`.** By default `secure_delete` is **off** ("normally off"). A `DELETE` unlinks pages into the freelist; the bytes remain. Confirmed by the auto_vacuum text: "when data is deleted from a database, the database file remains the same size ... the database file does not shrink."
- **`secure_delete=ON` is the documented remedy, with two named holes**:
  1. **Virtual/shadow tables are not scrubbed** — FTS3/FTS5 "might leave forensic traces in their shadow tables even if the secure_delete pragma is enabled." **Direct SCRIPE consequence: do not put safeguarding notes into an FTS index.** If coaches need to search notes, that search index is a plaintext-residue channel that `secure_delete` explicitly does not cover.
  2. `secure_delete=FAST` deliberately leaves "forensic traces on freelist pages". If used, use `ON`, not `FAST`.
- **WAL is the second residue channel, and it is the one most likely to be missed.** In WAL mode the *original content is preserved in the main database file* while changes are appended to the WAL. A checkpoint "does not normally truncate the WAL file ... it merely causes SQLite to start overwriting the WAL file from the beginning" — so stale page images persist in `-wal` until overwritten. Worse, the WAL "might be retained on disk after all connections ... have been closed" if the process exited uncleanly. **A logout-purge routine that deletes rows and closes the DB can leave a `-wal` file containing the deleted safeguarding notes.**
- **`VACUUM` is not a secure-erase primitive either.** It "works by copying the contents of the database into a temporary database file and then overwriting the original" — meaning it **creates a second on-disk copy of the live data** during the operation, and needs "as much as twice the size of the original database file" in free space. On a coach's phone that is both a disclosure surface and a failure mode (low disk → failed purge).
- **`auto_vacuum` has a hard ordering constraint**: it "must be turned on before any tables are created. It is not possible to enable or disable auto-vacuum after a table has been created." If it is ever wanted, it must be set at first database creation — a v1 decision, not a later one.
- **Net conclusion, on primary sources**: byte-level erasure inside SQLite is defence-in-depth with documented gaps (freelist, FTS shadow tables, WAL residue, VACUUM's temporary copy) — and all of it still sits above the flash-translation layer, which SQLite does not control. **The reliable purge primitive is destroying the encryption key.** See file 134.
