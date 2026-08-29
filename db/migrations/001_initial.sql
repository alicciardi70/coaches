CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE user_role AS ENUM ('guardian','adult_player','coach','admin');
CREATE TYPE request_status AS ENUM ('draft','open','matched','booked','completed','cancelled');
CREATE TYPE offer_status AS ENUM ('pending','accepted','declined','withdrawn','expired');
CREATE TYPE ice_status AS ENUM ('customer_has_ice','coach_has_ice','needs_arrangement');

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role user_role NOT NULL,
  email text UNIQUE NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  phone text,
  avatar_url text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE rinks (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  street_address text NOT NULL,
  city text NOT NULL,
  state char(2) NOT NULL DEFAULT 'CT',
  zip_code varchar(5) NOT NULL,
  facility_type text NOT NULL DEFAULT 'indoor',
  public_access boolean NOT NULL DEFAULT true,
  source_url text,
  latitude numeric(9,6),
  longitude numeric(9,6),
  active boolean NOT NULL DEFAULT true,
  UNIQUE(name, city)
);

CREATE TABLE coach_profiles (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  headline text NOT NULL,
  biography text NOT NULL,
  years_coaching integer NOT NULL CHECK (years_coaching >= 0),
  base_hourly_rate numeric(8,2) NOT NULL CHECK (base_hourly_rate >= 0),
  travel_radius_miles integer NOT NULL DEFAULT 20,
  usa_hockey_number text,
  safesport_verified boolean NOT NULL DEFAULT false,
  background_check_status text NOT NULL DEFAULT 'pending' CHECK (background_check_status IN ('pending','verified','expired','rejected')),
  insurance_verified boolean NOT NULL DEFAULT false,
  verification_notes text,
  average_rating numeric(3,2) NOT NULL DEFAULT 0,
  review_count integer NOT NULL DEFAULT 0,
  response_rate numeric(5,2) NOT NULL DEFAULT 0,
  approved_at timestamptz
);

CREATE TABLE specialties (
  id smallint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text UNIQUE NOT NULL,
  description text
);

CREATE TABLE coach_specialties (
  coach_id uuid REFERENCES coach_profiles(user_id) ON DELETE CASCADE,
  specialty_id smallint REFERENCES specialties(id) ON DELETE CASCADE,
  proficiency text NOT NULL DEFAULT 'specialist',
  PRIMARY KEY(coach_id, specialty_id)
);

CREATE TABLE coach_rinks (
  coach_id uuid REFERENCES coach_profiles(user_id) ON DELETE CASCADE,
  rink_id bigint REFERENCES rinks(id) ON DELETE CASCADE,
  is_primary boolean NOT NULL DEFAULT false,
  travel_fee numeric(8,2) NOT NULL DEFAULT 0,
  notes text,
  PRIMARY KEY(coach_id, rink_id)
);

CREATE TABLE coach_availability (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  coach_id uuid NOT NULL REFERENCES coach_profiles(user_id) ON DELETE CASCADE,
  rink_id bigint REFERENCES rinks(id) ON DELETE SET NULL,
  day_of_week smallint CHECK (day_of_week BETWEEN 0 AND 6),
  start_time time NOT NULL,
  end_time time NOT NULL,
  valid_from date,
  valid_until date,
  recurring boolean NOT NULL DEFAULT true,
  CHECK (end_time > start_time)
);

CREATE TABLE players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  first_name text NOT NULL,
  birth_year smallint,
  level text NOT NULL,
  position text,
  shoots text CHECK (shoots IN ('left','right') OR shoots IS NULL),
  goals text,
  guardian_consent boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE coaching_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  preferred_coach_id uuid REFERENCES coach_profiles(user_id) ON DELETE SET NULL,
  specialty_id smallint REFERENCES specialties(id) ON DELETE SET NULL,
  title text NOT NULL,
  details text NOT NULL,
  preferred_rink_id bigint REFERENCES rinks(id) ON DELETE SET NULL,
  location_radius_miles integer NOT NULL DEFAULT 15,
  preferred_date date,
  alternate_date date,
  time_window_start time,
  time_window_end time,
  duration_minutes integer NOT NULL DEFAULT 60 CHECK (duration_minutes BETWEEN 30 AND 180),
  min_budget numeric(8,2),
  max_budget numeric(8,2),
  ice_status ice_status NOT NULL DEFAULT 'needs_arrangement',
  session_format text NOT NULL DEFAULT 'private' CHECK (session_format IN ('private','small_group','either')),
  status request_status NOT NULL DEFAULT 'open',
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (max_budget IS NULL OR min_budget IS NULL OR max_budget >= min_budget),
  CHECK (time_window_end IS NULL OR time_window_start IS NULL OR time_window_end > time_window_start)
);

CREATE TABLE request_rink_options (
  request_id uuid REFERENCES coaching_requests(id) ON DELETE CASCADE,
  rink_id bigint REFERENCES rinks(id) ON DELETE CASCADE,
  preference_rank smallint NOT NULL DEFAULT 1,
  PRIMARY KEY(request_id, rink_id)
);

CREATE TABLE offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES coaching_requests(id) ON DELETE CASCADE,
  coach_id uuid NOT NULL REFERENCES coach_profiles(user_id) ON DELETE CASCADE,
  rink_id bigint REFERENCES rinks(id) ON DELETE SET NULL,
  proposed_date date NOT NULL,
  proposed_start_time time NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 60,
  hourly_rate numeric(8,2) NOT NULL CHECK (hourly_rate >= 0),
  rink_or_ice_cost numeric(8,2) NOT NULL DEFAULT 0,
  travel_fee numeric(8,2) NOT NULL DEFAULT 0,
  session_plan text NOT NULL,
  status offer_status NOT NULL DEFAULT 'pending',
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(request_id, coach_id)
);

CREATE TABLE conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES coaching_requests(id) ON DELETE CASCADE,
  guardian_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  coach_id uuid NOT NULL REFERENCES coach_profiles(user_id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(request_id, coach_id)
);

CREATE TABLE messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body text NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid UNIQUE NOT NULL REFERENCES coaching_requests(id) ON DELETE CASCADE,
  coach_id uuid NOT NULL REFERENCES coach_profiles(user_id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX coaching_requests_match_idx ON coaching_requests(status, specialty_id, preferred_rink_id, preferred_date);
CREATE INDEX offers_request_status_idx ON offers(request_id, status);
CREATE INDEX coach_rinks_rink_idx ON coach_rinks(rink_id);
CREATE INDEX messages_conversation_created_idx ON messages(conversation_id, created_at);

