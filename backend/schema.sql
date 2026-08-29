PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS rinks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  street_address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'CT',
  zip_code TEXT NOT NULL,
  facility_type TEXT NOT NULL DEFAULT 'indoor',
  public_access INTEGER NOT NULL DEFAULT 1,
  source_url TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  UNIQUE(name, city)
);

CREATE TABLE IF NOT EXISTS coaches (
  id TEXT PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  headline TEXT NOT NULL,
  biography TEXT NOT NULL,
  specialty TEXT NOT NULL,
  years_coaching INTEGER NOT NULL,
  base_hourly_rate REAL NOT NULL,
  travel_radius_miles INTEGER NOT NULL DEFAULT 20,
  safesport_verified INTEGER NOT NULL DEFAULT 0,
  background_checked INTEGER NOT NULL DEFAULT 0,
  insurance_verified INTEGER NOT NULL DEFAULT 0,
  average_rating REAL NOT NULL DEFAULT 0,
  review_count INTEGER NOT NULL DEFAULT 0,
  response_rate REAL NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS coach_rinks (
  coach_id TEXT NOT NULL REFERENCES coaches(id) ON DELETE CASCADE,
  rink_id INTEGER NOT NULL REFERENCES rinks(id) ON DELETE CASCADE,
  is_primary INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(coach_id, rink_id)
);

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  birth_year INTEGER,
  level TEXT NOT NULL,
  position TEXT,
  goals TEXT,
  guardian_consent INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS coaching_requests (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  preferred_coach_id TEXT REFERENCES coaches(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  details TEXT NOT NULL,
  specialty TEXT NOT NULL,
  preferred_rink_id INTEGER REFERENCES rinks(id) ON DELETE SET NULL,
  preferred_date TEXT,
  time_window_start TEXT,
  time_window_end TEXT,
  min_budget REAL,
  max_budget REAL,
  ice_status TEXT NOT NULL DEFAULT 'needs_arrangement',
  session_format TEXT NOT NULL DEFAULT 'private',
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS offers (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES coaching_requests(id) ON DELETE CASCADE,
  coach_id TEXT NOT NULL REFERENCES coaches(id) ON DELETE CASCADE,
  rink_id INTEGER REFERENCES rinks(id) ON DELETE SET NULL,
  proposed_date TEXT NOT NULL,
  proposed_start_time TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  hourly_rate REAL NOT NULL,
  rink_or_ice_cost REAL NOT NULL DEFAULT 0,
  travel_fee REAL NOT NULL DEFAULT 0,
  session_plan TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(request_id, coach_id)
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES coaching_requests(id) ON DELETE CASCADE,
  sender_type TEXT NOT NULL,
  sender_id TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS requests_status_rink_idx ON coaching_requests(status, preferred_rink_id);
CREATE INDEX IF NOT EXISTS offers_request_idx ON offers(request_id, status);

