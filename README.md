# FOGE Career OS

An original career-management workspace by FOGE IO. Built with Next.js 15, React, TypeScript, Tailwind CSS and Lucide.

## Available features
- Career dashboard and application pipeline metrics
- Live job discovery via the public Arbeitnow job feed, with save-to-tracker
- Job application tracker with stages, dates, salary, notes, follow-ups and CSV export
- Career profile and resume builder with live preview and TXT export
- Saved resume versions
- ATS keyword coverage, keyword scanner and job-fit comparison (transparent heuristic)
- Cover-letter drafting and optional AI writing
- Interview practice questions with saved answers and export
- Company and recruiter contact management
- LinkedIn headline and About-section drafting
- Career insights, salary planning, skills-gap comparison and career plan checklist
- Browser-local persistence, JSON backup export and restore
- Server-side AI endpoint for OpenAI-compatible, Google Gemini-compatible and native Anthropic Messages API providers

## Local development
```bash
npm install
npm run dev
```

## AI setup
Configure environment variables in Vercel Project Settings → Environment Variables, then redeploy:
- `AI_PROVIDER=openai` (or `google` / `anthropic`)
- `AI_API_KEY=...`
- `AI_MODEL=gpt-4o-mini` (choose a model supported by your provider)
- Optional `AI_BASE_URL` for compatible gateways or custom endpoints

Never paste secrets into chat, source files, or GitHub.

## Cloud database foundation
The secure Supabase PostgreSQL schema is in `supabase/schema.sql`. It creates user-scoped career profiles, applications, resume versions, contacts, interview answers and settings with Row Level Security policies.

The current app UI still uses browser-local storage. Supabase authentication and cloud sync are not wired into the UI yet; the schema is a foundation, not a claim that cloud sync is already live. To complete that phase, the project needs a Supabase project URL and public anon key configured as Vercel environment variables.

## Current limitations
- No account login or cross-device cloud sync yet.
- Resume output is currently TXT; PDF/DOCX formatting and parsing remain planned.
- ATS/job-fit results are keyword heuristics, not a guaranteed ATS score or hiring prediction.
- Job search uses a public feed and may not include every employer or market.
- Interview questions are saved, but automated AI scoring is not yet implemented.
- LinkedIn is not connected; generated drafts require review and manual posting.
- Salary planning is manual, not a live salary benchmark.

## Security
Never commit API keys or Supabase service-role keys. Keep secrets in server-side environment variables. The Supabase schema uses Row Level Security; do not disable it. Review all AI-generated career content before submitting it.
