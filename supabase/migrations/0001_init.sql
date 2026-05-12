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
