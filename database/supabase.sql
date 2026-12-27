-- ============================================================
--  Arnesh Karunagaran portfolio — Supabase database setup
--  Project: "arnesh-portfolio"
--  Run this ONCE in Supabase Dashboard -> SQL Editor -> Run.
--  (Already connected: js/config.js holds the project URL and
--   publishable key. This file recreates the table + rules
--   if the project is ever rebuilt.)
--
--  Safety: Row Level Security is ON. Anonymous visitors may
--  INSERT a message only — they cannot read, edit or delete
--  messages. Arnesh reads messages in the Supabase dashboard:
--  Table Editor -> messages.
--  NEVER put the service_role / secret key in this website.
-- ============================================================

create table if not exists public.messages (
    id         bigint generated always as identity primary key,
    name       text        not null check (char_length(trim(name)) between 2 and 80),
    email      text        not null check (char_length(trim(email)) between 3 and 120),
    subject    text        not null default '' check (char_length(subject) <= 140),
    message    text        not null check (char_length(trim(message)) between 10 and 2000),
    is_read    boolean     not null default false,
    created_at timestamptz not null default now()
);

create index if not exists messages_created_at_idx
    on public.messages (created_at desc);

alter table public.messages enable row level security;

-- Visitors (anon key / publishable key) may insert only.
revoke all on public.messages from anon, authenticated;
grant insert on public.messages to anon;

drop policy if exists "visitors can send a message" on public.messages;
create policy "visitors can send a message"
    on public.messages
    for insert
    to anon
    with check (
        char_length(trim(name)) between 2 and 80
        and char_length(trim(email)) between 3 and 120
        and char_length(subject) <= 140
        and char_length(trim(message)) between 10 and 2000
    );

-- No select/update/delete policy for anon/authenticated on purpose:
-- nobody can read Arnesh's messages with the website key.
-- Read them in Supabase Dashboard -> Table Editor -> messages.
