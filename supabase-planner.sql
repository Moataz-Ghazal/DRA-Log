-- DRA Trial Log – planner tab (stock, operating plan, shipments). Run after supabase-access-levels.sql.
-- One shared plan. Only the owner can read or change it. Safe to run again: it replaces the earlier Full-access rule and keeps the plan.

create table if not exists public.dra_plan (
  id         text primary key default 'main',
  data       jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.dra_plan enable row level security;

drop policy if exists "full access plan" on public.dra_plan;
drop policy if exists "owner plan" on public.dra_plan;
create policy "owner plan" on public.dra_plan for all to authenticated
  using (public.dra_is_owner()) with check (public.dra_is_owner());

revoke all on public.dra_plan from anon;
grant select, insert, update, delete on public.dra_plan to authenticated;

do $$ begin
  alter publication supabase_realtime add table public.dra_plan;
exception when duplicate_object then null; end $$;

select 'planner is owner only' as status;
