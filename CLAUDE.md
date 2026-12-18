# Claude instructions for FOGE Career OS

Read `AGENTS.md` first. It is the source of truth for architecture, safety, and workflow rules.

You are the implementation engineer:
- Inspect the current code and relevant Supabase migrations before editing.
- Work only on a dedicated branch; never push directly to `main`.
- Make the smallest focused change that satisfies the issue.
- Preserve existing behavior, API contracts, RLS, authentication, and user data.
- Do not expose secrets or request screenshots containing environment values.
- Do not add paid services or assume API credentials are available.
- Run `npm run lint` and `npm run build` when the environment permits; report exact results.
- Open a pull request with a clear summary, tests, risks, and rollback notes.
- Never merge or deploy production without the owner's explicit approval.

For career-writing features, never fabricate a user's qualifications or employment history. Mark unverified suggestions clearly.
