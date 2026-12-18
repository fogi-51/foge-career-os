# FOGE Career OS

An original career-management workspace by FOGE IO, built with Next.js, TypeScript, Tailwind CSS and Lucide.

## Current MVP features
- Career dashboard with live counts from the application tracker
- Resume profile builder with live text preview and TXT export
- ATS keyword overlap checker (transparent heuristic, not a vendor ATS score)
- Job application tracker with stages, notes, dates, links and CSV export
- Editable cover-letter first-draft generator
- Interview practice question set with answer notes
- LinkedIn headline and About-section drafting
- Browser-local persistence and JSON workspace backup
- Server-side AI endpoint using an OpenAI-compatible API

## Local development
```bash
npm install
npm run dev
```

## AI setup
Set these server-side environment variables in Vercel (never in browser code):
- `AI_PROVIDER=openai`
- `AI_API_KEY=...`
- `AI_MODEL=gpt-4o-mini`
- `AI_BASE_URL=https://api.openai.com/v1`

The endpoint expects an OpenAI-compatible `/chat/completions` API. Provider-specific compatibility should be verified before using non-OpenAI providers.

## Important current limitations
- No authentication or cloud database is configured yet. User data is stored only in the current browser.
- Resume export is TXT, not PDF/DOCX.
- ATS score is a simple keyword-overlap heuristic. It does not predict a real ATS vendor's ranking.
- The built-in interview questions are practice prompts, not AI-evaluated answers.
- LinkedIn is not connected; drafts are generated for manual review.

## Security
Never commit API keys, service-role keys, passwords, or personal secrets. Use deployment environment variables. Review all AI-generated career content for accuracy before submitting it.
