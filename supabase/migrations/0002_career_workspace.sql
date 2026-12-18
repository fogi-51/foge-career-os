-- FOGE Career OS production data expansion
-- Apply after schema.sql in the Supabase SQL Editor.
-- All user-owned records are isolated with Row Level Security.

create table if not exists public.cover_letters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  company text not null default '',
  target_role text not null default '',
  job_url text,
  content text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_job_searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  query text not null default '',
  location text not null default '',
  remote_only boolean not null default false,
  frequency text not null default 'weekly' check (frequency in ('daily','weekly','never')),
  created_at timestamptz not null default now()
);

create table if not exists public.interview_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company text not null default '',
  target_role text not null default '',
  interview_date timestamptz,
  status text not null default 'planned' check (status in ('planned','in_progress','completed')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.career_milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  due_date date,
  completed_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.career_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null default '',
  remind_at timestamptz not null,
  related_type text,
  related_id uuid,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.career_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  storage_path text not null,
  mime_type text not null,
  byte_size bigint not null default 0 check (byte_size >= 0),
  document_type text not null default 'resume' check (document_type in ('resume','cover_letter','certificate','other')),
  created_at timestamptz not null default now(),
  unique(user_id, storage_path)
);

create index if not exists cover_letters_user_updated_idx on public.cover_letters(user_id, updated_at desc);
create index if not exists saved_job_searches_user_idx on public.saved_job_searches(user_id, created_at desc);
create index if not exists interview_sessions_user_date_idx on public.interview_sessions(user_id, interview_date);
create index if not exists career_milestones_user_due_idx on public.career_milestones(user_id, due_date);
create index if not exists career_reminders_user_due_idx on public.career_reminders(user_id, remind_at) where completed_at is null;
create index if not exists career_documents_user_type_idx on public.career_documents(user_id, document_type, created_at desc);

alter table public.cover_letters enable row level security;
alter table public.saved_job_searches enable row level security;
alter table public.interview_sessions enable row level security;
alter table public.career_milestones enable row level security;
alter table public.career_reminders enable row level security;
alter table public.career_documents enable row level security;

drop policy if exists "Users manage own cover letters" on public.cover_letters;
create policy "Users manage own cover letters" on public.cover_letters for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own saved searches" on public.saved_job_searches;
create policy "Users manage own saved searches" on public.saved_job_searches for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own interview sessions" on public.interview_sessions;
create policy "Users manage own interview sessions" on public.interview_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own career milestones" on public.career_milestones;
create policy "Users manage own career milestones" on public.career_milestones for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own reminders" on public.career_reminders;
create policy "Users manage own reminders" on public.career_reminders for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own documents" on public.career_documents;
create policy "Users manage own documents" on public.career_documents for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop trigger if exists cover_letters_updated_at on public.cover_letters;
create trigger cover_letters_updated_at before update on public.cover_letters for each row execute function public.set_updated_at();
drop trigger if exists interview_sessions_updated_at on public.interview_sessions;
create trigger interview_sessions_updated_at before update on public.interview_sessions for each row execute function public.set_updated_at();
drop trigger if exists career_milestones_updated_at on public.career_milestones;
create trigger career_milestones_updated_at before update on public.career_milestones for each row execute function public.set_updated_at();

-- Private storage for uploaded resumes, certificates and supporting documents.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('career-documents', 'career-documents', false, 10485760,
  array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/msword','text/plain'])
on conflict (id) do update set public = false, file_size_limit = 10485760,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users read own career documents" on storage.objects;
create policy "Users read own career documents" on storage.objects for select
using (bucket_id = 'career-documents' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users upload own career documents" on storage.objects;
create policy "Users upload own career documents" on storage.objects for insert
with check (bucket_id = 'career-documents' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users update own career documents" on storage.objects;
create policy "Users update own career documents" on storage.objects for update
using (bucket_id = 'career-documents' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'career-documents' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users delete own career documents" on storage.objects;
create policy "Users delete own career documents" on storage.objects for delete
using (bucket_id = 'career-documents' and (storage.foldername(name))[1] = auth.uid()::text);
