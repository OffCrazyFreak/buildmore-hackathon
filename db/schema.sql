CREATE TABLE IF NOT EXISTS applications (
  -- AUTOINCREMENT so a deleted application's id, and any CV left under it, never passes to a new one.
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  institution TEXT NOT NULL,
  level TEXT NOT NULL,
  team TEXT,
  -- Lowercase, NFC and single spaces, so "Čaj  Tim" and "čaj tim" count as one team.
  team_key TEXT,
  on_site TEXT NOT NULL,
  motivation TEXT NOT NULL,
  accepted_documents TEXT NOT NULL,
  -- Secret in the emailed link that lets this applicant add a CV later.
  cv_token TEXT NOT NULL UNIQUE
);

-- Kept apart so listing applications never loads the files.
CREATE TABLE IF NOT EXISTS cvs (
  application_id INTEGER PRIMARY KEY REFERENCES applications (id) ON DELETE CASCADE,
  uploaded_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  pdf BLOB NOT NULL
);

CREATE INDEX IF NOT EXISTS applications_team ON applications (team_key);
