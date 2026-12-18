# FOGE Career OS — AI Agent Instructions

## Mission
Improve FOGE Career OS safely while preserving existing product behavior, user data, and deployment configuration.

## Project facts
- Next.js 15 App Router, React 19, TypeScript, Tailwind CSS.
- Application code lives under `src/app` and `src/components`.
- Supabase schema and migrations live under `supabase/`.
- Existing quality workflow: `.github/workflows/quality.yml`.
- Existing AI endpoint: `src/app/api/ai/route.ts`.
- Read the relevant route, component, schema, and tests before editing.

## Team roles
- Architect (ChatGPT): clarify requirements, inspect architecture, define acceptance criteria and risks.
- Implementer (Claude): make the smallest complete code change on a dedicated feature branch.
- Reviewer (ChatGPT): independently inspect the diff, security, data handling, accessibility, and acceptance criteria.
- CI (GitHub Actions): run lint and production build on pull requests.

## Mandatory workflow
1. Start from the latest `main`; never commit directly to `main`.
2. Create one focused branch per task.
3. Inspect existing implementation before changing it. Avoid broad rewrites.
4. Preserve current APIs, database contracts, migrations, and user data unless the task explicitly requires a reviewed migration.
5. Add or update tests where practical. Run `npm run lint` and `npm run build`.
6. Open a pull request with problem, solution, files changed, test results, risks, and rollback notes.
7. Fix CI failures and reviewer findings before merge.
8. Never merge or deploy to production without the repository owner's explicit approval.

## Security and privacy
- Never print, commit, or expose secrets, tokens, cookies, private user data, or environment values.
- Never add secrets to `NEXT_PUBLIC_*`.
- Never disable Supabase Row Level Security or weaken authorization to make a test pass.
- Validate and authorize every server-side operation. Treat uploaded files and external API responses as untrusted.
- Do not run destructive database operations or change production environment settings.
- Do not add paid AI/API dependencies or assume API keys exist. If a task needs paid credentials, explain the blocker and provide a no-cost/manual alternative.

## Product-specific guardrails
- Career content must not invent qualifications, employers, dates, metrics, certifications, or achievements.
- Keep AI calls server-side and preserve existing rate limiting and origin checks.
- Keep Supabase user data account-scoped and protected by RLS.
- Do not change existing UI flows or schemas unless required by acceptance criteria.

## Completion report
Report changed files, behavior, commands actually run, CI result, known limitations, and the pull request URL. Never claim tests passed unless they were executed.
