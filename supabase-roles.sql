-- DRA Trial Log – owner and viewers. Run after supabase-setup.sql.
-- Owner: full access. Viewers (emails in dra_members): read-only log and charts.

create table if not exists public.dra_owner (user_id uuid primary key references auth.users(id) on delete cascade);
create table if not exists public.dra_members (
  email    text primary key,
  added_at timestamptz not null default now()
);
alter table public.dra_owner   enable row level security;
alter table public.dra_members enable row level security;

-- put the owner's sign-in email here when you run this in Supabase; do not save it in this public repository
insert into public.dra_owner(user_id)
  select id from auth.users where lower(email) = 'your-email@example.com'
  on conflict do nothing;

create or replace function public.dra_is_owner() returns boolean
  language sql stable security definer set search_path = public as
  $$ select exists(select 1 from public.dra_owner where user_id = auth.uid()) $$;
create or replace function public.dra_is_member() returns boolean
  language sql stable security definer set search_path = public as
  $$ select exists(select 1 from public.dra_members where lower(email) = lower(auth.jwt()->>'email')) $$;
create or replace function public.dra_role() returns text
  language sql stable security definer set search_path = public as
  $$ select case when public.dra_is_owner() then 'owner' when public.dra_is_member() then 'viewer' else 'none' end $$;
revoke all on function public.dra_is_owner(), public.dra_is_member(), public.dra_role() from public, anon;
grant execute on function public.dra_is_owner(), public.dra_is_member(), public.dra_role() to authenticated;

-- entries: owner writes, owner + viewers read
drop policy if exists "own entries" on public.dra_entries;
drop policy if exists "read entries" on public.dra_entries;
drop policy if exists "owner writes entries" on public.dra_entries;
create policy "read entries" on public.dra_entries for select to authenticated
  using (public.dra_is_owner() or public.dra_is_member());
create policy "owner writes entries" on public.dra_entries for all to authenticated
  using (public.dra_is_owner() and user_id = auth.uid()) with check (public.dra_is_owner() and user_id = auth.uid());

-- set-up: same rule
drop policy if exists "own config" on public.dra_config;
drop policy if exists "read config" on public.dra_config;
drop policy if exists "owner writes config" on public.dra_config;
create policy "read config" on public.dra_config for select to authenticated
  using (public.dra_is_owner() or public.dra_is_member());
create policy "owner writes config" on public.dra_config for all to authenticated
  using (public.dra_is_owner() and user_id = auth.uid()) with check (public.dra_is_owner() and user_id = auth.uid());

-- viewer list: owner only
drop policy if exists "owner manages members" on public.dra_members;
create policy "owner manages members" on public.dra_members for all to authenticated
  using (public.dra_is_owner()) with check (public.dra_is_owner());
grant select, insert, update, delete on public.dra_members to authenticated;

select (select count(*) from public.dra_owner) as owners;
