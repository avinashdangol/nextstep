-- NEXTSTEP schema. Run with `supabase db push` or paste into the Supabase SQL editor.
-- Every table has Row Level Security. Public reference data is readable by everyone;
-- personal data is readable and writable only by its owner; admins manage reference data.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- users & roles
create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.users where id = auth.uid() and role = 'admin');
$$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email) values (new.id, new.email);
  insert into public.user_profiles (user_id) values (new.id);
  return new;
end $$;

create table public.user_profiles (
  user_id uuid primary key references public.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  education_level text check (education_level in ('high_school','bachelor_in_progress','bachelor','master','other') or education_level is null),
  field_of_study text check (char_length(field_of_study) <= 120),
  current_country text check (char_length(current_country) <= 60),
  target_countries text[] not null default '{}',
  share_with_advisor boolean not null default false,
  updated_at timestamptz not null default now()
);

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Prevent users from promoting themselves.
create or replace function public.prevent_role_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Only admins can change roles';
  end if;
  return new;
end $$;
create trigger users_role_guard before update on public.users
  for each row execute function public.prevent_role_change();

-- ---------------------------------------------------------------- assessments
create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress','completed')),
  version int not null default 1,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);
create index on public.assessments (user_id, started_at desc);

create table public.assessment_answers (
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  question_id text not null check (char_length(question_id) <= 60),
  choice text not null check (choice in ('A','B','both','neither','unsure')),
  answered_at timestamptz not null default now(),
  primary key (assessment_id, question_id)
);

create table public.career_profiles (
  user_id uuid primary key references public.users (id) on delete cascade,
  assessment_id uuid references public.assessments (id) on delete set null,
  top_dimensions jsonb not null default '[]',
  strengths text[] not null default '{}',
  gaps text[] not null default '{}',
  preferences jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

create table public.career_recommendations (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  career_slug text not null,
  fit int not null check (fit between 0 and 100),
  band text not null check (band in ('strong','explore','less')),
  reasons text[] not null default '{}',
  cautions text[] not null default '{}',
  unique (assessment_id, career_slug)
);

-- ---------------------------------------------------------------- reference data
create table public.careers (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  content jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

create table public.countries (
  code text primary key check (code ~ '^[A-Z]{2}$'),
  name text not null,
  tuition_summary text,
  guide jsonb not null default '{}',
  last_checked date
);

create table public.universities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  country_code text not null references public.countries (code),
  city text,
  website text check (website ~ '^https://'),
  unique (name, country_code)
);

create table public.programmes (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  university_id uuid not null references public.universities (id) on delete cascade,
  name text not null,
  subject text not null,
  degree text,
  language text not null,
  duration_months int check (duration_months between 1 and 72),
  study_mode text,
  ects int check (ects between 0 and 300),
  tuition_non_eu text,
  tuition_non_eu_annual_eur int check (tuition_non_eu_annual_eur >= 0),
  free_for_non_eu boolean,
  tuition_note text,
  entry_requirements text[] not null default '{}',
  english_requirement text,
  documents text[] not null default '{}',
  deadline text,
  scholarships text,
  programme_url text not null check (programme_url ~ '^https://'),
  apply_url text check (apply_url ~ '^https://'),
  sources jsonb not null default '[]',
  last_checked date not null,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);
create index on public.programmes (subject);

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  career_slug text references public.careers (slug) on delete cascade,
  label text not null,
  url text not null check (url ~ '^https://'),
  free boolean not null default true
);

-- ---------------------------------------------------------------- personal plans
create table public.learning_roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  career_slug text not null,
  active boolean not null default true,
  started_at timestamptz not null default now()
);
create unique index one_active_roadmap on public.learning_roadmaps (user_id) where active;

create table public.roadmap_tasks (
  roadmap_id uuid not null references public.learning_roadmaps (id) on delete cascade,
  task_key text not null check (char_length(task_key) <= 40), -- e.g. "m1w2"
  done boolean not null default false,
  done_at timestamptz,
  primary key (roadmap_id, task_key)
);

create table public.saved_programmes (
  user_id uuid not null references public.users (id) on delete cascade,
  programme_id text not null,
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  primary key (user_id, programme_id)
);

