-- FOGE Career OS cloud data schema (Supabase / PostgreSQL)
-- Run in Supabase SQL Editor. Row Level Security is enabled on every user table.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.career_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  headline text not null default '',
  email text not null default '',
  phone text not null default '',
  location text not null default '',
  summary text not null default '',
  skills text not null default '',
  experience text not null default '',
  education text not null default '',
  target_role text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company text not null,
  role text not null,
  stage text not null default 'Saved' check (stage in ('Saved','Applied','Assessment','Interview','Offer','Rejected')),
  applied_date date,
  job_url text,
  location text,
  salary text,
  notes text,
  follow_up_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.resume_versions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  target_role text,
  content text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.company_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  company text,
  role text,
  email text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.interview_answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question text not null,
  answer text not null default '',
  target_role text,
  updated_at timestamptz not null default now(),
  unique(user_id, question)
);

create table if not exists public.career_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists job_applications_user_stage_idx on public.job_applications(user_id, stage);
create index if not exists job_applications_user_followup_idx on public.job_applications(user_id, follow_up_date);
create index if not exists company_contacts_user_company_idx on public.company_contacts(user_id, company);
create index if not exists resume_versions_user_created_idx on public.resume_versions(user_id, created_at desc);

alter table public.career_profiles enable row level security;
alter table public.job_applications enable row level security;
alter table public.resume_versions enable row level security;
alter table public.company_contacts enable row level security;
alter table public.interview_answers enable row level security;
alter table public.career_settings enable row level security;

drop policy if exists "Users manage own career profile" on public.career_profiles;
create policy "Users manage own career profile" on public.career_profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own job applications" on public.job_applications;
create policy "Users manage own job applications" on public.job_applications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own resume versions" on public.resume_versions;
create policy "Users manage own resume versions" on public.resume_versions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own company contacts" on public.company_contacts;
create policy "Users manage own company contacts" on public.company_contacts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own interview answers" on public.interview_answers;
create policy "Users manage own interview answers" on public.interview_answers for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own career settings" on public.career_settings;
create policy "Users manage own career settings" on public.career_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop trigger if exists career_profiles_updated_at on public.career_profiles;
create trigger career_profiles_updated_at before update on public.career_profiles for each row execute function public.set_updated_at();
drop trigger if exists job_applications_updated_at on public.job_applications;
create trigger job_applications_updated_at before update on public.job_applications for each row execute function public.set_updated_at();
drop trigger if exists company_contacts_updated_at on public.company_contacts;
create trigger company_contacts_updated_at before update on public.company_contacts for each row execute function public.set_updated_at();
drop trigger if exists interview_answers_updated_at on public.interview_answers;
create trigger interview_answers_updated_at before update on public.interview_answers for each row execute function public.set_updated_at();
drop trigger if exists career_settings_updated_at on public.career_settings;
create trigger career_settings_updated_at before update on public.career_settings for each row execute function public.set_updated_at();
