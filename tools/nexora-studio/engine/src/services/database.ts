// ─── NEXORA Studio Engine — SQLite Database ───────────────────────
// Zero-config embedded database for command history, activity, & preferences

import Database from "better-sqlite3";
import { dirname, join } from "path";
import { mkdirSync, existsSync } from "fs";
import type { CommandExecution, Activity, HealthSnapshot } from "../types/index.js";

const STUDIO_DIR = join(process.cwd(), ".studio");
const DB_PATH = join(STUDIO_DIR, "studio.db");

let db: Database.Database;

export function getDatabase(): Database.Database {
  if (db) return db;

  // Ensure .studio directory exists
  if (!existsSync(STUDIO_DIR)) {
    mkdirSync(STUDIO_DIR, { recursive: true });
  }

  db = new Database(DB_PATH);

  // Enable WAL mode for better concurrency
  db.pragma("journal_mode = WAL");
  db.pragma("synchronous = NORMAL");

  // Create tables
  db.exec(`
    -- Command execution history
    CREATE TABLE IF NOT EXISTS command_history (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      command     TEXT NOT NULL,
      args        TEXT,
      status      TEXT NOT NULL DEFAULT 'running',
      exit_code   INTEGER,
      duration_ms INTEGER,
      output      TEXT,
      started_at  TEXT NOT NULL,
      finished_at TEXT,
      module      TEXT
    );

    -- Activity feed (dashboard timeline)
    CREATE TABLE IF NOT EXISTS activity (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      type        TEXT NOT NULL,
      title       TEXT NOT NULL,
      detail      TEXT,
      status      TEXT NOT NULL DEFAULT 'info',
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- User preferences (theme, sidebar, favorites)
    CREATE TABLE IF NOT EXISTS preferences (
      key         TEXT PRIMARY KEY,
      value       TEXT NOT NULL
    );

    -- Build metrics (health score over time)
    CREATE TABLE IF NOT EXISTS health_snapshots (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      score       INTEGER NOT NULL,
      details     TEXT NOT NULL,
      captured_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Indexes for performance
    CREATE INDEX IF NOT EXISTS idx_command_started ON command_history(started_at DESC);
    CREATE INDEX IF NOT EXISTS idx_activity_created ON activity(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_health_captured ON health_snapshots(captured_at DESC);
  `);

  return db;
}

// ─── Command History ──────────────────────────────────────────────

export function insertCommand(cmd: Omit<CommandExecution, "id">): number {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO command_history (command, args, status, started_at, module)
    VALUES (?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    cmd.command,
    cmd.args ? JSON.stringify(cmd.args) : null,
    cmd.status,
    cmd.startedAt,
    cmd.module ?? null
  );
  return result.lastInsertRowid as number;
}

export function completeCommand(
  id: number,
  status: "success" | "failed",
  exitCode: number,
  durationMs: number,
  output?: string
): void {
  const db = getDatabase();
  db.prepare(`
    UPDATE command_history
    SET status = ?, exit_code = ?, duration_ms = ?, output = ?, finished_at = datetime('now')
    WHERE id = ?
  `).run(status, exitCode, durationMs, output ?? null, id);
}

export function getRecentCommands(limit = 20): CommandExecution[] {
  const db = getDatabase();
  const rows = db.prepare(`
    SELECT * FROM command_history ORDER BY started_at DESC LIMIT ?
  `).all(limit) as any[];

  return rows.map((r) => ({
    ...r,
    args: r.args ? JSON.parse(r.args) : undefined,
  }));
}

// ─── Activity ─────────────────────────────────────────────────────

export function insertActivity(activity: Omit<Activity, "id" | "createdAt">): number {
  const db = getDatabase();
  const result = db.prepare(`
    INSERT INTO activity (type, title, detail, status)
    VALUES (?, ?, ?, ?)
  `).run(activity.type, activity.title, activity.detail ?? null, activity.status);
  return result.lastInsertRowid as number;
}

export function getRecentActivity(limit = 30): Activity[] {
  const db = getDatabase();
  return db.prepare(`
    SELECT * FROM activity ORDER BY created_at DESC LIMIT ?
  `).all(limit) as Activity[];
}

// ─── Preferences ──────────────────────────────────────────────────

export function getPreference(key: string): string | null {
  const db = getDatabase();
  const row = db.prepare("SELECT value FROM preferences WHERE key = ?").get(key) as
    | { value: string }
    | undefined;
  return row?.value ?? null;
}

export function setPreference(key: string, value: string): void {
  const db = getDatabase();
  db.prepare(`
    INSERT OR REPLACE INTO preferences (key, value) VALUES (?, ?)
  `).run(key, value);
}

// ─── Health Snapshots ─────────────────────────────────────────────

export function insertHealthSnapshot(score: number, details: Record<string, number>): void {
  const db = getDatabase();
  db.prepare(`
    INSERT INTO health_snapshots (score, details) VALUES (?, ?)
  `).run(score, JSON.stringify(details));
}

export function getHealthHistory(limit = 50): HealthSnapshot[] {
  const db = getDatabase();
  const rows = db.prepare(`
    SELECT * FROM health_snapshots ORDER BY captured_at DESC LIMIT ?
  `).all(limit) as any[];

  return rows.map((r) => ({
    ...r,
    details: JSON.parse(r.details),
  }));
}
