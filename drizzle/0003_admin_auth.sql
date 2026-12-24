CREATE TABLE admin_auth (
  digest TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK(kind IN ('login','session')),
  expires INTEGER NOT NULL,
  subject TEXT
);
--> statement-breakpoint
CREATE INDEX admin_auth_expiry ON admin_auth(expires);
