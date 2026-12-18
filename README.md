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
- Server-side AI endpoint for OpenAI-compatible, Gemini-compatible and native Anthropic Messages API providers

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

**Important:** Cloud accounts and cross-device sync remain disabled until the Supabase project is created, the SQL is applied, and both public environment variables are configured in Vercel. The frontend automatically presents local mode when Supabase is not configured.

### AI writing

- `AI_PROVIDER=openai` (or `google` / `anthropic`)
- `AI_API_KEY=...`
- `AI_MODEL=gpt-4o-mini` (select a model supported by your provider)
- Optional `AI_BASE_URL` for compatible gateways or custom endpoints

The AI endpoint validates request size, checks same-origin browser requests, applies a best-effort per-instance rate limit, and keeps provider keys on the server. For a public paid SaaS, add a durable distributed rate limiter, account-level quotas, billing controls and abuse monitoring before opening access widely.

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

## Security

Never commit AI keys or Supabase service-role keys. Use only the Supabase anon/publishable key in `NEXT_PUBLIC_*` configuration. Keep Row Level Security enabled. Review AI-generated career content before submitting it.
