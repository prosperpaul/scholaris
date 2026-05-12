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
