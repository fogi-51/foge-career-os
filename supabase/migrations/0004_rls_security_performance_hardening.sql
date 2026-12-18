-- Security and performance hardening for all exposed user-owned tables.
alter function public.set_updated_at() set search_path = public;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

do $$
declare r record;
begin
  for r in
    select * from (values
      ('career_profiles','Users manage own career profile'),
      ('job_applications','Users manage own job applications'),
      ('resume_versions','Users manage own resume versions'),
      ('company_contacts','Users manage own company contacts'),
      ('interview_answers','Users manage own interview answers'),
      ('career_settings','Users manage own career settings'),
      ('cover_letters','Users manage own cover letters'),
      ('saved_job_searches','Users manage own saved searches'),
      ('interview_sessions','Users manage own interview sessions'),
      ('career_milestones','Users manage own career milestones'),
      ('career_reminders','Users manage own reminders'),
      ('career_documents','Users manage own documents')
    ) as x(table_name, policy_name)
  loop
    execute format('drop policy if exists %I on public.%I', r.policy_name, r.table_name);
    execute format(
      'create policy %I on public.%I for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)',
      r.policy_name, r.table_name
    );
  end loop;
end $$;
