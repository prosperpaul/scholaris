-- School library: catalogue + circulation (borrow → issue → renew → return).
--
-- How it works
--   * Every book title gets an automatic code (BK-0001) printed on its spine label.
--   * `copies` is how many physical copies the school owns.
--   * Pupils ask to borrow from the catalogue (no IDs to type); the librarian/admin
--     issues it at the desk, which starts a 14-day loan. One 7-day renewal is allowed.
--   * A pupil may hold at most 3 books (asked for + borrowed) and can't borrow while
--     anything is overdue.

create sequence if not exists book_code_seq;

create table if not exists books (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('BK-' || lpad(nextval('book_code_seq')::text, 4, '0')),
  title text not null,
  author text not null default '',
  isbn text,
  category text not null default 'story'
    check (category in ('story','picture','science','maths','english','history','reference','poetry','religion','other')),
  level text not null default 'all' check (level in ('all','nursery','primary','secondary')),
  description text not null default '',
  shelf text not null default '',
  copies int not null default 1 check (copies >= 0),
  created_at timestamptz not null default now()
);

create table if not exists book_loans (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references books(id) on delete restrict,
  student_id uuid not null references students(id) on delete cascade,
  status text not null default 'requested'
    check (status in ('requested','on_loan','returned','cancelled','declined')),
  requested_at timestamptz not null default now(),
  issued_at timestamptz,
  due_date date,
  returned_at timestamptz,
  renewals int not null default 0,
  handled_by uuid references profiles(id) on delete set null
);

create index if not exists book_loans_student_idx on book_loans(student_id, status);
create index if not exists book_loans_book_idx on book_loans(book_id, status);

alter table books enable row level security;
alter table book_loans enable row level security;

drop policy if exists "books read" on books;
create policy "books read" on books for select using (auth.uid() is not null);
drop policy if exists "books admin write" on books;
create policy "books admin write" on books for all
  using (current_role_of_user() = 'admin') with check (current_role_of_user() = 'admin');

drop policy if exists "loans student read" on book_loans;
create policy "loans student read" on book_loans for select using (
  current_role_of_user() = 'student'
  and student_id in (select id from students where profile_id = auth.uid())
);
drop policy if exists "loans parent read" on book_loans;
create policy "loans parent read" on book_loans for select using (
  current_role_of_user() = 'parent'
  and student_id in (select student_id from parent_students where parent_profile_id = auth.uid())
);
drop policy if exists "loans admin all" on book_loans;
create policy "loans admin all" on book_loans for all
  using (current_role_of_user() = 'admin') with check (current_role_of_user() = 'admin');

grant select, insert, update, delete on books, book_loans to authenticated;
grant usage on sequence book_code_seq to authenticated;

-- How many copies of each book are free right now (pending requests hold a copy).
-- Runs as the owner on purpose: pupils must count everyone's loans, but it only exposes numbers.
drop view if exists book_availability;
create view book_availability as
  select b.id as book_id,
         b.copies - count(l.id) filter (where l.status in ('requested','on_loan')) as available
  from books b
  left join book_loans l on l.book_id = b.id
  group by b.id;
grant select on book_availability to authenticated;
revoke select on book_availability from anon;

-- Pupils never write to book_loans directly: these functions enforce the rules.
-- (security definer so they can count every pupil's loans for availability.)

create or replace function library_request_book(p_book uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_student uuid;
  v_copies int;
  v_taken int;
  v_id uuid;
begin
  select id into v_student from students where profile_id = auth.uid();
  if v_student is null then raise exception 'Only pupils can borrow books.'; end if;

  if exists (select 1 from book_loans where student_id = v_student and status = 'on_loan' and due_date < current_date) then
    raise exception 'Please return your overdue book first.';
  end if;
  if (select count(*) from book_loans where student_id = v_student and status in ('requested','on_loan')) >= 3 then
    raise exception 'You can have 3 books at a time. Return one to borrow another.';
  end if;
  if exists (select 1 from book_loans where student_id = v_student and book_id = p_book and status in ('requested','on_loan')) then
    raise exception 'You already have this book (or asked for it).';
  end if;

  -- Lock the book row so two pupils can't grab the last copy at once.
  select copies into v_copies from books where id = p_book for update;
  if v_copies is null then raise exception 'Book not found.'; end if;
  select count(*) into v_taken from book_loans where book_id = p_book and status in ('requested','on_loan');
  if v_taken >= v_copies then raise exception 'All copies are borrowed right now. Try again later.'; end if;

  insert into book_loans (book_id, student_id) values (p_book, v_student) returning id into v_id;
  return v_id;
end $$;

create or replace function library_cancel_request(p_loan uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update book_loans set status = 'cancelled'
  where id = p_loan and status = 'requested'
    and student_id in (select id from students where profile_id = auth.uid());
  if not found then raise exception 'That request can''t be cancelled.'; end if;
end $$;

create or replace function library_renew(p_loan uuid)
returns date language plpgsql security definer set search_path = public as $$
declare v_due date;
begin
  update book_loans set due_date = due_date + 7, renewals = renewals + 1
  where id = p_loan and status = 'on_loan' and renewals < 1 and due_date >= current_date
    and student_id in (select id from students where profile_id = auth.uid())
  returning due_date into v_due;
  if v_due is null then raise exception 'This book can''t be renewed (already renewed once, or overdue).'; end if;
  return v_due;
end $$;

revoke execute on function library_request_book(uuid), library_cancel_request(uuid), library_renew(uuid) from public, anon;
grant execute on function library_request_book(uuid), library_cancel_request(uuid), library_renew(uuid) to authenticated;

-- Starter shelf (only when the catalogue is empty).
insert into books (title, author, category, level, description, shelf, copies)
select * from (values
  ('Chike and the River', 'Chinua Achebe', 'story', 'primary', 'Chike dreams of crossing the great River Niger to Asaba.', 'A1', 4),
  ('Eze Goes to School', 'Onuora Nzekwu & Michael Crowder', 'story', 'primary', 'A village boy''s brave journey through school.', 'A1', 3),
  ('Things Fall Apart', 'Chinua Achebe', 'story', 'secondary', 'Okonkwo''s life in Umuofia before and after the missionaries.', 'B2', 5),
  ('Purple Hibiscus', 'Chimamanda Ngozi Adichie', 'story', 'secondary', 'Kambili finds her voice in a home ruled by fear.', 'B2', 2),
  ('The Very Hungry Caterpillar', 'Eric Carle', 'picture', 'nursery', 'A tiny caterpillar eats its way to becoming a butterfly.', 'N1', 3),
  ('Matilda', 'Roald Dahl', 'story', 'primary', 'A brilliant girl who loves books — and has a secret power.', 'A2', 2),
  ('New General Mathematics 1', 'M. F. Macrae et al.', 'maths', 'secondary', 'The JSS 1 mathematics course book.', 'C1', 6),
  ('Oxford Junior Dictionary', 'Oxford University Press', 'reference', 'primary', 'Words, meanings and spellings for young readers.', 'R1', 2),
  ('Basic Science for Primary Schools', 'Various', 'science', 'primary', 'Plants, animals, our bodies and the world around us.', 'C2', 4),
  ('African Folktales', 'Various', 'story', 'all', 'Tortoise, the hare and other clever tricksters.', 'A3', 3)
) as v(title, author, category, level, description, shelf, copies)
where not exists (select 1 from books);
