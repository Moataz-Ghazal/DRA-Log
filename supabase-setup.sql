-- DRA Trial Log – run once in Supabase (project "DRA"): SQL Editor → New query → paste → Run

create table if not exists public.dra_entries (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.dra_config (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.dra_entries enable row level security;
alter table public.dra_config  enable row level security;

drop policy if exists "own entries" on public.dra_entries;
create policy "own entries" on public.dra_entries
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "own config" on public.dra_config;
create policy "own config" on public.dra_config
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- live updates between iPhone and Mac
do $$ begin
  alter publication supabase_realtime add table public.dra_entries;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.dra_config;
exception when duplicate_object then null; end $$;

-- let signed-in users read and write their own rows (row-level security still applies)
grant select, insert, update, delete on public.dra_entries to authenticated;
grant select, insert, update, delete on public.dra_config to authenticated;
