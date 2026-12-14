
-- ===== supabase/migrations/0001_init.sql =====
-- Scholaris — School Management System
-- Initial schema. Run via Supabase SQL editor or `supabase db push`.

create extension if not exists "uuid-ossp";

create type role as enum ('admin', 'teacher', 'student', 'parent');
create type attendance_status as enum ('present', 'absent', 'late', 'excused');
create type fee_status as enum ('paid', 'pending', 'overdue');

-- profiles: app-level user metadata, 1-1 with auth.users
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  role role not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists subjects (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  code text not null unique
);

create table if not exists classes (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  grade_level int not null,
  section text not null,
  homeroom_teacher_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists teachers (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid references profiles(id) on delete cascade,
  subject text not null,
  phone text,
  hired_at date not null default current_date
);

alter table classes
  add constraint classes_homeroom_teacher_fk
  foreign key (homeroom_teacher_id) references teachers(id) on delete set null;

create table if not exists students (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid references profiles(id) on delete cascade,
  class_id uuid references classes(id) on delete set null,
  roll_no text not null,
  guardian_name text,
  guardian_phone text,
  enrolled_at date not null default current_date,
  unique (class_id, roll_no)
);

-- Many-to-many between teachers and classes (a teacher can teach multiple classes).
create table if not exists teacher_classes (
  teacher_id uuid references teachers(id) on delete cascade,
  class_id uuid references classes(id) on delete cascade,
  primary key (teacher_id, class_id)
);

-- Parent → child links (a parent can have multiple children).
create table if not exists parent_students (
  parent_profile_id uuid references profiles(id) on delete cascade,
  student_id uuid references students(id) on delete cascade,
  primary key (parent_profile_id, student_id)
);

create table if not exists attendance (
  id uuid primary key default uuid_generate_v4(),
  student_id uuid not null references students(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  date date not null,
  status attendance_status not null,
  marked_by_teacher_id uuid references teachers(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (student_id, date)
);

create table if not exists results (
  id uuid primary key default uuid_generate_v4(),
  student_id uuid not null references students(id) on delete cascade,
  subject_id uuid not null references subjects(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  term text not null,
  score numeric(5,2) not null,
  max_score numeric(5,2) not null,
  grade text not null,
  published_at date not null default current_date,
  unique (student_id, subject_id, term)
);

create table if not exists fees (
  id uuid primary key default uuid_generate_v4(),
  student_id uuid not null references students(id) on delete cascade,
  term text not null,
  description text not null,
  amount numeric(10,2) not null,
  due_date date not null,
  status fee_status not null default 'pending',
  paid_at date
);

create table if not exists timetable_slots (
  id uuid primary key default uuid_generate_v4(),
  class_id uuid not null references classes(id) on delete cascade,
  subject_id uuid not null references subjects(id) on delete cascade,
  teacher_id uuid not null references teachers(id) on delete cascade,
  day_of_week int not null check (day_of_week between 1 and 5),
  start_time time not null,
  end_time time not null,
  room text not null
);

create index if not exists idx_attendance_student on attendance(student_id);
create index if not exists idx_attendance_class_date on attendance(class_id, date);
create index if not exists idx_results_student on results(student_id);
create index if not exists idx_fees_student on fees(student_id);
create index if not exists idx_timetable_class on timetable_slots(class_id);
create index if not exists idx_timetable_teacher on timetable_slots(teacher_id);

-- Trigger: keep profile in sync with auth.users on signup.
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
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    coalesce((new.raw_user_meta_data->>'role')::role, 'student')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function handle_new_user();


-- ===== supabase/migrations/0002_rls_policies.sql =====
-- Row-Level Security policies for Scholaris.
-- Apply *after* 0001_init.sql.

alter table profiles enable row level security;
alter table subjects enable row level security;
alter table classes enable row level security;
alter table teachers enable row level security;
alter table students enable row level security;
alter table teacher_classes enable row level security;
alter table parent_students enable row level security;
alter table attendance enable row level security;
alter table results enable row level security;
alter table fees enable row level security;
alter table timetable_slots enable row level security;

-- Helper: get role of current user.
create or replace function current_role_of_user()
returns role
language sql
stable
security definer
set search_path = public
as $$
  select role from profiles where id = auth.uid();
$$;

-- profiles: a user can read their own profile; admins can read all.
create policy "profiles self read" on profiles
  for select using (auth.uid() = id or current_role_of_user() = 'admin');
create policy "profiles admin write" on profiles
  for all using (current_role_of_user() = 'admin') with check (current_role_of_user() = 'admin');

-- Reference data (subjects, classes, timetable_slots): everyone signed in can read; admins write.
create policy "subjects read" on subjects for select using (auth.uid() is not null);
create policy "subjects admin write" on subjects for all
  using (current_role_of_user() = 'admin') with check (current_role_of_user() = 'admin');

create policy "classes read" on classes for select using (auth.uid() is not null);
create policy "classes admin write" on classes for all
  using (current_role_of_user() = 'admin') with check (current_role_of_user() = 'admin');

create policy "timetable read" on timetable_slots for select using (auth.uid() is not null);
create policy "timetable admin write" on timetable_slots for all
  using (current_role_of_user() = 'admin') with check (current_role_of_user() = 'admin');

-- Teachers: any signed-in user can read; only admins can write.
create policy "teachers read" on teachers for select using (auth.uid() is not null);
create policy "teachers admin write" on teachers for all
  using (current_role_of_user() = 'admin') with check (current_role_of_user() = 'admin');

create policy "teacher_classes read" on teacher_classes for select using (auth.uid() is not null);
create policy "teacher_classes admin write" on teacher_classes for all
  using (current_role_of_user() = 'admin') with check (current_role_of_user() = 'admin');

-- Students: admins read all; teachers read students in their classes; the student reads own row;
-- parents read linked children.
create policy "students admin read" on students for select using (current_role_of_user() = 'admin');
create policy "students self read" on students for select using (
  current_role_of_user() = 'student'
  and profile_id = auth.uid()
);
create policy "students teacher read" on students for select using (
  current_role_of_user() = 'teacher'
  and class_id in (
    select tc.class_id from teacher_classes tc
    join teachers t on t.id = tc.teacher_id
    where t.profile_id = auth.uid()
  )
);
create policy "students parent read" on students for select using (
  current_role_of_user() = 'parent'
  and id in (select student_id from parent_students where parent_profile_id = auth.uid())
);
create policy "students admin write" on students for all
  using (current_role_of_user() = 'admin') with check (current_role_of_user() = 'admin');

create policy "parent_students self read" on parent_students for select using (
  parent_profile_id = auth.uid() or current_role_of_user() = 'admin'
);
create policy "parent_students admin write" on parent_students for all
  using (current_role_of_user() = 'admin') with check (current_role_of_user() = 'admin');

-- Attendance: students/parents read their own; teachers read+write for classes they teach; admins all.
create policy "attendance student read" on attendance for select using (
  current_role_of_user() = 'student'
  and student_id in (select id from students where profile_id = auth.uid())
);
create policy "attendance parent read" on attendance for select using (
  current_role_of_user() = 'parent'
  and student_id in (select student_id from parent_students where parent_profile_id = auth.uid())
);
create policy "attendance teacher read" on attendance for select using (
  current_role_of_user() = 'teacher'
  and class_id in (
    select tc.class_id from teacher_classes tc
    join teachers t on t.id = tc.teacher_id
    where t.profile_id = auth.uid()
  )
);
create policy "attendance teacher write" on attendance for all using (
  current_role_of_user() in ('teacher', 'admin')
  and (
    current_role_of_user() = 'admin'
    or class_id in (
      select tc.class_id from teacher_classes tc
      join teachers t on t.id = tc.teacher_id
      where t.profile_id = auth.uid()
    )
  )
) with check (
  current_role_of_user() in ('teacher', 'admin')
  and (
    current_role_of_user() = 'admin'
    or class_id in (
      select tc.class_id from teacher_classes tc
      join teachers t on t.id = tc.teacher_id
      where t.profile_id = auth.uid()
    )
  )
);

-- Results: same shape as attendance.
create policy "results student read" on results for select using (
  current_role_of_user() = 'student'
  and student_id in (select id from students where profile_id = auth.uid())
);
create policy "results parent read" on results for select using (
  current_role_of_user() = 'parent'
  and student_id in (select student_id from parent_students where parent_profile_id = auth.uid())
);
create policy "results teacher read" on results for select using (
  current_role_of_user() = 'teacher'
  and class_id in (
    select tc.class_id from teacher_classes tc
    join teachers t on t.id = tc.teacher_id
    where t.profile_id = auth.uid()
  )
);
create policy "results teacher write" on results for all using (
  current_role_of_user() in ('teacher', 'admin')
) with check (
  current_role_of_user() in ('teacher', 'admin')
);

-- Fees: students/parents read own; admins manage.
create policy "fees student read" on fees for select using (
  current_role_of_user() = 'student'
  and student_id in (select id from students where profile_id = auth.uid())
);
create policy "fees parent read" on fees for select using (
  current_role_of_user() = 'parent'
  and student_id in (select student_id from parent_students where parent_profile_id = auth.uid())
);
create policy "fees admin all" on fees for all
  using (current_role_of_user() = 'admin') with check (current_role_of_user() = 'admin');


-- ===== supabase/migrations/0003_seed.sql =====
-- Seed data for Scholaris demo.
-- Run AFTER 0001_init.sql and 0002_rls_policies.sql.
-- Safe to re-run: uses ON CONFLICT DO NOTHING.

-- Subjects ------------------------------------------------------------
insert into subjects (id, name, code) values
  ('a1111111-0000-0000-0000-000000000001', 'Mathematics', 'MATH'),
  ('a1111111-0000-0000-0000-000000000002', 'English',     'ENG'),
  ('a1111111-0000-0000-0000-000000000003', 'Science',     'SCI'),
  ('a1111111-0000-0000-0000-000000000004', 'History',     'HIST'),
  ('a1111111-0000-0000-0000-000000000005', 'Art',         'ART')
on conflict (id) do nothing;

-- Classes (homeroom_teacher_id linked after teachers are inserted) ----
insert into classes (id, name, grade_level, section) values
  ('b2222222-0000-0000-0000-000000000001', 'Grade 10 - A', 10, 'A'),
  ('b2222222-0000-0000-0000-000000000002', 'Grade 10 - B', 10, 'B'),
  ('b2222222-0000-0000-0000-000000000003', 'Grade 9 - A',   9, 'A')
on conflict (id) do nothing;

-- Teachers ------------------------------------------------------------
insert into teachers (id, subject, phone, hired_at) values
  ('c3333333-0000-0000-0000-000000000001', 'Mathematics', '+1 555-0102', '2019-08-15'),
  ('c3333333-0000-0000-0000-000000000002', 'Science',     '+1 555-0143', '2021-01-10'),
  ('c3333333-0000-0000-0000-000000000003', 'English',     '+1 555-0176', '2018-09-01'),
  ('c3333333-0000-0000-0000-000000000004', 'History',     '+1 555-0188', '2022-03-22')
on conflict (id) do nothing;

-- Backfill class homeroom assignments now that teacher rows exist -----
update classes set homeroom_teacher_id = 'c3333333-0000-0000-0000-000000000001'
  where id = 'b2222222-0000-0000-0000-000000000001' and homeroom_teacher_id is null;
update classes set homeroom_teacher_id = 'c3333333-0000-0000-0000-000000000003'
  where id = 'b2222222-0000-0000-0000-000000000002' and homeroom_teacher_id is null;
update classes set homeroom_teacher_id = 'c3333333-0000-0000-0000-000000000002'
  where id = 'b2222222-0000-0000-0000-000000000003' and homeroom_teacher_id is null;

-- Teacher ↔ class assignments ----------------------------------------
insert into teacher_classes (teacher_id, class_id) values
  ('c3333333-0000-0000-0000-000000000001', 'b2222222-0000-0000-0000-000000000001'),
  ('c3333333-0000-0000-0000-000000000001', 'b2222222-0000-0000-0000-000000000002'),
  ('c3333333-0000-0000-0000-000000000002', 'b2222222-0000-0000-0000-000000000001'),
  ('c3333333-0000-0000-0000-000000000002', 'b2222222-0000-0000-0000-000000000003'),
  ('c3333333-0000-0000-0000-000000000003', 'b2222222-0000-0000-0000-000000000002'),
  ('c3333333-0000-0000-0000-000000000003', 'b2222222-0000-0000-0000-000000000003'),
  ('c3333333-0000-0000-0000-000000000004', 'b2222222-0000-0000-0000-000000000001')
on conflict do nothing;

-- Students ------------------------------------------------------------
insert into students (id, class_id, roll_no, guardian_name, guardian_phone, enrolled_at) values
  ('d4444444-0000-0000-0000-000000000001', 'b2222222-0000-0000-0000-000000000001', '10A-01', 'Anne Lovelace',    '+1 555-1101', '2023-09-01'),
  ('d4444444-0000-0000-0000-000000000002', 'b2222222-0000-0000-0000-000000000001', '10A-02', 'Carlos Ortega',    '+1 555-1102', '2023-09-01'),
  ('d4444444-0000-0000-0000-000000000003', 'b2222222-0000-0000-0000-000000000001', '10A-03', 'Anita Patel',      '+1 555-1103', '2023-09-01'),
  ('d4444444-0000-0000-0000-000000000004', 'b2222222-0000-0000-0000-000000000001', '10A-04', 'Rachel Williams',  '+1 555-1104', '2023-09-01'),
  ('d4444444-0000-0000-0000-000000000005', 'b2222222-0000-0000-0000-000000000002', '10B-01', 'Imran Khan',       '+1 555-1105', '2023-09-01'),
  ('d4444444-0000-0000-0000-000000000006', 'b2222222-0000-0000-0000-000000000002', '10B-02', 'Helen Park',       '+1 555-1106', '2023-09-01'),
  ('d4444444-0000-0000-0000-000000000007', 'b2222222-0000-0000-0000-000000000003', '9A-01',  'Steven Brown',     '+1 555-1107', '2024-09-01'),
  ('d4444444-0000-0000-0000-000000000008', 'b2222222-0000-0000-0000-000000000003', '9A-02',  'Aisha Adeyemi',    '+1 555-1108', '2024-09-01')
on conflict (id) do nothing;

-- Attendance: 14 days per student, deterministic pattern -------------
do $$
declare
  s record;
  i int;
  status_val attendance_status;
  day_offset int;
begin
  for s in select id, class_id from students where id::text like 'd4444444-%'
  loop
    for i in 0..13 loop
      day_offset := (ascii(substr(s.id::text, 5, 1)) + i) % 10;
      status_val := case
        when day_offset = 1 then 'absent'::attendance_status
        when day_offset = 4 then 'late'::attendance_status
        when day_offset = 7 then 'excused'::attendance_status
        else 'present'::attendance_status
      end;
      insert into attendance (student_id, class_id, date, status, marked_by_teacher_id)
      values (s.id, s.class_id, (current_date - i)::date, status_val,
              'c3333333-0000-0000-0000-000000000001')
      on conflict (student_id, date) do nothing;
    end loop;
  end loop;
end $$;

-- Results: one row per (student, subject) for term 1 -----------------
do $$
declare
  s record;
  sub record;
  i int := 0;
  raw_score int;
  grade_val text;
begin
  for s in select id, class_id from students where id::text like 'd4444444-%' loop
    i := 0;
    for sub in select id from subjects order by code loop
      raw_score := 55 + ((ascii(substr(s.id::text, 5, 1)) * (i + 3)) % 45);
      grade_val := case
        when raw_score >= 95 then 'A+'
        when raw_score >= 88 then 'A'
        when raw_score >= 82 then 'B+'
        when raw_score >= 75 then 'B'
        when raw_score >= 68 then 'C+'
        when raw_score >= 60 then 'C'
        when raw_score >= 50 then 'D'
        else 'F'
      end;
      insert into results (student_id, subject_id, class_id, term, score, max_score, grade, published_at)
      values (s.id, sub.id, s.class_id, 'Term 1 — 2025', raw_score, 100, grade_val, '2025-12-10')
      on conflict (student_id, subject_id, term) do nothing;
      i := i + 1;
    end loop;
  end loop;
end $$;

-- Fees: tuition + lab + trip per student -----------------------------
insert into fees (student_id, term, description, amount, due_date, status, paid_at)
select s.id, 'Term 1 — 2025', 'Term tuition', 1200, '2025-09-30', 'paid'::fee_status, '2025-09-15'
from students s where s.id::text like 'd4444444-%'
on conflict do nothing;

insert into fees (student_id, term, description, amount, due_date, status, paid_at)
select s.id, 'Term 1 — 2025', 'Lab & materials', 180, '2025-10-15',
       (case
         when s.id = 'd4444444-0000-0000-0000-000000000002' then 'overdue'::fee_status
         when s.id = 'd4444444-0000-0000-0000-000000000005' then 'pending'::fee_status
         else 'paid'::fee_status
       end),
       (case
         when s.id in ('d4444444-0000-0000-0000-000000000002', 'd4444444-0000-0000-0000-000000000005')
           then null else '2025-10-10'::date
        end)
from students s where s.id::text like 'd4444444-%'
on conflict do nothing;

insert into fees (student_id, term, description, amount, due_date, status)
select s.id, 'Term 2 — 2026', 'Field trip — Science museum', 75, '2026-05-20', 'pending'::fee_status
from students s where s.id::text like 'd4444444-%'
on conflict do nothing;

-- Timetable: 5 periods × 5 days × 3 classes --------------------------
do $$
declare
  cls record;
  d int;
  p int;
  start_times time[] := array['08:30','09:30','10:40','11:40','13:30']::time[];
  end_times   time[] := array['09:20','10:20','11:30','12:30','14:20']::time[];
  subject_ids uuid[];
  teacher_ids uuid[];
  pick_subject uuid;
  pick_teacher uuid;
begin
  select array_agg(id order by code) into subject_ids from subjects;
  select array_agg(id order by hired_at) into teacher_ids from teachers;
  for cls in select id from classes loop
    for d in 1..5 loop
      for p in 1..5 loop
        pick_subject := subject_ids[((d + p - 2) % array_length(subject_ids, 1)) + 1];
        pick_teacher := teacher_ids[((d + p - 2) % array_length(teacher_ids, 1)) + 1];
        insert into timetable_slots (class_id, subject_id, teacher_id, day_of_week, start_time, end_time, room)
        values (cls.id, pick_subject, pick_teacher, d, start_times[p], end_times[p],
                'R' || (100 + ((d + p - 2) % 8))::text)
        on conflict do nothing;
      end loop;
    end loop;
  end loop;
end $$;


-- ===== supabase/migrations/0004_payment_reference.sql =====
-- Add Paystack payment reference to fees.
-- This lets us tie a fee row to a specific Paystack transaction
-- and verify payments on the callback / via webhook.
alter table fees add column if not exists payment_reference text;
create index if not exists idx_fees_payment_reference on fees(payment_reference);

