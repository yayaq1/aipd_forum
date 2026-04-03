-- Run this in Supabase SQL Editor (or via supabase db push) once per project.
-- Enables RLS: public reads for published ideas only; inserts via service role from Next.js.

create extension if not exists "pgcrypto";

create table if not exists public.ideas (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null,
  body text not null,
  tags text[] not null default '{}',
  contact_hint text,
  status text not null default 'published'
    check (status in ('published', 'hidden')),
  created_at timestamptz not null default now(),
  constraint ideas_title_len check (char_length(title) <= 200),
  constraint ideas_summary_len check (char_length(summary) <= 500),
  constraint ideas_body_len check (char_length(body) <= 8000),
  constraint ideas_contact_hint_len check (contact_hint is null or char_length(contact_hint) <= 300)
);

create table if not exists public.interests (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references public.ideas (id) on delete cascade,
  role text not null,
  message text not null,
  contact text,
  created_at timestamptz not null default now(),
  constraint interests_role_len check (char_length(role) <= 120),
  constraint interests_message_len check (char_length(message) <= 1000),
  constraint interests_contact_len check (contact is null or char_length(contact) <= 300)
);

create index if not exists ideas_created_at_desc on public.ideas (created_at desc);
create index if not exists ideas_status on public.ideas (status);
create index if not exists interests_idea_id on public.interests (idea_id);

alter table public.ideas enable row level security;
alter table public.interests enable row level security;

-- Anon / authenticated users: read only published ideas
create policy "ideas_select_published"
  on public.ideas
  for select
  to anon, authenticated
  using (status = 'published');

-- No client-side SELECT on interests (contact must not leak via anon key).
-- Use the service role server-side to fetch redacted snippets for idea pages.

create policy "interests_no_anon_select"
  on public.interests
  for select
  to anon, authenticated
  using (false);
