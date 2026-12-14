-- Newer Supabase projects no longer grant table access to the API roles
-- automatically. Row-Level Security (0002) still decides which rows each
-- user can see; these grants only let the API reach the tables at all.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on all tables in schema public to anon;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to anon, authenticated;
