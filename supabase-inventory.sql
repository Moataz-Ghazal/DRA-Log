-- DRA Trial Log – inventory figures for Full access. Run after supabase-planner.sql.
-- Full accounts can read (never change) what the Inventory tab is worked out from: skid readings, tank levels,
-- planned flows and doses, and shipments. Prices and the rest of the planner settings are not included.
-- dra_plan itself stays owner only. Safe to run again.

create or replace function public.dra_inventory() returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare m jsonb;
begin
  if not public.dra_can_edit() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  select data into m from public.dra_plan where id = 'main';
  return jsonb_build_object(
    'skid',  (select data from public.dra_plan where id = 'skid'),
    'tanks', (select data from public.dra_plan where id = 'tanks'),
    'main',  case when m is null then null else jsonb_build_object(
      'set', jsonb_build_object('lead', m->'set'->'lead', 'lead1', m->'set'->'lead1'),
      'periods', coalesce((
        select jsonb_agg(jsonb_build_object('name', p->'name', 'from', p->'from', 'to', p->'to', 'hrs', p->'hrs',
                 'q1', p->'q1', 'a1', p->'a1', 'd1', p->'d1', 'u1', p->'u1',
                 'q2', p->'q2', 'a2', p->'a2', 'd2', p->'d2', 'u2', p->'u2') order by n)
        from jsonb_array_elements(case when jsonb_typeof(m->'periods') = 'array' then m->'periods' else '[]'::jsonb end) with ordinality as x(p, n)), '[]'::jsonb),
      'ships', coalesce((
        select jsonb_agg(jsonb_build_object('ref', s->'ref', 'po', s->'po', 'eta', s->'eta', 'qty', s->'qty',
                 'status', s->'status', 'st', s->'st') order by n)
        from jsonb_array_elements(case when jsonb_typeof(m->'ships') = 'array' then m->'ships' else '[]'::jsonb end) with ordinality as x(s, n)), '[]'::jsonb)
    ) end);
end $$;

revoke all on function public.dra_inventory() from public, anon;
grant execute on function public.dra_inventory() to authenticated;

select 'Full access can now read the inventory figures' as status;
