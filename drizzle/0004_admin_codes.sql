CREATE TABLE admin_codes (
  challenge TEXT PRIMARY KEY,
  proof TEXT,
  issued INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0
);
