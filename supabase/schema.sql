-- Audio Twin Finder schema
-- Design: minimize raw PII; matching uses SHA256 hash of normalized tuple.

create extension if not exists "pgcrypto";

-- Entries: one per verified email
create table if not exists entries (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  slug text not null unique,
  verified boolean not null default false,
  verify_token text,
  verify_sent_at timestamptz,
  verified_at timestamptz,

  -- raw-ish fields (for display on profile page + globe)
  your_city text,
  your_region text,
  your_country text,
  your_lat double precision,
  your_lng double precision,
  your_age int,
  your_sign text,
  your_listening_time text,
  your_join_month text,

  twin_city text,
  twin_region text,
  twin_country text,
  twin_lat double precision,
  twin_lng double precision,
  twin_age int,
  twin_sign text,
  twin_listening_time text,
  twin_join_month text,

  shared_song text,
  shared_artist text,
  shared_genre text,
  twin_library_pick text,
  twin_library_artist text,

  -- hashed match code: sha256(normalize(your_city|your_age|your_sign|twin_city|twin_age|twin_sign|shared_song))
  match_code text not null,

  -- opaque hash of the reverse tuple (what a twin would have)
  reverse_match_code text not null,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists entries_match_code_idx on entries(match_code) where verified;
create index if not exists entries_reverse_match_code_idx on entries(reverse_match_code) where verified;
create index if not exists entries_slug_idx on entries(slug);
create index if not exists entries_verified_idx on entries(verified);
create index if not exists entries_your_city_idx on entries(lower(your_city)) where verified;
create index if not exists entries_twin_city_idx on entries(lower(twin_city)) where verified;

-- Matches: a found reciprocal pair
create table if not exists matches (
  id uuid primary key default gen_random_uuid(),
  entry_a uuid not null references entries(id) on delete cascade,
  entry_b uuid not null references entries(id) on delete cascade,
  created_at timestamptz not null default now(),
  notified_at timestamptz,
  unique(entry_a, entry_b)
);
create index if not exists matches_notified_idx on matches(notified_at);

-- Simple rate-limit table (optional; can be expanded)
create table if not exists upload_attempts (
  id uuid primary key default gen_random_uuid(),
  ip text,
  email text,
  created_at timestamptz not null default now()
);
create index if not exists upload_attempts_ip_idx on upload_attempts(ip, created_at);

-- Row-level security: lock everything down, rely on service_role via server routes
alter table entries enable row level security;
alter table matches enable row level security;
alter table upload_attempts enable row level security;

-- Public can read a tiny subset for the globe (only verified + no email)
create policy "public globe read" on entries
  for select
  using (verified = true);
-- But we'll proxy through API which columns to project.

create policy "no public match read" on matches
  for select using (false);
create policy "no public attempt read" on upload_attempts
  for select using (false);
