-- DRA Trial Log – access levels for listed accounts: full, entry, view. Run after supabase-roles.sql.

alter table public.dra_members add column if not exists access text not null default 'view';
alter table public.dra_members drop constraint if exists dra_members_access_check;
alter table public.dra_members add constraint dra_members_access_check check (access in ('full','entry','view'));

-- one shared log: entries keyed by id, set-up is a single row
alter table public.dra_entries drop constraint if exists dra_entries_pkey;
alter table public.dra_entries add primary key (id);
alter table public.dra_config add column if not exists id text not null default 'trial';
alter table public.dra_config drop constraint if exists dra_config_pkey;
alter table public.dra_config add primary key (id);

create or replace function public.dra_access() returns text
  language sql stable security definer set search_path = public as $$
  select case when exists(select 1 from public.dra_owner where user_id = auth.uid()) then 'owner'
              else coalesce((select access from public.dra_members where lower(email) = lower(auth.jwt()->>'email')), 'none') end $$;
create or replace function public.dra_role() returns text
  language sql stable security definer set search_path = public as $$ select public.dra_access() $$;
create or replace function public.dra_can_view() returns boolean
  language sql stable security definer set search_path = public as $$ select public.dra_access() <> 'none' $$;
create or replace function public.dra_can_enter() returns boolean
  language sql stable security definer set search_path = public as $$ select public.dra_access() in ('owner','full','entry') $$;
create or replace function public.dra_can_edit() returns boolean
  language sql stable security definer set search_path = public as $$ select public.dra_access() in ('owner','full') $$;
revoke all on function public.dra_access(), public.dra_can_view(), public.dra_can_enter(), public.dra_can_edit() from public, anon;
grant execute on function public.dra_access(), public.dra_role(), public.dra_can_view(), public.dra_can_enter(), public.dra_can_edit() to authenticated;

drop policy if exists "read entries" on public.dra_entries;
drop policy if exists "owner writes entries" on public.dra_entries;
drop policy if exists "add entries" on public.dra_entries;
drop policy if exists "edit entries" on public.dra_entries;
drop policy if exists "delete entries" on public.dra_entries;
create policy "read entries"   on public.dra_entries for select to authenticated using (public.dra_can_view());
create policy "add entries"    on public.dra_entries for insert to authenticated with check (public.dra_can_enter());
create policy "edit entries"   on public.dra_entries for update to authenticated using (public.dra_can_edit()) with check (public.dra_can_edit());
create policy "delete entries" on public.dra_entries for delete to authenticated using (public.dra_can_edit());

drop policy if exists "read config" on public.dra_config;
drop policy if exists "owner writes config" on public.dra_config;
drop policy if exists "edit config" on public.dra_config;
create policy "read config" on public.dra_config for select to authenticated using (public.dra_can_view());
create policy "edit config" on public.dra_config for all to authenticated using (public.dra_can_edit()) with check (public.dra_can_edit());

select (select count(*) from public.dra_entries) as entries, (select count(*) from public.dra_config) as setup_rows;
