create table if not exists admin_notes (
  key text primary key,
  title text not null,
  body text not null default '',
  resolved boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table media_items add column if not exists thumbnail_url text not null default '';
alter table media_items add column if not exists source_id text;
create unique index if not exists media_items_source_idx on media_items (source_id);
create index if not exists media_items_kind_idx on media_items (kind, published_on desc);

create table if not exists rate_limits (
  bucket text primary key,
  window_start timestamptz not null default now(),
  hits integer not null default 0
);

create table if not exists backups (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  created_by text not null default 'system',
  payload jsonb not null
);

create table if not exists event_exceptions (
  event_id uuid not null references events(id) on delete cascade,
  occurs_on date not null,
  primary key (event_id, occurs_on)
);
