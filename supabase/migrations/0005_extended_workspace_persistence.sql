-- Atomic, user-scoped workspace sync RPCs. Run after migrations 0001 and 0002.
create or replace function public.get_career_workspace()
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  select jsonb_build_object(
    'profile', coalesce((select jsonb_build_object(
      'name', full_name, 'headline', headline, 'email', email, 'phone', phone,
      'location', location, 'summary', summary, 'skills', skills,
      'experience', experience, 'education', education, 'target', target_role
    ) from public.career_profiles where user_id = auth.uid()), '{}'::jsonb),
    'jobs', coalesce((select jsonb_agg(jsonb_build_object(
      'id', id, 'company', company, 'role', role, 'stage', stage,
      'date', applied_date, 'url', job_url, 'location', location, 'salary', salary,
      'notes', notes, 'followUp', follow_up_date
    ) order by created_at desc) from public.job_applications where user_id = auth.uid()), '[]'::jsonb),
    'resumes', coalesce((select jsonb_agg(jsonb_build_object(
      'id', id, 'name', name, 'target', target_role, 'content', content, 'updated', created_at
    ) order by created_at desc) from public.resume_versions where user_id = auth.uid()), '[]'::jsonb),
    'contacts', coalesce((select jsonb_agg(jsonb_build_object(
      'id', id, 'name', name, 'company', company, 'role', role, 'email', email, 'notes', notes
    ) order by created_at desc) from public.company_contacts where user_id = auth.uid()), '[]'::jsonb),
    'answers', coalesce((select jsonb_object_agg(question, answer) from public.interview_answers where user_id = auth.uid()), '{}'::jsonb),
    'settings', coalesce((select settings from public.career_settings where user_id = auth.uid()), '{}'::jsonb)
  );
$$;

