-- Independent AI Lab: PostgreSQL schema for Supabase.
-- Mirrors the SQLite migrations in services/api-gateway/app/core/db.py.
-- The API gateway connects with the service role key (server only), so row level security is enabled
-- with NO public policies: browsers can never read these tables directly.

create table if not exists conversations (
  id          text primary key,
  client_id   text not null,
  title       text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists idx_conversations_client on conversations (client_id, updated_at desc);

create table if not exists messages (
  id               bigint generated always as identity primary key,
  conversation_id  text not null references conversations(id) on delete cascade,
  role             text not null check (role in ('user','assistant','system')),
  content          text not null,
  provider_id      text,
  provider_kind    text,
  is_trained_model boolean,
  created_at       timestamptz not null default now()
);
create index if not exists idx_messages_conversation on messages (conversation_id, id);

create table if not exists knowledge_entries (
  id          text primary key,
  title       text not null,
  topic       text not null,
  content     text not null,
  published   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists idx_knowledge_published on knowledge_entries (published, updated_at desc);

alter table conversations enable row level security;
alter table messages enable row level security;
alter table knowledge_entries enable row level security;
