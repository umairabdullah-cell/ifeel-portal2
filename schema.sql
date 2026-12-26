-- iFeel portal database (Cloudflare D1 / SQLite)
-- Sensitive data is kept in separate tables (teacher_bio, hr_notes) so the API can grant them to HR only.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS campuses (
  name TEXT PRIMARY KEY
);

-- Who may sign in and what they may do. role decides the modules and API access.
CREATE TABLE IF NOT EXISTS users (
  email   TEXT PRIMARY KEY,
  name    TEXT NOT NULL,
  role    TEXT NOT NULL CHECK (role IN ('program_office','coach','campus_coordinator','training','hr','leadership')),
  campus  TEXT REFERENCES campuses(name),          -- required for campus_coordinator: limits them to this campus
  active  INTEGER NOT NULL DEFAULT 1,
  CHECK (role <> 'campus_coordinator' OR campus IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS coaches (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  name   TEXT NOT NULL UNIQUE,
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS teachers (
  id              TEXT PRIMARY KEY,                 -- e.g. TCH-1096
  name            TEXT NOT NULL,
  campus          TEXT NOT NULL REFERENCES campuses(name),
  staff_type      TEXT NOT NULL DEFAULT 'Teacher' CHECK (staff_type IN ('Teacher','Teacher & Coordinator','Coordinator (does not teach)')),
  position        TEXT,
  subject         TEXT,
  grade           TEXT,
  academic_year   TEXT,
  coach_id        INTEGER REFERENCES coaches(id),
  joining_date    TEXT,
  general_remarks TEXT,
  active          INTEGER NOT NULL DEFAULT 1,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_teachers_campus ON teachers(campus);

-- HR only
CREATE TABLE IF NOT EXISTS teacher_bio (
  teacher_id        TEXT PRIMARY KEY REFERENCES teachers(id) ON DELETE CASCADE,
  phone             TEXT,
  email             TEXT,
  cnic              TEXT,
  dob               TEXT,
  emergency_contact TEXT,
  qualification     TEXT,
  address           TEXT
);

CREATE TABLE IF NOT EXISTS observations (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  teacher_id    TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  obs_no        TEXT NOT NULL,                      -- OBS-01, OBS-02 ...
  obs_date      TEXT NOT NULL,
  obs_type      TEXT,
  coach_name    TEXT,
  duration_min  INTEGER,
  subject       TEXT,
  grade_section TEXT,
  topic         TEXT,
  strengths     TEXT,
  improvements  TEXT,
  comments      TEXT,
  imported_from TEXT,
  created_by    TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (teacher_id, obs_no)
);

CREATE TABLE IF NOT EXISTS observation_ratings (
  observation_id INTEGER NOT NULL REFERENCES observations(id) ON DELETE CASCADE,
  action_num     INTEGER NOT NULL CHECK (action_num BETWEEN 1 AND 37),
  rating         TEXT NOT NULL CHECK (rating IN ('Not Observed','Novice','Inadequate','Average (Beginner Proficiency)','Good (Advanced Proficiency)','Excellent (Exemplary)')),
  evidence       TEXT,
  examples       TEXT,
  PRIMARY KEY (observation_id, action_num)
);

CREATE TABLE IF NOT EXISTS coaching_plans (
  id         TEXT PRIMARY KEY,
  teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  action_num INTEGER CHECK (action_num BETWEEN 1 AND 37),
  steps      TEXT NOT NULL,
  due_date   TEXT NOT NULL,
  status     TEXT NOT NULL DEFAULT 'In Progress'
);

CREATE TABLE IF NOT EXISTS coordinator_observations (
  id           TEXT PRIMARY KEY,
  teacher_id   TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  obs_date     TEXT NOT NULL,
  observer     TEXT,
  strengths    TEXT,
  improvements TEXT
);
CREATE TABLE IF NOT EXISTS coordinator_ratings (
  coord_obs_id TEXT NOT NULL REFERENCES coordinator_observations(id) ON DELETE CASCADE,
  area         TEXT NOT NULL,
  rating       TEXT NOT NULL,
  note         TEXT,
  PRIMARY KEY (coord_obs_id, area)
);

CREATE TABLE IF NOT EXISTS workshops (
  id           TEXT PRIMARY KEY,
  title        TEXT NOT NULL,
  dates        TEXT,
  facilitator  TEXT,
  domain_focus TEXT
);
CREATE TABLE IF NOT EXISTS workshop_enrollments (
  workshop_id TEXT NOT NULL REFERENCES workshops(id) ON DELETE CASCADE,
  teacher_id  TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  status      TEXT NOT NULL DEFAULT 'Registered' CHECK (status IN ('Registered','Attending','Completed','Absent')),
  PRIMARY KEY (workshop_id, teacher_id)
);

-- Campus coordinators write here, limited to their own campus by the API
CREATE TABLE IF NOT EXISTS attendance (
  teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  att_date   TEXT NOT NULL,
  status     TEXT NOT NULL CHECK (status IN ('Present','Late','Casual','Casual Short','Casual Half','Casual Short Half','Sick','Sick Short','Sick Half','Sick Short Half','Paper Leave','Maternity Leave','Annual Leave','Uninformed Leave')),
  note       TEXT,
  marked_by  TEXT,
  marked_at  TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (teacher_id, att_date)
);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(att_date);

-- Exceptions to the default week (Mon-Fri open): open Saturdays, closed holidays
CREATE TABLE IF NOT EXISTS open_days (
  campus  TEXT NOT NULL REFERENCES campuses(name),
  day     TEXT NOT NULL,
  is_open INTEGER NOT NULL CHECK (is_open IN (0,1)),
  PRIMARY KEY (campus, day)
);

-- HR only
CREATE TABLE IF NOT EXISTS hr_notes (
  id         TEXT PRIMARY KEY,
  teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  note_type  TEXT NOT NULL,
  note_date  TEXT NOT NULL,
  added_by   TEXT NOT NULL,
  added_role TEXT,
  remarks    TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Who changed what
CREATE TABLE IF NOT EXISTS audit_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  at         TEXT NOT NULL DEFAULT (datetime('now')),
  user_email TEXT,
  action     TEXT NOT NULL,
  entity     TEXT NOT NULL,
  entity_id  TEXT,
  detail     TEXT
);

INSERT OR IGNORE INTO campuses(name) VALUES
 ('D-14'),('E-9'),('E-16'),('F-11'),('F-12 Morning'),('F-12 Evening'),('G-6'),('G-14'),('I-8'),('I-9'),('Westridge'),('Swan'),('Tarnol'),('Ghora Mast'),('Dhallah');
INSERT OR IGNORE INTO coaches(name) VALUES ('Umair Abdullah');
