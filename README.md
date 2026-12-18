# FOGE Career OS

An original career-management SaaS workspace by FOGE IO. Built with Next.js 15, React 19, TypeScript, Tailwind CSS and Lucide.

## Product modules

- Career dashboard and application pipeline metrics
- Live job discovery through the public Arbeitnow job feed, with save-to-tracker
- Job application tracker with stages, follow-up dates, notes, salary and CSV export\n- Private Saved Jobs list with create, read, update, status changes and delete\n- Saved job-search criteria with edit and delete
- Dashboard resume-template gallery (Professional, Modern, Executive, Technical, Minimal, Modern Sidebar) with live A4 preview and design controls
- Saved resume versions
- ATS keyword coverage, keyword scanner and job-fit comparison (transparent heuristic)
- Cover-letter drafting and optional AI writing
- Interview practice questions with saved answers and export
- Company and recruiter contact management
- LinkedIn headline and About-section drafting
- Career insights, salary planning, skills-gap comparison and career plan checklist
- Browser persistence, cloud workspace sync and JSON backup/restore (including cover-letter and interview-prep drafts)
- Optional Supabase email authentication and account-scoped cloud workspace sync\n- Private career-document upload, signed download and delete (PDF, DOC, DOCX, TXT; 10 MB limit)\n- Career reminders with in-app due state and browser notifications while the workspace is open
- Server-side AI integration with the FOGE-hosted FreeLLMAPI router (OpenAI-compatible Chat Completions)

## Local development

```bash
npm install
npm run dev
```

## Production environment

Configure these variables in Vercel Project Settings → Environment Variables. Never commit secrets.

### Supabase account and cloud sync

- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase publishable/anon key

The production Supabase project has the schema and migrations applied through `0006_saved_jobs_crud`. For a fresh project, apply in this order:
1. `supabase/schema.sql`
2. `supabase/migrations/0002_career_workspace.sql`
3. `supabase/migrations/0003_workspace_sync.sql`
4. `supabase/migrations/0004_rls_security_performance_hardening.sql`
5. `supabase/migrations/0005_extended_workspace_persistence.sql`\n6. `supabase/migrations/0006_saved_jobs_crud.sql`

Enable email/password authentication in Supabase Auth. Configure the project's allowed site URL and redirect URLs for the production domain and local development. The app uses HttpOnly, SameSite=Lax cookies for the Supabase access and refresh tokens. Workspace data is synced through authenticated RPCs under Row Level Security. The app retains a browser-local copy as a fallback. On first sign-in to a new cloud account, existing local data is uploaded instead of being replaced by an empty cloud workspace. Profile, applications, resumes, contacts, interview answers, career settings, cover-letter draft, interview preparation and career-plan milestones are persisted to Supabase.

### FreeLLMAPI AI gateway

FOGE Career OS uses the self-hosted FreeLLMAPI router as its single AI gateway. It sends OpenAI-compatible Chat Completions requests to `POST /v1/chat/completions` and authenticates with the unified key using `Authorization: Bearer <key>`.

Set these Vercel Environment Variables:

- `AI_PROVIDER=freellmapi`
- `AI_BASE_URL=https://tech.ovowpp.online/v1`
- `AI_API_KEY=<your unified FreeLLMAPI key>`
- `AI_MODEL=auto`

Use `auto` (not the literal phrase "all model") to let FreeLLMAPI select the model/provider and use its routing/fallback strategy. You can replace `auto` with an exact model ID supported by your router. Do not append `/chat/completions` to `AI_BASE_URL`; the server route adds that path. The key is only read by the server and must never be prefixed with `NEXT_PUBLIC_` or committed to Git.

FreeLLMAPI returns the selected route in the `X-Routed-Via` response header. FOGE Career OS exposes that value as optional `routedVia` response metadata while keeping the actual API key server-side.

### Deployment checklist

1. Add the Supabase and FreeLLMAPI variables to Vercel Production (and Preview if needed).
2. Redeploy after changing environment variables.
3. Verify Supabase email auth and the three SQL files have been applied in order.
4. Test AI writing from a signed-in account and confirm the gateway route from the response metadata/logs.

## Data model

The base schema and migrations cover career profiles, applications, saved jobs, resume versions, contacts, interview answers, settings, cover letters, saved job searches, interview sessions, career milestones, reminders and private document metadata/storage. The `/workspace-tools` page provides Saved Jobs, Saved Searches, Reminders and Documents. RLS policies scope user-owned records to the authenticated Supabase user.

## Current limitations to close before public commercial launch

- Resume PDF/DOCX import and polished PDF/DOCX export are not yet implemented.
- ATS/job-fit scores are keyword heuristics, not a guaranteed ATS score or hiring prediction.
- Job discovery uses a public feed and does not cover every employer, country or job board.
- Interview question notes are supported; automated AI scoring and voice practice are not yet implemented.\n- Browser reminders notify only while the workspace page is open and permission is granted; background push and email delivery are not implemented.
- LinkedIn is not connected; generated drafts require review and manual posting.
- Salary planning is manual, not a live salary benchmark.
- Before a public commercial launch, complete browser/device end-to-end QA, publish privacy/terms pages, configure monitoring and automated backups, and add billing/subscription controls if monetized. Supabase schema, account-scoped RLS and workspace RPC migrations are already applied to the connected production project.
- The current AI rate limiter is per serverless instance; add a durable distributed rate limiter, account-level quotas, billing controls and abuse monitoring before opening access widely.

## Security

Never commit AI keys or Supabase service-role keys. Use only the Supabase anon/publishable key in `NEXT_PUBLIC_*` configuration. Keep Row Level Security enabled. Review AI-generated career content before submitting it.
