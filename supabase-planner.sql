-- DRA Trial Log – planner tab (stock, operating plan, shipments). Run after supabase-access-levels.sql.
-- One shared plan. Only the owner and accounts with Full access can read or change it.

create table if not exists public.dra_plan (
  id         text primary key default 'main',
  data       jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.dra_plan enable row level security;

drop policy if exists "full access plan" on public.dra_plan;
create policy "full access plan" on public.dra_plan for all to authenticated
  using (public.dra_can_edit()) with check (public.dra_can_edit());

revoke all on public.dra_plan from anon;
grant select, insert, update, delete on public.dra_plan to authenticated;

do $$ begin
  alter publication supabase_realtime add table public.dra_plan;
exception when duplicate_object then null; end $$;

select 'planner ready' as status;
