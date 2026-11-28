-- HireRight schema. Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to re-run.

create extension if not exists "pgcrypto";

create table if not exists roles (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  category     text not null check (category in ('teaching', 'non-teaching')),
  department   text not null default '',
  mission      text not null default '',
  outcomes     jsonb not null default '[]',
  competencies jsonb not null default '[]',
  approved     boolean not null default false,
  source       jsonb,
  comparison   jsonb,
  created_at   timestamptz not null default now()
);

create table if not exists candidates (
  id              uuid primary key default gen_random_uuid(),
  role_id         uuid not null references roles(id) on delete cascade,
  name            text not null,
  email           text not null default '',
  motivations     text not null default '',
  interview       jsonb,
  notes           text not null default '',
  ratings         jsonb not null default '{}',
  reference_qs    jsonb,
  reference_notes text not null default '',
  reference_done  boolean not null default false,
  evaluation      jsonb,
  pitch           jsonb,
  created_at      timestamptz not null default now()
);
create index if not exists candidates_role_id_idx on candidates(role_id);

-- Audit trail: makes every hiring decision traceable after the fact.
create table if not exists events (
  id           uuid primary key default gen_random_uuid(),
  role_id      uuid references roles(id) on delete cascade,
  candidate_id uuid references candidates(id) on delete set null,
  type         text not null,
  detail       text not null default '',
  created_at   timestamptz not null default now()
);
create index if not exists events_created_at_idx on events(created_at desc);

-- All access goes through server-side API routes using the service-role key.
-- Enabling RLS with no policies blocks any direct access with the public anon key.
alter table roles      enable row level security;
alter table candidates enable row level security;
alter table events     enable row level security;
