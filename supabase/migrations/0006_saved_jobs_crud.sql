-- User-owned saved job bookmarks, separate from the application pipeline.
create table if not exists public.saved_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company text not null,
  role text not null,
  location text not null default '',
  job_url text,
  employment_type text not null default '',
  source text not null default 'manual',
  notes text not null default '',
  status text not null default 'saved' check (status in ('saved','applied','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists saved_jobs_user_created_idx on public.saved_jobs(user_id, created_at desc);
create unique index if not exists saved_jobs_user_url_unique on public.saved_jobs(user_id, job_url) where job_url is not null and job_url <> '';
alter table public.saved_jobs enable row level security;
drop policy if exists "Users manage own saved jobs" on public.saved_jobs;
create policy "Users manage own saved jobs" on public.saved_jobs
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.saved_jobs to authenticated;
drop trigger if exists saved_jobs_updated_at on public.saved_jobs;
create trigger saved_jobs_updated_at before update on public.saved_jobs
  for each row execute function public.set_updated_at();
