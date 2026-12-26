-- One row per (post, voter). The voter is a salted SHA-256 of the IP, never the IP itself.
CREATE TABLE IF NOT EXISTS votes (
  slug       TEXT NOT NULL,
  ip_hash    TEXT NOT NULL,
  created_at INTEGER NOT NULL, -- unix ms
  PRIMARY KEY (slug, ip_hash)
);

CREATE INDEX IF NOT EXISTS votes_ip ON votes (ip_hash);

-- One row per (post, reader), hashed the same way.
CREATE TABLE IF NOT EXISTS reads (
  slug       TEXT NOT NULL,
  ip_hash    TEXT NOT NULL,
  created_at INTEGER NOT NULL, -- unix ms
  PRIMARY KEY (slug, ip_hash)
);

CREATE INDEX IF NOT EXISTS reads_ip ON reads (ip_hash);
