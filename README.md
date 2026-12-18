# FOGE Career OS

An original career-management SaaS workspace by FOGE IO. Built with Next.js 15, React 19, TypeScript, Tailwind CSS and Lucide.

## Product modules

- Career dashboard and application pipeline metrics
- Live job discovery through the public Arbeitnow job feed, with save-to-tracker
- Job application tracker with stages, follow-up dates, notes, salary and CSV export
- Career profile and resume builder with live preview
- Saved resume versions
- ATS keyword coverage, keyword scanner and job-fit comparison (transparent heuristic)
- Cover-letter drafting and optional AI writing
- Interview practice questions with saved answers and export
- Company and recruiter contact management
- LinkedIn headline and About-section drafting
- Career insights, salary planning, skills-gap comparison and career plan checklist
- Local browser persistence and JSON backup/restore
- Optional Supabase email authentication and account-scoped cloud workspace sync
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

Then apply the SQL in this order using the Supabase SQL Editor:
1. `supabase/schema.sql`
2. `supabase/migrations/0002_career_workspace.sql`
3. `supabase/migrations/0003_workspace_sync.sql`

Enable email/password authentication in Supabase Auth. Configure the project's allowed site URL and redirect URLs for the production domain and local development. The app uses HttpOnly, SameSite=Lax cookies for the Supabase access and refresh tokens. Workspace data is synced through authenticated RPCs under Row Level Security. The app retains a browser-local copy as a fallback.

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

The base schema and migrations cover career profiles, applications, resume versions, contacts, interview answers, settings, cover letters, saved job searches, interview sessions, career milestones, reminders and private document metadata/storage. RLS policies scope user-owned records to the authenticated Supabase user.

## Current limitations to close before public commercial launch

- Resume PDF/DOCX import and polished PDF/DOCX export are not yet implemented.
- ATS/job-fit scores are keyword heuristics, not a guaranteed ATS score or hiring prediction.
- Job discovery uses a public feed and does not cover every employer, country or job board.
- Interview question notes are supported; automated AI scoring and voice practice are not yet implemented.
- LinkedIn is not connected; generated drafts require review and manual posting.
- Salary planning is manual, not a live salary benchmark.
- Production readiness still requires applying Supabase migrations, configuring provider credentials, browser/device QA, security review, privacy/terms pages, monitoring, backups and a billing/subscription system if monetized.
- The current AI rate limiter is per serverless instance; add a durable distributed rate limiter, account-level quotas, billing controls and abuse monitoring before opening access widely.

## Security

Never commit AI keys or Supabase service-role keys. Use only the Supabase anon/publishable key in `NEXT_PUBLIC_*` configuration. Keep Row Level Security enabled. Review AI-generated career content before submitting it.
