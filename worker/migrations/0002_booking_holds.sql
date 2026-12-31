CREATE TABLE IF NOT EXISTS booking_holds (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_id INTEGER NOT NULL UNIQUE,
  start_at TEXT NOT NULL,
  end_at TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('pending','confirmed','expired','cancelled')),
  expires_at TEXT,
  calendar_event_id TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_booking_holds_window ON booking_holds(status, start_at, end_at, expires_at);
