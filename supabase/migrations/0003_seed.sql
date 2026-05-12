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
