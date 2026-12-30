-- DRA Trial Log – security check. Changes nothing. Run in the SQL Editor after supabase-security.sql; every line should say OK.
with t(name) as (values ('dra_entries'), ('dra_config'), ('dra_plan'), ('dra_members'), ('dra_owner')),
checks(n, what, bad) as (
  select 1, 'Row-level security is on for every table',
    (select string_agg(t.name, ', ') from t left join pg_class c on c.oid = to_regclass('public.' || t.name) where not coalesce(c.relrowsecurity, false))
  union all select 2, 'Visitors who are not signed in have no rights on the tables',
    (select string_agg(distinct table_name || ' (' || lower(privilege_type) || ')', ', ') from information_schema.role_table_grants
      where table_schema = 'public' and table_name in (select name from t) and grantee in ('anon', 'PUBLIC'))
  union all select 3, 'Only the expected access rules exist, for signed-in accounts only',
    (select string_agg(tablename || ': ' || policyname, ', ') from pg_policies where schemaname = 'public' and tablename in (select name from t)
      and (roles::text <> '{authenticated}' or policyname not in ('read entries', 'add entries', 'edit entries', 'delete entries', 'correct own entries',
        'read config', 'edit config', 'owner plan', 'owner manages members')))
  union all select 4, 'Visitors who are not signed in cannot call the app functions',
    (select string_agg(p.proname, ', ') from pg_proc p join pg_namespace s on s.oid = p.pronamespace
      where s.nspname = 'public' and p.proname like 'dra\_%' and p.prosecdef and has_function_privilege('anon', p.oid, 'execute'))
  union all select 5, 'No email addresses are stored in the log entries',
    (select nullif(count(*), 0)::text || ' entries' from public.dra_entries where data->>'by' like '%@%')
  union all select 6, 'There is exactly one owner',
    (select nullif(count(*), 1)::text || ' owners' from public.dra_owner)
)
select n, what, case when bad is null then 'OK' else 'PROBLEM: ' || bad end as result from checks order by n;
