import type { z } from "zod";
import {
  scorecardSchema,
  sourceSchema,
  interviewSchema,
  referenceSchema,
  evaluateSchema,
  compareSchema,
  sellSchema,
} from "./schemas";

export type TaskName = "scorecard" | "source" | "interview" | "reference" | "evaluate" | "compare" | "sell";

type Task = { schema: z.ZodType; instruction: string; shape: string };

/** One entry per AI task: the instruction prompt, expected JSON shape, and the validator. */
export const TASKS: Record<TaskName, Task> = {
  scorecard: {
    schema: scorecardSchema,
    instruction:
      "Create a hiring scorecard for this school role (A Method step 1). If the user supplied outcomes or competencies, keep and refine them, then fill the gaps. Give 3-5 outcomes, each measurable with a timeframe (e.g. 12 months). Give 5-7 competencies written as observable behaviors. Adapt to a teaching or non-teaching context.",
    shape: `{"mission":string,"outcomes":[{"text":string,"measure":string,"timeframe":string}],"competencies":[{"name":string,"description":string}]}`,
  },
  source: {
    schema: sourceSchema,
    instruction:
      "From the scorecard, write (1) a compelling public job post (headline, about the school, mission, key outcomes, required competencies, how to apply), (2) a short warm referral message (under 80 words) the hiring manager can send to colleagues, parents and networks asking them to refer strong people, and (3) 4-6 sourcing channels suited to this role in India.",
    shape: `{"jobPost":string,"referralMessage":string,"channels":[string]}`,
  },
  interview: {
    schema: interviewSchema,
    instruction:
      "Generate interview material from the scorecard. screening: 5 short phone-screen questions. whoInterview: the A Method chronological interview questions to ask for each of the candidate's last 2-3 jobs, each with a topic (Goals, Successes, Mistakes, Working with people, Why you left). topline: 5 behavior-based questions probing the scorecard competencies.",
    shape: `{"screening":[string],"whoInterview":[{"topic":string,"question":string}],"topline":[string]}`,
  },
  reference: {
    schema: referenceSchema,
    instruction:
      "Generate 8 reference-check questions to ask a candidate's former manager. Cover: the relationship, outcomes achieved relative to the scorecard, biggest strengths, areas to improve, handling of pressure, and whether they would rehire the person (0-10).",
    shape: `{"questions":[string]}`,
  },
  evaluate: {
    schema: evaluateSchema,
    instruction:
      "Evaluate this candidate against the scorecard using ONLY the interview notes, ratings and reference notes provided. Cite evidence per competency. If evidence is thin, say 'insufficient evidence'. If referenceCheckCompleted is false, list that as a concern. recommendation must be one of advance, hold, reject, insufficient_evidence.",
    shape: `{"summary":string,"strengths":[string],"concerns":[string],"evidenceByCompetency":[{"competency":string,"evidence":string}],"recommendation":"advance"|"hold"|"reject"|"insufficient_evidence"}`,
  },
  compare: {
    schema: compareSchema,
    instruction:
      "Compare the candidates against the same scorecard using their ratings and evaluations. Rank them with a reason each, give an overall rationale, and list risk flags (e.g. missing reference check, thin evidence, low rating on a key outcome). Use candidate names exactly as given.",
    shape: `{"ranking":[{"candidate":string,"rank":number,"reason":string}],"rationale":string,"riskFlags":[string]}`,
  },
  sell: {
    schema: sellSchema,
    instruction:
      "Create talking points to win this candidate using the A Method 'Sell' categories (Fit, Family, Freedom, Fun, Fortune), personalized to the candidate's stated motivations and the role's scorecard. Then write a short pitch paragraph (under 120 words) the hiring manager can adapt. Do not make up salary figures or promises.",
    shape: `{"talkingPoints":[{"category":"Fit"|"Family"|"Freedom"|"Fun"|"Fortune","point":string}],"pitchParagraph":string}`,
  },
};

export function buildUserPrompt(task: TaskName, input: unknown) {
  const t = TASKS[task];
  return `TASK: ${t.instruction}

INPUT:
${JSON.stringify(input, null, 2)}

Return ONLY JSON in exactly this shape:
${t.shape}`;
}
