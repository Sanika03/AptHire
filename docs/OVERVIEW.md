# HireRight: overview

**Problem.** Our school's hiring varies by manager: different questions, no shared definition of a strong hire, skipped reference checks, and decisions nobody can explain later. The Chairman wants one standard for every hire, teaching or non-teaching.

**What I built.** HireRight is a web app that walks any hiring manager through the A Method (Scorecard, Source, Select, Sell), with AI doing the drafting and humans making every decision.

1. **Scorecard:** the manager enters a role; AI drafts a mission, measurable outcomes and observable competencies, which the manager edits and approves. This scorecard becomes the single standard for the whole hire.
2. **Source:** AI writes the job post, a referral message and sourcing channels from the scorecard.
3. **Select:** AI generates interview and reference questions from the scorecard. The manager records notes and 1-5 ratings per outcome and competency. AI then summarizes strengths and concerns, citing only the notes, and a side-by-side table compares candidates on identical criteria.
4. **Sell:** AI turns the candidate's stated motivations into talking points and a pitch.

A **Chairman dashboard** shows every role's progress, flags gaps (unapproved scorecard, missing reference check, unrated candidates) and keeps an audit trail of each step, making decisions comparable and explainable.

**Architecture.** Next.js frontend and API routes, a service layer, Supabase Postgres (roles, candidates, audit events), and an LLM (Gemini Flash) behind Zod-validated JSON prompts that encode the A Method rules.

**Assumptions.** Demo has no login (production: Supabase Auth with roles). AI suggests and never decides; prompts exclude protected attributes and require evidence or "insufficient evidence". The app does not find candidates; managers post and send the generated materials.

**Why.** Guardrails such as an approved scorecard first, reference checks tracked, and identical criteria for all candidates turn a good method into school-wide habit.
