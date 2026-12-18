# FOGE Career OS

An original career-management workspace by FOGE IO, built with Next.js, TypeScript, Tailwind CSS and Lucide.

## Current MVP features
- Career dashboard with live counts from the application tracker
- Resume profile builder with live text preview and TXT export
- ATS keyword overlap checker (transparent heuristic, not a vendor ATS score)
- Job application tracker with stages, notes, dates, links and CSV export
- Editable cover-letter first-draft generator and optional server-side AI writer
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
Set server-side environment variables in Vercel:
- `AI_PROVIDER=openai`
- `AI_API_KEY=...`
- `AI_MODEL=gpt-4o-mini`
- `AI_BASE_URL=https://api.openai.com/v1`

## Current limitations
- No authentication or cloud database yet. Data is stored only in the current browser.
- Resume export is TXT, not PDF/DOCX.
- ATS score is a keyword-overlap heuristic, not an actual ATS vendor score.
- Interview practice prompts are not AI-evaluated.
- LinkedIn is not connected; drafts require manual review.

## Security
Never commit API keys or service-role keys. Use deployment environment variables. Verify all AI-generated career content before submitting it.
