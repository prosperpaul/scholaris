-- Stars & badges: teachers award gold stars to pupils (badges are computed in the app).

create table if not exists stars (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  term_id uuid references terms(id) on delete set null,
  category text not null default 'effort'
    check (category in ('effort','kindness','teamwork','leadership','creativity','reading','helpful','excellence')),
  reason text not null default '',
  awarded_by uuid references profiles(id) on delete set null,
  -- Stored so pupils/parents can see who gave it (they can't read other profiles).
  awarded_by_name text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists stars_student_idx on stars(student_id, created_at desc);

alter table stars enable row level security;

drop policy if exists "stars student read" on stars;
create policy "stars student read" on stars for select using (
  current_role_of_user() = 'student'
  and student_id in (select id from students where profile_id = auth.uid())
);

drop policy if exists "stars parent read" on stars;
create policy "stars parent read" on stars for select using (
  current_role_of_user() = 'parent'
  and student_id in (select student_id from parent_students where parent_profile_id = auth.uid())
);

drop policy if exists "stars teacher read" on stars;
create policy "stars teacher read" on stars for select using (
  current_role_of_user() = 'teacher'
  and student_id in (
    select s.id from students s
    join teacher_classes tc on tc.class_id = s.class_id
    join teachers t on t.id = tc.teacher_id
    where t.profile_id = auth.uid()
  )
);

-- Teachers may give stars only to pupils in their own classes.
drop policy if exists "stars teacher insert" on stars;
create policy "stars teacher insert" on stars for insert with check (
  current_role_of_user() = 'teacher'
  and awarded_by = auth.uid()
  and student_id in (
    select s.id from students s
    join teacher_classes tc on tc.class_id = s.class_id
    join teachers t on t.id = tc.teacher_id
    where t.profile_id = auth.uid()
  )
);

-- Teachers may take back only the stars they gave.
drop policy if exists "stars teacher delete" on stars;
create policy "stars teacher delete" on stars for delete using (
  current_role_of_user() = 'teacher' and awarded_by = auth.uid()
);

drop policy if exists "stars admin all" on stars;
create policy "stars admin all" on stars for all
  using (current_role_of_user() = 'admin') with check (current_role_of_user() = 'admin');

grant select, insert, update, delete on stars to authenticated;
