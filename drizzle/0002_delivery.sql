ALTER TABLE waitlist ADD COLUMN message_id TEXT;
--> statement-breakpoint
CREATE UNIQUE INDEX waitlist_message ON waitlist(message_id);
--> statement-breakpoint
CREATE INDEX waitlist_joined ON waitlist(joined_at);
--> statement-breakpoint
CREATE TABLE mail_events (
 message_id TEXT NOT NULL,
 event TEXT NOT NULL,
 occurred_at TEXT NOT NULL,
 PRIMARY KEY(message_id,event)
);
--> statement-breakpoint
CREATE TABLE departures (
 signup_day TEXT NOT NULL,
 role TEXT NOT NULL,
 left_day TEXT NOT NULL,
 count INTEGER NOT NULL,
 PRIMARY KEY(signup_day,role,left_day)
);
--> statement-breakpoint
CREATE TRIGGER record_departure BEFORE DELETE ON waitlist BEGIN
 INSERT INTO departures VALUES(substr(OLD.joined_at,1,10),OLD.role,date('now'),1)
 ON CONFLICT(signup_day,role,left_day) DO UPDATE SET count=count+1;
 DELETE FROM mail_events WHERE message_id=OLD.message_id;
END;
