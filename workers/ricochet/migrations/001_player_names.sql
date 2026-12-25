-- One-time upgrade of a database created before player names and the leaderboard.
-- A new database gets all of this from schema.sql and must not run it.
ALTER TABLE players ADD COLUMN name TEXT CHECK (name IS NULL OR length(name) BETWEEN 1 AND 24);
ALTER TABLE players ADD COLUMN name_at INTEGER;
CREATE UNIQUE INDEX IF NOT EXISTS players_name ON players (name COLLATE NOCASE);
CREATE INDEX IF NOT EXISTS personal_bests_rank ON personal_bests (version, correct DESC, achieved_at);
