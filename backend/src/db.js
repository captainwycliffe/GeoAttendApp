const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '..', 'checkin.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    email     TEXT    UNIQUE NOT NULL,
    password  TEXT    NOT NULL,
    role      TEXT    NOT NULL CHECK(role IN ('student', 'lecturer')),
    name      TEXT    NOT NULL,
    student_id  TEXT,
    employee_id TEXT,
    program   TEXT,
    department TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS courses (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    code        TEXT NOT NULL,
    name        TEXT NOT NULL,
    lecturer_id INTEGER NOT NULL REFERENCES users(id),
    created_at  TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id   INTEGER NOT NULL REFERENCES courses(id),
    lecturer_id INTEGER NOT NULL REFERENCES users(id),
    room        TEXT    NOT NULL,
    lat         REAL,
    lng         REAL,
    radius_m    REAL    DEFAULT 100,
    is_active   INTEGER DEFAULT 1,
    started_at  TEXT    DEFAULT (datetime('now')),
    ended_at    TEXT
  );

  CREATE TABLE IF NOT EXISTS attendance (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id  INTEGER NOT NULL REFERENCES sessions(id),
    student_id  INTEGER NOT NULL REFERENCES users(id),
    status      TEXT    NOT NULL CHECK(status IN ('present', 'absent', 'late')) DEFAULT 'present',
    marked_at   TEXT    DEFAULT (datetime('now')),
    UNIQUE(session_id, student_id)
  );
`);

module.exports = db;
