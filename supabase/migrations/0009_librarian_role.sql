-- Librarian accounts run the library desk without full admin rights.
-- NOTE: Postgres needs the new enum value committed before it can be used,
-- so run part 1 on its own first, then part 2.

-- Part 1 --------------------------------------------------------------------
alter type role add value if not exists 'librarian';

-- Part 2 --------------------------------------------------------------------
drop policy if exists "books admin write" on books;
drop policy if exists "books staff write" on books;
create policy "books staff write" on books for all
  using (current_role_of_user() in ('admin', 'librarian'))
  with check (current_role_of_user() in ('admin', 'librarian'));

drop policy if exists "loans admin all" on book_loans;
drop policy if exists "loans staff all" on book_loans;
create policy "loans staff all" on book_loans for all
  using (current_role_of_user() in ('admin', 'librarian'))
  with check (current_role_of_user() in ('admin', 'librarian'));

-- The desk needs pupils' names and classes to lend books.
drop policy if exists "students librarian read" on students;
create policy "students librarian read" on students for select using (current_role_of_user() = 'librarian');

drop policy if exists "profiles librarian read pupils" on profiles;
create policy "profiles librarian read pupils" on profiles for select using (
  current_role_of_user() = 'librarian' and role = 'student'
);
