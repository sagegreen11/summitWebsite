create table if not exists admins (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_hash text not null,
  role text not null default 'admin',
  created_at timestamptz not null default now()
);

create table if not exists site_content (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

create table if not exists ministries (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  summary text not null default '',
  body text not null default '',
  meeting_info text not null default '',
  contact_info text not null default '',
  image_url text not null default '',
  connect_url text not null default '',
  connect_label text not null default 'Get Connected',
  sort_order integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  location text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz,
  all_day boolean not null default false,
  registration_url text not null default '',
  flyer_url text not null default '',
  canva_url text not null default '',
  published boolean not null default true,
  recurrence text not null default 'none',
  recurrence_until date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists galleries (
  id uuid primary key default gen_random_uuid(),
  year integer not null,
  title text not null,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists gallery_photos (
  id uuid primary key default gen_random_uuid(),
  gallery_id uuid not null references galleries(id),
  image_url text not null default '',
  caption text not null default '',
  taken_on date,
  sort_order integer not null default 0,
  placeholder boolean not null default true
);

create table if not exists media_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null,
  speaker text not null default '',
  series text not null default '',
  published_on date,
  youtube_id text not null default '',
  audio_url text not null default '',
  external_url text not null default '',
  description text not null default '',
  published boolean not null default true,
  sort_order integer not null default 0
);

create table if not exists serve_opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  image_url text not null default '',
  published boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists prayer_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  contact text not null default '',
  request text not null,
  share_consent boolean not null default false,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists volunteer_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  interest text not null default '',
  message text not null default '',
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists uploads (
  id uuid primary key default gen_random_uuid(),
  filename text not null,
  mime text not null,
  bytes bytea not null,
  created_at timestamptz not null default now()
);

create index if not exists events_starts_at_idx on events (starts_at);
create index if not exists gallery_photos_gallery_idx on gallery_photos (gallery_id, sort_order);
create index if not exists media_items_published_idx on media_items (published, published_on);