create table public.saved_careers (
  user_id uuid not null references public.users (id) on delete cascade,
  career_slug text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, career_slug)
);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users (id) on delete set null,
  page text check (char_length(page) <= 200),
  message text not null check (char_length(message) between 3 and 2000),
  status text not null default 'new' check (status in ('new','reviewed','resolved')),
  created_at timestamptz not null default now()
);

-- Simple per-user rate limit table for the AI advisor edge function.
create table public.advisor_usage (
  user_id uuid not null references public.users (id) on delete cascade,
  day date not null default current_date,
  count int not null default 0,
  primary key (user_id, day)
);

-- ---------------------------------------------------------------- RLS
alter table public.users enable row level security;
alter table public.user_profiles enable row level security;
alter table public.assessments enable row level security;
alter table public.assessment_answers enable row level security;
alter table public.career_profiles enable row level security;
alter table public.career_recommendations enable row level security;
alter table public.careers enable row level security;
alter table public.countries enable row level security;
alter table public.universities enable row level security;
alter table public.programmes enable row level security;
alter table public.resources enable row level security;
alter table public.learning_roadmaps enable row level security;
alter table public.roadmap_tasks enable row level security;
alter table public.saved_programmes enable row level security;
alter table public.saved_careers enable row level security;
alter table public.feedback enable row level security;
alter table public.advisor_usage enable row level security;

create policy "self read" on public.users for select using (id = auth.uid() or public.is_admin());
create policy "admin update" on public.users for update using (public.is_admin());

-- Owner-only personal tables
create policy "own profile" on public.user_profiles for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own assessments" on public.assessments for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own answers" on public.assessment_answers for all
  using (exists (select 1 from public.assessments a where a.id = assessment_id and a.user_id = auth.uid()))
  with check (exists (select 1 from public.assessments a where a.id = assessment_id and a.user_id = auth.uid()));
create policy "own career profile" on public.career_profiles for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own recommendations" on public.career_recommendations for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own roadmaps" on public.learning_roadmaps for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own roadmap tasks" on public.roadmap_tasks for all
  using (exists (select 1 from public.learning_roadmaps r where r.id = roadmap_id and r.user_id = auth.uid()))
  with check (exists (select 1 from public.learning_roadmaps r where r.id = roadmap_id and r.user_id = auth.uid()));
create policy "own saved programmes" on public.saved_programmes for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own saved careers" on public.saved_careers for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own usage read" on public.advisor_usage for select using (user_id = auth.uid());

-- Public reference data: anyone reads, admins write
create policy "public read careers" on public.careers for select using (true);
create policy "admin write careers" on public.careers for all using (public.is_admin()) with check (public.is_admin());
create policy "public read countries" on public.countries for select using (true);
create policy "admin write countries" on public.countries for all using (public.is_admin()) with check (public.is_admin());
create policy "public read universities" on public.universities for select using (true);
create policy "admin write universities" on public.universities for all using (public.is_admin()) with check (public.is_admin());
create policy "public read programmes" on public.programmes for select using (published or public.is_admin());
create policy "admin write programmes" on public.programmes for all using (public.is_admin()) with check (public.is_admin());
create policy "public read resources" on public.resources for select using (true);
create policy "admin write resources" on public.resources for all using (public.is_admin()) with check (public.is_admin());

-- Feedback: anyone signed in can submit; only admins read/update
create policy "submit feedback" on public.feedback for insert with check (auth.uid() is not null and (user_id = auth.uid()));
create policy "admin read feedback" on public.feedback for select using (public.is_admin());
create policy "admin update feedback" on public.feedback for update using (public.is_admin());

-- Admin activity overview (counts only, no personal data)
create or replace function public.admin_stats() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return json_build_object(
    'users', (select count(*) from public.users),
    'assessments_completed', (select count(*) from public.assessments where status = 'completed'),
    'assessments_last_7_days', (select count(*) from public.assessments where started_at > now() - interval '7 days'),
    'roadmaps_active', (select count(*) from public.learning_roadmaps where active),
    'saved_programmes', (select count(*) from public.saved_programmes),
    'feedback_new', (select count(*) from public.feedback where status = 'new')
  );
end $$;
