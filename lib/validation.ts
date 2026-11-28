import { z } from "zod";

export const outcomeSchema = z.object({ text: z.string(), measure: z.string(), timeframe: z.string() });
export const competencySchema = z.object({ name: z.string(), description: z.string() });

/** Input when creating a role (AI drafts the scorecard from this). */
export const createRoleSchema = z.object({
  title: z.string().trim().min(2).max(120),
  category: z.enum(["teaching", "non-teaching"]),
  department: z.string().trim().min(1).max(120),
  outcomes: z.array(z.string()).default([]),
  competencies: z.array(z.string()).default([]),
});

/** Fields a user may edit on a role. */
export const patchRoleSchema = z
  .object({
    title: z.string().trim().min(2).max(120),
    category: z.enum(["teaching", "non-teaching"]),
    department: z.string().max(120),
    mission: z.string().max(2000),
    outcomes: z.array(outcomeSchema).max(10),
    competencies: z.array(competencySchema).max(12),
    approved: z.boolean(),
    source: z
      .object({ jobPost: z.string(), referralMessage: z.string(), channels: z.array(z.string()) })
      .nullable(),
  })
  .partial();

export const createCandidateSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().max(200).default(""),
  motivations: z.string().max(1000).default(""),
});

/** Fields a user may edit on a candidate. */
export const patchCandidateSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    email: z.string().max(200),
    motivations: z.string().max(1000),
    notes: z.string().max(20000),
    ratings: z.record(z.string(), z.number().int().min(1).max(5)),
    referenceNotes: z.string().max(20000),
    referenceDone: z.boolean(),
  })
  .partial();
