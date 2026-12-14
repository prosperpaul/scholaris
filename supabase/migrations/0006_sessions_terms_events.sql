-- Academic sessions (e.g. 2026/2027), their terms, and the school events calendar.
-- Safe to re-run.

-- Sessions & terms -----------------------------------------------------------
create table if not exists academic_sessions (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  start_date date not null,
  end_date date not null,
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create table if not exists terms (
  id uuid primary key default uuid_generate_v4(),
  session_id uuid not null references academic_sessions(id) on delete cascade,
  name text not null,
  position int not null check (position >= 1),
  start_date date not null,
  end_date date not null,
  is_current boolean not null default false,
  unique (session_id, position),
  check (end_date >= start_date)
);
create index if not exists idx_terms_session on terms(session_id);
-- At most one current term across the whole school.
create unique index if not exists one_current_term on terms ((true)) where is_current;

-- Results and fees point at a term. `term` (text) stays as the readable label.
-- RESTRICT: a term that already has results or fees can't be deleted.
alter table results add column if not exists term_id uuid references terms(id) on delete restrict;
alter table fees    add column if not exists term_id uuid references terms(id) on delete restrict;
create index if not exists idx_results_term on results(term_id);
create index if not exists idx_fees_term on fees(term_id);

-- Events calendar --------------------------------------------------------------
create table if not exists events (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  category text not null default 'general'
    check (category in ('general', 'academic', 'exam', 'holiday', 'meeting', 'sports')),
  start_date date not null,
  end_date date not null,
  -- Who sees it: everyone, or one role.
  audience text not null default 'all'
    check (audience in ('all', 'admin', 'teacher', 'student', 'parent')),
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);
create index if not exists idx_events_dates on events(start_date, end_date);

-- Row-level security -----------------------------------------------------------
alter table academic_sessions enable row level security;
alter table terms enable row level security;
alter table events enable row level security;

drop policy if exists "sessions read" on academic_sessions;
create policy "sessions read" on academic_sessions for select using (auth.uid() is not null);
drop policy if exists "sessions admin write" on academic_sessions;
create policy "sessions admin write" on academic_sessions for all
  using (current_role_of_user() = 'admin') with check (current_role_of_user() = 'admin');

drop policy if exists "terms read" on terms;
create policy "terms read" on terms for select using (auth.uid() is not null);
drop policy if exists "terms admin write" on terms;
create policy "terms admin write" on terms for all
  using (current_role_of_user() = 'admin') with check (current_role_of_user() = 'admin');

drop policy if exists "events read" on events;
create policy "events read" on events for select using (
  auth.uid() is not null
  and (audience = 'all' or audience = current_role_of_user()::text or current_role_of_user() = 'admin')
);
drop policy if exists "events admin write" on events;
create policy "events admin write" on events for all
  using (current_role_of_user() = 'admin') with check (current_role_of_user() = 'admin');

-- Newer Supabase projects don't grant API access to new tables automatically.
grant select, insert, update, delete on academic_sessions, terms, events to authenticated;
grant select on academic_sessions, terms, events to anon;

-- Seed: last session + the current one, linked to the demo data ---------------
insert into academic_sessions (name, start_date, end_date) values
  ('2025/2026', '2025-09-08', '2026-07-24'),
  ('2026/2027', '2026-09-14', '2027-07-23')
on conflict (name) do nothing;

insert into terms (session_id, name, position, start_date, end_date)
select s.id, t.name, t.position, t.start_date::date, t.end_date::date
from academic_sessions s
join (values
  ('2025/2026', 'First Term',  1, '2025-09-08', '2025-12-12'),
  ('2025/2026', 'Second Term', 2, '2026-01-05', '2026-04-02'),
  ('2025/2026', 'Third Term',  3, '2026-04-20', '2026-07-24'),
  ('2026/2027', 'First Term',  1, '2026-09-14', '2026-12-18'),
  ('2026/2027', 'Second Term', 2, '2027-01-11', '2027-04-09'),
  ('2026/2027', 'Third Term',  3, '2027-04-26', '2027-07-23')
) as t(session_name, name, position, start_date, end_date) on t.session_name = s.name
on conflict (session_id, position) do nothing;

-- Make First Term 2026/2027 current if no term is current yet.
update terms set is_current = true
where id = (
  select t.id from terms t join academic_sessions s on s.id = t.session_id
  where s.name = '2026/2027' and t.position = 1
)
and not exists (select 1 from terms where is_current);

-- Link the demo results/fees (old free-text labels) to real terms.
update results r set term_id = t.id, term = 'First Term · 2025/2026'
from terms t join academic_sessions s on s.id = t.session_id
where r.term_id is null and r.term = 'Term 1 — 2025' and s.name = '2025/2026' and t.position = 1;

update fees f set term_id = t.id, term = 'First Term · 2025/2026'
from terms t join academic_sessions s on s.id = t.session_id
where f.term_id is null and f.term = 'Term 1 — 2025' and s.name = '2025/2026' and t.position = 1;

update fees f set term_id = t.id, term = 'Second Term · 2025/2026'
from terms t join academic_sessions s on s.id = t.session_id
where f.term_id is null and f.term = 'Term 2 — 2026' and s.name = '2025/2026' and t.position = 2;

-- A few starter events (only when the calendar is empty).
insert into events (title, description, category, start_date, end_date, audience)
select * from (values
  ('First term examinations', 'End-of-term exams for all classes.', 'exam', '2026-12-07'::date, '2026-12-11'::date, 'all'),
  ('Carol service & prize giving', 'Parents are welcome. Starts 10:00 in the main hall.', 'general', '2026-12-17'::date, '2026-12-17'::date, 'all'),
  ('First term ends', 'School closes for the Christmas holiday.', 'holiday', '2026-12-18'::date, '2026-12-18'::date, 'all'),
  ('Staff planning meeting', 'Second term planning for all teaching staff.', 'meeting', '2027-01-08'::date, '2027-01-08'::date, 'teacher'),
  ('Second term resumes', 'Students return for the second term.', 'academic', '2027-01-11'::date, '2027-01-11'::date, 'all'),
  ('PTA meeting', 'Termly parent–teacher association meeting.', 'meeting', '2027-01-23'::date, '2027-01-23'::date, 'parent'),
  ('Inter-house sports', 'Annual inter-house athletics competition.', 'sports', '2027-02-19'::date, '2027-02-19'::date, 'all')
) as v(title, description, category, start_date, end_date, audience)
where not exists (select 1 from events);
