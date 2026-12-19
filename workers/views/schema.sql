-- One row per visitor IP (stored only as a salted SHA-256 hash).
CREATE TABLE IF NOT EXISTS visitors (
  ip_hash    TEXT PRIMARY KEY,
  first_seen INTEGER NOT NULL, -- unix ms of the first visit
  last_seen  INTEGER NOT NULL, -- unix ms of the latest request
  sessions   INTEGER NOT NULL, -- counted visits: new sessions after 30+ min idle
  country    TEXT,
  region     TEXT,
  city       TEXT
);

CREATE INDEX IF NOT EXISTS visitors_country ON visitors (country);
