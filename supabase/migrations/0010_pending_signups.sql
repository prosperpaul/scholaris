-- New signups wait for the admin to give them a role.
--
-- Before: the signup trigger trusted the role sent in the signup request, so anyone
-- could call Supabase's signup API directly with the public key and become an admin.
-- Now every new account starts as 'pending' and an admin assigns the real role
-- on /admin/users.
--
-- Postgres needs the new enum value committed before use: run part 1, then part 2.

-- Part 1 --------------------------------------------------------------------
alter type role add value if not exists 'pending';

-- Part 2 --------------------------------------------------------------------
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into profiles (id, name, email, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), split_part(new.email, '@', 1)),
    new.email,
    'pending' -- never trust a role from the signup request
  );
  return new;
end;
$$;