create or replace function public.sync_career_workspace(p_data jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_profile jsonb := coalesce(p_data->'profile', '{}'::jsonb);
  v_settings jsonb := coalesce(p_data->'settings', '{}'::jsonb);
  v_jobs jsonb := coalesce(p_data->'jobs', '[]'::jsonb);
  v_resumes jsonb := coalesce(p_data->'resumes', '[]'::jsonb);
  v_contacts jsonb := coalesce(p_data->'contacts', '[]'::jsonb);
  v_answers jsonb := coalesce(p_data->'answers', '{}'::jsonb);
  item jsonb;
  answer record;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if jsonb_typeof(v_jobs) <> 'array' or jsonb_array_length(v_jobs) > 1000 then raise exception 'Invalid jobs payload'; end if;
  if jsonb_typeof(v_resumes) <> 'array' or jsonb_array_length(v_resumes) > 200 then raise exception 'Invalid resumes payload'; end if;
  if jsonb_typeof(v_contacts) <> 'array' or jsonb_array_length(v_contacts) > 1000 then raise exception 'Invalid contacts payload'; end if;
  if jsonb_typeof(v_answers) <> 'object' then raise exception 'Invalid interview answers payload'; end if;

  delete from public.job_applications where user_id = v_user;
  delete from public.resume_versions where user_id = v_user;
  delete from public.company_contacts where user_id = v_user;
  delete from public.interview_answers where user_id = v_user;

  insert into public.career_profiles (
    user_id, full_name, headline, email, phone, location, summary, skills, experience, education, target_role
  ) values (
    v_user,
    coalesce(v_profile->>'name',''), coalesce(v_profile->>'headline',''), coalesce(v_profile->>'email',''),
    coalesce(v_profile->>'phone',''), coalesce(v_profile->>'location',''), coalesce(v_profile->>'summary',''),
    coalesce(v_profile->>'skills',''), coalesce(v_profile->>'experience',''), coalesce(v_profile->>'education',''),
    coalesce(v_profile->>'target','')
  ) on conflict (user_id) do update set
    full_name=excluded.full_name, headline=excluded.headline, email=excluded.email, phone=excluded.phone,
    location=excluded.location, summary=excluded.summary, skills=excluded.skills, experience=excluded.experience,
    education=excluded.education, target_role=excluded.target_role;

  for item in select value from jsonb_array_elements(v_jobs) loop
    insert into public.job_applications (
      id,user_id,company,role,stage,applied_date,job_url,location,salary,notes,follow_up_date
    ) values (
      coalesce(nullif(item->>'id','')::uuid,gen_random_uuid()), v_user,
      coalesce(item->>'company',''), coalesce(item->>'role',''),
      case when item->>'stage' in ('Saved','Applied','Assessment','Interview','Offer','Rejected') then item->>'stage' else 'Saved' end,
      nullif(item->>'date','')::date, nullif(item->>'url',''), nullif(item->>'location',''),
      nullif(item->>'salary',''), nullif(item->>'notes',''), nullif(item->>'followUp','')::date
    );
  end loop;

  for item in select value from jsonb_array_elements(v_resumes) loop
    insert into public.resume_versions (id,user_id,name,target_role,content)
    values (coalesce(nullif(item->>'id','')::uuid,gen_random_uuid()), v_user,
      coalesce(item->>'name','Resume'), nullif(item->>'target',''), coalesce(item->>'content',''));
  end loop;

  for item in select value from jsonb_array_elements(v_contacts) loop
    insert into public.company_contacts (id,user_id,name,company,role,email,notes)
    values (coalesce(nullif(item->>'id','')::uuid,gen_random_uuid()), v_user,
      coalesce(item->>'name',''), nullif(item->>'company',''), nullif(item->>'role',''),
      nullif(item->>'email',''), nullif(item->>'notes',''));
  end loop;

  for answer in select key,value from jsonb_each_text(v_answers) loop
    insert into public.interview_answers (user_id,question,answer)
    values (v_user,answer.key,answer.value);
  end loop;

  insert into public.career_settings (user_id,settings)
  values (v_user,v_settings)
  on conflict (user_id) do update set settings=excluded.settings;


  -- Persist the currently edited cover letter as a dedicated, user-owned record.
  if coalesce(p_data->'settings'->>'cover','') <> '' then
    insert into public.cover_letters (id,user_id,title,company,target_role,content)
    values (md5(v_user::text || ':current-cover-letter')::uuid, v_user,
      'Current cover letter', coalesce(p_data->'settings'->>'coverCompany',''),
      coalesce(p_data->'settings'->>'coverRole',''), p_data->'settings'->>'cover')
    on conflict (id) do update set
      company=excluded.company, target_role=excluded.target_role,
      content=excluded.content, updated_at=now()
    where public.cover_letters.user_id = v_user;
  else
    delete from public.cover_letters
    where id=md5(v_user::text || ':current-cover-letter')::uuid and user_id=v_user;
  end if;

  -- Persist interview preparation as a dedicated session; answers remain in interview_answers.
  if coalesce(p_data->'settings'->>'interviewRole','') <> '' then
    insert into public.interview_sessions (id,user_id,target_role,status,notes)
    values (md5(v_user::text || ':current-interview-prep')::uuid, v_user,
      p_data->'settings'->>'interviewRole', 'planned', 'Interview preparation workspace')
    on conflict (id) do update set target_role=excluded.target_role, updated_at=now()
    where public.interview_sessions.user_id = v_user;
  end if;

  -- Mirror the career-plan checklist into queryable milestones.
  if jsonb_typeof(coalesce(p_data->'settings'->'planChecks','{}'::jsonb)) = 'object' then
    for item in select jsonb_build_object('title',key,'completed',value)
      from jsonb_each(coalesce(p_data->'settings'->'planChecks','{}'::jsonb))
    loop
      insert into public.career_milestones (id,user_id,title,completed_at)
      values (md5(v_user::text || ':milestone:' || (item->>'title'))::uuid, v_user,
        item->>'title',
        case when (item->>'completed')::boolean then now() else null end)
      on conflict (id) do update set
        completed_at=excluded.completed_at, updated_at=now()
      where public.career_milestones.user_id = v_user;
    end loop;
  end if;

  return jsonb_build_object('success',true,'synced_at',now());
end;
$$;

revoke all on function public.get_career_workspace() from public;
revoke all on function public.sync_career_workspace(jsonb) from public;
grant execute on function public.get_career_workspace() to authenticated;
grant execute on function public.sync_career_workspace(jsonb) to authenticated;
