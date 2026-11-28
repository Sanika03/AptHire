import { z } from "zod";

/** Zod schemas validating what the LLM returns, one per AI task. */

export const scorecardSchema = z.object({
  mission: z.string(),
  outcomes: z.array(z.object({ text: z.string(), measure: z.string(), timeframe: z.string() })).min(3).max(6),
  competencies: z.array(z.object({ name: z.string(), description: z.string() })).min(4).max(8),
});

export const sourceSchema = z.object({
  jobPost: z.string(),
  referralMessage: z.string(),
  channels: z.array(z.string()),
});

export const interviewSchema = z.object({
  screening: z.array(z.string()),
  whoInterview: z.array(z.object({ topic: z.string(), question: z.string() })),
  topline: z.array(z.string()),
});

export const referenceSchema = z.object({ questions: z.array(z.string()) });

export const evaluateSchema = z.object({
  summary: z.string(),
  strengths: z.array(z.string()),
  concerns: z.array(z.string()),
  evidenceByCompetency: z.array(z.object({ competency: z.string(), evidence: z.string() })),
  recommendation: z.enum(["advance", "hold", "reject", "insufficient_evidence"]),
});

export const compareSchema = z.object({
  ranking: z.array(z.object({ candidate: z.string(), rank: z.number(), reason: z.string() })),
  rationale: z.string(),
  riskFlags: z.array(z.string()),
});

export const sellSchema = z.object({
  talkingPoints: z.array(z.object({ category: z.string(), point: z.string() })),
  pitchParagraph: z.string(),
});
