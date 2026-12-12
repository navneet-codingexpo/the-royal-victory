import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createDatabase(databasePath) {
  const resolved = path.isAbsolute(databasePath)
    ? databasePath
    : path.resolve(path.join(__dirname, '../..'), databasePath);

  fs.mkdirSync(path.dirname(resolved), { recursive: true });

  const db = new Database(resolved);
  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS contact_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      enquiry_type TEXT NOT NULL,
      message TEXT NOT NULL,
      fingerprint TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_contact_fingerprint
      ON contact_submissions (fingerprint);

    CREATE INDEX IF NOT EXISTS idx_contact_created_at
      ON contact_submissions (created_at);

    CREATE TABLE IF NOT EXISTS join_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      education TEXT NOT NULL,
      occupation TEXT NOT NULL,
      experience TEXT NOT NULL,
      company_name TEXT,
      awpl_awareness TEXT NOT NULL,
      interest TEXT NOT NULL,
      consent INTEGER NOT NULL,
      fingerprint TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_join_fingerprint
      ON join_registrations (fingerprint);

    CREATE INDEX IF NOT EXISTS idx_join_created_at
      ON join_registrations (created_at);

    CREATE TABLE IF NOT EXISTS seminar_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id TEXT,
      event_title TEXT,
      full_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      occupation TEXT NOT NULL,
      experience TEXT NOT NULL,
      focus_area TEXT NOT NULL,
      expectation TEXT NOT NULL,
      consent INTEGER NOT NULL,
      fingerprint TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_seminar_fingerprint
      ON seminar_registrations (fingerprint);

    CREATE TABLE IF NOT EXISTS seminar_events (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      event_date TEXT NOT NULL,
      place TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const registrationColumns = db.prepare('PRAGMA table_info(seminar_registrations)').all();
  if (!registrationColumns.some((column) => column.name === 'status')) {
    db.exec(
      "ALTER TABLE seminar_registrations ADD COLUMN status TEXT NOT NULL DEFAULT 'active'",
    );
  }

  ensureColumn(db, 'contact_submissions', 'lead_status', "TEXT NOT NULL DEFAULT 'new'");
  ensureColumn(db, 'contact_submissions', 'remark', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'join_registrations', 'lead_status', "TEXT NOT NULL DEFAULT 'new'");
  ensureColumn(db, 'join_registrations', 'remark', "TEXT NOT NULL DEFAULT ''");

  db.exec('DELETE FROM seminar_events; DELETE FROM seminar_registrations;');

  return db;
}

function ensureColumn(db, table, name, definition) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!columns.some((column) => column.name === name)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${definition}`);
  }
}
