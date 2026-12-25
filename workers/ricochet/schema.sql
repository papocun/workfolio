-- RICOCHET: guests, ranked sessions, their validated scores and the records.
-- Safe to run again. Times are unix milliseconds.

-- Guests. The browser keeps the secret; only its SHA-256 hash is stored.
-- ip_hash is a keyed hash used for rate limits, never to identify a player.
CREATE TABLE IF NOT EXISTS players (
  id          TEXT PRIMARY KEY,
  secret_hash TEXT NOT NULL,
  ip_hash     TEXT NOT NULL,
  created_at  INTEGER NOT NULL,
  -- Optional, chosen by the guest. Without one they show as anon-xxxx.
  name        TEXT CHECK (name IS NULL OR length(name) BETWEEN 1 AND 24),
  name_at     INTEGER
);
CREATE UNIQUE INDEX IF NOT EXISTS players_name ON players (name COLLATE NOCASE);
CREATE INDEX IF NOT EXISTS players_ip ON players (ip_hash, created_at);

CREATE TABLE IF NOT EXISTS sessions (
  id         TEXT PRIMARY KEY,
  player_id  TEXT NOT NULL REFERENCES players (id),
  version    TEXT NOT NULL,
  seed       INTEGER NOT NULL,
  started_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  ip_hash    TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_ip ON sessions (ip_hash, started_at);
CREATE INDEX IF NOT EXISTS sessions_player ON sessions (player_id, started_at);

CREATE TABLE IF NOT EXISTS attempts (
  session_id   TEXT NOT NULL REFERENCES sessions (id),
  puzzle_index INTEGER NOT NULL,
  port         INTEGER NOT NULL,
  at_ms        INTEGER NOT NULL,
  response_ms  INTEGER NOT NULL,
  correct      INTEGER NOT NULL CHECK (correct IN (0, 1)),
  PRIMARY KEY (session_id, puzzle_index)
);

-- One row per session at most, so a run cannot be submitted twice.
CREATE TABLE IF NOT EXISTS scores (
  session_id   TEXT PRIMARY KEY REFERENCES sessions (id),
  player_id    TEXT NOT NULL REFERENCES players (id),
  version      TEXT NOT NULL,
  correct      INTEGER NOT NULL CHECK (correct >= 0),
  completed_at INTEGER NOT NULL,
  status       TEXT NOT NULL CHECK (status IN ('ranked', 'unverified'))
);

-- Best ranked score per guest and ruleset. session_id is the run that set it.
CREATE TABLE IF NOT EXISTS personal_bests (
  player_id   TEXT NOT NULL REFERENCES players (id),
  version     TEXT NOT NULL,
  correct     INTEGER NOT NULL CHECK (correct > 0),
  session_id  TEXT NOT NULL REFERENCES sessions (id),
  achieved_at INTEGER NOT NULL,
  PRIMARY KEY (player_id, version)
);
CREATE INDEX IF NOT EXISTS personal_bests_rank ON personal_bests (version, correct DESC, achieved_at);

-- The one global record of each ruleset. A tie keeps the earlier holder.
CREATE TABLE IF NOT EXISTS records (
  version     TEXT PRIMARY KEY,
  player_id   TEXT NOT NULL REFERENCES players (id),
  correct     INTEGER NOT NULL CHECK (correct > 0),
  name        TEXT CHECK (name IS NULL OR length(name) BETWEEN 1 AND 24),
  session_id  TEXT NOT NULL REFERENCES sessions (id),
  achieved_at INTEGER NOT NULL
);
