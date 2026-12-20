CREATE TABLE IF NOT EXISTS applications (
  id INTEGER PRIMARY KEY,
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
  accepted_documents TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS applications_team ON applications (team_key);
