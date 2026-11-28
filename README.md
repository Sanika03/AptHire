# HireRight

AI-assisted hiring workflow for a K-12 school, built on *Who: The A Method for Hiring* (Scorecard, Source, Select, Sell).
Stack: Next.js 15 (App Router), TypeScript, Tailwind, Supabase Postgres, Gemini (or Groq) LLM.

## Setup (about 10 minutes)

1. **Supabase**: create a free project. SQL Editor -> paste `supabase/schema.sql` -> Run.
2. **LLM key**: free key from Google AI Studio (Gemini). Optional fallback: Groq.
3. **Env**: copy `.env.example` to `.env.local` and fill in:
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (Project Settings -> API; service role is server-only)
   - `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`)
4. `npm install && npm run dev` -> http://localhost:3000. Click **Load demo role** to see a filled example.

## Deploy (Vercel)
Push to GitHub, import in Vercel, add the same env vars, deploy.

## Structure
```
app/                     pages (dashboard, roles/new, roles/[id]/{scorecard,source,candidates,compare})
app/api/                 REST routes + /api/ai/[task]
lib/services/            roles, candidates, events (audit log), ai orchestration, dashboard, demo seed
lib/llm.ts               Gemini/Groq client, JSON parse, Zod validation, retries
lib/tasks.ts, prompts/   A Method prompts, one per AI task
lib/validation.ts        Zod input validation for API bodies
lib/client.ts            fetch helpers, autosaving useEntity hook
supabase/schema.sql      roles, candidates, events tables (RLS on)
docs/architecture.*      architecture diagram
```

## A Method mapping
| Step | Features |
|---|---|
| Scorecard | AI-drafted mission, outcomes, competencies; human edits and approves |
| Source | Job post, referral message, sourcing channels |
| Select | Interview guide, notes and 1-5 ratings per outcome/competency, reference check, AI evidence-based evaluation, side-by-side comparison |
| Sell | Talking points (Fit, Family, Freedom, Fun, Fortune) and pitch from the candidate's motivations |

## Assumptions
- No login for this demo (single school, trusted users). Production: Supabase Auth plus per-user roles (principal, HR, Chairman).
- AI suggests, humans decide. Evaluations use only the manager's notes; prompts forbid protected attributes.
- The app does not search for candidates; managers post and send the generated materials themselves.
- All DB access is server-side with the service-role key; RLS blocks direct anon access.
