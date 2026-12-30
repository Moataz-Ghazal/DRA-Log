-- DRA Trial Log – tighter access rules. Run last, after supabase-inventory.sql. Safe to run again.
-- 1. Access needs a confirmed email.  2. Entry accounts save entries only under their own ID and can correct their own.
-- 3. Visitors who are not signed in get no rights on the tables at all.  4. Email addresses are taken off the entries: only the name before the @ is kept.

create or replace function public.dra_access() returns text
  language sql stable security definer set search_path = '' as $$
  select case when exists(select 1 from public.dra_owner where user_id = auth.uid()) then 'owner'
              else coalesce((select m.access from public.dra_members m join auth.users u on lower(u.email) = lower(m.email)
                             where u.id = auth.uid() and u.email_confirmed_at is not null limit 1), 'none') end $$;
revoke all on function public.dra_access() from public, anon;
grant execute on function public.dra_access() to authenticated;

drop policy if exists "add entries" on public.dra_entries;
create policy "add entries" on public.dra_entries for insert to authenticated
  with check (public.dra_can_edit() or (public.dra_access() = 'entry' and data->>'uid' = auth.uid()::text));
drop policy if exists "correct own entries" on public.dra_entries;
create policy "correct own entries" on public.dra_entries for update to authenticated
  using (public.dra_access() = 'entry' and data->>'uid' = auth.uid()::text)
  with check (public.dra_access() = 'entry' and data->>'uid' = auth.uid()::text);

-- earlier versions of two rules, replaced: changes to any entry are for Owner and Full; the planner table is for the owner only
drop policy if exists "edit entries" on public.dra_entries;
create policy "edit entries" on public.dra_entries for update to authenticated
  using (public.dra_can_edit()) with check (public.dra_can_edit());
drop policy if exists "full access plan" on public.dra_plan;
drop policy if exists "owner plan" on public.dra_plan;
create policy "owner plan" on public.dra_plan for all to authenticated
  using (public.dra_is_owner()) with check (public.dra_is_owner());

revoke all on public.dra_entries, public.dra_config, public.dra_plan, public.dra_owner, public.dra_members from anon;

update public.dra_entries e set data = jsonb_set(e.data, '{by}', '"App Admin"')
  from public.dra_owner o join auth.users u on u.id = o.user_id
  where lower(e.data->>'by') = lower(u.email) or e.data->>'by' = 'Trial owner';

-- the same for everyone else, now and for every entry saved later, whichever version of the app sends it
update public.dra_entries set data = jsonb_set(data, '{by}', to_jsonb(split_part(data->>'by', '@', 1))) where data->>'by' like '%@%';
create or replace function public.dra_short_by() returns trigger
  language plpgsql set search_path = '' as $$
begin
  if new.data->>'by' like '%@%' then new.data := jsonb_set(new.data, '{by}', to_jsonb(split_part(new.data->>'by', '@', 1))); end if;
  return new;
end $$;
drop trigger if exists dra_short_by on public.dra_entries;
create trigger dra_short_by before insert or update on public.dra_entries for each row execute function public.dra_short_by();

select 'access rules tightened' as status;
